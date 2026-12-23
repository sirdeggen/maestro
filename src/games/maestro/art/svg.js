// Small string helpers for SVG. Everything the art makes is a string of SVG, so a scene can be
// cached, swapped and tested without touching the page.
let counter = 0;
export const uid = (p = 'u') => `${p}${(counter += 1).toString(36)}`;
export const num = (n) => (Math.round(n * 100) / 100).toString();
export function attrs(o) {
  return Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== false).map(([k, v]) => ` ${k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())}="${v}"`).join('');
}
export const tag = (name, o = {}, inner = '') => (inner === null ? `<${name}${attrs(o)}/>` : `<${name}${attrs(o)}>${inner}</${name}>`);
export const g = (o, inner) => tag('g', o, inner);
export const path = (d, o = {}) => `<path d="${d}"${attrs(o)}/>`;
export const rect = (x, y, w, h, o = {}) => `<rect x="${num(x)}" y="${num(y)}" width="${num(w)}" height="${num(h)}"${attrs(o)}/>`;
export const circle = (cx, cy, r, o = {}) => `<circle cx="${num(cx)}" cy="${num(cy)}" r="${num(r)}"${attrs(o)}/>`;
export const ellipse = (cx, cy, rx, ry, o = {}) => `<ellipse cx="${num(cx)}" cy="${num(cy)}" rx="${num(rx)}" ry="${num(ry)}"${attrs(o)}/>`;
export const line = (x1, y1, x2, y2, o = {}) => `<line x1="${num(x1)}" y1="${num(y1)}" x2="${num(x2)}" y2="${num(y2)}"${attrs(o)}/>`;
export const poly = (pts, o = {}) => `<polygon points="${pts.map((p) => p.map(num).join(',')).join(' ')}"${attrs(o)}/>`;
export const svg = (viewBox, inner, o = {}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}"${attrs(o)}>${inner}</svg>`;
/** A chamfered rectangle path (corners cut by c). */
export const chamfer = (x, y, w, h, c) => `M${num(x + c)} ${num(y)}H${num(x + w - c)}L${num(x + w)} ${num(y + c)}V${num(y + h - c)}L${num(x + w - c)} ${num(y + h)}H${num(x + c)}L${num(x)} ${num(y + h - c)}V${num(y + c)}Z`;
export const polar = (cx, cy, r, deg) => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)];
