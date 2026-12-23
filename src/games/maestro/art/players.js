// The orchestra, the audience, Audrey from behind, Mr. Brandt, Tick and the chair. Seated players
// share one body; the instrument and the arm angles make each a different picture.
import { C } from './palette.js';
import { CAST } from '../../../cast.js';
import { face, hairBack, hairFront, hand, lighten, shaded, baton } from './figure.js';
import { arm, jacket, shoe, TR, FACE } from './characters.js';
import { instrumentArt, BOW } from './instruments.js';
import { circle, ellipse, g, line, path, rect, num } from './svg.js';

/** Who sits where: cast entry, hair, a tie colour. Brandt, Maestra and Wren are not in cast.js. */
export const PLAYER = {
  violin: { who: 'mia', kind: 'child', tie: C.emeraldHi, lean: -5 },
  cello: { who: 'luke', kind: 'child', tie: C.burgundyHi, lean: 7, wide: 1.06 },
  harp: { who: 'bella', kind: 'child', tie: C.gold, lean: -4 },
  flute: { who: 'olivia', kind: 'child', tie: C.burgundyHi, lean: 3, elbows: 14 },
  clarinet: { who: 'hugh', kind: 'child', tie: C.emeraldHi, lean: -2 },
  horn: { who: 'tristan', kind: 'child', tie: C.gold, lean: 4, wide: 1.1 },
  trumpet: { who: 'brandt', kind: 'adult', tie: C.burgundy, hair: '#9A9AA0', style: 'bald', moustache: true, wide: 1.14, tall: 1.06, lean: 2 },
  timpani: { who: 'daddy', kind: 'adult', tie: C.burgundy, wide: 1.24, lean: -2, tall: 1.1 },
  piano: { who: 'maestra', kind: 'adult', tie: C.champagne, hair: '#C9C6CF', style: 'bob', glasses: 'gold', tall: 1.08, lean: -2 },
  triangle: { who: 'wren', kind: 'child', tie: C.emeraldHi, hair: C.copper, style: 'braid', glasses: 'tortoise' },
};
export const PLAYER_NAME = { violin: 'Mia', cello: 'Luke', harp: 'Bella', flute: 'Olivia', clarinet: 'Hugh', horn: 'Tristan', trumpet: 'Mr. Brandt', timpani: 'Daddy', piano: 'Maestra', triangle: 'Wren' };

// Where the instrument sits on the body and how the arms hold it. [shoulder, elbow, foreshorten]
const HOLD = {
  violin: { art: { x: -112, y: 56, s: 1.12, r: -66 }, rest: { art: { x: -54, y: 204, s: 1.1, r: 0 }, l: [14, -60, 0.7], r: [14, -60, 0.7] }, l: [70, 120, 0.7], r: [46, -20, 0.9], bow: true, bowAt: [-20, 190] },
  cello: { art: { x: -75, y: 126, s: 1.9, r: 0 }, rest: { l: [14, -50, 0.8], r: [14, -50, 0.8] }, l: [22, -36, 0.8], r: [26, -30, 0.9], bow: true, bowAt: [-30, 250], low: true },
  harp: { art: { x: 8, y: 14, s: 2.5, r: 0 }, rest: { l: [14, -50, 0.8], r: [14, -50, 0.8] }, l: [24, -30, 0.8], r: [34, -10, 0.8] },
  flute: { art: { x: -4, y: 54, s: 1.7, r: -4 }, rest: { art: { x: -50, y: 196, s: 1.5, r: -62 }, l: [14, -60, 0.7], r: [14, -60, 0.7] }, l: [30, 142, 0.6], r: [62, 130, 0.6] },
  clarinet: { art: { x: -50, y: 94, s: 1.7, r: 6 }, rest: { art: { x: -64, y: 160, s: 1.5, r: 24 }, l: [14, -60, 0.7], r: [14, -60, 0.7] }, l: [18, 70, 0.55], r: [16, 60, 0.55] },
  horn: { art: { x: -62, y: 140, s: 1.8, r: 0 }, rest: { l: [14, -56, 0.8], r: [14, -56, 0.8] }, l: [38, -66, 0.8], r: [44, -60, 0.8] },
  trumpet: { art: { x: 2, y: 62, s: 1.6, r: -14 }, rest: { art: { x: -50, y: 190, s: 1.4, r: -50 }, l: [14, -60, 0.7], r: [14, -60, 0.7] }, l: [36, 120, 0.6], r: [32, 124, 0.6] },
  timpani: { art: { x: -88, y: 214, s: 1.8, r: 0 }, rest: { l: [14, -30, 0.8], r: [14, -30, 0.8] }, l: [30, 6, 0.9], r: [30, 6, 0.9], mallets: true },
  piano: { art: { x: -134, y: 158, s: 2.7, r: 0 }, rest: { l: [14, -40, 0.8], r: [14, -40, 0.8] }, l: [40, -20, 0.9], r: [40, -20, 0.9], front: true },
  triangle: { art: { x: -88, y: 150, s: 1.2, r: 0 }, rest: { l: [14, -54, 0.8], r: [14, -54, 0.8] }, l: [40, 150, 0.6], r: [48, -30, 0.8], hang: true },
};

