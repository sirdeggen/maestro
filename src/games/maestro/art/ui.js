// Buttons, plates and icons: the one plate shape (chamfered, velvet, double gold keyline), the
// brass Home ring, lamps. Plates use a nine-slice border image so any size keeps its corners.
import { C } from './palette.js';
import { chamfer, g, path, circle, rect, line, ellipse } from './svg.js';
import { bindPress } from '../../../press.js';

const enc = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
const FAN = (x, y, sx, sy) => `<g transform="translate(${x} ${y}) scale(${sx} ${sy})"><path d="M0 0H15A15 15 0 0 1 0 15Z" fill="#E3C27A"/><path d="M0 0H9A9 9 0 0 1 0 9Z" fill="#5E4514"/></g>`;

function plateSvg(fill, { stroke = '#C9A24B', keyline = '#E3C27A', fans = true } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 90"><defs><linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${fill[0]}"/><stop offset="1" stop-color="${fill[1]}"/></linearGradient><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF0C0"/><stop offset=".5" stop-color="${stroke}"/><stop offset="1" stop-color="#8A6A24"/></linearGradient></defs>`
    + `<path d="${chamfer(3, 3, 84, 84, 13)}" fill="url(#f)" stroke="url(#g)" stroke-width="3.2"/>`
    + `<path d="${chamfer(10, 10, 70, 70, 8)}" fill="none" stroke="${keyline}" stroke-width="1.6" opacity=".95"/>`
    + `<path d="M4 4L86 4" stroke="#fff" stroke-opacity=".14" stroke-width="10"/>`
    + (fans ? FAN(12, 12, 0.7, 0.7) + FAN(78, 12, -0.7, 0.7) : '') + `</svg>`;
}
export const PLATES = {
  burgundy: enc(plateSvg(['#7A1830', '#4A0E1C'])),
  emerald: enc(plateSvg(['#14876A', '#0A4A39'])),
  ink: enc(plateSvg(['#241B21', '#120D11'])),
  brass: enc(plateSvg(['#4A3A18', '#2E2410'], { stroke: '#FFF0C0' })),
};
export function installPlateStyles(root) {
  for (const [k, v] of Object.entries(PLATES)) root.style.setProperty(`--plate-${k}`, v);
}

