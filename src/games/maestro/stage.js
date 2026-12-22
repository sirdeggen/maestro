/**
 * The stage around the lanes: golden solo notes, the hall warming up, and the audience.
 * It only ever grows warmer: a missed note leaves the hall as it was. No side effects.
 */

/** Every eighth note is a solo: the player stands, and the hall says bravo. */
export const SOLO_EVERY = 8;
export const SEATS = 14;

/** Mark the solos. The first one comes once a few notes have passed, never as the opener. */
export function withSolos(notes, every = SOLO_EVERY) {
  return notes.map((note, index) => ({ ...note, solo: (index + 1) % every === 0 }));
}

/**
 * How warm the hall is, 0 to 1. It counts the notes met against the notes gone by, with a
 * gentle start so the first few taps already light it, and never drops below what it was.
 */
export function warmth(met, passed, before = 0) {
  const seen = Math.max(6, passed);
  const now = Math.min(1, Math.max(0, met / seen));
  return Math.max(before, Math.min(1, now));
}

/** How many of the audience are up on their feet. Someone is always listening. */
export function standing(level, seats = SEATS) {
  const n = Math.round(Math.min(1, Math.max(0, level)) * seats);
  return Math.max(1, Math.min(seats, n));
}

/** The line under the end card. Every ending is a happy one; some are bigger. */
export function ovation(met, total) {
  const share = total > 0 ? met / total : 0;
  if (share >= 0.7) return { size: 'hall', line: 'The whole hall stood up and cheered.' };
  if (share >= 0.35) return { size: 'many', line: 'The hall clapped along with you.' };
  return { size: 'front', line: 'The front row clapped along.' };
}

/** How many claps the end card plays: a bigger ovation is a longer round. */
export function clapCount(size) {
  if (size === 'hall') return 26;
  if (size === 'many') return 16;
  return 8;
}

/**
 * The main beat nearest `song`, from the easy chart, and how far off it is (seconds).
 * Conducting pulses the ring on these beats and the players light up when a tap lands near one.
 */
export function nearestBeat(beats, song) {
  let lo = 0;
  let hi = beats.length - 1;
  if (hi < 0) return null;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (beats[mid] < song) lo = mid + 1;
    else hi = mid;
  }
  let best = lo;
  if (lo > 0 && Math.abs(beats[lo - 1] - song) <= Math.abs(beats[lo] - song)) best = lo - 1;
  return { index: best, t: beats[best], off: Math.abs(beats[best] - song) };
}

/** 1 right on a beat, fading to 0 by `width` seconds after it: the ring's pulse. */
export function pulseAt(beats, song, width = 0.32) {
  const near = nearestBeat(beats, song);
  if (!near) return 0;
  const since = song - near.t;
  if (since < 0) {
    const prev = near.index > 0 ? song - beats[near.index - 1] : Infinity;
    return prev >= 0 && prev < width ? 1 - prev / width : 0;
  }
  return since < width ? 1 - since / width : 0;
}

/** The section player for a lane name: the picture on the stage above that lane. */
export function playerFor(laneName) {
  const name = String(laneName || '').toLowerCase();
  if (name.includes('keys') || name === 'middle') return 'piano';
  if (name.includes('bass')) return 'cello';
  if (name.includes('wind')) return 'flute';
  if (name.includes('brass')) return 'horn';
  return 'violin';
}
