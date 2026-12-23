// The figure kit (DESIGN.md 6.5). A figure is a group of named parts with joints at fixed
// points, so a pose is a set of angles and a face, not redrawn art. Shading is the base tone,
// a soft shade gradient and a gold rim on the top-left edges (recipe 11).
import { C } from './palette.js';
import { circle, ellipse, g, path, num } from './svg.js';

export const INK = '#3A2218';      // face lines
export const MOUTH = '#B5604E';
export const EYE = '#33200F';

/** A shape with its shade and rim. */
export function shaded(d, fill, { rim = true, shade = 'shade', sw = 1.6, extra = {} } = {}) {
  return path(d, { fill, ...extra })
    + (shade ? path(d, { fill: `url(#${shade})` }) : '')
    + (rim ? path(d, { fill: 'none', stroke: 'url(#rim)', strokeWidth: sw, strokeLinejoin: 'round' }) : '');
}

const rot = (deg, x = 0, y = 0) => `transform:translate(${num(x)}px,${num(y)}px) rotate(${num(deg)}deg)`;

// ---- faces ---------------------------------------------------------------------------------
const HEAD = {
  child: 'M-47 52C-47 20-27 3 0 3C27 3 47 20 47 52C47 78 29 97 0 97C-29 97-47 78-47 52Z',
  adult: 'M-39 46C-39 16-22 0 0 0C22 0 39 16 39 46C39 74 22 100 0 100C-22 100-39 74-39 46Z',
  big: 'M-44 46C-44 14-24 0 0 0C24 0 44 14 44 46C44 76 26 100 0 100C-26 100-44 76-44 46Z',
};

/**
 * The face: head shape, ears, eyes, brows, nose, mouth, cheeks. `cy` shifts the whole head.
 * eyes: open | closed | crescent | up | side. mouth: smile | big | o | flat | talk.
 */