export function chair() {
  // origin at the seat's front edge; the back rises behind the player to shoulder height
  return g({ class: 'chair' }, path('M-60 6L-60 -150C-60 -166 -40 -170 -30 -158C-18 -176 18 -176 30 -158C40 -170 60 -166 60 -150L60 6Z', { fill: 'url(#lacquer)', stroke: 'url(#gold)', strokeWidth: 3.4 })
    + path('M-50 -4L-50 -146C-50 -154 -40 -156 -34 -148C-20 -166 20 -166 34 -148C40 -156 50 -154 50 -146L50 -4', { fill: 'none', stroke: C.gold, strokeWidth: 1.2, opacity: 0.85 })
    + path('M0 -150L-24 -8M0 -150L-12 -8M0 -150L0 -8M0 -150L12 -8M0 -150L24 -8', { stroke: C.gold, strokeWidth: 1, opacity: 0.7, fill: 'none' })
    + shaded('M-66 6L66 6L60 24L-60 24Z', C.burgundy, { sw: 1.4 })
    + path('M-66 6L66 6', { stroke: 'url(#gold)', strokeWidth: 3.4 })
    + rect(-58, 24, 7, 38, { fill: 'url(#goldV)', rx: 2 }) + rect(51, 24, 7, 38, { fill: 'url(#goldV)', rx: 2 }));
}

/** A music stand with a brass lamp. */
export function stand({ lit = false } = {}) {
  return g({ class: 'stand' }, rect(-1.5, -40, 3, 72, { fill: 'url(#goldV)' }) + path('M-14 32L0 24L14 32', { fill: 'none', stroke: 'url(#gold)', strokeWidth: 2.2 })
    + path('M-24 -44L24 -44L20 -14L-20 -14Z', { fill: 'url(#lacquer)', stroke: C.gold, strokeWidth: 1.4 }) + path('M-18 -40L18 -40L16 -22L-16 -22Z', { fill: C.ivory, opacity: 0.92 })
    + path('M-12 -34H12M-12 -30H12M-12 -26H8', { stroke: '#7A6A50', strokeWidth: 0.8 })
    + path('M20 -44C30 -56 30 -60 24 -62', { fill: 'none', stroke: 'url(#gold)', strokeWidth: 2 })
    + circle(23, -62, 5, { fill: lit ? 'url(#lampOn)' : 'url(#lampOff)', stroke: C.goldDeep, strokeWidth: 1.2 })
    + (lit ? circle(23, -58, 24, { fill: 'url(#glowWarm)', opacity: 0.9 }) : ''));
}

const concertJacket = '#17121A';
/** The Deco touches every player wears: a gold chevron down the lapels, a bow tie and a pocket square in the player's own jewel colour. */
function deco(spec, sy) {
  return path(`M-13 ${sy - 2}L0 ${sy + 40}L13 ${sy - 2}`, { fill: 'none', stroke: C.goldHi, strokeWidth: 1.6, opacity: 0.85, strokeLinejoin: 'round' })
    + path(`M-8 ${sy + 4}L0 ${sy + 8}L8 ${sy + 4}L8 ${sy + 13}L0 ${sy + 9}L-8 ${sy + 13}Z`, { fill: spec.tie, stroke: lighten(spec.tie, -0.45), strokeWidth: 0.8 }) + circle(0, sy + 8, 2.4, { fill: spec.tie, stroke: C.gold, strokeWidth: 0.8 })
    + path(`M-34 ${sy + 30}L-22 ${sy + 28}L-24 ${sy + 40}L-32 ${sy + 38}Z`, { fill: spec.tie, stroke: C.gold, strokeWidth: 0.9 })
    + path(`M-30 ${sy + 31}L-24 ${sy + 33}`, { stroke: '#fff', strokeWidth: 0.9, opacity: 0.6 });
}
/**
 * A seated player. pose: rest | play | listen | glad. Coordinates: head top at (0,0), seat at y=262.
 * `lit` lights a small halo under the head (used while their voice sounds).
 */
