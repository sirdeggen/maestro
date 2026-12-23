import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const root = path.resolve(import.meta.dirname, '..');

function create(w, h) {
  return { w, h, data: new Uint8ClampedArray(w * h * 4) };
}

function blend(img, x, y, r, g, b, a) {
  if (a <= 0 || x < 0 || y < 0 || x >= img.w || y >= img.h) return;
  const i = (y * img.w + x) * 4;
  const sa = a / 255;
  const da = img.data[i + 3] / 255;
  const out = sa + da * (1 - sa);
  if (out <= 0) return;
  img.data[i] = (r * sa + img.data[i] * da * (1 - sa)) / out;
  img.data[i + 1] = (g * sa + img.data[i + 1] * da * (1 - sa)) / out;
  img.data[i + 2] = (b * sa + img.data[i + 2] * da * (1 - sa)) / out;
  img.data[i + 3] = out * 255;
}

// The Maestro icon: theatre black, a half-disc of burgundy velvet, eleven champagne rays, an ivory baton and a steel triangle on a thread.
const BLACK = [11, 10, 12, 255];
const BURGUNDY = [110, 20, 38, 255];
const VELVET_HI = [166, 50, 72, 255];
const CHAMPAGNE = [227, 194, 122, 255];
const GOLD = [201, 162, 75, 255];
const IVORY = [244, 233, 210, 255];
const STEEL = [191, 198, 207, 255];

function fillSolid(img, color) {
  const [r, g, b, a] = color;
  for (let i = 0; i < img.data.length; i += 4) {
    img.data[i] = r;
    img.data[i + 1] = g;
    img.data[i + 2] = b;
    img.data[i + 3] = a;
  }
}

function fillCircle(img, cx, cy, rad, color) {
  const [r, g, b, a] = color;
  const y0 = Math.max(0, Math.floor(cy - rad - 1));
  const y1 = Math.min(img.h - 1, Math.ceil(cy + rad + 1));
  const x0 = Math.max(0, Math.floor(cx - rad - 1));
  const x1 = Math.min(img.w - 1, Math.ceil(cx + rad + 1));
  for (let y = y0; y <= y1; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      const cov = Math.max(0, Math.min(1, rad + 0.75 - d));
      if (cov > 0) blend(img, x, y, r, g, b, a * cov);
    }
  }
}

function fillEllipse(img, cx, cy, rx, ry, color, rot = 0) {
  const [r, g, b, a] = color;
  const pad = Math.max(rx, ry) + 2;
  const y0 = Math.max(0, Math.floor(cy - pad));
  const y1 = Math.min(img.h - 1, Math.ceil(cy + pad));
  const x0 = Math.max(0, Math.floor(cx - pad));
  const x1 = Math.min(img.w - 1, Math.ceil(cx + pad));
  const cos = Math.cos(rot);
  const sin = Math.sin(rot);
  for (let y = y0; y <= y1; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const lx = dx * cos + dy * sin;
      const ly = -dx * sin + dy * cos;
      const d = Math.hypot(lx / rx, ly / ry);
      const cov = Math.max(0, Math.min(1, 1.08 - d));
      if (cov > 0) blend(img, x, y, r, g, b, a * cov * 0.92 + (d < 1 ? a * 0.08 : 0));
    }
  }
}

function pointInPoly(x, y, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i, i += 1) {
    const xi = pts[i][0];
    const yi = pts[i][1];
    const xj = pts[j][0];
    const yj = pts[j][1];
    const intersect = (yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi + 0.00001) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function fillPoly(img, pts, color) {
  const [r, g, b, a] = color;
  let minX = img.w;
  let minY = img.h;
  let maxX = 0;
  let maxY = 0;
  for (const [x, y] of pts) {
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  }
  const x0 = Math.max(0, Math.floor(minX));
  const y0 = Math.max(0, Math.floor(minY));
  const x1 = Math.min(img.w - 1, Math.ceil(maxX));
  const y1 = Math.min(img.h - 1, Math.ceil(maxY));
  for (let y = y0; y <= y1; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      let hits = 0;
      for (const [ox, oy] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) {
        if (pointInPoly(x + ox, y + oy, pts)) hits += 1;
      }
      if (hits) blend(img, x, y, r, g, b, a * (hits / 4));
    }
  }
}

