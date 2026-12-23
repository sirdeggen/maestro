// The Deco motif library (6.4 recipe 8). Each returns an SVG string. Every frame, plate and wall
// panel is made from these. Gold shapes are drawn three times: dark offset, light offset, fill (a bevel).
import { C } from './palette.js';
import { chamfer, circle, g, line, num, path, poly, polar, rect, tag } from './svg.js';

/** A gold shape with a bevel: bronze shadow, light rim, then the gold-leaf fill. */
export function bevel(d, { fill = 'url(#gold)', w = 0.8, stroke = true } = {}) {
  return g({}, path(d, { fill: C.bronze, transform: `translate(${w},${w})` })
    + path(d, { fill: C.goldHi, opacity: 0.8, transform: `translate(${-w},${-w})` })
    + path(d, { fill, ...(stroke ? { stroke: C.goldDeep, strokeWidth: 0.5 } : {}) }));
}

/** One ray: a wedge from radius r0 to r1 between two angles (degrees; 0 = right, -90 = up). */
export function wedge(cx, cy, r0, r1, a0, a1) {
  const [x0, y0] = polar(cx, cy, r0, a0); const [x1, y1] = polar(cx, cy, r0, a1);
  const [x2, y2] = polar(cx, cy, r1, a1); const [x3, y3] = polar(cx, cy, r1, a0);
  return `M${num(x0)} ${num(y0)}L${num(x3)} ${num(y3)}L${num(x2)} ${num(y2)}L${num(x1)} ${num(y1)}Z`;
}

/**
 * rays(cx, cy, r0, r1, n, arc): n wedges over `arc` degrees centred straight up, a 1.2 degree gap.
 * `lit` is an array of booleans; omitted means all lit and alternating gold and ink.
 */
export function rays(cx, cy, r0, r1, n = 15, { arc = 180, lit = null, gap = 1.2, glow = false } = {}) {
  const step = arc / n; const start = -90 - arc / 2;
  let out = ''; let halo = '';
  for (let i = 0; i < n; i++) {
    const d = wedge(cx, cy, r0, r1, start + i * step + gap / 2, start + (i + 1) * step - gap / 2);
    const on = lit ? lit[i] : i % 2 === 0;
    if (lit) {
      if (on) { out += path(d, { class: 'ray on', fill: 'url(#gold)', stroke: C.goldHi, strokeOpacity: 0.7, strokeWidth: 0.8, style: `animation-delay:${(i * 0.4).toFixed(1)}s` }); if (glow) halo += path(d, { fill: C.champagne, opacity: 0.5 }); }
      else out += path(d, { class: 'ray', fill: C.smoke, stroke: C.goldDeep, strokeWidth: 1 });
    } else out += path(d, { fill: on ? 'url(#gold)' : C.ink, stroke: on ? C.goldDeep : C.goldDeep, strokeOpacity: on ? 1 : 0.5, strokeWidth: 0.6 });
  }
  return (halo ? g({ filter: 'url(#soft6)' }, halo) : '') + out;
}

/** Nine concentric scallops: the Deco fan. Sits with its flat edge at y = 0, centred on x = 0. */
export function fan(r = 40, { rings = 5 } = {}) {
  let out = '';
  for (let i = rings; i >= 1; i--) {
    const rr = (r * i) / rings;
    out += path(`M${-rr} 0A${rr} ${rr} 0 0 1 ${rr} 0Z`, { fill: i % 2 ? 'url(#gold)' : C.ink, stroke: C.goldDeep, strokeWidth: 0.7 });
  }
  const spokes = 9;
  for (let k = 1; k < spokes; k++) { const [x, y] = polar(0, 0, r, 180 + (180 * k) / spokes); out += line(0, 0, x, y, { stroke: C.bronze, strokeWidth: 0.6, opacity: 0.7 }); }
  return out;
}
export function cornerFan(size = 14) { return g({ transform: `scale(${size / 40})` }, path('M0 0H40A40 40 0 0 1 0 40Z', { fill: 'url(#gold)', stroke: C.goldDeep, strokeWidth: 1.5 }) + path('M0 0H26A26 26 0 0 1 0 26Z', { fill: C.ink, opacity: 0.7 }) + path('M0 0H14A14 14 0 0 1 0 14Z', { fill: 'url(#gold)' })); }