export function seated(id, poseName = 'rest', { hairOverride } = {}) {
  const spec = PLAYER[id]; const H = HOLD[id];
  const cast = CAST[spec.who] || {};
  const hair = hairOverride || spec.hair || cast.hair || '#4A3224';
  const style = spec.style || cast.style || 'short';
  const kind = spec.kind;
  const playing = poseName === 'play';
  const pose = playing ? H : (H.rest || H);
  const fc = playing ? FACE.idle : (poseName === 'glad' ? FACE.glad : FACE.idle);
  const eyes = poseName === 'rest' ? 'closed' : 'open';
  const sy = 106;
  const wide = spec.wide || 1;
  const art = pose.art || H.art;
  const sleeve = concertJacket;
  const armP = (side, [s, e, f]) => g({ class: playing ? `play-arm play-${side < 0 ? 'l' : 'r'}` : '', style: `transform-origin:${side * 44}px ${sy + 6}px` },
    arm({ side, sx: 44, sy: sy + 6, s, e, f: f || 1, L1: kind === 'adult' ? 74 : 64, L2: kind === 'adult' ? 64 : 56, w: 24, sleeve, cuff: C.ivory, trim: C.gold, skin: C.skin, handScale: 0.9 }));
  const body = jacket({ sy, hw: 46 * wide, hem: 266, hemW: 42 * wide, color: sleeve, collar: C.ivory, lapel: '#2A2030', buttons: 3, trim: C.gold })
    + deco(spec, sy);
  const headG = g({ style: `transform-origin:0 98px;${TR(0, 0, poseName === 'listen' ? -3 : 0)}${kind === 'adult' ? ' scale(0.9)' : ''}`, class: 'head' },
    face({ kind: kind === 'adult' ? 'adult' : 'child', eyes, mouth: fc.mouth, brows: fc.brows, glasses: spec.glasses || null, k: 1, look: [0, 0] })
    + hairFront(style, hair, kind === 'adult' ? 'adult' : 'child')
    + (spec.moustache ? path('M-17 72C-10 66 -2 70 0 72C2 70 10 66 17 72C12 80 4 78 0 76C-4 78-12 80-17 72Z', { fill: '#8E8E94', stroke: '#6A6A70', strokeWidth: 0.8 }) : ''));
  const inst = (o, extra = {}) => g({ transform: `translate(${num(o.x)} ${num(o.y)}) rotate(${o.r} ${num(50 * o.s)} ${num(50 * o.s)}) scale(${o.s})`, class: `inst-${id}${playing ? ' playing' : ''}` }, instrumentArt(id, extra));
  const legsD = [-1, 1].map((s) => shaded(`M${s * 8} 258C${s * 12} 290 ${s * 44} 292 ${s * 46} 270L${s * 44} 246Z`, '#1B1620', { sw: 1.2 })
    + path(`M${s * 36} 286L${s * 36} 372`, { stroke: '#1B1620', strokeWidth: 22, strokeLinecap: 'round' }) + path(`M${s * 36} 286L${s * 36} 372`, { stroke: '#fff', strokeWidth: 22, strokeLinecap: 'round', opacity: 0.0 })
    + shoe(s, s * 40, 372, '#0E0C0E')).join('');
  const front = H.front || H.low || H.hang || id === 'timpani' || id === 'cello';
  const lowInst = id === 'cello' || id === 'timpani' || id === 'piano' || id === 'harp';
  const bowPart = playing && H.bow ? g({ transform: `translate(${H.bowAt[0]} ${H.bowAt[1]})` }, g({ class: 'bow' }, BOW(-40, 6, 40, -6))) : '';
  const mallets = playing && H.mallets ? path('M-60 150L-36 214M60 150L36 214', { stroke: '#3A2418', strokeWidth: 3, strokeLinecap: 'round' }) + circle(-60, 148, 6, { fill: C.ivory, stroke: C.ivoryDim }) + circle(60, 148, 6, { fill: C.ivory, stroke: C.ivoryDim }) : '';
  const hangTri = id === 'triangle' ? '' : '';
  const hairB = hairBack(style, hair, kind === 'adult' ? 'adult' : 'child');
  const upper = hairB
    + g({ class: 'torso', transform: '' }, body + path('M-12 98L12 98L10 112L-10 112Z', { fill: C.skinShade }) + headG)
    + (lowInst ? inst(art, id === 'violin' ? { bow: false } : id === 'cello' ? { bow: false } : {}) : '')
    + armP(-1, pose.l || H.l) + armP(1, pose.r || H.r)
    + (!lowInst ? inst(art, { bow: false }) : '')
    + bowPart + mallets + hangTri;
  // each player stands out as a shape: some lean, adults are longer and have smaller heads, the drummer is broad
  const lean = spec.lean || 0; const tall = spec.tall || 1;
  const tf = `${lean ? `rotate(${lean} 0 262) ` : ''}${tall !== 1 ? `translate(0 262) scale(${num(1 / tall ** 0.5)} ${tall}) translate(0 -262)` : ''}`.trim();
  return `<g class="fig seated seat-${id} pose-${poseName}" data-who="${spec.who}">`
    + legsD + g({ transform: tf || undefined }, upper)
    + '</g>';
}