export function face({ kind = 'child', skin = C.skin, eyes = 'open', mouth = 'smile', brows = 'soft', look = [0, 0], glasses = null, k = 1, blink = true, iris = '#46321F' } = {}) {   // a dark warm iris for everyone: no colour is claimed for a real child
  const ey = kind === 'child' ? 57 : 52; const ex = kind === 'child' ? 18 : 15; const er = kind === 'child' ? 6.8 : 5.4;
  const my = kind === 'child' ? 80 : 77; const ny = kind === 'child' ? 70 : 66;
  const earX = kind === 'child' ? 47 : 39;
  let o = '';
  // ears
  for (const s of [-1, 1]) o += ellipse(s * earX, ey + 6, 7, 10, { fill: skin }) + ellipse(s * (earX - 0.5), ey + 7, 3.2, 5.5, { fill: C.skinShade, opacity: 0.55 });
  o += shaded(HEAD[kind === 'adult' ? 'adult' : kind], skin, { shade: 'shadeSoft', sw: 1.8 });
  // cheeks
  const cheek = kind === 'child' ? 30 : 25;
  for (const s of [-1, 1]) o += ellipse(s * cheek, ny + 8, kind === 'child' ? 10 : 8, 6.5, { fill: C.blush, opacity: 0.42 });
  // eyes
  const eye = (s) => {
    const x = s * ex + look[0]; const y = ey + look[1];
    if (eyes === 'closed') return path(`M${num(x - er)} ${num(y)}Q${num(x)} ${num(y + er * 0.8)} ${num(x + er)} ${num(y)}`, { fill: 'none', stroke: INK, strokeWidth: 2.4, strokeLinecap: 'round' });
    if (eyes === 'crescent') return path(`M${num(x - er)} ${num(y + 2)}Q${num(x)} ${num(y - er * 1.2)} ${num(x + er)} ${num(y + 2)}`, { fill: 'none', stroke: INK, strokeWidth: 2.6, strokeLinecap: 'round' });
    return g({ class: blink ? 'eye' : '' }, circle(x, y, er + 0.6, { fill: '#FFFDF6', stroke: INK, strokeWidth: 0.8 }) + circle(x + look[0] * 0.1, y, er * 0.8, { fill: iris }) + circle(x + look[0] * 0.1, y, er * 0.44, { fill: EYE }) + circle(x + er * 0.28, y - er * 0.32, er * 0.3, { fill: '#fff' }) + circle(x - er * 0.3, y + er * 0.34, er * 0.15, { fill: '#fff', opacity: 0.75 })
      + path(`M${num(x - er - 1)} ${num(y - er * 0.45)}Q${num(x)} ${num(y - er * 1.5)} ${num(x + er + 1)} ${num(y - er * 0.45)}`, { fill: 'none', stroke: INK, strokeWidth: 1.4, opacity: 0.55 }));
  };
  o += eye(-1) + eye(1);
  // brows
  const by = ey - er - 7;
  const brow = (s) => {
    const x = s * ex + look[0] * 0.5;
    let lift = 0; let tilt = 0;
    if (brows === 'up') lift = -3; if (brows === 'think' && s === 1) { lift = -4; tilt = -2; }
    if (brows === 'think' && s === -1) { lift = 0; tilt = 1; }
    return path(`M${num(x - 8)} ${num(by + lift + tilt + 1.5)}Q${num(x)} ${num(by + lift - 3)} ${num(x + 8)} ${num(by + lift - tilt + 1)}`, { fill: 'none', stroke: skin === C.skin ? '#7A5A3C' : INK, strokeWidth: 2.2, strokeLinecap: 'round', opacity: 0.8 });
  };
  o += brow(-1) + brow(1);
  // nose
  o += path(`M-3 ${ny}Q0 ${ny + 4.5} 3 ${ny}`, { fill: 'none', stroke: '#B8806A', strokeWidth: 1.8, strokeLinecap: 'round', opacity: 0.8 });
  // mouth
  const mw = kind === 'child' ? 10 : 9;
  if (mouth === 'big') o += path(`M${-mw - 2} ${my - 1}Q0 ${my + 17} ${mw + 2} ${my - 1}Q0 ${my + 3} ${-mw - 2} ${my - 1}Z`, { fill: '#8C2F36', stroke: INK, strokeWidth: 1.6, strokeLinejoin: 'round' }) + path(`M${-mw + 2} ${my + 2.5}Q0 ${my + 9} ${mw - 2} ${my + 2.5}Q0 ${my + 4.5} ${-mw + 2} ${my + 2.5}Z`, { fill: '#F2F0EA' }) + path(`M-6 ${my + 10.5}Q0 ${my + 7} 6 ${my + 10.5}Q0 ${my + 13} -6 ${my + 10.5}Z`, { fill: '#D96E6A' });
  else if (mouth === 'o') o += ellipse(0, my + 2, 4.5, 5.5, { fill: '#8C2F36', stroke: INK, strokeWidth: 1.5 });
  else if (mouth === 'talk') o += path(`M${-mw + 1} ${my}Q0 ${my + 12} ${mw - 1} ${my}Q0 ${my + 3} ${-mw + 1} ${my}Z`, { fill: '#8C2F36', stroke: INK, strokeWidth: 1.5, strokeLinejoin: 'round' });
  else if (mouth === 'flat') o += path(`M${-mw + 2} ${my + 1}Q0 ${my + 3} ${mw - 2} ${my + 1}`, { fill: 'none', stroke: MOUTH, strokeWidth: 2.4, strokeLinecap: 'round' });
  else o += path(`M${-mw} ${my}Q0 ${my + 10} ${mw} ${my}`, { fill: 'none', stroke: MOUTH, strokeWidth: 2.6, strokeLinecap: 'round' });
  // glasses
  if (glasses === 'gold') for (const s of [-1, 1]) o += circle(s * ex, ey, er + 6.5, { fill: '#fff', fillOpacity: 0.1, stroke: 'url(#gold)', strokeWidth: 2 }) ;
  if (glasses === 'gold') o += path(`M${-ex + er + 6.5} ${ey - 1}Q0 ${ey - 5} ${ex - er - 6.5} ${ey - 1}`, { fill: 'none', stroke: 'url(#gold)', strokeWidth: 1.8 }) + path(`M${-ex - er - 6} ${ey}L${-earX} ${ey - 2}M${ex + er + 6} ${ey}L${earX} ${ey - 2}`, { stroke: C.gold, strokeWidth: 1.5 });
  if (glasses === 'tortoise') for (const s of [-1, 1]) o += circle(s * ex, ey, er + 5.5, { fill: '#fff', fillOpacity: 0.08, stroke: '#6A3A1A', strokeWidth: 2.6 });
  if (glasses === 'tortoise') o += path(`M${-ex + er + 5.5} ${ey}Q0 ${ey - 4} ${ex - er - 5.5} ${ey}`, { fill: 'none', stroke: '#6A3A1A', strokeWidth: 2 });
  return o;
}

