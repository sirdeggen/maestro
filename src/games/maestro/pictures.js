// Wooden instruments and the little scenes around them.
// People are the shared peg dolls. The instruments are drawn here so a violin
// reads as a violin: bouts, f-holes, a scroll, a bow.

import { CAST } from '../../cast.js';
import { PALETTE, portrait as woodPortrait, woodDefs } from '../../kit/wood.js';

const INK = PALETTE.walnut;
const PAPER = PALETTE.paper;
const BIRCH = PALETTE.birch;
const OAK = PALETTE.oak;
const OCHRE = PALETTE.ochre;
const CLAY = PALETTE.clay;
const SAGE = PALETTE.sage;
const SKY = PALETTE.sky;

const BOX = {
  violin: [220, 300],
  cello: [230, 330],
  flute: [340, 160],
  clarinet: [200, 330],
  horn: [320, 240],
  timpani: [340, 240],
  piano: [340, 260],
  harp: [250, 330],
};

const NAME = {
  violin: 'Violin',
  cello: 'Cello',
  flute: 'Flute',
  clarinet: 'Clarinet',
  horn: 'French horn',
  timpani: 'Timpani',
  piano: 'Piano',
  harp: 'Harp',
};

const LISTENER = {
  'vivaldi-spring': 'audrey',
  'beethoven-fifth': 'daddy',
  'mozart-nachtmusik': 'mia',
  'chopin-nocturne': 'mommy',
};

const PIECE_KIND = {
  'vivaldi-spring': 'violin',
  'beethoven-fifth': 'horn',
  'mozart-nachtmusik': 'violin',
  'chopin-nocturne': 'piano',
};

const PLAYER = {
  violin: ['audrey'],
  cello: ['luke'],
  flute: ['mia'],
  horn: ['daddy'],
  piano: ['daddy', 'mommy', 'audrey'],
};

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function svgWrap(body, { w, h, id, label }) {
  const title = label ? `<title>${esc(label)}</title>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img">${title}${woodDefs(id)}${body}</svg>`;
}

function plainSvg(body, { w, h, label }) {
  const title = label ? `<title>${esc(label)}</title>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img">${title}${body}</svg>`;
}

/** Who stands in this lane. Piano lanes share the family, one person each. */
export function castFor(kind, lane = 0) {
  const list = PLAYER[kind] || PLAYER.violin;
  return list[Math.abs(lane) % list.length];
}

function shadow(id, body) {
  return `<g filter="url(#${esc(id)}-shadow)">${body}</g>`;
}

function grain(id) {
  return `url(#${esc(id)}-grain)`;
}

function bodyPath(cx, top, bottom) {
  const mid = (top + bottom) / 2;
  const upper = top + (bottom - top) * 0.28;
  const waist = top + (bottom - top) * 0.46;
  const lower = top + (bottom - top) * 0.62;
  const wide = (bottom - top) * 0.34;
  const upperW = wide * 0.78;
  const waistW = wide * 0.46;
  const lowerW = wide;
  return `M${cx} ${bottom}
    C${cx - lowerW} ${bottom} ${cx - lowerW - 6} ${lower} ${cx - lowerW + 4} ${mid + 8}
    C${cx - waistW - 18} ${waist + 10} ${cx - waistW} ${waist} ${cx - upperW + 8} ${upper + 16}
    C${cx - upperW - 10} ${upper} ${cx - upperW + 6} ${top + 16} ${cx} ${top}
    C${cx + upperW - 6} ${top + 16} ${cx + upperW + 10} ${upper} ${cx + upperW - 8} ${upper + 16}
    C${cx + waistW} ${waist} ${cx + waistW + 18} ${waist + 10} ${cx + lowerW - 4} ${mid + 8}
    C${cx + lowerW + 6} ${lower} ${cx + lowerW} ${bottom} ${cx} ${bottom} Z`;
}