/** The standing version of a seated player (the finale): the same people, risen. */
export function standing(id, poseName = 'glad') {
  const spec = PLAYER[id]; const cast = CAST[spec.who] || {};
  const hair = spec.hair || cast.hair || '#4A3224'; const style = spec.style || cast.style || 'short';
  const kind = spec.kind === 'adult' ? 'adult' : 'child';
  const sy = 106; const hipY = 236; const wide = spec.wide || 1;
  const fc = FACE.glad; const H = HOLD[id];
  const armP = (side, [s, e, f]) => arm({ side, sx: 44, sy: sy + 6, s, e, f: f || 1, L1: 64, L2: 56, w: 24, sleeve: concertJacket, cuff: C.ivory, trim: C.gold, skin: C.skin, handScale: 0.9 });
  const raise = H.l; const raiseR = H.r;
  return `<g class="fig standing stand-${id} pose-${poseName}">`
    + hairBack(style, hair, kind)
    + [-1, 1].map((s) => shaded(`M${s * 6} ${hipY - 4}L${s * 40} ${hipY - 4}L${s * 34} 392L${s * 8} 392Z`, '#1B1620', { sw: 1 }) + shoe(s, s * 22 + s * 4, 396, '#0E0C0E')).join('')
    + jacket({ sy, hw: 46 * wide, hem: hipY + 8, hemW: 40 * wide, color: concertJacket, collar: C.ivory, lapel: '#2A2030', buttons: 3, trim: C.gold })
    + deco(spec, sy)
    + path('M-12 98L12 98L10 110L-10 110Z', { fill: C.skinShade })
    + g({ class: 'head' }, face({ kind, eyes: 'open', mouth: fc.mouth, brows: 'up', glasses: spec.glasses || null }) + hairFront(style, hair, kind)
      + (spec.moustache ? path('M-17 72C-10 66 -2 70 0 72C2 70 10 66 17 72C12 80 4 78 0 76C-4 78-12 80-17 72Z', { fill: '#8E8E94' }) : ''))
    + armP(-1, [16, -52, 0.8]) + armP(1, [16, -52, 0.8])
    + g({ transform: 'translate(-70 150) scale(1.1)' }, instrumentArt(id, { bow: false }))
    + '</g>';
}

