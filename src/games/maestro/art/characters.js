// The cast, drawn by the figure kit. Standing figures: Audrey (front and back), Maestra Vale, Wren.
// Seated players and the rest are in players.js. Poses are tables of angles plus a face, so a
// pose change moves joints instead of swapping drawings.
import { C } from './palette.js';
import { baton, face, hairBack, hairFront, hand, lighten, shaded, rot } from './figure.js';
import { circle, ellipse, g, path, rect, num } from './svg.js';

const TR = (x, y, deg = 0) => `transform:translate(${num(x)}px,${num(y)}px) rotate(${num(deg)}deg)`;

/** One arm. side -1 is the viewer's left. s: shoulder swing outward (0 hangs), e: elbow bend (same sense). */
function arm({ side, sx, sy, s, e, f = 1, L1, L2, w, sleeve, cuff, trim, skin, prop = '', handScale = 1 }) {
  const sleeveD = (len, w0, w1) => `M${-w0 / 2} 0C${-w0 / 2} ${len * 0.3} ${-w1 / 2 - 1} ${len * 0.7} ${-w1 / 2} ${len}L${w1 / 2} ${len}C${w1 / 2 + 1} ${len * 0.7} ${w0 / 2} ${len * 0.3} ${w0 / 2} 0Z`;
  return g({ style: TR(side * sx, sy, -side * s), class: `arm arm-${side < 0 ? 'l' : 'r'}` },
    circle(0, 0, w / 2 + 1, { fill: sleeve })
    + g({ transform: `scale(1 ${f})` }, shaded(sleeveD(L1, w, w * 0.88), sleeve, { sw: 1.2 })
      + (trim ? path(`M${-w * 0.1} 2L${-w * 0.05} ${L1 - 2}`, { stroke: trim, strokeWidth: 1.6, opacity: 0.9 }) : ''))
    + g({ style: TR(0, L1 * f, -side * e) },
      circle(0, 0, w * 0.44, { fill: sleeve })
      + shaded(sleeveD(L2, w * 0.88, w * 0.78), sleeve, { sw: 1.2 })
      + rect(-w * 0.43, L2 - 7, w * 0.86, 8, { fill: cuff || sleeve, rx: 2 })
      + g({ transform: `translate(0 ${L2 + 4})` }, hand(skin, handScale))
      + g({ transform: `translate(0 ${L2 + 6})` }, prop)));
}

/** A torso for a jacket with shoulders at y=sy. */
function jacket({ sy, hw, hem, hemW, color, collar, lapel, buttons = 4, trim, seamTop = true, shadeKey = 'shade' }) {
  const d = `M${-hw + 4} ${sy + 2}C${-hw - 2} ${sy + 4} ${-hw - 2} ${sy + 14} ${-hw} ${sy + 24}L${-hemW} ${hem}Q0 ${hem + 6} ${hemW} ${hem}L${hw} ${sy + 24}C${hw + 2} ${sy + 14} ${hw + 2} ${sy + 4} ${hw - 4} ${sy + 2}L14 ${sy - 4}L-14 ${sy - 4}Z`;
  let o = shaded(d, color, { shade: shadeKey, sw: 2 });
  // centre opening and buttons
  o += path(`M0 ${sy + 10}L0 ${hem + 4}`, { stroke: lighten(color, -0.45), strokeWidth: 1.6, opacity: 0.8 });
  if (lapel) o += path(`M-12 ${sy - 4}L0 ${sy + 36}L12 ${sy - 4}L${22} ${sy + 4}L${6} ${sy + 52}L${-6} ${sy + 52}L${-22} ${sy + 4}Z`, { fill: lapel, stroke: C.goldDeep, strokeWidth: 0.8 });
  for (let i = 0; i < buttons; i++) {
    const y = sy + 40 + i * ((hem - sy - 66) / Math.max(1, buttons - 1));
    o += circle(7, y, 3.6, { fill: 'url(#gold)', stroke: C.goldDeep, strokeWidth: 0.7 }) + circle(5.9, y - 1, 1, { fill: C.goldHi });
  }
  if (trim) o += path(`M${-hw + 1} ${sy + 24}L${-hemW + 1} ${hem - 1}M${hw - 1} ${sy + 24}L${hemW - 1} ${hem - 1}`, { stroke: trim, strokeWidth: 1.8, opacity: 0.9 });
  if (collar) o += path(`M-15 ${sy - 5}L-3 ${sy + 12}L0 ${sy + 4}L3 ${sy + 12}L15 ${sy - 5}L9 ${sy - 7}L0 ${sy + 2}L-9 ${sy - 7}Z`, { fill: collar, stroke: lighten(collar, -0.3), strokeWidth: 0.8 });
  return o;
}