function fHoles(cx, y) {
  return `
    <path d="M${cx - 26} ${y - 28} c-8 12 -2 20 3 32 c5 10 -4 16 0 28" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M${cx + 26} ${y - 28} c8 12 2 20 -3 32 c-5 10 4 16 0 28" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>
    <circle cx="${cx - 28}" cy="${y - 30}" r="3.2" fill="${INK}"/>
    <circle cx="${cx + 28}" cy="${y - 30}" r="3.2" fill="${INK}"/>
    <circle cx="${cx - 24}" cy="${y + 34}" r="3.2" fill="${INK}"/>
    <circle cx="${cx + 24}" cy="${y + 34}" r="3.2" fill="${INK}"/>`;
}

function strings(cx, y1, y2) {
  return [-7, -2.4, 2.4, 7].map((dx) => (
    `<line x1="${cx + dx * 0.25}" y1="${y1}" x2="${cx + dx}" y2="${y2}" stroke="${PAPER}" stroke-width="1.25" stroke-linecap="round"/>`
  )).join('');
}

function bow(x1, y1, x2, y2) {
  return `
    <g class="ma-bow">
      <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${BIRCH}" stroke-width="4" stroke-linecap="round"/>
      <line x1="${x1 + 3}" y1="${y1 + 4}" x2="${x2 - 2}" y2="${y2 - 3}" stroke="${PAPER}" stroke-width="1.2" stroke-linecap="round" opacity="0.85"/>
      <rect x="${x2 - 8}" y="${y2 - 10}" width="14" height="8" rx="2" fill="${INK}" transform="rotate(28 ${x2} ${y2})"/>
    </g>`;
}

function violinArt(id) {
  const d = bodyPath(110, 118, 248);
  return `
    <ellipse cx="110" cy="286" rx="62" ry="10" fill="${INK}" opacity="0.16"/>
    ${shadow(id, `
      <path d="${d}" fill="#C9844A"/>
      <path d="${d}" fill="${grain(id)}" opacity="0.55"/>
      <path d="${d}" fill="none" stroke="${INK}" stroke-width="3"/>
      <path d="${d}" fill="none" stroke="${OCHRE}" stroke-width="1.4" opacity="0.7" transform="translate(0 1)"/>
      <ellipse cx="92" cy="150" rx="16" ry="10" fill="#ffffff" opacity="0.28"/>
      ${fHoles(110, 186)}
      <polygon points="102,78 118,78 122,168 98,168" fill="${INK}"/>
      <rect x="100" y="70" width="20" height="16" rx="3" fill="${OAK}"/>
      ${strings(110, 74, 228)}
      <path d="M96 196 q14 -12 28 0" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M100 226 h20 l-3 16 h-14 z" fill="${INK}"/>
      <ellipse cx="86" cy="236" rx="12" ry="7" fill="${INK}"/>
      <path d="M104 72
        C104 48 86 36 92 22
        C98 10 122 12 124 28
        C126 42 112 50 110 66" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
      <circle cx="90" cy="30" r="4" fill="${OAK}" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="102" cy="18" r="4" fill="${OAK}" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="118" cy="16" r="4" fill="${OAK}" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="128" cy="30" r="4" fill="${OAK}" stroke="${INK}" stroke-width="1.5"/>
      ${bow(24, 96, 196, 210)}
    `)}`;
}

function celloArt(id) {
  const d = bodyPath(118, 108, 262);
  return `
    <ellipse cx="118" cy="312" rx="70" ry="11" fill="${INK}" opacity="0.16"/>
    ${shadow(id, `
      <path d="${d}" fill="${CLAY}"/>
      <path d="${d}" fill="${grain(id)}" opacity="0.5"/>
      <path d="${d}" fill="none" stroke="${INK}" stroke-width="3"/>
      <ellipse cx="98" cy="142" rx="18" ry="11" fill="#ffffff" opacity="0.26"/>
      ${fHoles(118, 190)}
      <polygon points="108,46 130,46 136,176 102,176" fill="${INK}"/>
      ${strings(118, 52, 246)}
      <path d="M100 204 q18 -14 36 0" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/>
      <path d="M106 242 h24 l-4 18 h-16 z" fill="${INK}"/>
      <path d="M112 46
        C112 28 96 18 102 8
        C108 -2 132 0 132 16
        C132 28 120 34 118 46" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
      <circle cx="100" cy="16" r="4.2" fill="${OAK}" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="128" cy="14" r="4.2" fill="${OAK}" stroke="${INK}" stroke-width="1.5"/>
      <line x1="118" y1="262" x2="118" y2="304" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <circle cx="118" cy="306" r="5" fill="${INK}"/>
      ${bow(18, 120, 210, 230)}
    `)}`;
}

