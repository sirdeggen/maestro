// Pieces many boards share: instrument cards, the table's brass plates, small labels.
import { INSTRUMENTS } from '../music/theory.js';
import { instrumentSvg } from '../art/instruments.js';
import { LABELS } from '../story/script.js';

export const NAMES = Object.fromEntries(Object.entries(INSTRUMENTS).map(([k, v]) => [k, v.name]));

/** An ivory instrument card with a picture and its name. `back` shows the face-down side. */
export function cardHtml(id, { back = false, small = false } = {}) {
  if (back) return `<div class="card-wrap"><div class="card-i back"><svg viewBox="0 0 40 40" class="inst" aria-hidden="true"><path d="M20 4L36 20L20 36L4 20Z" fill="none" stroke="#C9A24B" stroke-width="2.4"/><path d="M20 12L28 20L20 28L12 20Z" fill="#6E1426" stroke="#C9A24B" stroke-width="1.6"/></svg><span class="nm">${LABELS.cardBack}</span></div></div>`;
  return `<div class="card-wrap"><div class="card-i${small ? ' small' : ''}">${instrumentSvg(id, { size: 80 })}<span class="nm" title="${NAMES[id]}">${NAMES[id].replace('French horn', 'Horn')}</span></div></div>`;
}

export const rectOf = (t) => ({ x: t.x, y: t.y, w: t.w, h: t.h });
export const centerOf = (r) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
/** A rect in table coordinates to the viewport. */
export function toViewport(table, r) {
  const b = table.getBoundingClientRect();
  return { x: b.left + r.x, y: b.top + r.y, w: r.w, h: r.h, cx: b.left + r.x + r.w / 2, cy: b.top + r.y + r.h / 2 };
}
export const dragAction = (table, from, to, label = '') => {
  const a = toViewport(table, from); const b = toViewport(table, to);
  return { kind: 'drag', label, from: { x: a.cx, y: a.cy }, to: { x: b.cx, y: b.cy } };
};
export const tapAction = (table, r, label = '') => { const a = toViewport(table, r); return { kind: 'tap', label, at: { x: a.cx, y: a.cy } }; };

/**
 * A brass dial with `values` detents. Tap its right half for the next detent and its left half for the
 * one before; drag sideways to turn it. onChange(index) is called with each new detent.
 */
export function dialEl({ label, values, index = 0, size = 88, onChange, id = '', unset = false, lanternText = null }) {
  const el = document.createElement('div');
  el.className = 'dial'; if (id) el.dataset.id = id;
  el.style.setProperty('--ds', `${size}px`);
  const ticks = values.map((_, i) => { const a = -135 + (270 * i) / (values.length - 1); return `<i style="transform:rotate(${a}deg) translateY(calc(var(--ds) * -0.5 - 7px))"></i>`; }).join('');
  el.innerHTML = `<div class="dlabel">${label}</div><button type="button" class="knob" aria-label="${label}"><div class="ticks">${ticks}</div><div class="cap"><span class="hand"></span></div><span class="arr l">‹</span><span class="arr r">›</span></button><div class="dval"></div><div class="lantern" hidden>${lanternText || ''}</div>`;
  const knob = el.querySelector('.knob'); const val = el.querySelector('.dval');
  let idx = index; let isUnset = unset;
  const paint = () => {
    const a = -135 + (270 * idx) / (values.length - 1);
    el.querySelector('.hand').style.transform = `rotate(${a}deg)`;
    el.querySelectorAll('.ticks i').forEach((t, k) => t.classList.toggle('on', !isUnset && k <= idx));
    val.textContent = isUnset ? '–' : values[idx];
    el.classList.toggle('unset', isUnset);
  };
  paint();
  let down = null;
  knob.addEventListener('pointerdown', (e) => {
    e.preventDefault(); e.stopPropagation();
    try { knob.setPointerCapture(e.pointerId); } catch { /* mouse */ }
    const r = knob.getBoundingClientRect();
    down = { x: e.clientX, right: e.clientX > r.left + r.width / 2, moved: false, at: idx };
  });
  knob.addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - down.x;
    if (Math.abs(dx) > 14) { down.moved = true; const step = Math.round(dx / 22); const ni = Math.max(0, Math.min(values.length - 1, down.at + step)); if (ni !== idx || isUnset) { idx = ni; isUnset = false; paint(); onChange?.(idx); } }
  });
  const up = () => {
    if (!down) return;
    const d = down; down = null;
    if (!d.moved) { isUnset = false; idx = isUnset ? 0 : (idx + (d.right ? 1 : -1) + values.length) % values.length; paint(); onChange?.(idx); }
  };
  knob.addEventListener('pointerup', up); knob.addEventListener('pointercancel', () => { down = null; });
  el.set = (i, un = false) => { idx = i; isUnset = un; paint(); };
  el.setLantern = (on) => { el.querySelector('.lantern').hidden = !on; };
  el.knob = knob;
  return el;
}