function shoe(side, x, y, color = '#14110F') {
  // a patent shoe pointing outward and slightly toward us
  const d = side < 0 ? 'M-10 0C-12 14-34 14-36 24C-36 32-8 32 14 30L14 0Z' : 'M10 0C12 14 34 14 36 24C36 32 8 32-14 30L-14 0Z';
  return g({ transform: `translate(${x} ${y})` }, path(d, { fill: color }) + path(d, { fill: 'url(#shade)' })
    + path(side < 0 ? 'M-30 22C-22 18-14 18-6 20' : 'M30 22C22 18 14 18 6 20', { stroke: '#fff', strokeWidth: 1.4, opacity: 0.55, fill: 'none', strokeLinecap: 'round' })
    + path(d, { fill: 'none', stroke: 'url(#rim)', strokeWidth: 1 }));
}

/** A pair of legs. `type` trousers | skirt | leggings. */
function legs({ hipY, endY, w0, w1, gap, color, shoeColor, skirt = null }) {
  const leg = (s) => {
    const x = s * (gap / 2 + w0 / 2);
    const d = `M${x - w0 / 2} ${hipY}L${x - w1 / 2 + s * 1.5} ${endY}L${x + w1 / 2 + s * 1.5} ${endY}L${x + w0 / 2} ${hipY}Z`;
    return shaded(d, color, { sw: 1.2 }) + shoe(s, x + s * 4, endY - 4, shoeColor);
  };
  let o = leg(-1) + leg(1);
  if (skirt) o += shaded(`M${-skirt.w0} ${hipY - 12}L${-skirt.w1} ${skirt.hem}Q0 ${skirt.hem + 8} ${skirt.w1} ${skirt.hem}L${skirt.w0} ${hipY - 12}Z`, skirt.color, { sw: 1.6 });
  return o;
}

export const FACE = {
  idle: { eyes: 'open', mouth: 'smile' }, speaking: { eyes: 'open', mouth: 'talk' }, glad: { eyes: 'open', mouth: 'big', brows: 'up' },
  laughing: { eyes: 'crescent', mouth: 'big' }, thinking: { eyes: 'open', mouth: 'flat', brows: 'think', look: [-3, -3] },
  listening: { eyes: 'closed', mouth: 'smile', brows: 'up' }, hiding: { eyes: 'open', mouth: 'flat', look: [3, 2] },
};

// ---- Audrey, front --------------------------------------------------------------------------
const AUDREY_POSE = {
  idle: { l: [8, -6], r: [10, -14], head: 0, face: 'idle' },
  speaking: { l: [14, -20], r: [10, -14], head: 0, face: 'speaking' },
  glad: { l: [30, -24], r: [52, 112], head: -3, face: 'glad' },
  thinking: { l: [12, -8], r: [26, -138], head: 8, face: 'thinking' },
  listening: { l: [46, 126, 0.55], r: [10, -14], head: 10, face: 'listening' },
  conducting: { l: [66, 70], r: [78, 84], head: -2, face: 'glad' },
  bow: { l: [8, -10], r: [8, -10], head: 0, face: 'idle', bow: true },
  point: { l: [8, -6], r: [94, 0], head: -4, face: 'glad' },
  hear: { l: [30, -20], r: [62, -38], head: 0, face: 'speaking' },
};

