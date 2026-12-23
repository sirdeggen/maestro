// Chapter 2: the stage at midnight. A black skylight full of stars, ceiling ribs like a fan, music stands with small
// brass lamps, and warm pools of lamplight on the parquet.
import { C } from '../palette.js';
import { circle, ellipse, g, line, num, path, poly, rect, polar } from '../svg.js';
import { pilaster, tabCurtain, valance, footlights } from '../stagekit.js';
import { fan, ziggurat, chevron } from '../motifs.js';
import { stand } from '../players.js';
import { mulberry32 } from '../../music/rng.js';

export function lamplit(W, H, o, opts = {}) {
  const L = o === 'l'; const rnd = mulberry32(21);
  const wallY = L ? H * 0.58 : H * 0.54; const floorY = L ? H * 0.76 : H * 0.72;
  const lampOwner = opts.lamp || null; // 'wren' | 'clarinet' | null
  let back = rect(0, 0, W, H, { fill: '#0A0A14' });
  // skylight: a wide trapezoid of black glass with stars
  const sy = L ? 24 : 36; const sh = L ? 250 : 330;
  back += path(`M${W * 0.12} ${sy + sh}L${W * 0.2} ${sy}H${W * 0.8}L${W * 0.88} ${sy + sh}Z`, { fill: 'url(#skyNight)', stroke: 'url(#gold)', strokeWidth: 6 });
  for (let i = 0; i < 70; i++) { const x = W * 0.16 + rnd() * W * 0.68; const y = sy + 6 + rnd() * (sh - 12); const r = 0.6 + rnd() * 1.4; back += rnd() > 0.8 ? path(`M${num(x)} ${num(y - r * 3)}l${num(r)} ${num(r * 2)}l${num(r * 2)} ${num(r)}l${num(-r * 2)} ${num(r)}l${num(-r)} ${num(r * 2)}l${num(-r)} ${num(-r * 2)}l${num(-r * 2)} ${num(-r)}l${num(r * 2)} ${num(-r)}z`, { fill: '#FFE9A8' }) : circle(x, y, r, { fill: '#FFE9A8', opacity: 0.5 + rnd() * 0.5 }); }
  back += ellipse(W * 0.62, sy + sh * 0.35, 38, 38, { fill: 'url(#glowWarm)', opacity: 0.3 });
  // fan-shaped ribs radiating from the stage up into the skylight
  const rc = W / 2; const ry = wallY + 40;
  for (let i = 0; i < 13; i++) { const a = -165 + i * 12.5; const [x, y] = polar(rc, ry, Math.hypot(W, H), a); back += line(rc, ry, x, y, { stroke: 'url(#gold)', strokeWidth: i % 2 ? 1.4 : 3, opacity: 0.45 }); }
  back += path(`M0 ${wallY}V${sy + sh - 20}L${W * 0.12} ${sy + sh}L${W * 0.88} ${sy + sh}L${W} ${sy + sh - 20}V${wallY}Z`, { fill: '#10101C' });
  back += rect(0, sy + sh, W, 6, { fill: 'url(#goldH)' });
  // wall with pilasters and a lattice
  back += `<pattern id="lat2" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M20 0L40 20L20 40L0 20Z" fill="none" stroke="${C.gold}" stroke-opacity=".08"/></pattern>` + rect(0, sy + sh + 6, W, wallY - sy - sh - 6, { fill: 'url(#lat2)' });
  for (const px of [W * 0.07, W * 0.3, W * 0.5 - 14, W * 0.7, W * 0.93]) back += pilaster(px - 14, sy + sh + 14, 28, wallY - sy - sh - 14);
  back += rect(0, wallY - 8, W, 8, { fill: 'url(#goldH)' }) + rect(0, wallY, W, 4, { fill: '#000', opacity: 0.7 });
  // painted family arcs on the floor (gold, concentric)
  let arcs = '';
  for (let k = 0; k < 4; k++) { const rr = (W * 0.18) + k * (W * 0.07); arcs += `<ellipse cx="${W / 2}" cy="${floorY + 70}" rx="${rr * 1.5}" ry="${rr * 0.32}" fill="none" stroke="${C.gold}" stroke-opacity="${0.5 - k * 0.07}" stroke-width="2.4"/>`; }
  // stands: a stack at the right, one at each chair spot, lamps lit as she gives them
  let stands = '';
  const spots = [[0.28, 0.0, false], [0.4, 0.0, false], [0.52, 0.0, lampOwner === 'clarinet'], [0.64, 0.0, false], [0.76, 0.0, lampOwner === 'wren']];
  spots.forEach(([fx, , lit], i) => { stands += g({ transform: `translate(${W * fx} ${wallY + 70 + (i % 2) * 14}) scale(${L ? 0.7 : 0.62})` }, stand({ lit })); });
  const front = footlights(W, floorY + 16, L ? 12 : 9) + tabCurtain(-1, W, H * 0.9, { width: W * (L ? 0.07 : 0.1) }) + tabCurtain(1, W, H * 0.9, { width: W * (L ? 0.07 : 0.1) }) + valance(W, 60)
    + `<rect width="${W}" height="${H}" fill="url(#vignette)"/>`;
  const foreground = g({ transform: `translate(${W * 0.07} ${floorY + 20})` }, [0, 1, 2].map((i) => g({ transform: `translate(${i * 26} ${-i * 4}) scale(.9)` }, stand({ lit: false }))).join('')); // a stack of stands at lower left
  let light = '';
  for (const [fx, , lit] of spots) if (lit) light += ellipse(W * fx + 6, wallY + 110, 90, 22, { fill: '#FFC76B', opacity: 0.35, style: 'mix-blend-mode:screen', filter: 'url(#soft6)' });
  light += `<rect x="0" y="${floorY - 90}" width="${W}" height="150" fill="url(#footBloom)" style="mix-blend-mode:screen"/>` + poly([[W * 0.3, sy + sh], [W * 0.7, sy + sh], [W * 0.78, floorY], [W * 0.22, floorY]], { fill: 'url(#beamCold)', opacity: 0.22, style: 'mix-blend-mode:screen' });
  return {
    back: back + arcs.replace(/<ellipse/g, '<ellipse class="arc"'), front, foreground, light,
    floor: { kind: 'parquet', y0: wallY, hy: wallY - 100, fog: '#0A0A14', fogAmount: 0.8, tint: 'rgba(255,190,100,.3)', plank: 62 },
    floorY, wallY, tint: 'rgba(255,199,107,.22)', weather: 'dust',
    stage: { y: wallY + (floorY - wallY) * 0.5, spread: W * 0.3, cx: W * 0.5, s: L ? 0.3 : 0.26 },
    slots: L ? { audrey: [W * 0.22, floorY, 276], maestra: [W * 0.5, floorY, 400], wren: [W * 0.86, floorY - 4, 184] } : { audrey: [W * 0.28, floorY, 230], maestra: [W * 0.6, floorY, 340], wren: [W * 0.88, floorY - 2, 156] },
  };
}
