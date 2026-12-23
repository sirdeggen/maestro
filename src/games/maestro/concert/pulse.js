// The beats of each recording, as a pulse for the sunburst. Not a score and not a claim about what
// she played: a gentle light that follows the music.

/** The beat time nearest `time`, or null when the list is empty. */
export function nearestBeat(beats, time) {
  if (!beats?.length) return null;
  let best = beats[0];
  for (const b of beats) if (Math.abs(b - time) < Math.abs(best - time)) best = b;
  return best;
}

/** 1 right on a beat, fading to 0 over `width` seconds after it. */
export function pulseAt(beats, time, width = 0.16) {
  if (!beats?.length || !(time >= 0)) return 0;
  let last = -Infinity;
  for (const b of beats) { if (b <= time) last = b; else break; }
  const d = time - last;
  return d >= 0 && d < width ? 1 - d / width : 0;
}
