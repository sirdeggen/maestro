// The stage-set behind every puzzle board: one static drawing per chapter, in that chapter's colour of
// light. A sunburst fans out from the table (a ray for every puzzle she has solved is gold), fluted
// pilasters stand either side, footlights glow along a polished stage and a spotlight falls on the table.
// It is a single SVG, no filters on moving things, so it costs nothing while she plays.
import { C } from './palette.js';
import { g, line, num, path, poly, rect, ellipse, circle } from './svg.js';
import { wedge, fluting, ziggurat, fan } from './motifs.js';

/** Chapter 1 to 5: dusk blue, lamp amber, storm violet, snow silver, gala gold. */
export const LIGHT = {
  1: { top: '#101636', bot: '#2A2F63', beam: '#C9D8FF', glow: '#8FA8F0', band: '#9FB4F0' },
  2: { top: '#2A1308', bot: '#52290F', beam: '#FFD59A', glow: '#FFB04A', band: '#FFC678' },
  3: { top: '#15122E', bot: '#33285E', beam: '#CBB8FF', glow: '#9378FF', band: '#B49CFF' },
  4: { top: '#17202F', bot: '#394A66', beam: '#F1F6FB', glow: '#BFD4E6', band: '#DCE8F4' },
  5: { top: '#3A0A14', bot: '#641428', beam: '#FFE7A8', glow: '#FFD98A', band: '#FFD98A' },
};

const N = 15;
const FX = 500; const FY = 640;

