// The ten instruments, drawn in gold and ebony (6.5). One flat drawing per instrument in a
// 100 x 100 box; the cards use it at 96 px and the stage at 150 px or more. Each is at most
// twenty paths. `bow` and `mallets` are separate so a player can hold them.
import { C } from './palette.js';
import { circle, ellipse, g, line, path, rect } from './svg.js';

const AMBER = 'url(#amber)'; const EBONY = '#1C1612'; const GOLD = 'url(#gold)';
const sheen = (d, o = 0.35) => path(d, { fill: 'url(#gloss)', opacity: o });

function stringsBody(w, h) {
  // a violin family body: upper bout, waist, lower bout, in a box 0..w by 0..h
  const cx = w / 2;
  return `M${cx - w * 0.3} ${h * 0.16}C${cx - w * 0.42} ${h * 0.2} ${cx - w * 0.44} ${h * 0.42} ${cx - w * 0.16} ${h * 0.47}C${cx - w * 0.22} ${h * 0.55} ${cx - w * 0.5} ${h * 0.58} ${cx - w * 0.48} ${h * 0.78}C${cx - w * 0.46} ${h * 0.98} ${cx + w * 0.46} ${h * 0.98} ${cx + w * 0.48} ${h * 0.78}C${cx + w * 0.5} ${h * 0.58} ${cx + w * 0.22} ${h * 0.55} ${cx + w * 0.16} ${h * 0.47}C${cx + w * 0.44} ${h * 0.42} ${cx + w * 0.42} ${h * 0.2} ${cx + w * 0.3} ${h * 0.16}C${cx + w * 0.16} ${h * 0.08} ${cx - w * 0.16} ${h * 0.08} ${cx - w * 0.3} ${h * 0.16}Z`;
}

/** A bow: a dark stick, ivory hair along it, and a frog. */
export const BOW = (x1, y1, x2, y2) => path(`M${x1} ${y1}L${x2} ${y2}`, { stroke: '#2A1A10', strokeWidth: 1.6, strokeLinecap: 'round' }) + path(`M${x1 + 1} ${y1 - 2}L${x2 - 1} ${y2 + 2}`, { stroke: C.ivory, strokeWidth: 0.8, opacity: 0.85 }) + circle(x1, y1, 2.4, { fill: '#14100C' });

