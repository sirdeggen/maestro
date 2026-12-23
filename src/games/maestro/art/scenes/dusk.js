// Chapter 1: the stage at blue dusk in spring rain. Three tall arched windows, listening booths
// along the back wall, a vase of blossom, warm footlights.
import { C } from '../palette.js';
import { circle, ellipse, g, line, num, path, poly, rect } from '../svg.js';
import { archWindow, beam, footlights, pilaster, tabCurtain, valance } from '../stagekit.js';
import { fan, ziggurat, zigzag, cornerFan, stepFrame, chevron } from '../motifs.js';
import { mulberry32 } from '../../music/rng.js';

export function blossomVase(x, y, s = 1) {
  const rnd = mulberry32(3);
  let o = '';
  const branches = [[-30, -150, -58, -250], [10, -170, 40, -290], [0, -120, -14, -230], [20, -100, 84, -200], [-6, -90, -86, -180]];
  for (const [bx, by, ex, ey] of branches) {
    o += path(`M0 -70Q${bx} ${by * 0.7} ${ex} ${ey}`, { fill: 'none', stroke: '#2A1812', strokeWidth: 4.5, strokeLinecap: 'round' });
    o += path(`M0 -70Q${bx} ${by * 0.7} ${ex} ${ey}`, { fill: 'none', stroke: '#6A4A3A', strokeWidth: 1.4, strokeLinecap: 'round', opacity: 0.7, transform: 'translate(-1 -1)' });
    for (let i = 0; i < 11; i++) {
      const t = 0.35 + rnd() * 0.65; const px = ex * t + (rnd() - 0.5) * 34; const py = ey * t - 70 * (1 - t) + (rnd() - 0.5) * 30;
      o += g({ transform: `translate(${num(px)} ${num(py)}) scale(${(0.8 + rnd() * 0.6).toFixed(2)})` }, [0, 72, 144, 216, 288].map((a) => ellipse(0, -6, 4.6, 7.4, { fill: i % 3 ? '#F0B8C2' : '#F8D6DC', transform: `rotate(${a})`, stroke: '#C98A98', strokeWidth: 0.4 })).join('') + circle(0, 0, 2.2, { fill: '#E3C27A' }));
    }
  }
  o += path('M-26 0C-36 -30 -30 -60 -16 -78L16 -78C30 -60 36 -30 26 0Z', { fill: 'url(#emeraldV)', stroke: 'url(#gold)', strokeWidth: 2.4 })
    + path('M-17 -76L17 -76', { stroke: 'url(#gold)', strokeWidth: 4.5 }) + path('M-23 -50C-8 -40 8 -40 23 -50', { fill: 'none', stroke: C.goldHi, strokeWidth: 1.4, opacity: 0.8 })
    + path('M-18 -64C-22 -40 -20 -20 -13 -6', { fill: 'none', stroke: '#fff', strokeWidth: 3.2, opacity: 0.2, strokeLinecap: 'round' })
    + path('M-26 -8H26', { stroke: 'url(#gold)', strokeWidth: 3 });
  return g({ transform: `translate(${x} ${y}) scale(${s})` }, ellipse(0, 2, 42, 7, { fill: '#000', opacity: 0.45 }) + o);
}

function booth(x, y, w, h, n, lit) {
  const cx = x + w / 2;
  return g({ class: 'booth-art' }, rect(x - 5, y - h - 4, w + 10, h + 10, { fill: C.ink, stroke: 'url(#gold)', strokeWidth: 3.5 })
    + path(`M${x} ${y}V${y - h * 0.72}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y - h * 0.72}V${y}Z`, { fill: 'url(#velvetV)' })
    + path(`M${x + 6} ${y}V${y - h * 0.7}A${w / 2 - 6} ${w / 2 - 6} 0 0 1 ${x + w - 6} ${y - h * 0.7}V${y}Z`, { fill: '#14040A', opacity: 0.7 })
    + path(`M${cx} ${y - h * 0.7 - w / 2 + 6}V${y}`, { stroke: C.burgundyHi, strokeWidth: 1, opacity: 0.4 })
    + g({ transform: `translate(${cx} ${y - h - 12})` }, circle(0, 0, 10, { fill: lit ? 'url(#lampOn)' : 'url(#lampOff)', stroke: 'url(#gold)', strokeWidth: 2.4 }) + (lit ? circle(0, 0, 30, { fill: 'url(#glowWarm)' }) : '')));
}