/** n zig-zag chevrons in a row, w wide. */
export function chevron(n = 5, w = 60, h = 10, { stroke = 'url(#goldH)', sw = 2 } = {}) {
  const s = w / n; let d = '';
  for (let i = 0; i < n; i++) d += `M${num(i * s)} ${num(h)}L${num(i * s + s / 2)} 0L${num((i + 1) * s)} ${num(h)}`;
  return path(d, { fill: 'none', stroke, strokeWidth: sw, strokeLinejoin: 'miter' });
}
export function zigzag(w = 80, h = 8, { stroke = C.gold, sw = 1.6 } = {}) {
  let d = `M0 ${h}`; const n = Math.round(w / h / 1.2);
  for (let i = 0; i < n; i++) d += `L${num((i + 0.5) * (w / n))} 0L${num((i + 1) * (w / n))} ${h}`;
  return path(d, { fill: 'none', stroke, strokeWidth: sw });
}
/** A stepped crown: rows narrowing upward. */
export function ziggurat(w = 120, steps = 4, { step = 8, fill = 'url(#gold)' } = {}) {
  let d = `M0 ${steps * step}`;
  for (let i = 0; i < steps; i++) { const inset = (w / 2 / (steps + 1)) * (i + 1); d += `V${(steps - i - 1) * step}H${num(inset)}`; }
  d += `H${num(w - (w / 2 / (steps + 1)) * steps)}`;
  for (let i = steps - 1; i >= 0; i--) { const inset = (w / 2 / (steps + 1)) * (i + 1); d += `V${(steps - i) * step}H${num(w - inset)}`; }
  return path(`${d}V${steps * step}Z`, { fill, stroke: C.goldDeep, strokeWidth: 0.8 });
}
/** A fluted column shaft: n vertical grooves. */
export function fluting(w = 40, h = 200, n = 7, { base = C.ink, lite = C.gold } = {}) {
  let out = rect(0, 0, w, h, { fill: base });
  const s = w / n;
  for (let i = 0; i < n; i++) out += rect(i * s + s * 0.18, 0, s * 0.64, h, { fill: i % 2 ? 'url(#goldV)' : C.smoke, opacity: i % 2 ? 0.9 : 1 });
  out += rect(0, 0, w, h, { fill: 'url(#reflect)', opacity: 0.15 });
  return out;
}
export function lozenge(w = 20, h = 30, { fill = 'url(#gold)' } = {}) { return path(`M${w / 2} 0L${w} ${h / 2}L${w / 2} ${h}L0 ${h / 2}Z`, { fill, stroke: C.goldDeep, strokeWidth: 0.8 }); }
export function shell(r = 18) {
  let out = '';
  for (let i = 0; i < 7; i++) { const a = 200 + i * 23; const [x, y] = polar(0, 0, r, a); out += path(`M0 0Q${num(x * 0.6)} ${num(y * 1.1)} ${num(x)} ${num(y)}Q${num(x * 1.1 + 4)} ${num(y * 0.5)} 0 0Z`, { fill: i % 2 ? 'url(#gold)' : C.champagne, stroke: C.goldDeep, strokeWidth: 0.6 }); }
  return out;
}
export function lyre(s = 30) {
  return g({ transform: `scale(${s / 30})` }, path('M-12 -12C-16 4 -8 14 0 14C8 14 16 4 12 -12', { fill: 'none', stroke: 'url(#gold)', strokeWidth: 3 }) + [-6, 0, 6].map((x) => line(x, -12, x, 10, { stroke: C.goldHi, strokeWidth: 0.9 })).join('') + path('M-14 -14C-10 -22 -4 -14 0 -8C4 -14 10 -22 14 -14', { fill: 'none', stroke: 'url(#gold)', strokeWidth: 3 }) + rect(-5, 14, 10, 6, { fill: 'url(#gold)' }));
}
export function sheaf(h = 40, n = 7) {
  let out = '';
  for (let i = 0; i < n; i++) { const a = -90 + (i - (n - 1) / 2) * 11; const [x, y] = polar(0, 0, h, a); out += path(`M0 0Q${num(x * 0.4 - 4)} ${num(y * 0.5)} ${num(x)} ${num(y)}Q${num(x * 0.4 + 4)} ${num(y * 0.5)} 0 0Z`, { fill: i % 2 ? 'url(#gold)' : C.champagne, stroke: C.goldDeep, strokeWidth: 0.5 }); }
  return out;
}
/** A stepped frame: three nested chamfered borders. Returns markup for the frame only (no fill). */
export function stepFrame(w, h, steps = 3, { c = 12, gap = 5, color = 'url(#gold)', sw = 2 } = {}) {
  let out = '';
  for (let i = 0; i < steps; i++) {
    const o = i * gap; const cc = Math.max(2, c - i * 2);
    out += path(chamfer(o + sw / 2, o + sw / 2, w - 2 * o - sw, h - 2 * o - sw, cc), { fill: 'none', stroke: i === 0 ? color : C.gold, strokeWidth: i === 0 ? sw + 1 : sw - 0.6, opacity: i === 0 ? 1 : 0.85 });
  }
  return out;
}
export { chamfer, circle, line, poly, tag };
