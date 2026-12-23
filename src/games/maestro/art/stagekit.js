// Pieces every scene is built from: floors baked on canvas in perspective, curtains, arches,
// windows, beams. Scenes are parametric in (W, H) so one function gives both compositions.
import { C } from './palette.js';
import { chamfer, circle, ellipse, g, line, num, path, poly, rect, polar } from './svg.js';
import { bevel, cornerFan, fan, fluting, rays, stepFrame, zigzag, ziggurat } from './motifs.js';
import { mulberry32 } from '../music/rng.js';

// ---- floors, baked once ---------------------------------------------------------------------
function parquetTexture(size = 512) {
  const t = document.createElement('canvas'); t.width = size; t.height = size;
  const x = t.getContext('2d');
  const rnd = mulberry32(5);
  const tile = 32;
  x.fillStyle = C.walnut; x.fillRect(0, 0, size, size);
  for (let r = 0; r < size / tile + 1; r++) {
    for (let c = 0; c < size / tile + 1; c++) {
      const light = rnd() * 0.5;
      const base = [74 + light * 52, 44 + light * 32, 26 + light * 20];
      x.save(); x.translate(c * tile, r * tile);
      x.fillStyle = `rgb(${base[0] | 0},${base[1] | 0},${base[2] | 0})`;
      // two plank halves forming a chevron
      x.beginPath(); x.moveTo(0, tile / 2); x.lineTo(tile / 2, 0); x.lineTo(tile, tile / 2); x.lineTo(tile, tile); x.lineTo(tile / 2, tile / 2); x.lineTo(0, tile); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(8,4,3,.55)'; x.lineWidth = 1.4; x.stroke();
      x.strokeStyle = `rgba(255,214,150,${0.05 + rnd() * 0.07})`; x.lineWidth = 1;
      x.beginPath(); x.moveTo(2, tile / 2 + 3); x.lineTo(tile / 2, 3); x.stroke();
      x.restore();
    }
  }
  // champagne inlay line every fourth row
  x.strokeStyle = 'rgba(227,194,122,.5)'; x.lineWidth = 2;
  for (let r = 0; r < size / tile; r += 4) { x.beginPath(); x.moveTo(0, r * tile + tile / 2); x.lineTo(size, r * tile + tile / 2); x.stroke(); }
  return t;
}
function marbleTexture(size = 512) {
  const t = document.createElement('canvas'); t.width = size; t.height = size;
  const x = t.getContext('2d'); const rnd = mulberry32(21);
  const gr = x.createLinearGradient(0, 0, size, size); gr.addColorStop(0, '#221A20'); gr.addColorStop(0.5, '#15101A'); gr.addColorStop(1, '#241C24');
  x.fillStyle = gr; x.fillRect(0, 0, size, size);
  for (let i = 0; i < 14; i++) { // veins: random walks
    let px = rnd() * size; let py = rnd() * size; let a = rnd() * Math.PI * 2;
    x.beginPath(); x.moveTo(px, py);
    for (let k = 0; k < 40; k++) { a += (rnd() - 0.5) * 0.8; px += Math.cos(a) * 14; py += Math.sin(a) * 14; x.lineTo(px, py); }
    x.strokeStyle = `rgba(201,162,75,${0.14 + rnd() * 0.16})`; x.lineWidth = 1 + rnd() * 2; x.stroke();
  }
  x.strokeStyle = 'rgba(244,233,210,.07)'; x.lineWidth = 1;
  for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(rnd() * size, 0); x.quadraticCurveTo(rnd() * size, size / 2, rnd() * size, size); x.stroke(); }
  // tile joints
  x.strokeStyle = 'rgba(201,162,75,.35)'; x.lineWidth = 2; x.strokeRect(0, 0, size, size);
  x.strokeStyle = 'rgba(0,0,0,.6)'; x.lineWidth = 1; x.strokeRect(2, 2, size - 4, size - 4);
  return t;
}

/**
 * Draw a floor in perspective into `canvas` (size = design units * k). The floor fills y0..y1;
 * the horizon is at `hy` (above y0). Rows nearer the viewer are larger. Fades into fog at the far end.
 */