export function audreyFront(poseName = 'idle', { cast, scarf = false } = {}) {
  const P = AUDREY_POSE[poseName] || AUDREY_POSE.idle;
  const hair = cast?.hair || '#E2BD5F';
  const sy = 106; const hipY = 236;
  const fc = FACE[P.face];
  const jacketC = C.burgundy;
  const armP = (side, [s, e, f], prop) => arm({ side, sx: 44, sy: sy + 6, s, e, f: f || 1, L1: 64, L2: 56, w: 24, sleeve: jacketC, cuff: C.ivory, trim: C.gold, skin: C.skin, prop, handScale: 0.95 });
  const sq = P.bow ? 'scale(1,.8)' : '';
  const upper = g({ style: `${TR(0, hipY + (P.bow ? 16 : 0), 0)} ${sq}` }, g({ class: 'breath' },
    g({ transform: `translate(0 ${-hipY})` },
      jacket({ sy, hw: 46, hem: hipY + 8, hemW: 40, color: jacketC, collar: C.ivory, buttons: 4, trim: C.gold })
      + path('M-12 98L12 98L10 110L-10 110Z', { fill: C.skinShade })
      + g({ style: `transform-origin:0 98px;${TR(0, P.bow ? 20 : 0, P.head)}${P.bow ? ' scale(1,.82)' : ''}`, class: 'head' }, face({ kind: 'child', ...fc, blink: true }) + hairFront('ponytail', hair))
      + armP(-1, P.l, '') + armP(1, P.r, baton(86)))));
  return `<g class="fig audrey pose-${poseName}">`
    + g({ class: 'shadow-wrap' }, '')
    + hairBack('ponytail', hair)
    + legs({ hipY: hipY - 6, endY: 398, w0: 34, w1: 28, gap: 6, color: '#34303A', shoeColor: '#0E0C0E' })
    + upper
    + '</g>';
}

// ---- Maestra Vale ---------------------------------------------------------------------------
const MAESTRA_POSE = {
  idle: { l: [8, -38], r: [8, -38], head: 0, face: 'idle' },
  speaking: { l: [8, -30], r: [34, -76], head: 0, face: 'speaking' },
  glad: { l: [20, -40], r: [30, -64], head: -3, face: 'glad' },
  laughing: { l: [14, -80], r: [22, -84], head: -4, face: 'laughing' },
  thinking: { l: [8, -38], r: [14, -150], head: 6, face: 'thinking' },
  listening: { l: [8, -38], r: [8, -38], head: 9, face: 'listening' },
};
/** Long tapered coat tails: the Deco elongation lives here, not in extra torso. */
function tails() {
  const c = '#15101A';
  return path('M-40 340L-72 470Q-52 458 -34 400Z', { fill: c, stroke: C.champagne, strokeWidth: 1.2 })
    + path('M40 340L72 470Q52 458 34 400Z', { fill: c, stroke: C.champagne, strokeWidth: 1.2 })
    + path('M-40 340L-72 470Q-52 458 -34 400Z', { fill: 'url(#shade)' }) + path('M40 340L72 470Q52 458 34 400Z', { fill: 'url(#shade)' });
}
export function maestra(poseName = 'idle') {
  const P = MAESTRA_POSE[poseName] || MAESTRA_POSE.idle;
  const sy = 124; const hipY = 300; const fc = FACE[P.face];
  const coat = '#15101A';
  const armP = (side, [s, e]) => arm({ side, sx: 56, sy: sy + 8, s, e, L1: 98, L2: 84, w: 28, sleeve: coat, cuff: C.champagne, trim: C.champagne, skin: C.skin, handScale: 0.95 });
  const upper = g({ style: TR(0, hipY, 0) }, g({ class: 'breath' }, g({ transform: `translate(0 ${-hipY})` },
    tails() + jacket({ sy, hw: 58, hem: 384, hemW: 66, color: coat, collar: C.ivory, lapel: C.champagne, buttons: 5, trim: C.champagne })
    + path('M-12 112L12 112L10 128L-10 128Z', { fill: C.skinShade })
    + g({ style: `transform-origin:0 112px;${TR(0, 8, P.head)} scale(1.14)`, class: 'head' },
      g({ transform: 'translate(0 0)' }, hairBack('bob', '#C9C6CF', 'adult')) + face({ kind: 'adult', ...fc, glasses: 'gold', iris: '#5C7C70' }) + hairFront('bob', '#C9C6CF', 'adult'))
    // spectacle chain
    + path('M-34 62C-42 120-20 140 0 142C20 140 42 120 34 62', { fill: 'none', stroke: C.gold, strokeWidth: 1.4, opacity: 0.0 })
    + armP(-1, P.l) + armP(1, P.r))));
  return `<g class="fig maestra pose-${poseName}">`
    + legs({ hipY: 364, endY: 556, w0: 38, w1: 30, gap: 8, color: '#1B1620', shoeColor: '#0E0C0E' })
    + upper
    + '</g>';
}

