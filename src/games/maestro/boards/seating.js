// P04 to P06: the stage plan as seen from the podium. Players sit on chairs; each rule has a card with a lamp;
// a loud player casts a sound shadow on the chairs behind it, and anyone quiet standing in a shadow wears a
// dim lamp and plays 12 dB quieter when she presses "Hear the orchestra".
import { INSTRUMENTS } from '../music/theory.js';
import { LABELS, ruleLabel } from '../story/script.js';
import { ruleStatus, shadowCells } from '../puzzles/check.js';
import { instrumentSvg } from '../art/instruments.js';
import { plate, lamp } from '../art/ui.js';
import { NAMES, rectOf, dragAction } from './parts.js';

const TAG = Object.fromEntries(Object.entries(NAMES).map(([k, v]) => [k, v.replace('French horn', 'Horn')]));   // 'Horn' fits under a token; the full name stays in the accessible label

const FAMGLYPH = { Strings: 'violin', Woodwinds: 'flute', Brass: 'trumpet', Percussion: 'timpani', Keyboard: 'piano' };
const ARROW = '<svg class="rarrow" viewBox="0 0 24 14" aria-hidden="true"><path d="M2 7H20M14 2L20 7L14 12" fill="none" stroke="#E3C27A" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const UP = '<svg class="rarrow" viewBox="0 0 14 24" aria-hidden="true"><path d="M7 22V4M2 10L7 4L12 10" fill="none" stroke="#E3C27A" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const WEDGE = '<svg class="rarrow wide" viewBox="0 0 34 24" aria-hidden="true"><path d="M17 3L31 21H3Z" fill="#E3C27A" opacity=".35"/><circle cx="17" cy="6" r="3.6" fill="#E3C27A"/></svg>';
/** A small picture for a rule: the players it names, and what is asked of them. Colour is never the only cue. */
function ruleIcons(r) {
  const ins = (id) => `<span class="ri">${instrumentSvg(id, { size: 28 })}</span>`;
  switch (r.t) {
    case 'fixed': case 'row': return ins(r.id);
    case 'familyRow': return r.families.map((f) => ins(FAMGLYPH[f])).join('');
    case 'leftOf': case 'nextTo': return ins(r.a) + ARROW + ins(r.b);
    case 'adjacent': return ins(r.a) + ARROW + ins(r.b);
    case 'behind': return ins(r.a) + UP + ins(r.b);
    case 'shadow': return WEDGE;
    case 'notFront': return ins('trumpet') + UP;
    case 'familyOrder': return ins('violin') + ARROW + ins('flute') + ARROW + ins('trumpet');
    default: return '';
  }
}
const ruleActors = (r) => [r.id, r.a, r.b].filter(Boolean);