function fluteArt(id) {
  const keys = [96, 122, 148, 174, 200, 226, 252];
  const keyDots = keys.map((x, i) => (
    `<circle cx="${x}" cy="${i % 2 ? 78 : 86}" r="7" fill="${PAPER}" stroke="${OAK}" stroke-width="2"/>`
  )).join('');
  return `
    <ellipse cx="170" cy="132" rx="120" ry="10" fill="${INK}" opacity="0.14"/>
    ${shadow(id, `
      <rect x="28" y="70" width="284" height="26" rx="13" fill="${BIRCH}"/>
      <rect x="28" y="70" width="284" height="26" rx="13" fill="${grain(id)}" opacity="0.45"/>
      <rect x="28" y="73" width="284" height="8" rx="4" fill="#ffffff" opacity="0.42"/>
      <rect x="28" y="70" width="284" height="26" rx="13" fill="none" stroke="${INK}" stroke-width="3"/>
      <rect x="292" y="64" width="22" height="38" rx="8" fill="${OAK}" stroke="${INK}" stroke-width="2.5"/>
      <ellipse cx="62" cy="83" rx="18" ry="14" fill="${PAPER}" stroke="${INK}" stroke-width="2.5"/>
      <ellipse cx="56" cy="80" rx="6" ry="4" fill="${SKY}" opacity="0.55"/>
      <line x1="86" y1="74" x2="270" y2="74" stroke="${OAK}" stroke-width="2.2" stroke-linecap="round"/>
      ${keyDots}
      <circle cx="118" cy="70" r="5" fill="${OCHRE}" stroke="${INK}" stroke-width="1.5"/>
    `)}`;
}

function clarinetArt(id) {
  const rings = [88, 112, 136, 160, 184, 208];
  const keys = rings.map((y, i) => (
    `<circle cx="${i % 2 ? 118 : 96}" cy="${y}" r="7" fill="${BIRCH}" stroke="${PAPER}" stroke-width="1.5"/>`
  )).join('');
  return `
    <ellipse cx="108" cy="312" rx="48" ry="10" fill="${INK}" opacity="0.16"/>
    ${shadow(id, `
      <path d="M78 236 L138 236 L156 292 L60 292 Z" fill="${INK}"/>
      <path d="M78 236 L138 236 L156 292 L60 292 Z" fill="${grain(id)}" opacity="0.35"/>
      <ellipse cx="108" cy="292" rx="48" ry="12" fill="#3f2e28"/>
      <ellipse cx="108" cy="288" rx="28" ry="7" fill="${INK}" opacity="0.65"/>
      <rect x="88" y="70" width="40" height="176" rx="16" fill="${INK}"/>
      <rect x="88" y="70" width="40" height="176" rx="16" fill="${grain(id)}" opacity="0.28"/>
      <rect x="94" y="78" width="10" height="150" rx="5" fill="#ffffff" opacity="0.08"/>
      <path d="M96 70 L124 70 L132 40 L112 28 Z" fill="#3a2c24"/>
      <path d="M114 36 L128 42 L122 48 Z" fill="${BIRCH}"/>
      <line x1="108" y1="86" x2="108" y2="220" stroke="${OAK}" stroke-width="2" opacity="0.7"/>
      ${keys}
      <rect x="84" y="228" width="48" height="8" rx="3" fill="${OCHRE}"/>
    `)}`;
}