// ---- Audrey from behind ---------------------------------------------------------------------
const BACK_POSE = {
  idle: { l: [8, -6], r: [10, -12], head: 0, f: 1 },
  conducting: { l: [20, -40], r: [70, 96], head: -2, f: 1, wave: true },
  listening: { l: [46, 126, 0.55], r: [10, -12], head: 10, f: 1 },
  point: { l: [8, -6], r: [98, 0], head: -6, f: 1 },
};
export function audreyBack(poseName = 'idle', { cast } = {}) {
  const P = BACK_POSE[poseName] || BACK_POSE.idle;
  const hair = cast?.hair || '#E2BD5F'; const hi = lighten(hair, 0.3); const lo = lighten(hair, -0.28);
  const sy = 106; const hipY = 236; const sleeve = C.burgundy;
  const armP = (side, [s, e, f], prop, cls) => g({ class: cls || '', style: `transform-origin:${side * 44}px ${sy + 6}px` }, arm({ side, sx: 44, sy: sy + 6, s, e, f: f || 1, L1: 64, L2: 56, w: 24, sleeve, cuff: C.ivory, trim: C.gold, skin: C.skin, prop, handScale: 0.95 }));
  const torso = shaded(`M-42 ${sy + 2}C-48 ${sy + 6} -48 ${sy + 16} -46 ${sy + 26}L-40 ${hipY + 8}Q0 ${hipY + 14} 40 ${hipY + 8}L46 ${sy + 26}C48 ${sy + 16} 48 ${sy + 6} 42 ${sy + 2}L14 ${sy - 4}L-14 ${sy - 4}Z`, sleeve, { sw: 2 })
    + path(`M0 ${sy + 4}L0 ${hipY + 10}`, { stroke: C.gold, strokeWidth: 2.2 }) + path(`M0 ${hipY - 30}L0 ${hipY + 10}`, { stroke: C.burgundyDeep, strokeWidth: 3, opacity: 0.6 })
    + path(`M-14 ${sy - 4}L0 ${sy + 8}L14 ${sy - 4}L10 ${sy - 8}L0 ${sy}L-10 ${sy - 8}Z`, { fill: C.ivory })
    + path(`M-46 ${sy + 30}L-40 ${hipY + 6}M46 ${sy + 30}L40 ${hipY + 6}`, { stroke: C.gold, strokeWidth: 1.6, opacity: 0.9 })
    + path(`M-24 ${sy + 20}C-10 ${sy + 36} 10 ${sy + 36} 24 ${sy + 20}`, { fill: 'none', stroke: lighten(sleeve, 0.2), strokeWidth: 8, opacity: 0.12, strokeLinecap: 'round' });
  const headBack = g({ style: `transform-origin:0 98px;${TR(0, 0, P.head)}`, class: 'head' },
    // skin sliver: the turned cheek and ear on the viewer's left
    ellipse(-40, 56, 9, 13, { fill: C.skin }) + ellipse(-41, 57, 4, 7, { fill: C.skinShade, opacity: 0.6 })
    + path('M-47 52C-47 20 -27 3 0 3C27 3 47 20 47 52C47 78 29 97 0 97C-29 97-47 78-47 52Z', { fill: hair })
    + path('M-47 52C-47 20 -27 3 0 3C27 3 47 20 47 52C47 78 29 97 0 97C-29 97-47 78-47 52Z', { fill: 'url(#shade)' })
    + path('M-4 10C-20 24 -34 40 -38 70M4 10C20 24 34 40 38 66M-2 12C-16 40 -22 62 -22 86M2 12C18 40 24 62 24 82', { fill: 'none', stroke: hi, strokeWidth: 2.4, strokeLinecap: 'round', opacity: 0.7 })
    + path('M-47 52C-47 20 -27 3 0 3C27 3 47 20 47 52', { fill: 'none', stroke: 'url(#rim)', strokeWidth: 1.8 })
    // the tied ponytail and its ribbon
    + g({ class: 'tail', style: 'transform-origin:0px 12px' }, shaded('M-7 12C-12 34 -16 76 -13 118C-11 146 -5 162 1 154C8 164 15 146 14 118C17 76 12 34 7 12Z', hair, { shade: 'shade' })
      + path('M-4 30C-8 66 -7 108 -5 146M5 30C8 66 8 108 6 142', { fill: 'none', stroke: hi, strokeWidth: 2.2, opacity: 0.8, strokeLinecap: 'round' })
      + path('M-10 80C-11 104-8 130-5 150', { fill: 'none', stroke: lo, strokeWidth: 2.2, opacity: 0.6, strokeLinecap: 'round' }))
    + g({ class: 'ribbon' }, path('M0 14C-20 4-26 22-12 24C-6 22-2 18 0 14Z M0 14C20 4 26 22 12 24C6 22 2 18 0 14Z', { fill: C.burgundy, stroke: C.burgundyDeep, strokeWidth: 1.2 }) + circle(0, 15, 4.5, { fill: C.burgundyHi, stroke: C.burgundyDeep, strokeWidth: 1 })));
  const legsB = [-1, 1].map((s) => shaded(`M${s * 6} ${hipY - 6}L${s * 40} ${hipY - 6}L${s * 32} 392L${s * 8} 392Z`, '#34303A', { sw: 1 })
    + path(`M${s * 22} 392C${s * 8} 394 ${s * 8} 410 ${s * 22} 412C${s * 38} 412 ${s * 40} 394 ${s * 22} 392Z`, { fill: '#0E0C0E' }) + ellipse(s * 22, 408, 14, 5, { fill: '#0E0C0E' })).join('');
  return `<g class="fig audrey-back pose-${poseName}">`
    + legsB + torso + path('M-12 98L12 98L10 110L-10 110Z', { fill: C.skinShade })
    + armP(-1, P.l, '') + headBack + armP(1, P.r, baton(90), P.wave ? 'conduct' : '')
    + '</g>';
}

