// The concert clock: what the speaker is playing now, not what the mixer was told to play.
// Moved from the old play-along code; the lane and grading code is gone.

/**
 * songTime is the file position being heard.
 * Sample `offset` is heard at context time `startAt + latency`.
 */
export function songTimeAt(contextTime, startAt, latency, offset = 0) {
  return contextTime - (startAt + latency - offset);
}

/**
 * The audio clock sometimes jumps, or runs ahead of the wall clock.
 * Notes should keep the wall-clock pace, not skip to the bow.
 * `shown` is the last time painted. `wallStep` is seconds since that paint.
 * A steady clock (raw advancing with the wall) is left exactly as it is.
 */
export function smoothSongTime(raw, shown, wallStep, rate = 1) {
  if (!Number.isFinite(raw)) return Number.isFinite(shown) ? shown : 0;
  if (!Number.isFinite(shown)) return raw;
  const step = Number.isFinite(wallStep) && wallStep > 0 ? wallStep : 0;
  const speed = Number.isFinite(rate) && rate > 0 ? rate : 1;
  const ceiling = shown + step * speed * 1.08 + 0.002;
  return raw > ceiling ? ceiling : raw;
}

/**
 * The speaker stopped long before this much music could have been heard.
 * `remain` is the seconds left in the chart when the source started.
 */
export function endedTooSoon(wallSeconds, remain) {
  if (!(remain > 0) || !Number.isFinite(wallSeconds)) return false;
  return wallSeconds < remain * 0.75;
}

/** A decoded excerpt has to reach the chart. A short buffer is a bad decode, not a short piece. */
export function bufferCovers(bufferDuration, chartDuration) {
  if (!(chartDuration > 0) || !(bufferDuration > 0)) return false;
  return bufferDuration + 1 >= chartDuration;
}

/** The speaker stopped well before the chart. That is a glitch, not the ending. */
export function concertStillGoing(heard, duration) {
  if (!(duration > 0) || !Number.isFinite(heard)) return false;
  return heard < duration - 1.5;
}

export function outputLatency(ctx) {
  if (!ctx) return 0.06;
  const reported = Number(ctx.outputLatency || 0);
  const base = Number(ctx.baseLatency || 0);
  const sum = (Number.isFinite(reported) ? reported : 0) + (Number.isFinite(base) ? base : 0);
  if (sum <= 0) return 0.06;
  return Math.min(0.2, Math.max(0.03, sum));
}

const MPEG1_L3 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0];
const MPEG1_RATES = [44100, 48000, 32000];

/** Duration of a CBR or VBR MPEG-1 Layer III file, in seconds. */
export function mp3Duration(bytes) {
  const data = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let offset = 0;
  if (data.length > 10 && data[0] === 0x49 && data[1] === 0x44 && data[2] === 0x33) {
    const size = ((data[6] & 0x7f) << 21)
      | ((data[7] & 0x7f) << 14)
      | ((data[8] & 0x7f) << 7)
      | (data[9] & 0x7f);
    offset = 10 + size;
    if (data[5] & 0x10) offset += 10;
  }
  let samples = 0;
  let rate = 44100;
  let frames = 0;
  while (offset + 4 < data.length && frames < 20000) {
    if (data[offset] !== 0xff || (data[offset + 1] & 0xe0) !== 0xe0) {
      offset += 1;
      continue;
    }
    const b1 = data[offset + 1];
    const b2 = data[offset + 2];
    const version = (b1 >> 3) & 3;
    const layer = (b1 >> 1) & 3;
    const bitrateIndex = (b2 >> 4) & 0xf;
    const sampleIndex = (b2 >> 2) & 3;
    const padding = (b2 >> 1) & 1;
    if (version !== 3 || layer !== 1 || bitrateIndex === 0 || bitrateIndex === 15 || sampleIndex > 2) {
      offset += 1;
      continue;
    }
    const bitrate = MPEG1_L3[bitrateIndex] * 1000;
    rate = MPEG1_RATES[sampleIndex];
    const frameLen = Math.floor((144 * bitrate) / rate) + padding;
    if (frameLen < 4) {
      offset += 1;
      continue;
    }
    if (offset + frameLen > data.length) break;
    samples += 1152;
    frames += 1;
    offset += frameLen;
  }
  if (!frames) return 0;
  return samples / rate;
}
