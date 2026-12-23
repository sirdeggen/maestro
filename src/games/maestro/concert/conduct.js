// The silent baton. Her hand's height sets how loud the recording is; the beat she taps lights a
// ripple and pulses the sunburst. Nothing she does can fail, and nothing she does makes a sound.

/** `fromTop` is 0 at the top of the stage (a little louder) and 1 at the bottom. */
export function swellGain(fromTop) {
  const y = Math.min(1, Math.max(0, Number(fromTop) || 0));
  return 0.35 + (1 - y) * 0.65;
}

/** Hand height to the dynamic mark lit on the left edge (pp .. ff). */
export function markFor(fromTop) {
  const g = swellGain(fromTop);
  return Math.max(0, Math.min(5, Math.round(((g - 0.35) / 0.65) * 5)));
}