function hornArt(id) {
  return `
    <ellipse cx="150" cy="214" rx="90" ry="12" fill="${INK}" opacity="0.16"/>
    ${shadow(id, `
      <circle cx="132" cy="128" r="58" fill="none" stroke="${OCHRE}" stroke-width="18"/>
      <circle cx="132" cy="128" r="58" fill="none" stroke="${grain(id)}" stroke-width="18" opacity="0.45"/>
      <circle cx="132" cy="128" r="34" fill="none" stroke="#E2C27A" stroke-width="12"/>
      <circle cx="118" cy="108" r="10" fill="none" stroke="${OCHRE}" stroke-width="8"/>
      <path d="M176 96
        C230 78 292 96 300 128
        C292 176 230 190 176 164
        C196 156 214 146 214 128
        C214 112 198 104 176 96 Z" fill="${OCHRE}"/>
      <path d="M176 96
        C230 78 292 96 300 128
        C292 176 230 190 176 164
        C196 156 214 146 214 128
        C214 112 198 104 176 96 Z" fill="${grain(id)}" opacity="0.4"/>
      <path d="M214 112 C250 112 276 120 286 128 C276 140 250 146 214 146" fill="#7A6244" opacity="0.45"/>
      <ellipse cx="214" cy="128" rx="10" ry="18" fill="#F8E7B8" opacity="0.35"/>
      <path d="M84 128 C60 128 40 112 28 96" fill="none" stroke="${OCHRE}" stroke-width="10" stroke-linecap="round"/>
      <ellipse cx="26" cy="92" rx="8" ry="6" fill="${BIRCH}" stroke="${INK}" stroke-width="2"/>
      <rect x="118" y="116" width="9" height="28" rx="3" fill="${PAPER}" stroke="${INK}" stroke-width="1.5"/>
      <rect x="132" y="110" width="9" height="34" rx="3" fill="${PAPER}" stroke="${INK}" stroke-width="1.5"/>
      <rect x="146" y="116" width="9" height="28" rx="3" fill="${PAPER}" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="122" cy="112" r="4" fill="${INK}"/>
      <circle cx="136" cy="106" r="4" fill="${INK}"/>
      <circle cx="150" cy="112" r="4" fill="${INK}"/>
    `)}`;
}

function timpaniArt(id) {
  function drum(x, y, r) {
    return `
      <path d="M${x - r} ${y}
        Q${x - r} ${y + r * 0.95} ${x} ${y + r * 0.95}
        Q${x + r} ${y + r * 0.95} ${x + r} ${y} Z" fill="${CLAY}"/>
      <path d="M${x - r} ${y}
        Q${x - r} ${y + r * 0.95} ${x} ${y + r * 0.95}
        Q${x + r} ${y + r * 0.95} ${x + r} ${y} Z" fill="${grain(id)}" opacity="0.4"/>
      <path d="M${x - r * 0.72} ${y + 8}
        Q${x - r * 0.2} ${y + r * 0.7} ${x + r * 0.15} ${y + r * 0.45}" fill="none" stroke="#ffffff" stroke-width="3" opacity="0.25" stroke-linecap="round"/>
      <ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.28}" fill="${PAPER}"/>
      <ellipse cx="${x}" cy="${y - 2}" rx="${r * 0.82}" ry="${r * 0.18}" fill="${BIRCH}"/>
      <ellipse cx="${x - r * 0.28}" cy="${y - r * 0.06}" rx="${r * 0.22}" ry="${r * 0.08}" fill="#ffffff" opacity="0.55"/>
      ${[-0.7, -0.25, 0.25, 0.7].map((t) => (
        `<rect x="${x + r * t - 4}" y="${y - 4}" width="8" height="14" rx="2" fill="${OCHRE}" stroke="${INK}" stroke-width="1"/>`
      )).join('')}
      <rect x="${x - 8}" y="${y + r * 0.9}" width="16" height="18" rx="3" fill="${OAK}"/>`;
  }
  return `
    <ellipse cx="170" cy="220" rx="130" ry="12" fill="${INK}" opacity="0.15"/>
    ${shadow(id, `
      ${drum(118, 118, 62)}
      ${drum(230, 132, 48)}
      <line x1="64" y1="96" x2="104" y2="150" stroke="${OAK}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="60" cy="90" r="10" fill="${PAPER}" stroke="${INK}" stroke-width="2"/>
      <line x1="250" y1="70" x2="210" y2="140" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="254" cy="64" r="10" fill="${BIRCH}" stroke="${INK}" stroke-width="2"/>
    `)}`;
}

