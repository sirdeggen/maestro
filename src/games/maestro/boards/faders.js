// P07 and P14: one brass fader per player, six notches from pp to ff. A spotlight hangs over the soloist and shines
// as far as its level beats the loudest other; a chandelier sways and tinkles when a phrase is over its budget.
import { INSTRUMENTS, DYNAMICS, eff } from '../music/theory.js';
import { LABELS } from '../story/script.js';
import { phraseIssues, phraseSum, spotlight } from '../puzzles/check.js';
import { instrumentSvg } from '../art/instruments.js';
import { plate, lamp } from '../art/ui.js';
import { NAMES, toViewport } from './parts.js';

const MARKS = DYNAMICS.map((d) => d.mark);

export function createBoard(ctx, extras) {
  const { puzzle: p, table, synth } = ctx;
  const phrases = p.data.phrases;
  const multi = phrases.length > 1;
  let geo = null; let units = [];
  const root = document.createElement('div'); root.className = 'faders'; table.appendChild(root);
  const tabs = document.createElement('div'); tabs.className = 'ftabs';
  const tabBtns = phrases.map((ph, i) => { const b = plate({ label: LABELS.faders.phrase(i + 1), icon: null, id: `phrase:${i}`, onPress: () => ctx.commit({ tab: i }) }); const l = lamp(false, 16); b.prepend(l); b._lamp = l; tabs.appendChild(b); return b; });
  if (multi) root.appendChild(tabs);
  const chand = document.createElement('div'); chand.className = 'chandelier'; chand.innerHTML = `<svg viewBox="0 0 120 90" aria-hidden="true"><path d="M60 0V16M20 44H100M30 44C30 70 90 70 90 44" fill="none" stroke="url(#gold)" stroke-width="4"/>${[26, 48, 70, 92].map((x) => `<path d="M${x} 44V56" stroke="#C9A24B" stroke-width="3"/><circle cx="${x}" cy="62" r="7" class="bulb" fill="#2A1A12" stroke="#C9A24B" stroke-width="2"/>`).join('')}<path d="M60 70V84" stroke="#C9A24B" stroke-width="3"/><path d="M50 84L60 70L70 84Z" fill="url(#gold)"/></svg><span>${LABELS.faders.chandelier}</span>`;
  root.appendChild(chand);
  const stage = document.createElement('div'); stage.className = 'funits'; root.appendChild(stage);
  const hear = plate({ label: LABELS.faders.hear, icon: 'hear', id: 'hear-it', onPress: () => { const lv = ctx.state.levels[ctx.state.phrase]; synth.phrase(phrases[ctx.state.phrase], lv); ctx.reaction('listen'); } });
  extras.appendChild(hear);
  const arrow = document.createElement('div'); arrow.className = 'jumparrow'; arrow.hidden = true; arrow.textContent = '»'; if (multi) root.appendChild(arrow);

  function build() {
    stage.innerHTML = ''; units = [];
    const ph = phrases[ctx.state.phrase]; const ids = [ph.solo, ...ph.others];
    // the faders spread over the whole table, each in a column as wide as the room allows for this phrase's players
    const gap = geo.mode === 'S' ? 4 : 16;
    root.style.setProperty('--fcol', `${Math.max(geo.mode === 'S' ? 60 : 110, Math.min(210, Math.floor((geo.w - 28 - (ids.length - 1) * gap) / ids.length)))}px`);
    ids.forEach((id, k) => {
      const u = document.createElement('div'); u.className = `funit${id === ph.solo ? ' solo' : ''}`; u.dataset.id = `fader:${id}`;
      u.innerHTML = `${id === ph.solo ? `<div class="spot"><i class="beam"></i><i class="lampbulb"></i><b>${LABELS.faders.tune}</b></div>` : '<div class="spot none"></div>'}<div class="ficon">${instrumentSvg(id, { size: 52 })}<span>${NAMES[id]}</span></div><div class="track" role="slider" tabindex="0" aria-label="${NAMES[id]} volume" aria-valuemin="1" aria-valuemax="6"><div class="rail"></div>${MARKS.map((m, i) => `<div class="notch" aria-hidden="true" data-id="notch:${id}:${i + 1}" data-l="${i + 1}"><i></i><b>${m}</b></div>`).join('')}<div class="handle" data-id="handle:${id}"></div></div><div class="readout"></div>`;
      stage.appendChild(u);
      const track = u.querySelector('.track');
      const setFromY = (e) => { const r = track.getBoundingClientRect(); const pad = 32; const f = 1 - (e.clientY - r.top - pad) / Math.max(1, r.height - 2 * pad); const level = Math.max(1, Math.min(6, Math.round(f * 5) + 1)); if (level !== ctx.state.levels[ctx.state.phrase][id]) { ctx.commit({ phrase: ctx.state.phrase, id, level }); synth.ui('pick'); } };
      let drag = false;
      track.addEventListener('pointerdown', (e) => { e.preventDefault(); drag = true; try { track.setPointerCapture(e.pointerId); } catch { /* mouse */ } setFromY(e); });
      track.addEventListener('pointermove', (e) => { if (drag) setFromY(e); });
      const end = () => { drag = false; };
      track.addEventListener('pointerup', end); track.addEventListener('pointercancel', end);
      track.addEventListener('keydown', (e) => { const d = e.key === 'ArrowUp' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; e.preventDefault(); const lv = ctx.state.levels[ctx.state.phrase][id]; const nl = Math.max(1, Math.min(6, lv + d)); if (nl !== lv) ctx.commit({ id, level: nl }); });
      units.push({ id, el: u, track, handle: u.querySelector('.handle'), readout: u.querySelector('.readout'), spot: u.querySelector('.spot') });
    });
    for (const u of units) positionHandle(u);
  }
  function positionHandle(u) {
    const lv = ctx.state.levels[ctx.state.phrase][u.id]; const h = u.track.clientHeight; const pad = 32;
    const y = pad + (1 - (lv - 1) / 5) * (h - 2 * pad);
    u.handle.style.transform = `translate(-50%, ${y - 32}px)`;
    u.readout.textContent = MARKS[lv - 1]; u.track.setAttribute('aria-valuenow', String(lv)); u.track.setAttribute('aria-valuetext', `${DYNAMICS[lv - 1].word}`);
    u.el.querySelectorAll('.notch').forEach((n) => n.classList.toggle('on', Number(n.dataset.l) === lv));
  }
  function layout(w, h, mode) {
    geo = { w, h, mode };
    // on a phone the tabs are numbers (the full words stay as their accessible names)
    tabBtns.forEach((b, i) => { const l = b.querySelector('.plate-label'); if (l) l.textContent = mode === 'S' ? String(i + 1) : LABELS.faders.phrase(i + 1); b.setAttribute('aria-label', LABELS.faders.phrase(i + 1)); });
    root.style.cssText = `position:absolute;inset:0;display:grid;grid-template-rows:${multi ? 'auto ' : ''}1fr;`;
    const gap = mode === 'S' ? 4 : 16;
    stage.style.cssText = `display:flex;gap:${gap}px;justify-content:center;padding:8px 10px 6px;min-height:0;`;
    build();
  }
  let sway = false;
  function render() {
    if (!geo) return;
    const st = ctx.state; const ph = phrases[st.phrase];
    if (!units.length || units[0].el.dataset.phrase !== String(st.phrase)) { build(); for (const u of units) u.el.dataset.phrase = String(st.phrase); }
    for (const u of units) positionHandle(u);
    const lv = st.levels[st.phrase];
    const spot = spotlight(ph, lv, p.data.margin || 1);
    const su = units.find((u) => u.id === ph.solo);
    if (su) { su.spot.style.setProperty('--b', String(spot)); su.el.classList.toggle('heard', !phraseIssues(ph, lv, p.data).some((m) => /hidden/.test(m))); }
    // chandelier: sum against the budget
    if (p.data.budget) {
      const sum = phraseSum(ph, lv); const over = sum > p.data.budget[st.phrase];
      chand.hidden = false; chand.classList.toggle('sway', over); chand.querySelectorAll('.bulb').forEach((b, i) => b.setAttribute('fill', sum > (i + 1) * (p.data.budget[st.phrase] / 4) ? (over ? '#E3C27A' : '#FFF0C0') : '#2A1A12'));
      if (over && !sway) { sway = true; synth.ui('tick'); } else if (!over) sway = false;
    } else chand.hidden = true;
    if (multi) {
      tabBtns.forEach((b, i) => { b.classList.toggle('sel', i === st.phrase); b._lamp.classList.toggle('on', !phraseIssues(phrases[i], st.levels[i], p.data).length && (!p.data.budget || phraseSum(phrases[i], st.levels[i]) <= p.data.budget[i])); });
      // a player jumping more than two steps between phrases
      const prev = st.phrase > 0 ? st.levels[st.phrase - 1] : null; let jump = false;
      if (prev) for (const id of Object.keys(lv)) if (prev[id] != null && Math.abs(prev[id] - lv[id]) > (p.data.smooth ?? 9)) jump = true;
      arrow.hidden = !jump;
    }
  }
  return {
    layout, render,
    hintRects(move) { const u = units.find((x) => x.id === move.id); const n = u?.el.querySelector(`[data-l="${move.level}"]`); if (!u) return { places: [], pieces: [] };
      const tb = table.getBoundingClientRect(); const r = (n || u.el).getBoundingClientRect(); const ur = u.el.getBoundingClientRect();
      return { pieces: [{ x: ur.left - tb.left, y: ur.top - tb.top, w: ur.width, h: ur.height }], places: [{ x: r.left - tb.left, y: r.top - tb.top, w: r.width, h: r.height }] }; },
    hintSound(move) { const lv = { ...ctx.state.levels[ctx.state.phrase], [move.id]: move.level }; synth.phrase(phrases[ctx.state.phrase], lv); },
    action(move) {
      const st = ctx.state;
      if (move.phrase !== st.phrase) { const b = tabBtns[move.phrase]; const r = b.getBoundingClientRect(); return { kind: 'tap', label: `phrase ${move.phrase + 1}`, at: { x: r.x + r.width / 2, y: r.y + r.height / 2 }, then: { tab: move.phrase } }; }
      const u = units.find((x) => x.id === move.id); const n = u?.el.querySelector(`[data-l="${move.level}"]`); if (!n) return null; const r = n.getBoundingClientRect();
      return { kind: 'tap', label: `${move.id} to ${MARKS[move.level - 1]}`, at: { x: r.x + r.width / 2, y: r.y + r.height / 2 } };
    },
    rect(name) { return table.querySelector(`[data-id="${name}"]`)?.getBoundingClientRect() || null; },
    destroy() {},
  };
}