// ---- hair ----------------------------------------------------------------------------------
const lighten = (hex, amt) => {
  const n = parseInt(hex.slice(1), 16); const r = (n >> 16) & 255; const gg = (n >> 8) & 255; const b = n & 255;
  const f = (v) => Math.max(0, Math.min(255, Math.round(v + (255 - v) * amt)));
  const d = (v) => Math.max(0, Math.min(255, Math.round(v * (1 + amt))));
  const h = (v) => v.toString(16).padStart(2, '0');
  return amt >= 0 ? `#${h(f(r))}${h(f(gg))}${h(f(b))}` : `#${h(d(r))}${h(d(gg))}${h(d(b))}`;
};
export { lighten };

/** Hair that sits behind the head: ponytail, long hair, braid, bun. `tailClass` lets CSS swing it. */
export function hairBack(style, color, kind = 'child') {
  const hi = lighten(color, 0.28); const lo = lighten(color, -0.28);
  const s = kind === 'child' ? 1 : 0.86;
  if (style === 'ponytail') {
    // a high ponytail on the viewer's left, tied at the crown, falling behind the shoulder
    return g({ class: 'tail', style: 'transform-origin:-27px 8px' },
      shaded('M-30 4C-58 -2-84 18-82 56C-80 96-92 126-78 160C-70 178-52 176-50 160C-46 128-58 92-54 62C-52 40-40 22-26 18Z', color, { shade: 'shade' })
      + path('M-62 36C-72 66-70 100-68 128M-52 48C-58 80-56 110-58 140', { fill: 'none', stroke: hi, strokeWidth: 3, strokeLinecap: 'round', opacity: 0.8 })
      + path('M-76 100C-78 126-74 150-66 168', { fill: 'none', stroke: lo, strokeWidth: 3, strokeLinecap: 'round', opacity: 0.6 }));
  }
  if (style === 'long') {
    return shaded('M-52 40C-56 8-30-6 0-6C30-6 56 8 52 40C60 90 62 130 56 166C40 176 22 168 14 150L-14 150C-22 168-40 176-56 166C-62 130-60 90-52 40Z', color, { shade: 'shade' })
      + path('M-44 60C-48 100-48 130-44 152M44 60C48 100 48 130 44 152', { fill: 'none', stroke: hi, strokeWidth: 3, opacity: 0.55, strokeLinecap: 'round' });
  }
  if (style === 'braid') {
    const seg = (y, w, i) => ellipse(0, y, w, 13, { fill: i % 2 ? color : lo, stroke: lo, strokeWidth: 1 });
    return g({ class: 'tail', style: 'transform-origin:-4px 90px' },
      path('M-48 36C-52 6-26-4 0-4C26-4 50 6 48 36C50 60 46 80 38 92L-38 92C-46 80-50 60-48 36Z', { fill: color })
      + g({ transform: 'translate(-34 104)' }, [0, 1, 2, 3, 4, 5, 6, 7].map((i) => seg(i * 17, 12 - i * 0.5, i)).join('')
        + path('M-8 128C-4 142 4 142 8 128', { fill: color })
        + path('M-14 -4L14 -4L10 8L-10 8Z', { fill: C.emerald, stroke: C.emeraldDeep, strokeWidth: 1 }) + path('M-14 124L-24 142L-4 134L4 134L24 142L14 124Z', { fill: C.emeraldHi, stroke: C.emeraldDeep, strokeWidth: 1 })));
  }
  if (style === 'bun') {
    return circle(0, -10, 24 * s, { fill: color }) + circle(0, -10, 24 * s, { fill: 'url(#shade)' }) + path('M-14 -22Q0 -34 14 -22', { fill: 'none', stroke: hi, strokeWidth: 3, strokeLinecap: 'round', opacity: 0.9 });
  }
  if (style === 'bob') {
    return shaded('M-52 36C-58 4-30-8 0-8C30-8 58 4 52 36C58 66 54 88 44 100L-44 100C-54 88-58 66-52 36Z', color, { shade: 'shade' });
  }
  return '';
}

