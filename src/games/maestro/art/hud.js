// Small pieces of interface art: the mini sunburst (fifteen rays, one per puzzle solved),
// a head-and-shoulders portrait for speech, the dynamic lamps.
import { rays } from './motifs.js';
import { audreyFront, maestra, wren } from './characters.js';
import { CAST } from '../../../cast.js';

export function miniSun(lit, { w = 110, h = 58, glow = true } = {}) {
  const arr = Array.from({ length: 15 }, (_, i) => i < lit);
  return `<svg class="mini-sun" viewBox="-60 -64 120 66" width="${w}" height="${h}" role="img" aria-label="${lit} of 15 rays lit">${rays(0, 0, 14, 58, 15, { arc: 180, lit: arr, glow, gap: 2 })}<path d="M-14 0A14 14 0 0 1 14 0Z" fill="url(#velvet)" stroke="url(#gold)" stroke-width="1.5"/></svg>`;
}

/** The speaker's head in a round medallion. */
export function portrait(who, pose = 'speaking') {
  let inner = '';
  if (who === 'audrey') inner = audreyFront(pose === 'idle' ? 'speaking' : pose, { cast: CAST.audrey });
  else if (who === 'maestra') inner = maestra(pose);
  else if (who === 'wren') inner = wren(pose);
  const vb = who === 'maestra' ? '-66 -20 132 132' : '-64 -16 128 128';
  return `<svg viewBox="${vb}" aria-hidden="true">${inner}</svg>`;
}
export const SPEAKER_NAME = { audrey: 'Audrey', maestra: 'Maestra', wren: 'Wren' };