export function dusk(W, H, o, opts = {}) {
  const L = o === 'l';
  const wallY = L ? H * 0.6 : H * 0.55;
  const floorY = L ? H * 0.76 : H * 0.72;
  const ww = 156; const wh = L ? 318 : 400; const wy = L ? 70 : 120;
  const winX = [W * 0.21, W * 0.5, W * 0.79];
  let back = '';
  // wall: ink blue with a faint gold lattice, lit from the windows
  back += rect(0, 0, W, wallY + 4, { fill: '#141126' });
  back += `<pattern id="lat" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M22 0L44 22L22 44L0 22Z" fill="none" stroke="${C.gold}" stroke-opacity=".10" stroke-width="1.2"/><circle cx="22" cy="22" r="1.6" fill="${C.gold}" fill-opacity=".14"/></pattern>`
    + rect(0, 0, W, wallY, { fill: 'url(#lat)' });
  // coffered ceiling band with fans
  back += rect(0, 0, W, 56, { fill: C.ink }) + rect(0, 52, W, 4, { fill: 'url(#goldH)' }) + rect(0, 58, W, 2, { fill: C.gold, opacity: 0.5 });
  for (let x = 40; x < W; x += 80) back += g({ transform: `translate(${x} 52) scale(1 -1)` }, fan(22, { rings: 4 }));
  for (const cx of winX) {
    // light spill on the wall around each window
    back += ellipse(cx, wy + wh * 0.55, ww * 0.95, wh * 0.62, { fill: '#6F86C8', opacity: 0.1 });
    back += archWindow(cx - ww / 2, wy, ww, wh, { sky: 'skyDusk', panes: 4 });
    back += ellipse(cx, wy + wh * 0.82, ww * 0.42, 40, { fill: '#F0B8C2', opacity: 0.22, filter: 'url(#soft14)' });
    back += rect(cx - ww / 2 - 12, wy + wh, ww + 24, 10, { fill: 'url(#goldH)', stroke: C.goldDeep, strokeWidth: 1 });
    back += g({ transform: `translate(${cx - 14} ${wy - 44})` }, ziggurat(28, 3, { step: 6 }));
    back += g({ transform: `translate(${cx - 30} ${wy - 26})` }, chevron(5, 60, 8, { sw: 1.6 }));
  }
  for (const px of [W * 0.06, W * 0.355, W * 0.645, W * 0.94]) back += pilaster(px - 15, wy - 6, 30, wallY - wy + 6);
  // wainscot
  back += rect(0, wy + wh + 12, W, wallY - wy - wh - 12, { fill: '#0F0C1B' }) + rect(0, wy + wh + 12, W, 5, { fill: 'url(#goldH)' }) + rect(0, wy + wh + 19, W, 1.5, { fill: C.gold, opacity: 0.6 });
  const pw = W / 7;
  for (let i = 0; i < 7; i++) back += path(`M${i * pw + 22} ${wy + wh + 32}h${pw - 44}v${wallY - wy - wh - 46}h${-(pw - 44)}Z`, { fill: 'none', stroke: C.gold, strokeOpacity: 0.3, strokeWidth: 1.4 }) + g({ transform: `translate(${i * pw + pw / 2 - 12} ${wy + wh + 36})` }, zigzag(24, 5, { stroke: C.gold, sw: 1 }));
  // booths
  const bw = L ? 80 : 70; const bh = L ? 108 : 96; const gap = L ? 38 : 24; const bx0 = W / 2 - (bw * 4 + gap * 3) / 2;
  for (let i = 0; i < 4; i++) back += booth(bx0 + i * (bw + gap), wallY + 8, bw, bh, i + 1, i === 1);
  back += rect(0, wallY, W, 10, { fill: 'url(#goldH)', opacity: 0.0 }) + rect(0, wallY + 8, W, 4, { fill: C.black, opacity: 0.7 });
  const cw = W * (L ? 0.075 : 0.1);
  const front = footlights(W, floorY + 14, L ? 12 : 9)
    + tabCurtain(-1, W, H * 0.9, { width: cw }) + tabCurtain(1, W, H * 0.9, { width: cw }) + valance(W, 64)
    + `<rect width="${W}" height="${H}" fill="url(#vignette)"/>`;
  const foreground = blossomVase(W * (opts.mode === 'rest' ? (L ? 0.1 : 0.14) : (L ? 0.225 : 0.3)), floorY - 4, L ? 0.62 : 0.55);
  let light = '';
  winX.forEach((cx, i) => {
    const fx = cx + (L ? 150 : 110); const fy = floorY + 4 + i * 6;
    light += g({ filter: 'url(#soft6)' }, poly([[cx - ww / 2 + 20, wy + wh * 0.8], [cx + ww / 2 - 20, wy + wh * 0.8], [fx + 100, fy], [fx - 70, fy]], { fill: 'url(#beamCold)', opacity: 0.55, style: 'mix-blend-mode:screen' })
      + poly([[cx - ww / 5, wy + wh * 0.84], [cx + ww / 5, wy + wh * 0.84], [fx + 36, fy], [fx - 14, fy]], { fill: 'url(#beamCold)', opacity: 0.5, style: 'mix-blend-mode:screen' }));
    light += ellipse(fx + 14, fy - 2, 120, 16, { fill: '#8FA6E8', opacity: 0.22, style: 'mix-blend-mode:screen', filter: 'url(#soft6)' });
  });
  // warm footlight bloom climbing the figures
  light += `<rect x="0" y="${floorY - 90}" width="${W}" height="150" fill="url(#footBloom)" style="mix-blend-mode:screen"/>`;
  return {
    back, front, foreground, light,
    floor: { kind: 'parquet', y0: wallY, hy: wallY - 100, fog: '#171336', fogAmount: 0.78, tint: 'rgba(110,125,210,.35)', plank: 64 },
    floorY, wallY, tint: 'rgba(120,140,220,.28)', weather: 'rain', petals: true,
    rain: winX.map((cx) => [cx - ww / 2, wy, ww, wh]),
    stage: { y: wallY + (floorY - wallY) * 0.5, spread: W * 0.3, cx: W * 0.5, s: L ? 0.3 : 0.26 },
    slots: L ? { audrey: [W * 0.3, floorY, 276], maestra: [W * 0.66, floorY, 372], wren: [W * 0.87, floorY - 6, 176] } : { audrey: [W * 0.3, floorY, 230], maestra: [W * 0.7, floorY, 312], wren: [W * 0.88, floorY - 4, 150] },
  };
}
