// Head-and-shoulders crops of the standing figures, for the board header. The figure is the same drawing
// as everywhere else (same hair, coat and face), cropped so the face is large enough to read.
import { audreyFront, maestra, wren } from './characters.js';
import { CAST } from '../../../cast.js';

const VB = { audrey: '-104 -22 214 290', wren: '-104 -22 214 290', maestra: '-122 -26 244 330' };

export function bust(kind, pose = 'idle', { flip = false } = {}) {
  const inner = kind === 'audrey' ? audreyFront(pose, { cast: CAST.audrey }) : kind === 'wren' ? wren(pose) : maestra(pose);
  return `<svg class="bust bust-${kind}${flip ? ' flip' : ''}" viewBox="${VB[kind]}" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${inner}</svg>`;
}