export function bakeFloor(canvas, { kind = 'parquet', W, H, y0, y1 = H, hy = y0 - 260, k = 1, fog = '#0B0A0C', fogAmount = 0.6, tint = null, plank = 96, sheen = 'rgba(255,240,200,.16)', seed = 1 }) {
  canvas.width = Math.round(W * k); canvas.height = Math.round((y1 - y0) * k);
  const x = canvas.getContext('2d');
  const tex = kind === 'marble' ? marbleTexture() : parquetTexture();
  const T = tex.width;
  const sBottom = plank / (kind === 'marble' ? 256 : 32); // screen px per texture px at the bottom row
  const q = kind === 'marble' ? 0.5 : 0.36;
  const D = (q * (y1 - hy) ** 2) / sBottom;
  for (let yy = y0; yy < y1; yy += 1 / k) {
    const dy = yy - hy;
    const scale = (sBottom * dy) / (y1 - hy);        // screen px per texture px on this row
    const srcW = W / scale;
    const v = ((D / dy) * 1 + seed * 40) % T;
    let u = (((T * 0.5 - srcW / 2) % T) + T) % T;
    let drawn = 0;
    while (drawn < srcW - 0.01) {
      const part = Math.min(T - u, srcW - drawn);
      x.drawImage(tex, u, Math.floor(v), part, 1, (drawn / srcW) * canvas.width, (yy - y0) * k, (part / srcW) * canvas.width + 1, 1.2);
      drawn += part; u = 0;
    }
  }
  const gr = x.createLinearGradient(0, 0, 0, canvas.height);
  gr.addColorStop(0, fog); gr.addColorStop(0.5, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.3)');
  x.globalAlpha = fogAmount; x.fillStyle = gr; x.fillRect(0, 0, canvas.width, canvas.height); x.globalAlpha = 1;
  if (tint) { x.globalCompositeOperation = 'soft-light'; x.fillStyle = tint; x.fillRect(0, 0, canvas.width, canvas.height); x.globalCompositeOperation = 'source-over'; }
  const sh = x.createRadialGradient(canvas.width * 0.5, canvas.height * 0.55, 10, canvas.width * 0.5, canvas.height * 0.55, canvas.width * 0.6);
  sh.addColorStop(0, sheen); sh.addColorStop(1, 'rgba(255,240,200,0)');
  x.globalCompositeOperation = 'screen'; x.fillStyle = sh; x.fillRect(0, 0, canvas.width, canvas.height); x.globalCompositeOperation = 'source-over';
  return canvas;
}

