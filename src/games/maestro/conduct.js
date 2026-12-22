/** A hand sets a gentle tempo and a swell. It never scolds. */

export function tempoRate(intervals, beat) {
  const usable = [];
  for (const gap of intervals) {
    if (typeof gap === 'number' && gap > 0.28 && gap < 2.6) usable.push(gap);
  }
  if (usable.length < 2 || !(beat > 0)) return 1;
  const sorted = [...usable].sort((a, b) => a - b);
  const mid = sorted[Math.floor(sorted.length / 2)];
  const rate = beat / mid;
  if (!Number.isFinite(rate)) return 1;
  return Math.min(1.12, Math.max(0.88, rate));
}

/** `fromTop` is 0 at the top of the stage (a little louder) and 1 at the bottom. */
export function swellGain(fromTop) {
  const y = Math.min(1, Math.max(0, Number(fromTop) || 0));
  return 0.48 + (1 - y) * 0.58;
}
