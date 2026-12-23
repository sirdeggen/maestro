// The set around a board's pieces: a stage floor in perspective with a brass rail, two music stands at the
// table's ends, velvet at its corners and two spotlight cones from above. It is drawn behind the pieces, so
// no part of the table is a plain rectangle of dark, whatever the shape of the table is.
import { g, path, rect, line, circle, ellipse, poly, num } from './svg.js';

export function tableDress(w, h, { small = false } = {}) {
  const fy = Math.round(h * 0.7);                    // the floor begins here
  const vx = w / 2; const vy = fy - h * 0.9;         // vanishing point of the planks
  let o = '';
  // two spotlight cones from above, fading before the floor
  const cone = (x, tilt) => poly([[x - 8, -4], [x + 8, -4], [x + tilt + w * 0.16, fy], [x + tilt - w * 0.16, fy]], { fill: 'url(#beamCold)', opacity: 0.22, style: 'mix-blend-mode:screen' });
  o += cone(w * 0.24, w * 0.05) + cone(w * 0.76, -w * 0.05);
  // the floor: polished boards running away to the back
  o += rect(0, fy, w, h - fy, { fill: '#0B0709', opacity: 0.55 });
  for (let i = -12; i <= 12; i++) {
    const x1 = vx + i * (w * 0.1);
    o += line(vx + i * (w * 0.012), fy, x1 * 1 + (x1 - vx) * 0.6, h, { stroke: '#E3C27A', strokeWidth: 1, opacity: 0.1 });
  }
  for (let k = 1; k <= 3; k++) { const y = fy + (h - fy) * (k / 3.4) ** 1.5; o += line(0, y, w, y, { stroke: '#E3C27A', strokeWidth: 1, opacity: 0.08 }); }
  o += rect(0, fy - 2, w, 3, { fill: 'url(#goldH)', opacity: 0.5 });
  // brass rail with posts along the back of the floor
  const ry = fy - Math.max(26, h * 0.07); const step = Math.max(110, w / 9);
  o += line(14, ry, w - 14, ry, { stroke: 'url(#goldH)', strokeWidth: 3.4, opacity: 0.4 });
  for (let x = 14 + step / 2; x < w - 14; x += step) o += line(x, ry, x, fy, { stroke: '#C9A24B', strokeWidth: 3, opacity: 0.3 }) + circle(x, ry - 1, 4.5, { fill: '#E3C27A', opacity: 0.45 });
  // a music stand at each end: a tilted desk with a leaf of music, on a tall stem and three feet
  if (!small && w >= 900) for (const [x, s] of [[w * 0.045, 1], [w * 0.955, -1]]) {
    const sh = Math.min(h * 0.46, 190); const top = fy - sh;
    o += g({ opacity: 0.38 }, line(x, top + 26, x, fy + 8, { stroke: '#C9A24B', strokeWidth: 4 })
      + path(`M${num(x - 34)} ${num(top + 24)}L${num(x + 34)} ${num(top + 24)}L${num(x + 28)} ${num(top - 22)}L${num(x - 28)} ${num(top - 22)}Z`, { fill: '#17100F', stroke: '#C9A24B', strokeWidth: 2 })
      + [0, 1, 2, 3].map((i) => line(x - 20, top - 12 + i * 9, x + 20, top - 12 + i * 9, { stroke: '#E3C27A', strokeWidth: 1.2, opacity: 0.6 })).join('')
      + path(`M${num(x - 26)} ${num(fy + 12)}L${num(x)} ${num(fy + 2)}L${num(x + 26)} ${num(fy + 12)}`, { fill: 'none', stroke: '#C9A24B', strokeWidth: 3, strokeLinecap: 'round' })
      + ellipse(x, fy + 14, 34, 5, { fill: '#000', opacity: 0.4 }));
    void s;
  }
  // velvet folds hanging in the two top corners
  const drape = (x0, dir) => path(`M${num(x0)} 0L${num(x0 + dir * Math.min(70, w * 0.07))} 0Q${num(x0 + dir * 14)} ${num(h * 0.16)} ${num(x0)} ${num(h * 0.3)}Z`, { fill: 'url(#velvetV)', opacity: 0.55 });
  o += drape(0, 1) + drape(w, -1);
  return o;
}