// ---- Wren -----------------------------------------------------------------------------------
const WREN_POSE = {
  idle: { l: [12, -62], r: [14, -70], head: 6, face: 'idle' },
  hiding: { l: [12, -66], r: [14, -74], head: 4, face: 'hiding' },
  glad: { l: [30, -62], r: [48, -50], head: -3, face: 'glad' },
  thinking: { l: [12, -62], r: [28, -132], head: 8, face: 'thinking' },
  ting: { l: [30, -62], r: [60, -46], head: -2, face: 'glad', ting: true },
  speaking: { l: [12, -62], r: [14, -70], head: 0, face: 'speaking' },
};
export function wren(poseName = 'idle') {
  const P = WREN_POSE[poseName] || WREN_POSE.idle;
  const sy = 106; const hipY = 236; const fc = FACE[P.face];
  const sleeve = '#F1E7D2'; const pin = C.emerald;
  const tri = g({}, path('M-14 24L14 24L0 -4Z', { fill: 'none', stroke: 'url(#steelG)', strokeWidth: 3.2, strokeLinejoin: 'round' }) + path('M-4 -4L-1 -16', { stroke: C.steel, strokeWidth: 1 }));
  const armP = (side, [s, e], prop) => arm({ side, sx: 40, sy: sy + 6, s, e, L1: 60, L2: 52, w: 22, sleeve, cuff: sleeve, skin: C.skin, prop, handScale: 0.9 });
  const upper = g({ style: TR(0, hipY, 0) }, g({ class: 'breath' }, g({ transform: `translate(0 ${-hipY})` },
    // polo neck and pinafore
    jacket({ sy, hw: 40, hem: hipY + 4, hemW: 38, color: sleeve, collar: null, buttons: 0 })
    + path(`M-26 ${sy + 10}L-30 ${sy + 4}L-14 ${sy - 2}L14 ${sy - 2}L30 ${sy + 4}L26 ${sy + 10}L26 ${hipY + 4}L-26 ${hipY + 4}Z`, { fill: pin })
    + path(`M-26 ${sy + 10}L-30 ${sy + 4}L-14 ${sy - 2}L14 ${sy - 2}L30 ${sy + 4}L26 ${sy + 10}L26 ${hipY + 4}L-26 ${hipY + 4}Z`, { fill: 'url(#shade)' })
    + path(`M-14 ${sy - 2}L-18 ${sy + 20}M14 ${sy - 2}L18 ${sy + 20}`, { stroke: C.goldDeep, strokeWidth: 1.2 })
    + circle(-18, sy + 22, 3.2, { fill: 'url(#gold)', stroke: C.goldDeep, strokeWidth: 0.6 }) + circle(18, sy + 22, 3.2, { fill: 'url(#gold)', stroke: C.goldDeep, strokeWidth: 0.6 })
    + path(`M-13 ${sy - 8}C-13 ${sy - 14} 13 ${sy - 14} 13 ${sy - 8}L13 ${sy + 4}L-13 ${sy + 4}Z`, { fill: sleeve, stroke: lighten(sleeve, -0.2), strokeWidth: 0.8 })
    + g({ style: `transform-origin:0 98px;${TR(0, 0, P.head)}`, class: 'head' }, face({ kind: 'child', ...fc, glasses: 'tortoise' }) + hairFront('braid', C.copper))
    // the triangle on a cord
    + path(`M-12 ${sy - 4}L-5 ${sy + 70}M12 ${sy - 4}L5 ${sy + 70}`, { stroke: C.steel, strokeWidth: 1, opacity: 0.8, fill: 'none' })
    + g({ transform: `translate(0 ${sy + 70})` }, tri)
    + armP(-1, P.l, '') + armP(1, P.r, P.ting ? path('M0 0L0 22', { stroke: C.steel, strokeWidth: 2.4 }) : path('M0 0L0 22', { stroke: C.steel, strokeWidth: 2.4 })))));
  return `<g class="fig wren pose-${poseName}">`
    + hairBack('braid', C.copper)
    + legs({ hipY: hipY - 6, endY: 398, w0: 30, w1: 24, gap: 6, color: '#2A2530', shoeColor: '#0E0C0E', skirt: { color: pin, w0: 34, w1: 44, hem: hipY + 90 } })
    + upper
    + (P.ting ? g({ transform: `translate(54 ${hipY - 60})`, class: 'rings' }, [10, 18, 26].map((r, i) => path(`M${r} -${r * 0.6}A${r} ${r} 0 0 1 ${r} ${r * 0.6}`, { fill: 'none', stroke: C.goldHi, strokeWidth: 2, opacity: 0.8 - i * 0.2, strokeLinecap: 'round' })).join('')) : '')
    + '</g>';
}

export { shoe, legs, jacket, arm, TR };
