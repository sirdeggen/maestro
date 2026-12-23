// Prologue: Aurelia Hall dark and still. We stand on the stage looking out over rows of empty burgundy seats;
// the sunburst arch above us is unlit, a warm light comes through the stage door, one bulb burns on the ghost light.
import { C } from '../palette.js';
import { circle, ellipse, g, line, num, path, poly, rect } from '../svg.js';
import { archWindow, pilaster, tabCurtain, valance } from '../stagekit.js';
import { fan, rays, ziggurat, chevron } from '../motifs.js';
import { chair } from '../players.js';
import { mulberry32 } from '../../music/rng.js';

function seatRows(W, y0, y1, rowsN, rnd) {
  let o = '';
  for (let r = 0; r < rowsN; r++) {
    const t = r / (rowsN - 1); const y = y0 + (y1 - y0) * (t ** 1.5); const s = 0.35 + t * 0.9;
    const n = Math.round(10 + t * 16); const w = (W * 1.2) / n; const shade = 0.25 + t * 0.7;
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * w - W * 0.1;
      o += path(`M${num(x - w * 0.36)} ${num(y)}Q${num(x)} ${num(y - 26 * s)} ${num(x + w * 0.36)} ${num(y)}Z`, { fill: C.burgundy, opacity: shade });
    }
    o += rect(-20, y, W + 40, 3 * s + 1, { fill: '#000', opacity: 0.5 });
  }
  return o;
}
export function darkHall(W, H, o) {
  const L = o === 'l'; const rnd = mulberry32(8);
  const floorY = L ? H * 0.76 : H * 0.72; const lip = L ? H * 0.56 : H * 0.5; const horizon = lip - (L ? 60 : 70);
  let back = rect(0, 0, W, H, { fill: '#07050A' }) + `<g opacity="1">`;
  // the far wall of the hall with three tiers of balcony
  const farY = horizon - 120;
  back += rect(0, farY, W, 130, { fill: '#0F0A14' });
  for (let t = 0; t < 3; t++) {
    const y = farY + 10 + t * 34;
    back += rect(0, y, W, 4, { fill: 'url(#goldH)', opacity: 0.5 }) + rect(0, y + 4, W, 22, { fill: '#160B16' });
    for (let x = 6; x < W; x += 26) back += path(`M${x} ${y + 26}h18v-10q-9 -10 -18 0z`, { fill: C.burgundy, opacity: 0.32 + t * 0.12 });
  }
  // rows of seats in perspective, fading into the dark
  back += seatRows(W, horizon + 6, lip - 6, 7, rnd);
  back += rect(0, horizon - 4, W, 20, { fill: 'url(#fogDark)' });
  // proscenium: the arch above us with its dark rays
  const cx = W / 2; const archTop = L ? 34 : 70;
  back += g({ opacity: 0.9 }, rays(cx, archTop + 220, 180, Math.hypot(W, H), 15, { arc: 180, lit: Array(15).fill(false), gap: 1.6 }));
  back += path(`M0 0H${W}V${archTop + 40}Q${cx} ${archTop + 150} 0 ${archTop + 40}Z`, { fill: 'url(#lacquer)' });
  back += path(`M0 ${archTop + 40}Q${cx} ${archTop + 150} ${W} ${archTop + 40}`, { fill: 'none', stroke: 'url(#gold)', strokeWidth: 8 }) + path(`M0 ${archTop + 54}Q${cx} ${archTop + 166} ${W} ${archTop + 54}`, { fill: 'none', stroke: C.goldDeep, strokeWidth: 2.4 });
  back += g({ transform: `translate(${cx - 60} ${archTop + 84})` }, ziggurat(120, 4, { step: 8 }));
  back += `</g>` + rect(0, 0, W, lip + 14, { fill: '#02010A', opacity: 0.5 });
  // the lip of the stage
  back += rect(0, lip - 2, W, 10, { fill: 'url(#goldH)' }) + rect(0, lip + 8, W, 8, { fill: '#000', opacity: 0.8 });
  const front = tabCurtain(-1, W, H * 0.6, { width: W * 0.07 }) + tabCurtain(1, W, H * 0.6, { width: W * 0.07 }) + valance(W, 52)
    + `<rect width="${W}" height="${H}" fill="url(#vignette)"/>`;
  // stage door at the left: tall arched doorway, fluted pilasters, warm light
  const dx = L ? W * 0.07 : W * 0.05; const dw = L ? 150 : 130; const dh = L ? 330 : 360; const dy = floorY - 8 - dh;
  let fore = g({}, pilaster(dx - 26, dy, 18, dh) + pilaster(dx + dw + 8, dy, 18, dh)
    + path(`M${dx} ${dy + dh}V${dy + dw / 2}A${dw / 2} ${dw / 2} 0 0 1 ${dx + dw} ${dy + dw / 2}V${dy + dh}Z`, { fill: '#FFC76B' })
    + path(`M${dx} ${dy + dh}V${dy + dw / 2}A${dw / 2} ${dw / 2} 0 0 1 ${dx + dw} ${dy + dw / 2}V${dy + dh}Z`, { fill: 'url(#doorGlow)' })
    + path(`M${dx} ${dy + dh}V${dy + dw / 2}A${dw / 2} ${dw / 2} 0 0 1 ${dx + dw} ${dy + dw / 2}V${dy + dh}`, { fill: 'none', stroke: 'url(#gold)', strokeWidth: 8 })
    + line(dx + dw / 2, dy, dx + dw / 2, dy + dh, { stroke: C.goldDeep, strokeWidth: 2 }) + g({ transform: `translate(${dx + dw / 2 - 30} ${dy - 40})` }, chevron(5, 60, 8)));
  // a ghost light on its stand
  const gx = L ? W * 0.84 : W * 0.78; const gy = floorY + 4;
  fore += g({ transform: `translate(${gx} ${gy})` }, ellipse(0, 4, 26, 6, { fill: '#000', opacity: 0.5 }) + rect(-2, -170, 4, 170, { fill: 'url(#goldV)' }) + path('M-20 0L0 -18L20 0Z', { fill: 'url(#gold)' }) + circle(0, -178, 11, { fill: 'url(#lampOn)', stroke: 'url(#gold)', strokeWidth: 2 }) + circle(0, -178, 70, { fill: 'url(#glowWarm)', opacity: 0.8 }));
  // a podium and a brass rail at the lower right
  fore += g({ transform: `translate(${L ? W * 0.76 : W * 0.7} ${floorY + 10})` }, ellipse(0, 4, 80, 10, { fill: '#000', opacity: 0.5 }) + path('M-62 0L-50 -24H50L62 0Z', { fill: 'url(#lacquer)', stroke: 'url(#gold)', strokeWidth: 3 }) + rect(-52, -32, 104, 8, { fill: 'url(#goldH)' }));
  const light = poly([[dx + 10, dy + dh], [dx + dw - 10, dy + dh], [dx + dw + W * 0.5, floorY + 80], [dx + W * 0.1, floorY + 20]], { fill: 'url(#doorBeam)', style: 'mix-blend-mode:screen', opacity: 0.8 });
  return {
    back, front, foreground: fore, light,
    floor: { kind: 'parquet', y0: lip + 10, hy: lip - 80, fog: '#05030A', fogAmount: 0.85, tint: 'rgba(255,190,110,.2)', plank: 60 },
    floorY, wallY: lip, lip, tint: 'rgba(110,130,190,.18)', weather: 'dust',
    stage: { y: floorY - 104, spread: W * 0.3, cx: W * 0.5, s: 0.33 }, noSeats: true,
    slots: L ? { audrey: [W * 0.64, floorY, 276], maestra: [W * 0.4, floorY, 372], wren: [W * 0.92, floorY, 170] } : { audrey: [W * 0.4, floorY, 230], maestra: [W * 0.72, floorY, 312], wren: [W * 0.92, floorY, 150] },
    emptyChairs: true,
  };
}