/** The backdrop as an SVG string. `lit` rays are gold. */
export function backdrop(chapter = 1, lit = 0) {
  const L = LIGHT[chapter] || LIGHT[1];
  let o = '';
  o += `<linearGradient id="bd-sky${chapter}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L.top}"/><stop offset="0.72" stop-color="${L.bot}"/><stop offset="1" stop-color="#0B0A0C"/></linearGradient>`;
  o += `<radialGradient id="bd-glow${chapter}" cx="0.5" cy="0.64" r="0.62"><stop offset="0" stop-color="${L.glow}" stop-opacity="0.5"/><stop offset="0.5" stop-color="${L.glow}" stop-opacity="0.14"/><stop offset="1" stop-color="${L.glow}" stop-opacity="0"/></radialGradient>`;
  o += `<linearGradient id="bd-beam${chapter}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L.beam}" stop-opacity="0.34"/><stop offset="0.7" stop-color="${L.beam}" stop-opacity="0.08"/><stop offset="1" stop-color="${L.beam}" stop-opacity="0.01"/></linearGradient>`;
  o += `<linearGradient id="bd-floor${chapter}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A1A12"/><stop offset="0.35" stop-color="#150C0A"/><stop offset="1" stop-color="#070506"/></linearGradient>`;
  o += `<radialGradient id="bd-on${chapter}" gradientUnits="userSpaceOnUse" cx="${FX}" cy="${FY}" r="950"><stop offset="0" stop-color="#FFF0C0" stop-opacity="0.75"/><stop offset="0.45" stop-color="#E3C27A" stop-opacity="0.4"/><stop offset="1" stop-color="#C9A24B" stop-opacity="0.08"/></radialGradient>`;
  o += `<radialGradient id="bd-off${chapter}" gradientUnits="userSpaceOnUse" cx="${FX}" cy="${FY}" r="950"><stop offset="0" stop-color="${L.band}" stop-opacity="0.34"/><stop offset="1" stop-color="${L.band}" stop-opacity="0.02"/></radialGradient>`;
  o += rect(0, 0, 1000, 1000, { fill: `url(#bd-sky${chapter})` });
  o += rect(0, 0, 1000, 1000, { fill: `url(#bd-glow${chapter})` });
  // the sunburst: fifteen wedges over the upper half circle
  const step = 180 / N; const start = -180;
  let rs = '';
  for (let i = 0; i < N; i++) {
    const d = wedge(FX, FY, 90, 1500, start + i * step + 0.7, start + (i + 1) * step - 0.7);
    const on = i < lit;
    rs += path(d, { class: on ? 'ray on' : 'ray', 'data-i': i, fill: on ? `url(#bd-on${chapter})` : `url(#bd-off${chapter})`, 'fill-opacity': on ? 1 : (i % 2 ? 0.55 : 1), stroke: on ? C.goldHi : L.band, 'stroke-opacity': on ? 0.7 : 0.18, 'stroke-width': on ? 1.4 : 1 });
  }
  o += g({ class: 'bd-rays' }, rs);
  // rings of the fan: stepped gold arcs around the focus
  for (const [r, w, a] of [[150, 3, 0.55], [215, 1.5, 0.35], [330, 1.2, 0.2]]) {
    o += path(`M${FX - r} ${FY}A${r} ${r} 0 0 1 ${FX + r} ${FY}`, { fill: 'none', stroke: 'url(#gold)', 'stroke-width': w, opacity: a });
  }
  // the crown over the focus
  o += g({ transform: `translate(${FX - 78} ${FY - 190}) scale(1.3)`, opacity: 0.85 }, ziggurat(120, 4, { step: 9 }));
  // spotlight from above: two nested cones and a pool on the stage
  o += g({ style: 'mix-blend-mode:screen' }, poly([[FX - 26, -10], [FX + 26, -10], [FX + 430, 790], [FX - 430, 790]], { fill: `url(#bd-beam${chapter})` })
    + poly([[FX - 12, -10], [FX + 12, -10], [FX + 250, 790], [FX - 250, 790]], { fill: `url(#bd-beam${chapter})`, opacity: 0.8 }));
  o += circle(FX, -6, 18, { fill: 'url(#lampOn)', stroke: C.goldDeep, 'stroke-width': 2 }) + circle(FX, -6, 46, { fill: 'url(#glow)' });
  // fluted pilasters with stepped capitals
  for (const side of [-1, 1]) {
    const x = side < 0 ? 26 : 1000 - 26 - 58;
    o += g({ transform: `translate(${x} 150)` }, fluting(58, 700, 6) + rect(-8, -14, 74, 16, { fill: 'url(#goldH)', stroke: C.goldDeep, 'stroke-width': 1 }) + rect(-2, -26, 62, 12, { fill: 'url(#goldH)', stroke: C.goldDeep, 'stroke-width': 1 })
      + rect(-8, 698, 74, 14, { fill: 'url(#goldH)', stroke: C.goldDeep, 'stroke-width': 1 }));
    o += g({ transform: `translate(${x + 29} 118)` }, fan(30, { rings: 4 }));
  }
  // the polished stage: a reflection of the focus and of the footlights
  o += rect(0, 770, 1000, 230, { fill: `url(#bd-floor${chapter})` });
  o += ellipse(FX, 800, 420, 36, { fill: L.glow, opacity: 0.22 });
  o += ellipse(FX, 800, 250, 20, { fill: L.beam, opacity: 0.2 });
  for (let i = -9; i <= 9; i++) o += line(FX + i * 36, 772, FX + i * 150, 1000, { stroke: C.gold, 'stroke-width': 1, opacity: 0.08 });
  for (let k = 1; k < 5; k++) o += line(0, 770 + k * k * 11, 1000, 770 + k * k * 11, { stroke: C.gold, 'stroke-width': 1, opacity: 0.07 });
  o += rect(0, 764, 1000, 8, { fill: 'url(#goldH)' }) + rect(0, 772, 1000, 5, { fill: C.ink });
  for (let i = 0; i < 17; i++) {
    const x = 30 + i * 58.5;
    o += path(`M${num(x - 11)} 764A11 11 0 0 1 ${num(x + 11)} 764Z`, { fill: 'url(#lampOn)', stroke: C.goldDeep, 'stroke-width': 1 });
    o += ellipse(x, 758, 26, 15, { fill: 'url(#glowWarm)', style: 'mix-blend-mode:screen' });
  }
  o += rect(0, 0, 1000, 1000, { fill: 'url(#vignette)' });
  return `<svg class="bd" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${o}</svg>`;
}

/** Light ray number i (0 to 14) in a mounted backdrop; returns its element so a spark can travel to it. */
export function lightRay(host, i) {
  const el = host.querySelector(`.ray[data-i="${i}"]`);
  if (!el) return null;
  el.classList.add('on', 'new');
  const ch = host.querySelector('radialGradient[id^="bd-on"]')?.id;
  if (ch) el.setAttribute('fill', `url(#${ch})`);
  el.setAttribute('fill-opacity', '1'); el.setAttribute('stroke', C.goldHi); el.setAttribute('stroke-opacity', '0.7'); el.setAttribute('stroke-width', '1.4');
  return el;
}
