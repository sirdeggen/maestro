// Chapter 3: the great glass dome in a thunderstorm. Iron ribs radiate like a sunburst over storm clouds; a chandelier
// glows against the cold; rain on the glass; the parquet is wet and reflects.
import { C } from '../palette.js';
import { circle, ellipse, g, line, num, path, poly, rect, polar } from '../svg.js';
import { pilaster, tabCurtain, valance, footlights } from '../stagekit.js';
import { fan, ziggurat } from '../motifs.js';

function chandelier(cx, y, s = 1) {
  let o = line(cx, 0, cx, y, { stroke: 'url(#gold)', strokeWidth: 3 }) + path(`M${cx - 70 * s} ${y + 30 * s}Q${cx} ${y + 100 * s} ${cx + 70 * s} ${y + 30 * s}`, { fill: 'none', stroke: 'url(#gold)', strokeWidth: 6 }) + path(`M${cx - 45 * s} ${y + 30 * s}Q${cx} ${y + 80 * s} ${cx + 45 * s} ${y + 30 * s}`, { fill: 'none', stroke: 'url(#gold)', strokeWidth: 4 });
  for (let i = -3; i <= 3; i++) { const bx = cx + i * 22 * s; const by = y + 30 * s + (1 - (i / 3) ** 2) * 30 * s; o += line(bx, by, bx, by + 14, { stroke: C.champagne, strokeWidth: 1.6 }) + circle(bx, by + 20, 8 * s, { fill: 'url(#lampOn)', stroke: C.goldDeep, strokeWidth: 1 }) + circle(bx, by + 20, 26 * s, { fill: 'url(#glowWarm)', opacity: 0.85 }); }
  return g({ class: 'chand' }, o);
}
export function storm(W, H, o) {
  const L = o === 'l'; const wallY = L ? H * 0.6 : H * 0.55; const floorY = L ? H * 0.76 : H * 0.72;
  const cx = W / 2; const domR = L ? W * 0.5 : W * 0.62; const domCy = L ? 330 : 400;
  let back = rect(0, 0, W, H, { fill: '#0E1220' });
  // dome glass: clouds behind iron ribs
  back += `<clipPath id="domeclip"><path d="M${cx - domR} ${domCy}A${domR} ${domR} 0 0 1 ${cx + domR} ${domCy}Z"/></clipPath>`;
  back += g({ clipPath: 'url(#domeclip)' }, rect(cx - domR, domCy - domR, domR * 2, domR, { fill: 'url(#skyStorm)' })
    + [0, 1, 2, 3, 4, 5].map((i) => ellipse(cx - domR * 0.7 + i * domR * 0.28, domCy - domR * (0.2 + (i % 3) * 0.22), 120 + (i % 2) * 40, 40, { fill: i % 2 ? '#1C2233' : '#3A4560', opacity: 0.8 })).join('')
    + ellipse(cx, domCy - domR * 0.5, domR * 0.5, 60, { fill: '#EAF1FF', opacity: 0.12, filter: 'url(#soft14)' }));
  for (let i = 0; i <= 12; i++) { const a = -180 + i * 15; const [x, y] = polar(cx, domCy, domR, a); back += line(cx, domCy - domR * 0.04, x, y, { stroke: '#2A2327', strokeWidth: i % 3 ? 3 : 6 }) + line(cx, domCy - domR * 0.04, x, y, { stroke: C.gold, strokeWidth: 0.8, opacity: 0.7 }); }
  for (let k = 1; k < 4; k++) back += `<ellipse cx="${cx}" cy="${domCy}" rx="${domR * k / 4}" ry="${domR * k / 4}" fill="none" stroke="#2A2327" stroke-width="3"/>`.replace('<ellipse', '<path d="M' + (cx - domR * k / 4) + ' ' + domCy + 'A' + domR * k / 4 + ' ' + domR * k / 4 + ' 0 0 1 ' + (cx + domR * k / 4) + ' ' + domCy + '" fill="none" stroke="#2A2327" stroke-width="3"/><ellipse style="display:none"');
  back += path(`M${cx - domR - 6} ${domCy + 4}A${domR + 6} ${domR + 6} 0 0 1 ${cx + domR + 6} ${domCy + 4}`, { fill: 'none', stroke: 'url(#gold)', strokeWidth: 10 });
  // walls below the dome
  back += rect(0, domCy, W, wallY - domCy, { fill: '#121523' }) + rect(0, domCy, W, 8, { fill: 'url(#goldH)' });
  for (const px of [W * 0.06, W * 0.3, W * 0.7, W * 0.94]) back += pilaster(px - 15, domCy + 14, 30, wallY - domCy - 14);
  back += `<pattern id="lat3" width="42" height="42" patternUnits="userSpaceOnUse"><path d="M21 0L42 21L21 42L0 21Z" fill="none" stroke="${C.gold}" stroke-opacity=".08"/></pattern>` + rect(0, domCy + 8, W, wallY - domCy - 8, { fill: 'url(#lat3)' });
  back += rect(0, wallY - 8, W, 8, { fill: 'url(#goldH)' });
  const front = footlights(W, floorY + 16, L ? 12 : 9) + tabCurtain(-1, W, H * 0.9, { width: W * (L ? 0.07 : 0.1) }) + tabCurtain(1, W, H * 0.9, { width: W * (L ? 0.07 : 0.1) }) + valance(W, 60)
    + `<rect width="${W}" height="${H}" fill="url(#vignette)"/>`;
  const foreground = chandelier(cx, L ? 40 : 60, L ? 1.2 : 1.1);
  let light = poly([[cx - domR * 0.6, domCy - 40], [cx + domR * 0.6, domCy - 40], [cx + domR * 0.9, floorY], [cx - domR * 0.9, floorY]], { fill: 'url(#beamCold)', opacity: 0.35, style: 'mix-blend-mode:screen' });
  light += ellipse(cx, floorY - 20, domR * 0.9, 40, { fill: '#9DB4FF', opacity: 0.2, style: 'mix-blend-mode:screen', filter: 'url(#soft14)' }) + `<rect x="0" y="${floorY - 90}" width="${W}" height="150" fill="url(#footBloom)" style="mix-blend-mode:screen"/>`;
  return {
    back, front, foreground, light,
    floor: { kind: 'parquet', y0: wallY, hy: wallY - 100, fog: '#101828', fogAmount: 0.75, tint: 'rgba(120,150,255,.35)', plank: 62, sheen: 'rgba(200,220,255,.35)' },
    floorY, wallY, tint: 'rgba(157,180,255,.26)', weather: 'storm', lightning: true, petals: false,
    rain: [[cx - domR, domCy - domR, domR * 2, domR]],
    stage: { y: wallY + (floorY - wallY) * 0.5, spread: W * 0.3, cx, s: L ? 0.3 : 0.26 },
    slots: L ? { audrey: [W * 0.26, floorY, 276], maestra: [W * 0.6, floorY, 400], wren: [W * 0.9, floorY, 176] } : { audrey: [W * 0.3, floorY, 230], maestra: [W * 0.66, floorY, 340], wren: [W * 0.9, floorY, 150] },
  };
}