function pianoArt(id) {
  const whites = Array.from({ length: 12 }, (_, i) => (
    `<rect x="${42 + i * 20}" y="168" width="18" height="36" rx="2" fill="${PAPER}" stroke="${BIRCH}" stroke-width="1"/>`
  )).join('');
  const blacks = [0, 1, 3, 4, 5, 7, 8, 10].map((i) => (
    `<rect x="${56 + i * 20}" y="168" width="12" height="22" rx="2" fill="${INK}"/>`
  )).join('');
  return `
    <ellipse cx="170" cy="242" rx="120" ry="11" fill="${INK}" opacity="0.16"/>
    ${shadow(id, `
      <rect x="48" y="196" width="12" height="42" rx="4" fill="${INK}"/>
      <rect x="270" y="196" width="12" height="42" rx="4" fill="${INK}"/>
      <rect x="158" y="200" width="12" height="38" rx="4" fill="${INK}"/>
      <path d="M36 112 L300 112 L292 64 L78 78 Z" fill="${OAK}"/>
      <path d="M36 112 L300 112 L292 64 L78 78 Z" fill="${grain(id)}" opacity="0.45"/>
      <path d="M36 112 L300 112 L292 64 L78 78 Z" fill="none" stroke="${INK}" stroke-width="3"/>
      <rect x="118" y="78" width="92" height="8" rx="2" fill="${BIRCH}" stroke="${INK}" stroke-width="1.5"/>
      <rect x="36" y="112" width="264" height="78" rx="8" fill="${INK}"/>
      <rect x="36" y="112" width="264" height="78" rx="8" fill="${grain(id)}" opacity="0.25"/>
      <rect x="48" y="122" width="70" height="10" rx="4" fill="#ffffff" opacity="0.1"/>
      <rect x="36" y="164" width="264" height="44" rx="4" fill="${BIRCH}"/>
      ${whites}
      ${blacks}
      <rect x="150" y="214" width="8" height="16" rx="2" fill="${OCHRE}"/>
      <rect x="166" y="214" width="8" height="16" rx="2" fill="${INK}"/>
      <rect x="182" y="214" width="8" height="16" rx="2" fill="${OCHRE}"/>
    `)}`;
}

function harpArt(id) {
  const strings = Array.from({ length: 11 }, (_, i) => {
    const t = i / 10;
    const x1 = 78 + t * 78;
    const y1 = 78 - t * 18;
    const x2 = 96 + t * 28;
    const y2 = 250 - t * 20;
    return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${i % 2 ? OCHRE : PAPER}" stroke-width="1.4"/>`;
  }).join('');
  return `
    <ellipse cx="130" cy="308" rx="78" ry="12" fill="${INK}" opacity="0.16"/>
    ${shadow(id, `
      <path d="M70 286
        C48 220 52 120 96 64
        L118 78
        C86 128 84 214 102 286 Z" fill="${OAK}"/>
      <path d="M70 286
        C48 220 52 120 96 64
        L118 78
        C86 128 84 214 102 286 Z" fill="${grain(id)}" opacity="0.5"/>
      <path d="M70 286 C48 220 52 120 96 64" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      <rect x="168" y="58" width="18" height="220" rx="9" fill="${OCHRE}"/>
      <rect x="168" y="58" width="18" height="220" rx="9" fill="${grain(id)}" opacity="0.35"/>
      <rect x="172" y="70" width="6" height="180" rx="3" fill="#ffffff" opacity="0.25"/>
      <path d="M96 64 Q150 28 186 62" fill="none" stroke="${OCHRE}" stroke-width="16" stroke-linecap="round"/>
      <path d="M96 64 Q150 28 186 62" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="118" cy="40" r="5" fill="${PAPER}" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="142" cy="32" r="5" fill="${PAPER}" stroke="${INK}" stroke-width="1.5"/>
      <circle cx="164" cy="36" r="5" fill="${PAPER}" stroke="${INK}" stroke-width="1.5"/>
      ${strings}
      <ellipse cx="130" cy="286" rx="78" ry="16" fill="${OAK}" stroke="${INK}" stroke-width="3"/>
      <rect x="92" y="292" width="6" height="14" rx="2" fill="${INK}"/>
      <rect x="112" y="294" width="6" height="12" rx="2" fill="${INK}"/>
      <rect x="150" y="294" width="6" height="12" rx="2" fill="${INK}"/>
    `)}`;
}

