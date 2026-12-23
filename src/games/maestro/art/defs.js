// One hidden SVG holds every gradient, pattern and filter the art refers to by id.
// Gold leaf (6.4 recipe 2), velvet, lacquer, brass, light beams. Static only: nothing here is
// ever put on a moving element.
import { C } from './palette.js';

const stops = (list) => list.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('');
const lin = (id, x1, y1, x2, y2, list, extra = '') => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"${extra}>${stops(list)}</linearGradient>`;
const rad = (id, list, extra = 'cx="0.5" cy="0.5" r="0.5"') => `<radialGradient id="${id}" ${extra}>${stops(list)}</radialGradient>`;

const GOLD = [[0, '#7A5A1C'], [0.18, C.gold], [0.38, C.goldHi], [0.52, C.champagne], [0.72, '#A8812F'], [0.88, C.champagne], [1, '#6A4D16']];

export function defsMarkup() {
  return `<svg id="mx-defs" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
${lin('gold', 0, 0, 1, 1, GOLD)}
${lin('goldV', 0, 0, 0, 1, GOLD)}
${lin('goldH', 0, 0, 1, 0, GOLD)}
${lin('goldDark', 0, 0, 1, 1, [[0, '#5E4514'], [0.4, '#A8812F'], [0.6, '#C9A24B'], [1, '#5E4514']])}
${lin('brass', 0, 0, 1, 0, [[0, '#5E4514'], [0.25, '#C9A24B'], [0.45, '#FFF0C0'], [0.6, '#E3C27A'], [1, '#6A4D16']])}
${lin('velvet', 0, 0, 1, 0, [[0, C.burgundyDeep], [0.5, C.burgundy], [1, C.burgundyDeep]])}
${lin('velvetV', 0, 0, 0, 1, [[0, C.burgundy], [1, C.burgundyDeep]])}
${lin('emeraldV', 0, 0, 0, 1, [[0, C.emerald], [1, C.emeraldDeep]])}
${lin('lacquer', 0, 0, 1, 1, [[0, '#2B2127'], [0.4, '#150F13'], [1, '#0B0A0C']])}
${lin('gloss', 0, 0, 1, 1, [[0, '#ffffff', 0.16], [0.4, '#ffffff', 0], [1, '#ffffff', 0]])}
${lin('beamV', 0, 0, 0, 1, [[0, C.spot, 0.34], [0.55, C.spot, 0.12], [1, C.spot, 0.03]])}
${lin('beamWide', 0, 0, 0, 1, [[0, C.champagne, 0.22], [0.6, C.champagne, 0.08], [1, C.champagne, 0.02]])}
${lin('beamCold', 0, 0, 0, 1, [[0, '#DCE8FF', 0.28], [0.6, '#DCE8FF', 0.1], [1, '#DCE8FF', 0.02]])}
${rad('pool', [[0, C.spot, 0.55], [0.6, C.spot, 0.18], [1, C.spot, 0]])}
${rad('glow', [[0, C.goldHi, 0.9], [0.4, C.champagne, 0.35], [1, C.gold, 0]])}
${rad('glowWarm', [[0, '#FFE3A0', 0.8], [0.5, '#FFC76B', 0.25], [1, '#FFC76B', 0]])}
${rad('vignette', [[0.55, '#000', 0], [1, '#000', 0.62]], 'cx="0.5" cy="0.5" r="0.75"')}
${rad('lampOn', [[0, C.goldHi], [0.55, C.champagne], [1, C.gold]], 'cx="0.38" cy="0.35" r="0.7"')}
${rad('lampOff', [[0, '#4A3828'], [1, C.walnut]], 'cx="0.38" cy="0.35" r="0.7"')}
${rad('moon', [[0, '#F4FAFF'], [0.7, '#BFD4E6'], [1, '#93AEC8']], 'cx="0.4" cy="0.38" r="0.65"')}
${rad('skinG', [[0, '#FBE0C6'], [0.75, C.skin], [1, C.skinShade]], 'cx="0.4" cy="0.35" r="0.75"')}
${lin('amber', 0, 0, 1, 1, [[0, '#C98A3A'], [0.5, '#A8641F'], [1, '#6E3A14']])}
${lin('copperG', 0, 0, 1, 1, [[0, '#E08A5A'], [0.5, C.copper], [1, '#6A2A12']])}
${lin('steelG', 0, 0, 1, 1, [[0, '#F2F5F8'], [0.45, C.steel], [1, '#7A838E']])}
${lin('rim', 0, 0, 1, 1, [[0, '#FFF0C0', 0.95], [0.38, '#FFF0C0', 0.0], [1, '#FFF0C0', 0]])}
${lin('shade', 0.2, 0.1, 0.9, 1, [[0, '#000', 0], [0.55, '#000', 0.05], [1, '#1A0A12', 0.42]])}
${lin('shadeSoft', 0.1, 0, 0.9, 1, [[0, '#000', 0], [1, '#1A0A12', 0.26]])}
${lin('edgeL', 0, 0, 1, 0, [[0, '#000', 0.55], [0.5, '#000', 0.1], [1, '#000', 0.35]])}
${lin('edgeR', 0, 0, 1, 0, [[0, '#000', 0.35], [0.5, '#000', 0.1], [1, '#000', 0.55]])}
${lin('skyDusk', 0, 0, 0, 1, [[0, '#1B2144'], [0.5, '#3A3F6B'], [0.85, '#7A6490'], [1, '#C98A98']])}
${lin('skyNight', 0, 0, 0, 1, [[0, '#070A1C'], [1, '#16204A']])}
${lin('skyStorm', 0, 0, 0, 1, [[0, '#1C2233'], [0.6, '#2B3247'], [1, '#46506A']])}
${lin('skySnow', 0, 0, 0, 1, [[0, '#3B4B66'], [0.6, '#6B82A4'], [1, '#8FA6C4']])}
<linearGradient id="footBloom" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FFC76B" stop-opacity="0"/><stop offset=".38" stop-color="#FFC76B" stop-opacity=".30"/><stop offset=".72" stop-color="#FFC76B" stop-opacity=".08"/><stop offset="1" stop-color="#FFC76B" stop-opacity="0"/></linearGradient>
${lin('fogDark', 0, 0, 0, 1, [[0, '#07050A', 0.9], [1, '#07050A', 0]])}
<linearGradient id="doorGlow" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FFE3A0" stop-opacity=".9"/><stop offset="1" stop-color="#FFB050" stop-opacity=".2"/></linearGradient>
<linearGradient id="doorBeam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFC76B" stop-opacity=".5"/><stop offset="1" stop-color="#FFC76B" stop-opacity="0"/></linearGradient>
${lin('parquetFade', 0, 0, 0, 1, [[0, '#000', 0], [1, '#000', 0.55]])}
${lin('reflect', 0, 0, 0, 1, [[0, '#fff', 0.2], [1, '#fff', 0]])}
<pattern id="chevron" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="${C.walnut}"/><path d="M0 12 L12 0 L24 12 M0 24 L12 12 L24 24" fill="none" stroke="${C.walnutLight}" stroke-width="5"/><path d="M0 12 L12 0 L24 12" fill="none" stroke="${C.gold}" stroke-opacity=".28" stroke-width="1"/></pattern>
<pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 3 H6" stroke="${C.ivoryDim}" stroke-opacity=".38" stroke-width=".7"/></pattern>
<pattern id="zig" width="28" height="14" patternUnits="userSpaceOnUse"><path d="M0 11 L7 3 L14 11 L21 3 L28 11" fill="none" stroke="${C.gold}" stroke-width="2"/></pattern>
<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" result="n"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope=".5"/></feComponentTransfer></filter>
<filter id="pile" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".05 .9" numOctaves="3" seed="9"/><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 .6  0 0 0 0 .6  0 0 0 .5 0"/></filter>
<filter id="soft6" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="soft3" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>
<filter id="soft14" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
</defs></svg>`;
}

let installed = false;
export function installDefs(doc = document) {
  if (installed || doc.getElementById('mx-defs')) { installed = true; return; }
  installed = true;
  const holder = doc.createElement('div');
  holder.innerHTML = defsMarkup();
  doc.body.prepend(holder.firstChild);
}