/** Hair over the forehead and crown. */
export function hairFront(style, color, kind = 'child') {
  const hi = lighten(color, 0.3); const lo = lighten(color, -0.3);
  if (style === 'ponytail') {
    return path('M-49 50C-52 14-28-3 0-3C28-3 50 12 48 44C42 30 30 24 14 26C0 28-18 22-30 14C-40 24-46 36-49 50Z', { fill: color })
      + path('M-49 50C-52 14-28-3 0-3C28-3 50 12 48 44C42 30 30 24 14 26C0 28-18 22-30 14C-40 24-46 36-49 50Z', { fill: 'url(#shade)' })
      + path('M-36 8C-24-1-8-4 6-4M10 22C22 24 34 28 42 38', { fill: 'none', stroke: hi, strokeWidth: 2.6, strokeLinecap: 'round', opacity: 0.85 })
      + path('M-49 50C-52 14-28-3 0-3C28-3 50 12 48 44', { fill: 'none', stroke: 'url(#rim)', strokeWidth: 1.6 })
      // the burgundy ribbon bow at the tie
      + g({ class: 'ribbon' }, path('M-27 2C-44-8-48 10-36 14C-30 12-28 8-27 2Z M-27 2C-14-8-6 8-20 12C-26 10-27 6-27 2Z', { fill: C.burgundy, stroke: C.burgundyDeep, strokeWidth: 1.2 }) + circle(-27, 3, 4, { fill: C.burgundyHi, stroke: C.burgundyDeep, strokeWidth: 1 }));
  }
  if (style === 'braid') {
    return path('M-48 48C-52 12-26-3 0-3C26-3 52 12 48 48C42 32 30 26 12 26C-6 24-22 26-34 14C-42 24-46 36-48 48Z', { fill: color })
      + path('M-48 48C-52 12-26-3 0-3C26-3 52 12 48 48C42 32 30 26 12 26C-6 24-22 26-34 14C-42 24-46 36-48 48Z', { fill: 'url(#shade)' })
      + path('M-30 8C-16-2 2-4 18-2', { fill: 'none', stroke: hi, strokeWidth: 2.6, strokeLinecap: 'round', opacity: 0.8 })
      + path('M-48 48C-52 12-26-3 0-3C26-3 52 12 48 48', { fill: 'none', stroke: 'url(#rim)', strokeWidth: 1.6 });
  }
  if (style === 'long') {
    return path('M-49 52C-54 12-28-4 0-4C28-4 54 12 49 52C44 34 28 22 4 22C-10 24-32 28-49 52Z', { fill: color })
      + path('M-49 52C-54 12-28-4 0-4C28-4 54 12 49 52C44 34 28 22 4 22C-10 24-32 28-49 52Z', { fill: 'url(#shade)' })
      + path('M-30 6C-14-2 8-4 24 2', { fill: 'none', stroke: hi, strokeWidth: 2.6, strokeLinecap: 'round', opacity: 0.8 })
      + path('M-49 52C-54 12-28-4 0-4C28-4 54 12 49 52', { fill: 'none', stroke: 'url(#rim)', strokeWidth: 1.6 });
  }
  if (style === 'bun') {
    return path('M-47 48C-50 10-26-5 0-5C26-5 50 10 47 48C40 28 24 22 0 22C-24 22-40 28-47 48Z', { fill: color }) + path('M-47 48C-50 10-26-5 0-5C26-5 50 10 47 48C40 28 24 22 0 22C-24 22-40 28-47 48Z', { fill: 'url(#shade)' })
      + path('M-26 6C-10-2 12-2 26 6', { fill: 'none', stroke: hi, strokeWidth: 2.6, strokeLinecap: 'round', opacity: 0.8 });
  }
  if (style === 'short') {
    return path(kind === 'child' ? 'M-48 46C-52 10-26-6 0-6C26-6 52 10 48 46C42 30 30 20 10 18C-8 20-20 14-30 8C-40 18-46 30-48 46Z' : 'M-40 40C-44 8-22-6 0-6C22-6 44 8 40 40C35 26 24 16 6 14C-10 16-20 10-26 6C-34 14-38 26-40 40Z', { fill: color })
      + path(kind === 'child' ? 'M-48 46C-52 10-26-6 0-6C26-6 52 10 48 46C42 30 30 20 10 18C-8 20-20 14-30 8C-40 18-46 30-48 46Z' : 'M-40 40C-44 8-22-6 0-6C22-6 44 8 40 40C35 26 24 16 6 14C-10 16-20 10-26 6C-34 14-38 26-40 40Z', { fill: 'url(#shade)' })
      + path('M-22 4C-8-3 10-3 22 4', { fill: 'none', stroke: hi, strokeWidth: 2.4, strokeLinecap: 'round', opacity: 0.8 });
  }
  if (style === 'swept') {
    return path('M-48 46C-52 8-24-8 6-8C30-8 52 8 48 46C46 30 36 22 20 22C0 20-24 24-34 34C-38 40-44 40-48 46Z', { fill: color }) + path('M-48 46C-52 8-24-8 6-8C30-8 52 8 48 46C46 30 36 22 20 22C0 20-24 24-34 34C-38 40-44 40-48 46Z', { fill: 'url(#shade)' })
      + path('M-30 4C-12-4 16-4 32 6', { fill: 'none', stroke: hi, strokeWidth: 2.6, strokeLinecap: 'round', opacity: 0.8 });
  }
  if (style === 'bob') {
    return path('M-46 48C-54 8-26-8 0-8C26-8 54 8 46 48C40 30 26 22 6 18C-12 22-26 24-34 22C-40 28-44 38-46 48Z', { fill: color }) + path('M-46 48C-54 8-26-8 0-8C26-8 54 8 46 48C40 30 26 22 6 18C-12 22-26 24-34 22C-40 28-44 38-46 48Z', { fill: 'url(#shade)' })
      + path('M-30 4C-12-4 14-4 30 4M-22 12C-10 8 6 8 18 12', { fill: 'none', stroke: hi, strokeWidth: 2.2, strokeLinecap: 'round', opacity: 0.8 })
      // champagne comb
      + path('M24 6L40 18M28 4L44 16M32 2L48 14', { stroke: C.champagne, strokeWidth: 2.2, strokeLinecap: 'round' });
  }
  if (style === 'bald') {
    // grey hair at the sides only
    return path('M-39 40C-44 20-38 6-30 8C-34 22-34 32-36 44ZM39 40C44 20 38 6 30 8C34 22 34 32 36 44Z', { fill: color });
  }
  return '';
}

