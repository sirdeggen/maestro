function svg(body, box = '0 0 64 64') {
  return `<svg viewBox="${box}" aria-hidden="true">${body}</svg>`;
}

export const HOME = svg(`
  <path d="M10 30 L32 12 L54 30" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M18 28 V52 H46 V28" fill="none" stroke="currentColor" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>
`);

export const BACK = svg(`
  <path d="M40 14 L18 32 L40 50" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
`);

export const SPEAKER = svg(`
  <path d="M14 24 H26 L40 14 V50 L26 40 H14 Z" fill="#E6D5B8" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>
  <path d="M46 24 Q54 32 46 40" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
`);

export { BOOK_ICON as BOOK, BATON_ICON as BATON, HALL_ICON as HALL, PLAY_ICON as PLAY } from './pictures.js';

export { instrumentSvg, playerSvg, portrait } from './pictures.js';

/** A small music note, for what floats up when a note is met. */
export const NOTE_MARK = svg(`
  <path d="M26 46 V14 L46 10 V40" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  <ellipse cx="20" cy="46" rx="8" ry="6" fill="currentColor"/>
  <ellipse cx="40" cy="42" rx="8" ry="6" fill="currentColor"/>
`);

/** A star, for a solo note. */
export const STAR = svg(`
  <path d="M32 6 L39 24 L58 25 L43 37 L48 56 L32 45 L16 56 L21 37 L6 25 L25 24 Z" fill="#D4A857" stroke="#5E4632" stroke-width="3" stroke-linejoin="round"/>
`);