// ---- velvet and curtains --------------------------------------------------------------------
/** Folds: n vertical bands alternating light and dark with crease lines and a sheen on crests. */
export function velvetPanel(x, y, w, h, { folds = 10, sway = 0 } = {}) {
  let out = rect(x, y, w, h, { fill: 'url(#velvet)' });
  const fw = w / folds;
  for (let i = 0; i < folds; i++) {
    const x0 = x + i * fw;
    const wob = (k) => Math.sin(k * 0.05 + i) * 3;
    out += path(`M${num(x0)} ${y}C${num(x0 + fw * 0.4)} ${y + h * 0.3} ${num(x0 - fw * 0.1 + wob(1))} ${y + h * 0.7} ${num(x0 + fw * 0.15)} ${y + h}L${num(x0 + fw)} ${y + h}C${num(x0 + fw * 1.1)} ${y + h * 0.7} ${num(x0 + fw * 0.6)} ${y + h * 0.3} ${num(x0 + fw)} ${y}Z`, { fill: i % 2 ? C.burgundyDeep : C.burgundy, opacity: i % 2 ? 0.45 : 0.28 });
    out += path(`M${num(x0 + fw * 0.45)} ${y}C${num(x0 + fw * 0.35)} ${y + h * 0.4} ${num(x0 + fw * 0.55)} ${y + h * 0.7} ${num(x0 + fw * 0.45)} ${y + h}`, { fill: 'none', stroke: C.burgundyHi, strokeWidth: fw * 0.28, opacity: 0.26 });
    out += line(x0, y, x0 + fw * 0.1, y + h, { stroke: '#1A0309', strokeWidth: 1.2, opacity: 0.7 });
  }
  out += rect(x, y, w, h, { fill: '#000', filter: 'url(#pile)', opacity: 0.35 });
  return out;
}
/** A tab curtain pulled to one side: a velvet column with a swag, braid and tassel. side -1 left, 1 right. */
export function tabCurtain(side, W, H, { width = W * 0.16, to = H } = {}) {
  const x = side < 0 ? 0 : W - width;
  let out = g({ class: `tab tab-${side < 0 ? 'l' : 'r'}`, style: 'transform-origin:' + (side < 0 ? '0' : '100%') + ' 0' }, velvetPanel(x, 0, width, to, { folds: 9 }));
  // a gathered shape: darker toward the edge
  out += rect(x, 0, width, to, { fill: `url(#${side < 0 ? 'edgeL' : 'edgeR'})` });
  // braid and tassel
  const bx = side < 0 ? x + width : x;
  out += path(`M${num(bx)} ${num(to * 0.3)}C${num(bx + side * width * 0.5)} ${num(to * 0.34)} ${num(bx + side * width * 0.9)} ${num(to * 0.5)} ${num(bx + side * width * 0.5)} ${num(to * 0.62)}`, { fill: 'none', stroke: 'url(#gold)', strokeWidth: 5, strokeLinecap: 'round' });
  const tx = bx + side * width * 0.5; const ty = to * 0.62;
  out += circle(tx, ty, 6, { fill: 'url(#gold)', stroke: C.goldDeep, strokeWidth: 1 }) + path(`M${num(tx - 7)} ${num(ty + 4)}L${num(tx + 7)} ${num(ty + 4)}L${num(tx + 4)} ${num(ty + 34)}L${num(tx - 4)} ${num(ty + 34)}Z`, { fill: 'url(#goldV)', stroke: C.goldDeep, strokeWidth: 0.8 })
    + [-4, -1.5, 1.5, 4].map((d) => line(tx + d, ty + 30, tx + d * 1.4, ty + 44, { stroke: C.champagne, strokeWidth: 1.2 })).join('');
  return out;
}
/** The valance: a scalloped swag across the top. */
export function valance(W, h = 70) {
  let out = rect(0, 0, W, h * 0.55, { fill: 'url(#velvetV)' });
  const n = Math.round(W / 96); const sw = W / n;
  for (let i = 0; i < n; i++) {
    out += path(`M${num(i * sw)} ${h * 0.5}Q${num(i * sw + sw / 2)} ${num(h * 1.35)} ${num((i + 1) * sw)} ${h * 0.5}Z`, { fill: i % 2 ? C.burgundy : C.burgundyDeep, stroke: 'url(#gold)', strokeWidth: 3 });
    out += path(`M${num(i * sw + 10)} ${h * 0.55}Q${num(i * sw + sw / 2)} ${num(h * 1.05)} ${num((i + 1) * sw - 10)} ${h * 0.55}`, { fill: 'none', stroke: C.burgundyHi, strokeWidth: 3, opacity: 0.35 });
  }
  out += rect(0, h * 0.5 - 4, W, 6, { fill: 'url(#goldH)' });
  return out;
}