// ---- audience, Tick -------------------------------------------------------------------------
/** A seated audience member: head and shoulders in ink, a rim of gold light, a patch of hair colour on the front rows. */
export function audienceMember(hairColor = null, r = 1, { tone = C.ink, arm = null } = {}) {
  const hair = hairColor ? path('M-14 -2C-14 -16 14 -16 14 -2C10 -8 -10 -8 -14 -2Z', { fill: hairColor, opacity: 0.9 }) : '';
  // a few have a hand up, a few hold a lit programme: the hall is full of people, not one grey shape
  const extra = arm === 'up' ? path('M16 30C26 20 30 6 28 -14', { fill: 'none', stroke: tone, strokeWidth: 8, strokeLinecap: 'round' }) + circle(28, -18, 6, { fill: tone }) + path('M22 -16C24 -24 30 -24 32 -18', { fill: 'none', stroke: C.goldHi, strokeWidth: 1, opacity: 0.5 })
    : arm === 'prog' ? path('M-14 34L-8 18L8 18L14 34Z', { fill: tone }) + path('M-9 26L-5 14L9 16L7 28Z', { fill: C.ivory, opacity: 0.92 }) + path('M-4 18L7 20', { stroke: '#8A7A5A', strokeWidth: 0.8 }) : '';
  return g({}, path('M-22 34C-22 14 -12 10 0 10C12 10 22 14 22 34Z', { fill: tone }) + circle(0, -2, 14 * r, { fill: tone }) + hair + extra
    + path('M-22 34C-22 14-12 10 0 10', { fill: 'none', stroke: C.goldHi, strokeWidth: 1, opacity: 0.45 }) + path('M-14 -2C-14-14 0-18 8-14', { fill: 'none', stroke: C.goldHi, strokeWidth: 1.2, opacity: 0.5 }));
}

/** Tick, the brass metronome. */
export function tick(state = 'still') {
  return `<g class="fig tick tick-${state}">`
    + path('M-26 86L26 86L14 -8L-14 -8Z', { fill: 'url(#gold)', stroke: C.goldDeep, strokeWidth: 1.6 }) + path('M-22 84L-10 -4', { stroke: C.goldHi, strokeWidth: 1.6, opacity: 0.7 })
    + path('M-17 70L17 70L11 6L-11 6Z', { fill: C.ivory, stroke: C.bronze, strokeWidth: 1 })
    + circle(-5, 32, 3.2, { fill: EYE_DARK }) + circle(5, 32, 3.2, { fill: EYE_DARK }) + circle(-4, 31, 1, { fill: '#fff' }) + circle(6, 31, 1, { fill: '#fff' })
    + (state === 'glad' ? path('M-9 31Q-5 26 -1 31M1 31Q5 26 9 31', { fill: 'none', stroke: EYE_DARK, strokeWidth: 1.6 }) : '')
    + path('M-5 48Q0 54 5 48', { fill: 'none', stroke: MOUTH_DARK, strokeWidth: 1.8, strokeLinecap: 'round' })
    + g({ class: 'rod', style: 'transform-origin:0px 76px' }, line(0, 76, 0, -34, { stroke: C.steel, strokeWidth: 2.4 }) + rect(-6, -22, 12, 9, { fill: 'url(#gold)', rx: 2, stroke: C.goldDeep, strokeWidth: 0.8, class: 'weight' }))
    + circle(0, 76, 3.4, { fill: C.bronze })
    + rect(-30, 84, 60, 10, { fill: 'url(#lacquer)', stroke: C.gold, strokeWidth: 1.4, rx: 2 })
    + '</g>';
}
const EYE_DARK = '#33200F'; const MOUTH_DARK = '#7A3A30';
