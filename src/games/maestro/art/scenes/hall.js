// The stage seen from the podium: proscenium arch, sunburst wall, the orchestra, spotlights.
// One composition serves the title, the Hall, the concerts and the gala (chapter 5).
import { C } from '../palette.js';
import { circle, ellipse, g, line, num, path, poly, rect, polar } from '../svg.js';
import { beam, footlights, tabCurtain, valance, velvetPanel, archWindow, pilaster } from '../stagekit.js';
import { bevel, cornerFan, fan, rays, stepFrame, ziggurat, zigzag, chevron, lyre } from '../motifs.js';
import { audienceMember } from '../players.js';
import { mulberry32 } from '../../music/rng.js';

function podium(x, y, s = 1) {
  return g({ transform: `translate(${x} ${y}) scale(${s})` }, ellipse(0, 6, 92, 14, { fill: '#000', opacity: 0.5 })
    + path('M-70 0L-58 -26H58L70 0Z', { fill: 'url(#lacquer)', stroke: 'url(#gold)', strokeWidth: 3 })
    + path('M-50 -4H50M-46 -12H46', { stroke: C.gold, strokeWidth: 1, opacity: 0.7 })
    + path('M-66 -26H66V-34H-66Z', { fill: 'url(#goldH)', stroke: C.goldDeep, strokeWidth: 1 })
    + path('M-70 0L-58 -26', { stroke: C.goldHi, strokeWidth: 1.2, opacity: 0.6 }));
}
function audienceRow(W, y, scale, n, hairs, seed) {
  const rnd = mulberry32(seed); let o = '';
  const gap = W / n;
  for (let i = 0; i < n; i++) {
    const hair = hairs && hairs[i] ? hairs[i] : (rnd() < 0.35 ? ['#4A3224', '#A57C55', '#211B19', '#C29A62', '#6E4128'][Math.floor(rnd() * 5)] : null);
    const tone = ['#1A1418', '#2A1722', '#1B2230', '#24181A'][Math.floor(rnd() * 4)]; const q = rnd(); const arm = q < 0.13 ? 'up' : q < 0.3 ? 'prog' : null;
    o += g({ transform: `translate(${num(gap * (i + 0.5) + (rnd() - 0.5) * gap * 0.3)} ${num(y + (rnd() - 0.5) * 6)}) scale(${(scale * (0.9 + rnd() * 0.2)).toFixed(2)})` }, audienceMember(hair, 1, { tone, arm }));
  }
  return o;
}

