// Chapter 4: the moonlit foyer after midnight. A double staircase curving up to a landing with tall windows, snow falling
// past the moon, black marble with a gold compass star, a black lacquer grand piano with one warm lamp.
import { C } from '../palette.js';
import { circle, ellipse, g, line, num, path, poly, rect, polar } from '../svg.js';
import { archWindow, pilaster, tabCurtain, valance } from '../stagekit.js';
import { fan, ziggurat, chevron } from '../motifs.js';
import { instrumentArt } from '../instruments.js';
import { mulberry32 } from '../../music/rng.js';

function balustrade(x0, y0, x1, y1, n = 16) {
  let o = path(`M${x0} ${y0}L${x1} ${y1}`, { stroke: 'url(#gold)', strokeWidth: 6, strokeLinecap: 'round' });
  for (let i = 0; i <= n; i++) { const t = i / n; const x = x0 + (x1 - x0) * t; const y = y0 + (y1 - y0) * t; o += line(x, y, x, y + 30, { stroke: C.goldDeep, strokeWidth: 3 }) + circle(x, y, 3.4, { fill: 'url(#gold)' }); }
  return o;
}
export function foyer(W, H, o) {
  const L = o === 'l'; const wallY = L ? H * 0.58 : H * 0.52; const floorY = L ? H * 0.76 : H * 0.72; const cx = W / 2;
  let back = rect(0, 0, W, H, { fill: '#0C1220' });
  // the landing with three tall windows, the moon in the middle one
  const ww = L ? 130 : 120; const wh = L ? 280 : 330; const wy = L ? 70 : 110;
  back += rect(0, 0, W, wallY, { fill: '#18223A' }) + `<pattern id="lat4" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M22 0L44 22L22 44L0 22Z" fill="none" stroke="${C.gold}" stroke-opacity=".1"/></pattern>` + rect(0, 0, W, wallY, { fill: 'url(#lat4)' });
  for (const wx of [W * 0.25, W * 0.5, W * 0.75]) {
    back += ellipse(wx, wy + wh * 0.5, ww * 0.9, wh * 0.6, { fill: '#BFD4E6', opacity: 0.1 });
    back += archWindow(wx - ww / 2, wy, ww, wh, { sky: 'skySnow', panes: 4 });
  }
  back += circle(cx, wy + wh * 0.42, 46, { fill: 'url(#moon)' }) + circle(cx, wy + wh * 0.42, 90, { fill: '#BFD4E6', opacity: 0.18, filter: 'url(#soft14)' });
  back += `<clipPath id="midwin"><path d="M${cx - ww / 2} ${wy + wh}V${wy + ww / 2}A${ww / 2} ${ww / 2} 0 0 1 ${cx + ww / 2} ${wy + ww / 2}V${wy + wh}Z"/></clipPath>` ;
  back += rect(0, 0, W, 54, { fill: C.ink }) + rect(0, 50, W, 4, { fill: 'url(#goldH)' });
  for (let x = 40; x < W; x += 80) back += g({ transform: `translate(${x} 52) scale(1 -1)` }, fan(22, { rings: 4 }));
  // the staircase: two flights climbing from the floor to the landing, curved balustrade
  const landY = wy + wh + 30;
  for (const side of [-1, 1]) {
    const x0 = cx + side * W * 0.46; const x1 = cx + side * W * 0.16;
    for (let s = 0; s < 9; s++) { const t = s / 8; const y = wallY - 6 - t * (wallY - landY - 6); const x = x0 + (x1 - x0) * t; back += rect(Math.min(x, x + side * -60) - (side < 0 ? 0 : 0), y, 70, 10, { fill: s % 2 ? '#241B21' : '#2E2430', stroke: C.goldDeep, strokeWidth: 0.6, transform: `translate(${side < 0 ? 0 : -70 + 70} 0)` }); }
    back += balustrade(x0, wallY - 18, x1, landY - 24, 14);
  }
  back += rect(W * 0.28, landY - 8, W * 0.44, 14, { fill: '#241B21', stroke: 'url(#gold)', strokeWidth: 2 }) + balustrade(W * 0.3, landY - 12, W * 0.7, landY - 12, 14);
  back += rect(0, wallY - 6, W, 6, { fill: 'url(#goldH)' });
  // piano with a warm lamp (left)
  const px = W * 0.2; const piano = g({ transform: `translate(${px - 90} ${floorY - 110}) scale(1.8)` }, instrumentArt('piano'));
  const lampG = g({ transform: `translate(${px + 70} ${floorY - 130})` }, rect(-2, 0, 4, 70, { fill: 'url(#goldV)' }) + circle(0, -4, 8, { fill: 'url(#lampOn)', stroke: 'url(#gold)' }) + circle(0, 0, 56, { fill: 'url(#glowWarm)', opacity: 0.8 }));
  const front = tabCurtain(-1, W, H * 0.9, { width: W * (L ? 0.06 : 0.09) }) + tabCurtain(1, W, H * 0.9, { width: W * (L ? 0.06 : 0.09) }) + valance(W, 56) + `<rect width="${W}" height="${H}" fill="url(#vignette)"/>`;
  // compass star inlaid in the marble (drawn over the floor)
  let star = ''; const sx = cx; const sy = floorY + 30;
  for (let i = 0; i < 8; i++) { const a = i * 45; const [x, y] = polar(0, 0, i % 2 ? 60 : 110, a); star += path(`M0 0L${num(x * 0.5 - y * 0.12)} ${num(y * 0.5 + x * 0.12)}L${num(x)} ${num(y)}L${num(x * 0.5 + y * 0.12)} ${num(y * 0.5 - x * 0.12)}Z`, { fill: i % 2 ? C.gold : 'url(#gold)', opacity: 0.55, stroke: C.goldDeep, strokeWidth: 0.8 }); }
  const foreground = g({ transform: `translate(${sx} ${sy}) scale(${L ? 1.5 : 1.3} 0.34)` }, star) + piano + lampG;
  const light = poly([[cx - ww, wy + wh - 20], [cx + ww, wy + wh - 20], [cx + ww * 2.2, floorY], [cx - ww * 2.2, floorY]], { fill: 'url(#beamCold)', opacity: 0.4, style: 'mix-blend-mode:screen' }) + ellipse(px, floorY, 150, 26, { fill: '#FFC76B', opacity: 0.28, style: 'mix-blend-mode:screen', filter: 'url(#soft14)' });
  return {
    back, front, foreground, light,
    floor: { kind: 'marble', y0: wallY, hy: wallY - 90, fog: '#0C1220', fogAmount: 0.7, tint: 'rgba(150,180,220,.25)', plank: 190, sheen: 'rgba(200,220,255,.3)' },
    floorY, wallY, tint: 'rgba(191,212,230,.22)', weather: 'snow', snowBottom: 0.56,
    rain: null, stage: { y: wallY + 40, spread: 0, cx, s: 0 }, noSeats: true,
    slots: L ? { audrey: [W * 0.56, floorY, 276], maestra: [W * 0.3, floorY, 372], wren: [W * 0.86, floorY, 176] } : { audrey: [W * 0.5, floorY, 230], maestra: [W * 0.26, floorY, 312], wren: [W * 0.84, floorY, 150] },
  };
}