export function createBoard(ctx, extras) {
  const { kit, table, puzzle: p, synth } = ctx;
  const players = p.data.players; const chairs = p.data.chairs;
  const R = Math.max(...chairs.map((c) => c[0])); const Cc = Math.max(...chairs.map((c) => c[1]));
  const fixed = Object.fromEntries(p.data.rules.filter((r) => r.t === 'fixed').map((r) => [r.id, r.at]));
  let geo = null;
  // chair discs
  const chairEls = new Map();
  const plan = document.createElement('div'); plan.className = 'plan'; table.appendChild(plan);
  for (const [r, c] of chairs) {
    const el = document.createElement('div'); el.className = 'chair-disc'; el.dataset.id = `chair:${r},${c}`;
    plan.appendChild(el); chairEls.set(`${r},${c}`, el);
    const fx = Object.entries(fixed).find(([, at]) => at[0] === r && at[1] === c);
    if (fx) { el.classList.add('marked'); el.innerHTML = `<span class="mark" title="${NAMES[fx[0]]}">${instrumentSvg(fx[0], { size: 24 })}</span>`; }
  }
  const labels = ['Front', 'Back', 'Podium'].map((t) => { const l = document.createElement('div'); l.className = 'table-label'; l.textContent = LABELS.seating[t.toLowerCase()]; table.appendChild(l); return l; });
  const wings = document.createElement('div'); wings.className = 'table-label'; wings.textContent = LABELS.wings; table.appendChild(wings);
  // tapping a rule card says it aloud and lights the players, or the chair, that it is about
  function tellRule(rule, text) {
    ctx.say(text, 'narrator');
    const els = ruleActors(rule).map((id) => kit.get(`tok:${id}`)?.el).filter(Boolean);
    if (rule.t === 'fixed') { const e = chairEls.get(`${rule.at[0]},${rule.at[1]}`); if (e) els.push(e); }
    for (const e of els) { e.classList.remove('rulepulse'); void e.offsetWidth; e.classList.add('rulepulse'); setTimeout(() => e.classList.remove('rulepulse'), 1300); }
  }
  // rule cards
  const rules = p.data.rules.map((rule) => { const d = document.createElement('div'); d.className = 'rule'; const l = lamp(false, 20); const t = document.createElement('span'); t.textContent = ruleLabel(rule, { rows: R, cols: Cc }); const ic = document.createElement('span'); ic.className = 'ricons'; ic.setAttribute('aria-hidden', 'true'); ic.innerHTML = ruleIcons(rule); d.append(l, ic, t); d.tabIndex = 0; d.setAttribute('role', 'button'); d.addEventListener('click', () => tellRule(rule, t.textContent)); return { rule, el: d, lamp: l }; });
  const rulePanel = document.createElement('div'); rulePanel.className = 'rules-panel'; for (const r of rules) rulePanel.appendChild(r.el); table.appendChild(rulePanel);
  // player tokens
  players.forEach((id) => {
    kit.add(`tok:${id}`, `<div class="token ${INSTRUMENTS[id].loud ? 'loud' : ''}"><span class="tl"></span>${instrumentSvg(id, { size: 52 })}<span class="tn">${TAG[id]}</span></div>`, { w: 72, h: 72, handlers: {
      targets: () => [...chairs.map(([r, c]) => ({ key: `chair:${r},${c}`, ...chairRect(r, c), glowEl: chairEls.get(`${r},${c}`) })), { key: 'tray', ...trayRect(), noRing: true }],
      drop: (tid, key) => {
        if (!key) { render(); return; }
        if (key === 'tray') { ctx.commit({ id, at: null }); return; }
        const [r, c] = key.slice(6).split(',').map(Number);
        ctx.commit({ id, at: [r, c] }); synth.ui('place'); ctx.reaction('fit');
      },
      press: () => synth.ui('pick'),
      tap: () => 'select',
      dbl: () => ctx.commit({ id, at: null }),
    } });
  });
  const hear = plate({ label: LABELS.seating.hear, icon: 'hear', id: 'hear-orchestra', onPress: () => { const sh = shadowed(); synth.chord(players.filter((id) => ctx.state.placed[id]), sh); ctx.reaction('listen'); } });
  extras.appendChild(hear);
  const rulesBtn = plate({ label: LABELS.seating.rules, icon: 'book', id: 'rules', onPress: () => rulePanel.classList.toggle('open') });
  extras.appendChild(rulesBtn);
  function shadowed() {
    const cells = shadowCells(ctx.state.placed); const out = new Set();
    for (const id of players) { const at = ctx.state.placed[id]; if (at && !INSTRUMENTS[id].loud && cells.has(`${at[0]},${at[1]}`)) out.add(id); }
    return out;
  }
  function cellRect(r, c) { const { x0, y0, cell } = geo; return { x: x0 + (c - 1) * cell, y: y0 + (R - r) * cell, w: cell, h: cell }; }
  function chairRect(r, c) { const k = cellRect(r, c); return { x: k.x + 2, y: k.y + 2, w: k.w - 4, h: k.h - 4 }; }
  function trayRect() { return { x: geo.tx - 6, y: geo.ty - 6, w: geo.tw + 12, h: geo.th + 12 }; }
  function layout(w, h, mode) {
    const S = mode === 'S'; const P = mode === 'P'; const Lm = mode === 'L';
    const many = rules.length > 5; rulePanel.classList.toggle('many', many);
    rulePanel.classList.toggle('overlay-mode', S); rulesBtn.hidden = !S; if (!S) rulePanel.classList.remove('open');
    const panelW = S ? 0 : many ? 336 : P ? 248 : 246;
    let tok = mode === 'S' ? 60 : 72;
    let perRow; let trayH; let cell; let x0; let y0; let tx; let ty; let tw;
    if (Lm) {
      // wide table: the wings are a column of chips at the left, the plan in the middle, the rules at the right
      perRow = 3; tw = perRow * (tok + 8) + 8; tx = 16; ty = 40;
      trayH = Math.ceil(players.length / perRow) * (tok + 8) + 12;
      cell = Math.floor(Math.min((h - 72) / R, (w - panelW - tw - 90) / Cc, 150));
      // a big table gets bigger chairs and bigger players on them
      tok = Math.max(72, Math.min(92, Math.round(cell * 0.66))); tw = perRow * (tok + 8) + 8;
      trayH = Math.ceil(players.length / perRow) * (tok + 8) + 12;
      cell = Math.floor(Math.min((h - 72) / R, (w - panelW - tw - 90) / Cc, 150));
      const planW = cell * Cc;
      x0 = tx + tw + Math.max(24, (w - tx - tw - panelW - planW - 24) / 2); y0 = 34;
    } else {
      perRow = Math.max(1, Math.floor((w - 28) / (tok + 8)));
      trayH = Math.ceil(players.length / perRow) * (tok + 8) + 16;
      cell = Math.floor(Math.min((h - trayH - 64) / R, (w - panelW - 40) / Cc, 124));
      x0 = Math.max(18, (w - panelW - cell * Cc) / 2); y0 = 30; tx = 14; tw = w - 28;
    }
    const planW = cell * Cc; const planH = cell * R;
    if (!Lm) ty = y0 + planH + 40;
    geo = { cell, x0, y0, planW, planH, tx, ty, tw, th: trayH, perRow, tok, w, h, panelW, S, Lm };
    plan.style.cssText = `position:absolute;left:${x0}px;top:${y0}px;width:${planW}px;height:${planH}px;`;
    for (const [r, c] of chairs) { const el = chairEls.get(`${r},${c}`); const k = cellRect(r, c); el.style.cssText = `position:absolute;left:${k.x - x0 + 3}px;top:${k.y - y0 + 3}px;width:${cell - 6}px;height:${cell - 6}px;`; }
    labels[0].style.display = 'none'; labels[1].style.cssText = `left:${x0 + planW / 2 - 22}px;top:${Math.max(2, y0 - 26)}px;`; labels[1].style.display = '';
    labels[2].style.cssText = `left:${x0 + planW / 2 - 36}px;top:${y0 + planH + 6}px;`; labels[2].style.display = '';
    wings.style.cssText = Lm ? `left:${tx + 8}px;top:${ty - 30}px;` : `left:${tx + 6}px;top:${ty - 28}px;`;
    rulePanel.style.cssText = S ? '' : `position:absolute;left:${x0 + planW + 18}px;top:${y0}px;width:${panelW - 6}px;`;
    players.forEach((id) => { kit.resize(`tok:${id}`, tok, tok); });
  }
  function render() {
    if (!geo) return;
    const placed = ctx.state.placed; const sh = shadowCells(placed);
    for (const [r, c] of chairs) { chairEls.get(`${r},${c}`).classList.toggle('shadow', sh.has(`${r},${c}`)); }
    const free = players.filter((id) => !placed[id]);
    players.forEach((id) => {
      const at = placed[id]; const t = kit.get(`tok:${id}`);
      if (at) { const k = chairRect(at[0], at[1]); kit.place(`tok:${id}`, k.x + (k.w - geo.tok) / 2, k.y + (k.h - geo.tok) / 2, { z: 5 }); }
      else { const i = free.indexOf(id); const r = Math.floor(i / geo.perRow); const inRow = Math.min(geo.perRow, free.length - r * geo.perRow); const st = geo.tok + 8; const rw = inRow * st - 8; kit.place(`tok:${id}`, geo.tx + (geo.tw - rw) / 2 + (i % geo.perRow) * st, geo.ty + 4 + r * st, { z: 5 }); }
      const dim = at && !INSTRUMENTS[id].loud && sh.has(`${at[0]},${at[1]}`);
      t.el.querySelector('.token').classList.toggle('shaded', Boolean(dim));
      t.el.querySelector('.token').classList.toggle('placed', Boolean(at));
    });
    lamps();
  }
  function lamps() {
    const st = ruleStatus(p.data, ctx.state.placed);
    rules.forEach((r, i) => r.lamp.classList.toggle('on', st[i]));
  }
  return {
    layout, render, lamps,
    hintRects(move) { return { pieces: [rectOf(kit.get(`tok:${move.id}`))], places: [chairRect(move.at[0], move.at[1])] }; },
    hintSound(move) { synth.call(move.id, 4); },
    action(move) { return dragAction(table, rectOf(kit.get(`tok:${move.id}`)), chairRect(move.at[0], move.at[1]), `${move.id} to row ${move.at[0]} col ${move.at[1]}`); },
    rect(name) {
      if (name.startsWith('chair:')) return chairEls.get(name.slice(6))?.getBoundingClientRect();
      if (name.startsWith('card:')) return kit.get(`tok:${name.slice(5)}`)?.el.getBoundingClientRect();
      return null;
    },
    destroy() {},
  };
}