// ---- hands ---------------------------------------------------------------------------------
/** A hand pointing down (+y) from (0,0): a palm, four separate fingers that fan a little, and a thumb. */
export function hand(skin = C.skin, s = 1) {
  const fx = [-5.6, -1.9, 1.9, 5.6]; const fl = [20, 24, 25, 21];
  const fingers = fx.map((x, i) => path(`M${x} 12L${num(x * 1.22)} ${fl[i]}`, { stroke: C.skinShade, strokeWidth: 4.9, strokeLinecap: 'round' })
    + path(`M${x} 12L${num(x * 1.22)} ${fl[i]}`, { stroke: skin, strokeWidth: 3.8, strokeLinecap: 'round' })).join('');
  return g({ transform: `scale(${s})` }, path('M7 2C14 5 16 12 11 16', { stroke: C.skinShade, strokeWidth: 5.2, strokeLinecap: 'round', fill: 'none' })
    + path('M7 2C14 5 16 12 11 16', { stroke: skin, strokeWidth: 4.1, strokeLinecap: 'round', fill: 'none' })
    + fingers
    + shaded('M-8 -2C-10 8-8 15-3 17H3C8 15 10 8 8 -2Z', skin, { shade: 'shadeSoft', rim: false })
    + path('M-3 13Q0 15 3 13', { fill: 'none', stroke: C.skinShade, strokeWidth: 0.9, opacity: 0.6 }));
}

/** The baton in a hand: along +y of the forearm, past the hand. */
export function baton(len = 82) {
  return g({ class: 'baton' }, path(`M-1.6 4L1.6 4L1 ${len}L-1 ${len}Z`, { fill: C.ivory, stroke: C.ivoryDim, strokeWidth: 0.5 })
    + path(`M-1.1 ${len - 7}L1.1 ${len - 7}L0.9 ${len}L-0.9 ${len}Z`, { fill: 'url(#gold)' })
    + path('M-5 -2C-6 8 -4 14 0 14C4 14 6 8 5 -2Z', { fill: C.ivory, stroke: C.ivoryDim, strokeWidth: 0.5 }));
}

export { rot };