// ---- icons: 32x32, champagne line art -------------------------------------------------------
const S = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round' };
const I = (inner) => `<svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true" class="ico">${inner}</svg>`;
export const ICONS = {
  home: I(path('M5 16L16 6L27 16M8 14V26H14V19H18V26H24V14', S)),
  back: I(path('M20 6L10 16L20 26M10 16H28', S)),
  hear: I(path('M5 12H10L17 6V26L10 20H5Z', { ...S, fill: 'currentColor', fillOpacity: 0.25 }) + path('M21 11C24 14 24 18 21 21M24.5 8C29 13 29 19 24.5 24', S)),
  help: I(path('M9 27L12 6H20L23 27Z', S) + path('M16 9L21 4', S) + circle(21, 4, 1.8, { fill: 'currentColor' }) + path('M13 17H19', S)),
  undo: I(path('M10 10L5 15L10 20M5 15H19C25 15 27 19 25 25', S)),
  next: I(path('M5 16H25M17 7L26 16L17 25', S)),
  play: I(path('M10 6L26 16L10 26Z', { ...S, fill: 'currentColor', fillOpacity: 0.3 })),
  stop: I(rect(8, 8, 16, 16, { ...S, rx: 2 })),
  bow: I(path('M16 6C12 6 12 12 16 12C20 12 20 6 16 6Z', S) + path('M16 12V18C16 22 12 24 8 26M16 16L22 24', S)),
  point: I(path('M7 22L25 8M25 8L18 8M25 8L24 15', S) + circle(7, 23, 2.4, { fill: 'currentColor' })),
  'lamp-wren': I(path('M10 10L22 10L25 24H7Z', S) + path('M13 24V28H19V24', S) + path('M16 3V7M8 6L10 9M24 6L22 9', S)),
  'lamp-clarinet': I(path('M14 4H18V22L20 28H12L14 22Z', S) + circle(16, 11, 1.4, { fill: 'currentColor' }) + circle(16, 17, 1.4, { fill: 'currentColor' })),
  ask: I(path('M8 20C8 12 14 6 22 8C26 9 27 14 24 17C21 20 16 18 16 22', S) + circle(16, 27, 1.8, { fill: 'currentColor' })),
  tell: I(path('M5 12H15L25 6V26L15 20H5Z', { ...S, fill: 'currentColor', fillOpacity: 0.25 }) + path('M8 20L10 27', S)),
  scarf: I(path('M8 8C8 4 24 4 24 8V14H8Z', S) + path('M12 14V27L16 24L20 27V14', S)),
  heat: I(path('M8 6V26M14 6V26M20 6V26M26 6V26', S) + path('M5 10H28M5 22H28', S)),
  moon: I(path('M22 6C14 6 8 12 8 19C8 25 13 28 19 27C12 24 13 12 22 6Z', { ...S, fill: 'currentColor', fillOpacity: 0.25 })),
  baton: I(path('M6 26L26 6', S) + circle(27, 5, 2.4, { fill: 'currentColor' })),
  book: I(path('M6 6H15C16 6 16 7 16 7V26C16 26 15 25 14 25H6ZM26 6H17C16 6 16 7 16 7V26C16 26 17 25 18 25H26Z', S)),
  hall: I(path('M4 12L16 4L28 12M7 12V26M13 12V26M19 12V26M25 12V26M4 26H28', S)),
  desk: I(path('M10 24V8L24 5V21', S) + ellipse(8, 24, 4, 3, { ...S }) + ellipse(22, 21, 4, 3, { ...S })),
  grown: I(circle(16, 8, 4, { ...S }) + path('M7 27C7 19 25 19 25 27', S)),
  sound: I(path('M5 12H10L17 6V26L10 20H5Z', S) + path('M21 11C23 14 23 18 21 21', S)),
  'sound-off': I(path('M5 12H10L17 6V26L10 20H5Z', S) + path('M21 11L28 21M28 11L21 21', S)),
  voice: I(path('M16 5C13 5 12 7 12 10V15C12 18 13 20 16 20C19 20 20 18 20 15V10C20 7 19 5 16 5Z', S) + path('M8 14C8 21 12 24 16 24C20 24 24 21 24 14M16 24V28', S)),
  'voice-off': I(path('M16 5C13 5 12 7 12 10V15C12 18 13 20 16 20C19 20 20 18 20 15V10C20 7 19 5 16 5Z', S) + path('M8 14C8 21 12 24 16 24C20 24 24 21 24 14M16 24V28M6 6L26 26', S)),
  close: I(path('M8 8L24 24M24 8L8 24', S)),
  remove: I(path('M8 10H24M12 10V6H20V10M10 10L11 26H21L22 10', S)),
  clear: I(path('M20 5L12 15M10 17L5 27L15 22Z', S) + path('M17 12L24 22', S)),
  keep: I(path('M8 16L14 22L25 9', S)),
  again: I(path('M6 16C6 10 11 6 17 6C22 6 26 10 26 14M26 14L26 7M26 14L19 14', S) + path('M26 18C26 24 21 28 15 28C10 28 6 24 6 20', S)),
  sun: I(circle(16, 18, 5, S) + path('M16 6V9M6 18H9M23 18H26M9 11L11 13M23 11L21 13', S)),
  note: I(path('M12 24V7L24 5V22', S) + ellipse(9, 24, 4, 3, { ...S, fill: 'currentColor', fillOpacity: 0.3 }) + ellipse(21, 22, 4, 3, { ...S, fill: 'currentColor', fillOpacity: 0.3 })),
  star: I(path('M16 4L19 13L28 13L21 19L24 28L16 22L8 28L11 19L4 13L13 13Z', S)),
  lyre: I(path('M9 8C6 16 10 24 16 24C22 24 26 16 23 8', S) + path('M13 8V20M16 8V22M19 8V20', S)),
  fan: I(path('M16 26L4 12A16 16 0 0 1 28 12Z', S) + path('M16 26L10 8M16 26L22 8M16 26V6', S)),
  chevron: I(path('M4 12L16 4L28 12M4 20L16 12L28 20M4 28L16 20L28 28', S)),
  shell: I(path('M16 27C6 22 5 12 10 7C12 5 14 6 16 9C18 6 20 5 22 7C27 12 26 22 16 27Z', S)),
  diamond: I(path('M16 4L27 16L16 28L5 16Z', S)),
};
export const icon = (name) => ICONS[name] || '';

/** A plate button. kind: burgundy | emerald | ink | brass. size: normal (72 high) | main (84 high). */
export function plate({ label, icon: ic = null, kind = 'burgundy', size = 'normal', onPress, id = null, aria = null, wide = false, repeat = false, cls = '' } = {}) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `plate plate-${kind} plate-${size}${wide ? ' plate-wide' : ''} ${cls}`.trim();
  if (id) b.dataset.id = id;
  b.setAttribute('aria-label', aria || label);
  b.innerHTML = `${ic ? `<span class="plate-ico">${icon(ic)}</span>` : ''}<span class="plate-label">${label}</span>`;
  if (onPress) bindPress(b, onPress, { repeat });
  return b;
}

export function homeButton(onHome) {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'home'; b.setAttribute('aria-label', 'Home'); b.dataset.id = 'home';
  b.innerHTML = `<svg viewBox="0 0 72 72" width="100%" height="100%" aria-hidden="true"><circle cx="36" cy="36" r="34" fill="url(#brass)" stroke="#5E4514" stroke-width="1.5"/><circle cx="36" cy="36" r="27" fill="#0B0A0C" stroke="#8A6A24" stroke-width="1.5"/><circle cx="36" cy="36" r="30.5" fill="none" stroke="#FFF0C0" stroke-width=".8" opacity=".7"/><path d="M21 38L36 25L51 38M25 36V50H33V41H39V50H47V36" fill="none" stroke="#E3C27A" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  bindPress(b, () => onHome?.());
  return b;
}

/** A lamp: brass bezel, glass dome. */
export function lamp(on = false, size = 22) {
  const d = document.createElement('span');
  d.className = `lamp${on ? ' on' : ''}`;
  d.style.setProperty('--ls', `${size}px`);
  d.innerHTML = `<i></i>`;
  return d;
}
export { C };