export function hall(W, H, o, opts = {}) {
  const { mode = 'hall', lit = 0, sign = false, gala = false } = opts;
  const L = o === 'l';
  const cx = W / 2;
  // the proscenium opening
  const openW = L ? W * 0.72 : W * 0.86; const openL = cx - openW / 2; const openR = cx + openW / 2;
  const archTop = L ? H * 0.2 : (sign ? H * 0.345 : H * 0.3); const archSpring = L ? H * 0.34 : (sign ? H * 0.43 : H * 0.4);
  const stageBack = L ? H * 0.5 : H * 0.54; const lip = L ? H * (mode === 'title' ? 0.735 : 0.755) : H * 0.7;
  const floorY = lip - 18;
  let back = '';
  // 1. the wall: a sunburst of fifteen rays. Lit ones are gold; the others wait in dark brass.
  const total = 15;
  const litArr = gala ? Array(total).fill(true) : Array.from({ length: total }, (_, i) => i < lit);
  back += rect(0, 0, W, H, { fill: '#0E0A10' });
  back += `<radialGradient id="wallGlow" cx="0.5" cy="0.3" r="0.8"><stop offset="0" stop-color="${gala ? '#FFD98A' : '#8A6A24'}" stop-opacity="${gala ? 0.55 : 0.28}"/><stop offset="1" stop-color="#0E0A10" stop-opacity="0"/></radialGradient>` + rect(0, 0, W, H * 0.8, { fill: 'url(#wallGlow)' });
  const sunY = archSpring - 20;
  back += g({ class: 'sunrays', opacity: 0.95, style: `transform-origin:${cx}px ${sunY}px` }, rays(cx, sunY, openW * 0.36, Math.hypot(W, H), total, { arc: 180, lit: litArr, glow: gala || lit > 0, gap: 1.6 }));
  // wall fluting on both sides
  for (const side of [-1, 1]) for (let i = 0; i < 4; i++) back += rect(side < 0 ? 10 + i * 18 : W - 28 - i * 18, archSpring + 40, 6, H, { fill: 'url(#goldV)', opacity: 0.1 + i * 0.06 });
  // 2. the stage inside the arch: back curtain, glow, floor
  const clipId = `open-${mode}`;
  const archPath = `M${openL} ${stageBack + 40}V${archSpring}Q${openL} ${archTop} ${cx} ${archTop}Q${openR} ${archTop} ${openR} ${archSpring}V${stageBack + 40}Z`;
  back += `<clipPath id="${clipId}"><path d="${archPath}"/></clipPath>`;
  back += g({ clipPath: `url(#${clipId})` }, rect(openL, archTop, openW, stageBack - archTop + 40, { fill: '#240B14' })
    + velvetPanel(openL, archTop, openW, stageBack - archTop + 40, { folds: 14 })
    + ellipse(cx, stageBack - 30, openW * 0.5, (stageBack - archTop) * 0.7, { fill: `url(#glowWarm)`, opacity: gala ? 0.95 : 0.55 })
    + rect(openL, archTop, openW, stageBack - archTop, { fill: 'url(#vignette)', opacity: 0.7 }));
  // gold stepped frame of the arch (three nested)
  for (let i = 0; i < 3; i++) {
    const d = i * 11;
    back += path(`M${openL - d} ${stageBack + 40}V${archSpring}Q${openL - d} ${archTop - d} ${cx} ${archTop - d}Q${openR + d} ${archTop - d} ${openR + d} ${archSpring}V${stageBack + 40}`, { fill: 'none', stroke: i === 0 ? 'url(#gold)' : (i === 1 ? C.goldDeep : 'url(#gold)'), strokeWidth: i === 0 ? 9 : i === 1 ? 3 : 5 });
  }
  back += path(`M${openL - 40} ${stageBack + 40}V${archSpring - 4}Q${openL - 40} ${archTop - 40} ${cx} ${archTop - 40}Q${openR + 40} ${archTop - 40} ${openR + 40} ${archSpring - 4}V${stageBack + 40}`, { fill: 'none', stroke: C.gold, strokeWidth: 1.2, opacity: 0.5 });
  // stepped pilasters framing the arch
  for (const side of [-1, 1]) {
    const px = side < 0 ? openL - 52 : openR + 40;
    back += g({ transform: `translate(${px} ${archSpring + 10})` }, rect(0, 0, 12, stageBack - archSpring + 30, { fill: 'url(#goldV)', opacity: 0.8 }) + rect(14, 0, 4, stageBack - archSpring + 30, { fill: C.ink }));
  }
  // crown: ziggurat and fans above the arch
  if (!(sign && !L)) back += g({ transform: `translate(${cx - 60} ${archTop - 66})` }, ziggurat(120, 4, { step: 9 }));
  for (const side of [-1, 1]) back += g({ transform: `translate(${cx + side * (openW * 0.5 + 36)} ${archSpring + 16})` }, fan(30, { rings: 5 }));
  // the sign
  let signMarkup = '';
  if (sign) {
    const sw = L ? 560 : 690; const sh = L ? 120 : 138; const sy = (L ? 36 : 172);
    signMarkup += g({}, path(`M${cx - sw / 2} ${sy}h${sw}v${sh}h${-sw}Z`, { fill: 'url(#lacquer)', stroke: 'url(#gold)', strokeWidth: 5 })
      + path(`M${cx - sw / 2 + 9} ${sy + 9}h${sw - 18}v${sh - 18}h${-(sw - 18)}Z`, { fill: 'none', stroke: C.goldDeep, strokeWidth: 1.6 })
      + g({ transform: `translate(${cx - sw / 2 - 40} ${sy + sh / 2}) rotate(90)` }, fan(36, { rings: 5 })) + g({ transform: `translate(${cx + sw / 2 + 40} ${sy + sh / 2}) rotate(-90)` }, fan(36, { rings: 5 }))
      + `<text x="${cx + 0.8}" y="${sy + sh * (L ? 0.76 : 0.75) + 0.8}" text-anchor="middle" font-family="'Poiret One',Georgia,serif" font-size="${L ? 96 : 118}" letter-spacing="${L ? 10 : 12}" fill="${C.bronze}" stroke="${C.bronze}" stroke-width="1.4">MAESTRO</text>`
      + `<text x="${cx - 0.8}" y="${sy + sh * (L ? 0.76 : 0.75) - 0.8}" text-anchor="middle" font-family="'Poiret One',Georgia,serif" font-size="${L ? 96 : 118}" letter-spacing="${L ? 10 : 12}" fill="${C.goldHi}" stroke="${C.goldHi}" stroke-width="1.4" opacity=".85">MAESTRO</text>`
      + `<text x="${cx}" y="${sy + sh * (L ? 0.76 : 0.75)}" text-anchor="middle" font-family="'Poiret One',Georgia,serif" font-size="${L ? 96 : 118}" letter-spacing="${L ? 10 : 12}" fill="url(#gold)" stroke="url(#gold)" stroke-width="1.8">MAESTRO</text>`);
  }
  // 3. audience, orchestra pit and the podium
  let pit = rect(0, lip, W, H - lip, { fill: '#0A070B' });
  pit += rect(0, lip - 4, W, 12, { fill: 'url(#goldH)' }) + rect(0, lip + 8, W, 8, { fill: C.ink });
  let aud = '';
  if (gala) {
    // tiers of audience on both sides, and boxes
    for (const side of [-1, 1]) for (let t = 0; t < 3; t++) {
      const bx = side < 0 ? 0 : W - W * 0.17; const by = archSpring + 20 + t * (L ? 96 : 120);
      aud += rect(bx, by, W * 0.17, 74, { fill: '#0B070C', opacity: 0.8 }) + rect(bx, by + 70, W * 0.17, 6, { fill: 'url(#goldH)' });
      aud += g({ transform: `translate(${bx} ${by + 58})` }, audienceRow(W * 0.17, 0, 0.78, 4, null, 7 + t + (side > 0 ? 9 : 0)));
    }
  }
  // rows of people, each nearer row larger and lower, so the pit is full to the bottom of the picture
  const frontRow = audienceRow(W, lip + (L ? 62 : 74), L ? 1.55 : 1.7, L ? 13 : 9, null, 31)
    + audienceRow(W, lip + (L ? 132 : 170), L ? 1.95 : 2.15, L ? 11 : 7, null, 47)
    + (L ? '' : audienceRow(W, lip + 262, 2.7, 5, null, 59))
    + `<linearGradient id="pitfade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#07050A" stop-opacity="0"/><stop offset="1" stop-color="#07050A" stop-opacity="0.92"/></linearGradient>` + rect(0, H - 120, W, 120, { fill: 'url(#pitfade)' });
  const pitFront = frontRow;
  // light
  let light = '';
  const spots = L ? [[W * 0.12, 20, W * 0.36, floorY - 30, 90], [W * 0.88, 20, W * 0.64, floorY - 30, 90], [W * 0.3, 20, W * 0.5, floorY - 20, 70], [W * 0.7, 20, W * 0.5, floorY - 20, 70]] : [[W * 0.1, 30, W * 0.34, floorY - 30, 80], [W * 0.9, 30, W * 0.66, floorY - 30, 80]];
  const tintBeam = gala ? 1 : 0.8;
  let lightBack = '';
  // the beams fall behind the players, so the light lies on the floor and the curtain and never washes a face
  for (const [lx, ly, fx, fy, fr] of spots) lightBack += g({ filter: 'url(#soft3)' }, beam(lx, ly, fx, fy, fr, { lamp: false, strength: tintBeam }));
  for (const [lx, ly] of spots) light += g({}, circle(lx, ly, 8, { fill: 'url(#lampOn)', stroke: C.goldDeep, strokeWidth: 2 }) + circle(lx, ly, 20, { fill: 'url(#glow)' }));
  const tabs = tabCurtain(-1, W, H * 0.86, { width: W * (L ? 0.1 : 0.07) }) + tabCurtain(1, W, H * 0.86, { width: W * (L ? 0.1 : 0.07) });
  const front = (gala ? aud : '') + pit + (mode === 'title' || mode === 'hall' || mode === 'concert' ? pitFront : '') + podium(cx, lip - (L ? 28 : 18), L ? 1.1 : 1.05)
    + footlights(W, lip - 24, L ? 13 : 8, { glow: true }) + tabs + valance(W, 64) + signMarkup + `<rect width="${W}" height="${H}" fill="url(#vignette)"/>`;
  const stageH = floorY - stageBack;
  return {
    back, front, foreground: '', light, lightBack,
    floor: { kind: 'parquet', y0: stageBack, y1: lip - 6, hy: stageBack - 120, fog: '#1A070E', fogAmount: 0.45, tint: 'rgba(255,200,120,.22)', plank: 58, sheen: 'rgba(255,236,180,.42)' },
    floorY, wallY: stageBack, lip, tint: gala ? 'rgba(255,217,138,.22)' : 'rgba(255,200,130,.12)', weather: 'dust',
    stage: { y: stageBack + stageH * 0.42, spread: openW * (L ? 0.38 : 0.4), cx, s: L ? 0.34 : 0.3 },
    // the podium: Audrey is seen from behind on it in the Hall and the concerts, and faces us from its top at the title and the resting scenes
    audrey: { x: cx, base: lip - (L ? 34 : 24), podiumTop: lip - (L ? 64 : 54), h: L ? H * 0.34 : H * 0.28 },
    slots: L ? { audrey: [W * 0.3, floorY - 6, 276], maestra: [W * 0.62, floorY - 6, 400], wren: [W * 0.8, floorY - 8, 176] } : { audrey: [W * 0.3, floorY - 6, 230], maestra: [W * 0.7, floorY - 6, 340], wren: [W * 0.84, floorY - 8, 150] },
    openRect: { l: openL, r: openR, top: archTop, bottom: stageBack },
  };
}