function strokeLine(img, x1, y1, x2, y2, w, color) {
  const dx = x2 - x1; const dy = y2 - y1; const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * (w / 2); const ny = (dx / len) * (w / 2);
  fillPoly(img, [[x1 + nx, y1 + ny], [x2 + nx, y2 + ny], [x2 - nx, y2 - ny], [x1 - nx, y1 - ny]], color);
}

function drawScene(img, pad) {
  const s = img.w;
  const span = s - pad * 2;
  const u = (n) => pad + (n / 100) * span;
  const cx = u(50); const cy = u(80);
  // eleven rays from the horizon of the velvet, fanning to the corners
  for (let i = 0; i < 11; i += 1) {
    const mid = (180 + (i * 180) / 10) * (Math.PI / 180);
    const half = 3.6 * (Math.PI / 180);
    const r0 = span * 0.3; const r1 = span * 1.3;
    const pts = [mid - half, mid + half].flatMap((a) => [[cx + Math.cos(a) * r0, cy + Math.sin(a) * r0]]);
    for (const a of [mid + half, mid - half]) pts.push([cx + Math.cos(a) * r1, cy + Math.sin(a) * r1]);
    fillPoly(img, [pts[0], pts[1], pts[2], pts[3]], i % 2 ? GOLD : CHAMPAGNE);
  }
  // the velvet half-disc, with a gold rim and a sheen
  const half = [];
  for (let k = 0; k <= 40; k += 1) { const a = Math.PI + (k / 40) * Math.PI; half.push([cx + Math.cos(a) * span * 0.3, cy + Math.sin(a) * span * 0.3]); }
  fillPoly(img, [[cx - span * 0.34, cy], ...half.map(([x, y]) => [x * 1 + (x - cx) * 0.1, y - (cy - y) * 0.1]), [cx + span * 0.34, cy]], GOLD);
  fillPoly(img, [...half, [cx + span * 0.3, cy], [cx - span * 0.3, cy]], BURGUNDY);
  fillPoly(img, [[cx - span * 0.18, cy - span * 0.2], [cx - span * 0.06, cy - span * 0.27], [cx - span * 0.1, cy - span * 0.2]], VELVET_HI);
  fillPoly(img, [[0, cy], [img.w, cy], [img.w, img.h], [0, img.h]], BLACK);
  // the baton, with a gold tip, and the triangle hanging from it
  strokeLine(img, u(18), u(92), u(74), u(30), span * 0.034, IVORY);
  fillCircle(img, u(75), u(28.6), span * 0.03, GOLD);
  strokeLine(img, u(75), u(31), u(75), u(44), span * 0.008, STEEL);
  const ty = u(44); const tw = span * 0.07; const th = span * 0.12; const t = span * 0.016;
  strokeLine(img, u(75), ty, u(75) - tw, ty + th, t, STEEL);
  strokeLine(img, u(75), ty, u(75) + tw, ty + th, t, STEEL);
  strokeLine(img, u(75) - tw, ty + th, u(75) + tw, ty + th, t, STEEL);
}

function render(size, maskable) {
  const img = create(size, size);
  fillSolid(img, BLACK);
  drawScene(img, maskable ? size * 0.18 : size * 0.08);
  return img;
}

function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i += 1) {
    c ^= buf[i];
    for (let k = 0; k < 8; k += 1) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const name = Buffer.from(type);
  const body = Buffer.concat([name, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([length, name, data, crc]);
}

function encodePNG(img) {
  const stride = img.w * 4 + 1;
  const raw = Buffer.alloc(stride * img.h);
  for (let y = 0; y < img.h; y += 1) {
    raw[y * stride] = 0;
    Buffer.from(img.data.buffer, img.data.byteOffset + y * img.w * 4, img.w * 4).copy(raw, y * stride + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(img.w, 0);
  ihdr.writeUInt32BE(img.h, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const outputs = [
  ['public/apple-touch-icon.png', 180, false],
  ['public/icons/icon-192.png', 192, false],
  ['public/icons/icon-512.png', 512, false],
  ['public/icons/icon-maskable-512.png', 512, true],
];

for (const [file, size, maskable] of outputs) {
  const png = encodePNG(render(size, maskable));
  const dest = path.join(root, file);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, png);
  console.log(file, png.length);
}