const DRAW = {
  violin: violinArt,
  cello: celloArt,
  flute: fluteArt,
  clarinet: clarinetArt,
  horn: hornArt,
  timpani: timpaniArt,
  piano: pianoArt,
  harp: harpArt,
};

/** One instrument, full enough to name with a glance. `id` must be unique on the page. */
export function instrumentSvg(kind, { id, label } = {}) {
  const draw = DRAW[kind] || DRAW.violin;
  const [w, h] = BOX[kind] || BOX.violin;
  const svgId = id || `inst-${kind}`;
  return svgWrap(draw(svgId), {
    w,
    h,
    id: svgId,
    label: label || NAME[kind] || 'Instrument',
  });
}

/** The doll and the instrument, as two toys sharing a seat. */
export function playerSvg(kind, lane = 0, prefix = 'seat') {
  const who = castFor(kind, lane);
  const id = `${prefix}-${lane}-${who}`;
  const person = CAST[who];
  return `<span class="ma-doll">${woodPortrait(who, { id })}</span><span class="ma-axe">${instrumentSvg(kind, { id: `${id}-axe`, label: person?.name || NAME[kind] })}</span>`;
}

function springScene() {
  return `
    <rect width="320" height="400" rx="28" fill="${BIRCH}"/>
    <rect x="16" y="16" width="288" height="368" rx="22" fill="${PAPER}"/>
    <circle cx="250" cy="78" r="32" fill="${OCHRE}"/>
    <circle cx="238" cy="68" r="12" fill="#ffffff" opacity="0.4"/>
    <ellipse cx="160" cy="318" rx="130" ry="46" fill="${SAGE}" opacity="0.55"/>
    <ellipse cx="90" cy="300" rx="70" ry="28" fill="#8AA47C" opacity="0.45"/>
    <ellipse cx="70" cy="150" rx="16" ry="8" fill="${SAGE}" transform="rotate(-30 70 150)"/>
    <ellipse cx="96" cy="132" rx="14" ry="7" fill="${SAGE}" transform="rotate(20 96 132)"/>
    <ellipse cx="54" cy="168" rx="12" ry="6" fill="#8AA47C" transform="rotate(40 54 168)"/>`;
}

function fifthScene() {
  const blocks = [36, 78, 120].map((x) => (
    `<rect x="${x}" y="64" width="32" height="48" rx="8" fill="${OAK}" stroke="${INK}" stroke-width="2"/>`
  )).join('');
  return `
    <rect width="320" height="400" rx="28" fill="${BIRCH}"/>
    <rect x="16" y="16" width="288" height="368" rx="22" fill="#E7D3B4"/>
    <rect x="28" y="48" width="264" height="78" rx="16" fill="${PAPER}" stroke="${INK}" stroke-width="2" opacity="0.9"/>
    ${blocks}
    <rect x="164" y="40" width="44" height="72" rx="10" fill="${OCHRE}" stroke="${INK}" stroke-width="2"/>`;
}

function nightScene() {
  return `
    <rect width="320" height="400" rx="28" fill="${BIRCH}"/>
    <rect x="16" y="16" width="288" height="368" rx="22" fill="${SKY}"/>
    <rect x="16" y="250" width="288" height="134" rx="0" fill="#6E8494"/>
    <circle cx="230" cy="96" r="28" fill="${PAPER}"/>
    <circle cx="218" cy="88" r="22" fill="${SKY}"/>
    <rect x="48" y="70" width="110" height="140" rx="8" fill="${BIRCH}" stroke="${INK}" stroke-width="3"/>
    <rect x="58" y="80" width="90" height="120" fill="#1E3340"/>
    <path d="M103 80 V200 M58 140 H148" stroke="${BIRCH}" stroke-width="4"/>
    <circle cx="92" cy="112" r="3" fill="${OCHRE}"/>
    <circle cx="124" cy="100" r="2" fill="${PAPER}"/>
    <circle cx="118" cy="128" r="2" fill="${PAPER}" opacity="0.8"/>`;
}