export const ART = {
  violin: (o = {}) => g({}, path(stringsBody(60, 70), { fill: AMBER, stroke: '#4A2208', strokeWidth: 1.2, transform: 'translate(20 24)' })
    + sheen(stringsBody(60, 70)).replace('<path', '<path transform="translate(20 24)"')
    + rect(46.5, 4, 7, 46, { fill: EBONY, rx: 1.5 }) + path('M50 4C44 4 44 -2 50 -2C54 -2 54 3 50 4Z', { fill: AMBER, stroke: '#4A2208', strokeWidth: 0.8, transform: 'translate(0 2)' })
    + path('M44 54C42 58 42 62 44 66M56 54C58 58 58 62 56 66', { fill: 'none', stroke: EBONY, strokeWidth: 1.8, strokeLinecap: 'round' })
    + line(48.5, 8, 47.5, 88, { stroke: C.ivory, strokeWidth: 0.5 }) + line(50.5, 8, 50.5, 88, { stroke: C.ivory, strokeWidth: 0.5 }) + line(52.5, 8, 53.5, 88, { stroke: C.ivory, strokeWidth: 0.5 })
    + rect(41, 72, 18, 2.6, { fill: '#E9D8B2', rx: 1 }) + path('M44 88L56 88L54 94L46 94Z', { fill: EBONY })
    + (o.bow === false ? '' : BOW(16, 92, 84, 10))),
  cello: (o = {}) => g({}, path(stringsBody(64, 82), { fill: AMBER, stroke: '#4A2208', strokeWidth: 1.2, transform: 'translate(18 16)' })
    + sheen(stringsBody(64, 82)).replace('<path', '<path transform="translate(18 16)"')
    + rect(46.5, 0, 7, 44, { fill: EBONY, rx: 1.5 }) + circle(50, -1, 4.2, { fill: AMBER, stroke: '#4A2208', strokeWidth: 0.8 })
    + path('M42 52C40 56 40 62 42 68M58 52C60 56 60 62 58 68', { fill: 'none', stroke: EBONY, strokeWidth: 1.8, strokeLinecap: 'round' })
    + line(48.5, 4, 47.5, 82, { stroke: C.ivory, strokeWidth: 0.5 }) + line(51.5, 4, 52.5, 82, { stroke: C.ivory, strokeWidth: 0.5 })
    + rect(38, 74, 24, 2.8, { fill: '#E9D8B2', rx: 1 }) + line(50, 96, 50, 104, { stroke: C.steel, strokeWidth: 2 })
    + (o.bow === false ? '' : BOW(80, 88, 18, 24))),
  harp: () => g({}, path('M22 92L24 14C24 6 36 6 40 12C60 28 82 50 82 82L78 92Z', { fill: GOLD, stroke: C.goldDeep, strokeWidth: 1.2 })
    + path('M26 92L28 14', { stroke: C.goldHi, strokeWidth: 1.2, opacity: 0.8 })
    + path('M30 90L78 86L82 82L30 82Z', { fill: AMBER, stroke: '#4A2208', strokeWidth: 0.8 })
    + Array.from({ length: 14 }, (_, i) => line(34 + i * 2.8, 16 + i * 2.6 + (i > 6 ? (i - 6) * 1.5 : 0), 30 + i * 3.4, 82, { stroke: C.ivory, strokeWidth: 0.5, opacity: 0.9 })).join('')
    + circle(31, 94, 3, { fill: GOLD }) + path('M18 96H46', { stroke: C.goldDeep, strokeWidth: 3, strokeLinecap: 'round' })),
  flute: () => g({ transform: 'rotate(-26 50 50)' }, rect(4, 44, 92, 9, { fill: 'url(#steelG)', rx: 4.5, stroke: '#6E7782', strokeWidth: 0.8 })
    + [16, 28, 38, 50, 62, 72, 82].map((x, i) => circle(x, 48.5, i < 2 ? 2.2 : 2.8, { fill: GOLD, stroke: C.goldDeep, strokeWidth: 0.6 })).join('')
    + rect(10, 41, 8, 4, { fill: 'url(#steelG)', rx: 1 }) + [32, 54, 76].map((x) => rect(x - 1, 53, 2, 5, { fill: C.steel })).join('')
    + path('M5 46H90', { stroke: '#fff', strokeWidth: 1.2, opacity: 0.6 })),
  clarinet: () => g({ transform: 'rotate(8 50 50)' }, path('M45 6H55L55 76L60 92H40L45 76Z', { fill: EBONY, stroke: '#000', strokeWidth: 0.6 }) + path('M45 6H55L55 12L45 12Z', { fill: GOLD })
    + rect(44, 6, 12, 8, { fill: '#E9D8B2', rx: 1, opacity: 0.0 })
    + [22, 34, 46, 58, 68].map((y, i) => circle(50, y, 2.6, { fill: 'url(#steelG)', stroke: '#5C6670', strokeWidth: 0.6 }) + (i % 2 ? rect(52, y - 1, 8, 2, { fill: 'url(#steelG)', rx: 1 }) : rect(40, y - 1, 8, 2, { fill: 'url(#steelG)', rx: 1 }))).join('')
    + path('M40 88H60', { stroke: 'url(#steelG)', strokeWidth: 2.4 }) + path('M47 8L47 70', { stroke: '#fff', strokeWidth: 1, opacity: 0.25 })),
  horn: () => g({}, [34, 26, 18].map((r, i) => circle(46, 52, r, { fill: 'none', stroke: i === 1 ? C.goldHi : GOLD, strokeWidth: 5.5, opacity: 1 })).join('')
    + circle(46, 52, 34, { fill: 'none', stroke: C.goldDeep, strokeWidth: 0.8, opacity: 0.8 })
    + path('M68 24C74 14 86 8 96 4C96 30 98 60 82 78C74 86 70 80 76 72C86 58 80 40 72 32Z', { fill: GOLD, stroke: C.goldDeep, strokeWidth: 1.2 })
    + path('M12 40C8 30 10 22 18 18', { fill: 'none', stroke: GOLD, strokeWidth: 3.2 }) + rect(8, 14, 12, 5, { fill: GOLD, rx: 2.5, transform: 'rotate(-30 14 16)' })
    + path('M30 24L40 20M50 80L56 86', { stroke: C.goldHi, strokeWidth: 1.6, opacity: 0.8, strokeLinecap: 'round' })),
  trumpet: () => g({ transform: 'rotate(-8 50 50)' }, path('M6 46H62', { stroke: GOLD, strokeWidth: 5, strokeLinecap: 'round' })
    + path('M60 42L96 26V74L60 56Z', { fill: GOLD, stroke: C.goldDeep, strokeWidth: 1.2 }) + path('M66 44L94 32', { stroke: C.goldHi, strokeWidth: 1.4, opacity: 0.8 })
    + path('M16 54C10 54 10 70 22 70H52C64 70 64 54 56 54', { fill: 'none', stroke: GOLD, strokeWidth: 4.4, strokeLinecap: 'round' })
    + [28, 38, 48].map((x) => rect(x - 2, 30, 4, 18, { fill: 'url(#steelG)', rx: 2 }) + circle(x, 29, 3.2, { fill: GOLD, stroke: C.goldDeep, strokeWidth: 0.6 })).join('')
    + rect(2, 43, 8, 6, { fill: C.goldHi, rx: 3 })),
  timpani: () => g({}, path('M14 52C14 94 86 94 86 52Z', { fill: 'url(#copperG)', stroke: '#4A1C0C', strokeWidth: 1.4 }) + path('M24 58C26 84 40 90 46 90', { fill: 'none', stroke: '#F2A878', strokeWidth: 2, opacity: 0.6, strokeLinecap: 'round' })
    + ellipse(50, 52, 36, 11, { fill: C.ivory, stroke: C.gold, strokeWidth: 3 }) + ellipse(50, 52, 31, 8, { fill: 'none', stroke: C.ivoryDim, strokeWidth: 0.8 }) + ellipse(46, 50, 14, 3, { fill: '#fff', opacity: 0.5 })
    + [20, 50, 80].map((x) => circle(x, 58, 2, { fill: GOLD })).join('')
    + path('M44 98L50 92L56 98Z', { fill: '#4A1C0C' })
    + path('M20 12L40 38M80 10L62 38', { stroke: '#3A2418', strokeWidth: 2.2, strokeLinecap: 'round' }) + circle(19, 11, 4.2, { fill: C.ivory, stroke: C.ivoryDim, strokeWidth: 0.8 }) + circle(81, 9, 4.2, { fill: C.ivory, stroke: C.ivoryDim, strokeWidth: 0.8 })),
  piano: () => g({}, path('M6 60C6 30 30 16 56 20C80 22 96 34 94 56L94 66H6Z', { fill: 'url(#lacquer)', stroke: C.gold, strokeWidth: 1.8 })
    + path('M10 60C12 36 32 24 56 26', { fill: 'none', stroke: '#fff', strokeWidth: 1.6, opacity: 0.35, strokeLinecap: 'round' })
    + rect(4, 64, 92, 10, { fill: C.ivory, stroke: '#2A2327', strokeWidth: 0.8 })
    + Array.from({ length: 13 }, (_, i) => line(4 + (i + 1) * 7, 64, 4 + (i + 1) * 7, 74, { stroke: '#8A8070', strokeWidth: 0.5 })).join('')
    + [14, 21, 35, 42, 49, 63, 70, 84, 91].map((x) => rect(x - 2, 64, 4, 6.4, { fill: EBONY })).join('')
    + path('M14 74L14 94M86 74L86 94', { stroke: 'url(#lacquer)', strokeWidth: 5, strokeLinecap: 'round' }) + path('M14 74L14 94M86 74L86 94', { stroke: C.gold, strokeWidth: 1, opacity: 0.8 })
    + path('M20 46L24 40L28 46Z M72 46L76 40L80 46Z', { fill: GOLD })),
  triangle: () => g({}, path('M50 14L22 72H78Z', { fill: 'none', stroke: 'url(#steelG)', strokeWidth: 6, strokeLinejoin: 'round' }) + path('M50 14L26 68', { stroke: '#fff', strokeWidth: 1.4, opacity: 0.7 })
    + path('M50 14L50 4', { stroke: C.steel, strokeWidth: 1.6 }) + path('M50 4C36 0 28 8 24 20', { fill: 'none', stroke: C.gold, strokeWidth: 1.4 })
    + path('M80 60L94 90', { stroke: 'url(#steelG)', strokeWidth: 2.8, strokeLinecap: 'round' })),
};

/** An instrument as a standalone SVG (card icon or stage drawing). */
export function instrumentSvg(id, { size = 96, cls = '' } = {}) {
  const art = ART[id]; if (!art) return '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -8 112 116" width="${size}" height="${size}" class="inst ${cls}" aria-hidden="true">${art()}</svg>`;
}
/** The drawing alone, for placing inside a figure. */
export const instrumentArt = (id, o) => (ART[id] ? ART[id](o) : '');