// ---- architecture ---------------------------------------------------------------------------
/** A tall arched window. sky is a gradient id; panes get gold muntins. */
export function archWindow(x, y, w, h, { sky = 'skyDusk', frame = true, panes = 3 } = {}) {
  const r = w / 2;
  const shape = `M${x} ${y + h}V${y + r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h}Z`;
  let o = path(shape, { fill: `url(#${sky})` });
  const cx = x + r;
  o += g({ clipPath: undefined }, '');
  // muntins
  o += line(cx, y, cx, y + h, { stroke: 'url(#goldV)', strokeWidth: 3 });
  for (let i = 1; i < panes + 1; i++) o += line(x, y + r + (i * (h - r)) / (panes + 1), x + w, y + r + (i * (h - r)) / (panes + 1), { stroke: C.gold, strokeWidth: 2, opacity: 0.8 });
  for (let a = 1; a < 4; a++) { const [px, py] = polar(cx, y + r, r, 180 + a * 45); o += line(cx, y + r, px, py, { stroke: C.gold, strokeWidth: 1.6, opacity: 0.85 }); }
  o += path(shape, { fill: 'none', stroke: 'url(#gold)', strokeWidth: 7 }) + path(shape, { fill: 'none', stroke: C.ink, strokeWidth: 2 });
  o += path(`M${x - 8} ${y + h + 4}V${y + r}A${r + 8} ${r + 8} 0 0 1 ${x + w + 8} ${y + r}V${y + h + 4}`, { fill: 'none', stroke: C.goldDeep, strokeWidth: 2 });
  return o;
}
export function pilaster(x, y, w, h) {
  return g({}, g({ transform: `translate(${x} ${y})` }, fluting(w, h, 5)
    + rect(-5, -8, w + 10, 12, { fill: 'url(#goldH)' }) + rect(-8, h - 4, w + 16, 14, { fill: 'url(#goldH)', stroke: C.goldDeep, strokeWidth: 1 })
    + rect(-3, 4, w + 6, 5, { fill: C.ink })));
}
/** A stepped Deco arch frame (proscenium) around an opening. */
export function proscenium(W, H, { top = 0, side = 70, crown = true } = {}) {
  let o = path(`M0 0H${W}V${H}H${W - side}V${top + 150}Q${W / 2} ${top + 40} ${side} ${top + 150}V${H}H0Z`, { fill: 'url(#lacquer)' });
  o += path(`M${side} ${H}V${top + 150}Q${W / 2} ${top + 40} ${W - side} ${top + 150}V${H}`, { fill: 'none', stroke: 'url(#gold)', strokeWidth: 6 });
  o += path(`M${side - 10} ${H}V${top + 140}Q${W / 2} ${top + 22} ${W - side + 10} ${top + 140}V${H}`, { fill: 'none', stroke: C.goldDeep, strokeWidth: 2 });
  return o;
}

// ---- light ----------------------------------------------------------------------------------
/** A spot beam: wide + narrow polygons from a lamp at (lx,ly) to a floor pool at (fx,fy) with radius fr. */
export function beam(lx, ly, fx, fy, fr, { lamp = true, cold = false, narrow = 0.5, strength = 1 } = {}) {
  const wide = poly([[lx - 8, ly], [lx + 8, ly], [fx + fr, fy], [fx - fr, fy]], { fill: `url(#${cold ? 'beamCold' : 'beamWide'})`, opacity: strength });
  const nar = poly([[lx - 4, ly], [lx + 4, ly], [fx + fr * narrow, fy], [fx - fr * narrow, fy]], { fill: `url(#${cold ? 'beamCold' : 'beamV'})`, opacity: strength });
  const pool = ellipse(fx, fy, fr * 1.15, fr * 0.3, { fill: 'url(#pool)', opacity: strength });
  const bulb = lamp ? g({}, circle(lx, ly, 9, { fill: 'url(#lampOn)', stroke: C.goldDeep, strokeWidth: 2 }) + circle(lx, ly, 22, { fill: 'url(#glow)' })) : '';
  return g({ class: 'beam', style: 'mix-blend-mode:screen' }, wide + nar + pool) + bulb;
}
export function footlights(W, y, n = 14, { glow = true } = {}) {
  let o = rect(0, y, W, 8, { fill: 'url(#goldH)' }) + rect(0, y + 8, W, 8, { fill: C.ink });
  const s = W / n;
  for (let i = 0; i < n; i++) {
    const x = s * (i + 0.5);
    o += path(`M${num(x - 13)} ${y}A13 13 0 0 1 ${num(x + 13)} ${y}Z`, { fill: 'url(#lampOn)', stroke: C.goldDeep, strokeWidth: 1 });
    if (glow) o += ellipse(x, y - 4, 30, 18, { fill: 'url(#glowWarm)', style: 'mix-blend-mode:screen' });
  }
  return o;
}

export { bevel, cornerFan, fan, fluting, rays, stepFrame, zigzag, ziggurat, chamfer };