function nocturneScene() {
  const lines = [250, 274, 298, 322].map((y, i) => (
    `<path d="M28 ${y} Q90 ${y - 10} 160 ${y} T292 ${y}" fill="none" stroke="${SKY}" stroke-width="${5 - i}" stroke-linecap="round" opacity="${0.85 - i * 0.12}"/>`
  )).join('');
  return `
    <rect width="320" height="400" rx="28" fill="${BIRCH}"/>
    <rect x="16" y="16" width="288" height="368" rx="22" fill="${PAPER}"/>
    <circle cx="246" cy="86" r="26" fill="${OCHRE}" opacity="0.9"/>
    <circle cx="236" cy="78" r="10" fill="#ffffff" opacity="0.35"/>
    ${lines}
    <rect x="40" y="210" width="150" height="12" rx="6" fill="${OAK}"/>`;
}

const SCENES = {
  'vivaldi-spring': springScene,
  'beethoven-fifth': fifthScene,
  'mozart-nachtmusik': nightScene,
  'chopin-nocturne': nocturneScene,
};

/** A piece card: a little scene, the instrument, and the person who is listening. */
export function portrait(pieceId, slot = 'card') {
  const kind = PIECE_KIND[pieceId] || 'violin';
  const who = LISTENER[pieceId] || 'audrey';
  const uid = `${slot}-${pieceId}`;
  const scene = (SCENES[pieceId] || springScene)();
  return `<span class="ma-plaque" data-piece="${esc(pieceId)}" aria-hidden="true">
    <span class="ma-plaque-scene">${plainSvg(scene, { w: 320, h: 400, label: NAME[kind] })}</span>
    <span class="ma-plaque-instrument">${instrumentSvg(kind, { id: `inst-${uid}` })}</span>
    <span class="ma-plaque-who">${woodPortrait(who, { id: `who-${uid}` })}</span>
  </span>`;
}

/** The wooden theater the instruments stand in. One picture, painted once. */
export function hallScenery(id = 'hall-scene') {
  const planks = Array.from({ length: 7 }, (_, i) => {
    const y = 560 + i * 42;
    return `<path d="M${20 - i * 8} ${y} H${1260 + i * 8}" fill="none" stroke="${INK}" stroke-width="2" opacity="0.13"/>`;
  }).join('');
  const lights = [180, 340, 500, 660, 820, 980, 1140].map((x) => (
    `<circle cx="${x}" cy="842" r="8" fill="${OCHRE}" stroke="${INK}" stroke-width="2"/>`
  )).join('');
  const body = `
    <rect width="1280" height="900" fill="#3f2e28"/>
    <path d="M70 36 H1210 V520 H70 Z" fill="${INK}"/>
    <path d="M110 70 H1170 V490 H110 Z" fill="#6a5142"/>
    <ellipse cx="640" cy="360" rx="340" ry="150" fill="${OCHRE}" opacity="0.14"/>
    <path d="M0 0 H150 V620 C150 620 120 200 70 80 C40 20 0 0 0 0 Z" fill="${CLAY}"/>
    <path d="M1280 0 H1130 V620 C1130 620 1160 200 1210 80 C1240 20 1280 0 1280 0 Z" fill="${CLAY}"/>
    <path d="M18 70 C18 70 40 160 48 300" fill="none" stroke="#A87458" stroke-width="8" opacity="0.45"/>
    <path d="M36 90 C36 90 58 180 64 320" fill="none" stroke="#E2B198" stroke-width="5" opacity="0.28"/>
    <path d="M1262 70 C1262 70 1240 160 1232 300" fill="none" stroke="#A87458" stroke-width="8" opacity="0.45"/>
    <rect x="120" y="24" width="1040" height="42" rx="8" fill="${CLAY}"/>
    <rect x="120" y="24" width="1040" height="42" rx="8" fill="${grain(id)}" opacity="0.35"/>
    <path d="M160 470 H1120 L1180 548 H100 Z" fill="#B6966F"/>
    <path d="M160 470 H1120 L1180 548 H100 Z" fill="${grain(id)}" opacity="0.4"/>
    <path d="M40 548 H1240 L1320 900 H-40 Z" fill="${OAK}"/>
    <path d="M40 548 H1240 L1320 900 H-40 Z" fill="${grain(id)}" opacity="0.5"/>
    ${planks}
    <rect x="0" y="852" width="1280" height="48" fill="${BIRCH}"/>
    <rect x="0" y="852" width="1280" height="10" fill="#ffffff" opacity="0.25"/>
    ${lights}`;
  return svgWrap(body, { w: 1280, h: 900, id, label: 'Concert hall' });
}

