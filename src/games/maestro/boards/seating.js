// P04 to P06: the stage plan as seen from the podium. Players sit on chairs; each rule has a card with a lamp;
// a loud player casts a sound shadow on the chairs behind it, and anyone quiet standing in a shadow wears a
// dim lamp and plays 12 dB quieter when she presses "Hear the orchestra".
import { INSTRUMENTS } from '../music/theory.js';
import { LABELS, ruleLabel } from '../story/script.js';
import { ruleStatus, shadowCells } from '../puzzles/check.js';
import { instrumentSvg } from '../art/instruments.js';
import { plate, lamp } from '../art/ui.js';
import { NAMES, rectOf, dragAction } from './parts.js';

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
  // rule cards
  const rules = p.data.rules.map((rule) => { const d = document.createElement('div'); d.className = 'rule'; const l = lamp(false, 20); const t = document.createElement('span'); t.textContent = ruleLabel(rule, { rows: R, cols: Cc }); d.append(l, t); return { rule, el: d, lamp: l }; });
  const rulePanel = document.createElement('div'); rulePanel.className = 'rules-panel'; for (const r of rules) rulePanel.appendChild(r.el); table.appendChild(rulePanel);
  // player tokens
  players.forEach((id) => {
    kit.add(`tok:${id}`, `<div class="token ${INSTRUMENTS[id].loud ? 'loud' : ''}"><span class="tl"></span>${instrumentSvg(id, { size: 52 })}<span class="tn">${NAMES[id]}</span></div>`, { w: 72, h: 72, handlers: {
      targets: () => [...chairs.map(([r, c]) => ({ key: `chair:${r},${c}`, ...chairRect(r, c), glowEl: chairEls.get(`${r},${c}`) })), { key: 'tray', ...trayRect(), noRing: true }],
      drop: (tid, key) => {
        if (!key) { render(); return; }
        if (key === 'tray') { ctx.commit({ id, at: null }); return; }
        const [r, c] = key.slice(6).split(',').map(Number);
        if (fixed[id] && false) return;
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
    const S = mode === 'S'; const P = mode === 'P';
    const many = rules.length > 5; rulePanel.classList.toggle('many', many);
    rulePanel.classList.toggle('overlay-mode', S); rulesBtn.hidden = !S; if (!S) rulePanel.classList.remove('open');
    const panelW = S ? 0 : many ? 336 : P ? 204 : 190;
    const tok = 72; const perRow = Math.max(1, Math.floor((w - 28) / (tok + 8)));
    const trayRows = Math.ceil(players.length / perRow);
    const trayH = trayRows * (tok + 8) + 16;
    const cell = Math.floor(Math.min((h - trayH - 56) / R, (w - panelW - 40) / Cc, 96));
    const planW = cell * Cc; const planH = cell * R;
    const x0 = Math.max(18, (w - panelW - planW) / 2); const y0 = 26;
    geo = { cell, x0, y0, planW, planH, tx: 14, ty: y0 + planH + 34, tw: w - 28, th: trayH, perRow, tok, w, h, panelW, S };
    plan.style.cssText = `position:absolute;left:${x0}px;top:${y0}px;width:${planW}px;height:${planH}px;`;
    for (const [r, c] of chairs) { const el = chairEls.get(`${r},${c}`); const k = cellRect(r, c); el.style.cssText = `position:absolute;left:${k.x - x0 + 3}px;top:${k.y - y0 + 3}px;width:${cell - 6}px;height:${cell - 6}px;`; }
    labels[0].style.display = 'none'; labels[1].style.cssText = `left:${x0}px;top:${y0 - 24}px;`; labels[1].style.display = '';
    labels[2].style.cssText = `left:${x0 + planW / 2 - 28}px;top:${y0 + planH + 2}px;`; labels[2].style.display = '';
    wings.style.cssText = `left:16px;top:${geo.ty - 26}px;`;
    rulePanel.style.cssText = S ? '' : `position:absolute;left:${x0 + planW + 16}px;top:${y0}px;width:${panelW - 6}px;`;
    players.forEach((id) => { kit.resize(`tok:${id}`, tok, tok); });
  }
  function render() {
    if (!geo) return;
    const placed = ctx.state.placed; const sh = shadowCells(placed);
    for (const [r, c] of chairs) { chairEls.get(`${r},${c}`).classList.toggle('shadow', sh.has(`${r},${c}`)); }
    const free = players.filter((id) => !placed[id]);
    players.forEach((id) => {
      const at = placed[id]; const t = kit.get(`tok:${id}`);
      if (at) { const k = chairRect(at[0], at[1]); kit.place(`tok:${id}`, k.x + (k.w - 72) / 2, k.y + (k.h - 72) / 2, { z: 5 }); }
      else { const i = free.indexOf(id); const r = Math.floor(i / geo.perRow); const inRow = Math.min(geo.perRow, free.length - r * geo.perRow); const rw = inRow * 80 - 8; kit.place(`tok:${id}`, geo.tx + (geo.tw - rw) / 2 + (i % geo.perRow) * 80, geo.ty + 4 + r * 80, { z: 5 }); }
      const dim = at && !INSTRUMENTS[id].loud && sh.has(`${at[0]},${at[1]}`);
      t.el.querySelector('.token').classList.toggle('shaded', Boolean(dim));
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