function iconWrap(body) {
  return `<svg viewBox="0 0 80 64" aria-hidden="true">${body}</svg>`;
}

export const HALL_ICON = iconWrap(`
  <path d="M6 10 H22 V50 H6 Z" fill="${CLAY}" stroke="${INK}" stroke-width="2.5"/>
  <path d="M58 10 H74 V50 H58 Z" fill="${CLAY}" stroke="${INK}" stroke-width="2.5"/>
  <path d="M10 50 H70 V58 H10 Z" fill="${OAK}" stroke="${INK}" stroke-width="2.5"/>
  <path d="M34 28
    C28 28 26 34 28 38
    C26 40 30 44 34 44
    C38 44 42 40 40 38
    C42 34 40 28 34 28 Z" fill="${OCHRE}" stroke="${INK}" stroke-width="2"/>
  <path d="M33 18 V30" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
  <circle cx="33" cy="16" r="3" fill="${INK}"/>
  <path d="M22 24 L48 40" stroke="${BIRCH}" stroke-width="2" stroke-linecap="round"/>
`);

export const PLAY_ICON = iconWrap(`
  <rect x="8" y="14" width="16" height="36" rx="8" fill="${CLAY}" stroke="${INK}" stroke-width="2.5"/>
  <rect x="32" y="14" width="16" height="36" rx="8" fill="${SAGE}" stroke="${INK}" stroke-width="2.5"/>
  <rect x="56" y="14" width="16" height="36" rx="8" fill="${OCHRE}" stroke="${INK}" stroke-width="2.5"/>
  <ellipse cx="16" cy="22" rx="4" ry="3" fill="#ffffff" opacity="0.45"/>
  <ellipse cx="40" cy="22" rx="4" ry="3" fill="#ffffff" opacity="0.45"/>
  <ellipse cx="64" cy="22" rx="4" ry="3" fill="#ffffff" opacity="0.45"/>
  <circle cx="16" cy="28" r="3" fill="${PAPER}" stroke="${INK}" stroke-width="1.4"/>
  <circle cx="64" cy="40" r="3" fill="${PAPER}" stroke="${INK}" stroke-width="1.4"/>
`);

export const BATON_ICON = iconWrap(`
  <circle cx="40" cy="34" r="22" fill="none" stroke="${OAK}" stroke-width="3" opacity="0.7"/>
  <path d="M18 46 L52 18" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
  <circle cx="54" cy="16" r="7" fill="${PAPER}" stroke="${INK}" stroke-width="2.5"/>
  <path d="M22 28 C32 24 40 40 54 34" fill="none" stroke="${CLAY}" stroke-width="3" stroke-linecap="round"/>
`);

export const BOOK_ICON = iconWrap(`
  <path d="M10 12 H36 C40 12 40 16 40 16 V52 C40 52 40 48 36 48 H10 Z" fill="${PAPER}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M70 12 H44 C40 12 40 16 40 16 V52 C40 52 40 48 44 48 H70 Z" fill="${BIRCH}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M18 24 H32 M18 32 H30" stroke="${OAK}" stroke-width="2" stroke-linecap="round"/>
  <circle cx="54" cy="30" r="7" fill="${OCHRE}" stroke="${INK}" stroke-width="2"/>
  <path d="M54 22 V30" stroke="${INK}" stroke-width="1.6"/>
`);
