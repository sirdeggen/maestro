/** Play-along clock, taps, and chart checks. No grades and no streak. */

export const LEAD = 1.65;
export const TRAVEL = 2.15;
export const HIT_WINDOW = { easy: 0.22, medium: 0.16 };
export const MIN_TAP = 80;

export const IPAD_VIEWS = [
  [1024, 768, { top: 0, right: 0, bottom: 0, left: 0 }],
  [768, 1024, { top: 0, right: 0, bottom: 0, left: 0 }],
  [1024, 768, { top: 24, right: 0, bottom: 21, left: 0 }],
  [768, 1024, { top: 47, right: 0, bottom: 34, left: 0 }],
  [744, 1133, { top: 24, right: 0, bottom: 20, left: 0 }],
  [1133, 744, { top: 24, right: 0, bottom: 20, left: 0 }],
  [1366, 1024, { top: 24, right: 0, bottom: 20, left: 0 }],
  [1024, 1366, { top: 24, right: 0, bottom: 20, left: 0 }],
];

const LANE_GAP = 12;
const SIDE_PAD = 14;

export function laneWidth(viewWidth, lanes, insets = {}) {
  const left = insets.left || 0;
  const right = insets.right || 0;
  const gaps = LANE_GAP * Math.max(0, lanes - 1);
  return (viewWidth - left - right - SIDE_PAD * 2 - gaps) / lanes;
}

export function chartIssues(chart) {
  const issues = [];
  if (!chart || typeof chart.duration !== 'number' || chart.duration <= 0) {
    return ['duration'];
  }
  for (const name of ['easy', 'medium']) {
    const notes = chart[name];
    if (!Array.isArray(notes) || notes.length < 4) {
      issues.push(`${name} short`);
      continue;
    }
    let prev = -Infinity;
    notes.forEach((note, index) => {
      if (!note || typeof note.t !== 'number' || !Number.isFinite(note.t)) {
        issues.push(`${name} ${index} time`);
        return;
      }
      if (note.t < 0 || note.t > chart.duration) issues.push(`${name} ${index} outside`);
      if (note.t < prev) issues.push(`${name} unsorted`);
      if (prev !== -Infinity && note.t - prev < 0.2) issues.push(`${name} crowded`);
      prev = note.t;
      if (!Number.isInteger(note.lane) || note.lane < 0 || note.lane > 2) {
        issues.push(`${name} ${index} lane`);
      }
    });
  }
  if (!issues.length && chart.easy.length > chart.medium.length) issues.push('easy denser');
  const mediumTimes = new Set(chart.medium?.map((note) => note.t) || []);
  for (const note of chart.easy || []) {
    if (!mediumTimes.has(note.t)) issues.push(`easy ${note.t} missing`);
  }
  return issues;
}

export function notesFor(chart, difficulty) {
  const list = difficulty === 'medium' ? chart.medium : chart.easy;
  return list.map((note, index) => ({
    id: index,
    t: note.t,
    lane: note.lane,
  }));
}

/**
 * A tap near a note in that lane glows. Anything else is just a tap:
 * the note keeps traveling and the music does not stop.
 */
export function judgeTap(notes, taken, lane, time, window) {
  let best = null;
  let bestDist = window;
  for (const note of notes) {
    if (note.lane !== lane || taken.has(note.id)) continue;
    const dist = Math.abs(note.t - time);
    if (dist < bestDist || (dist === bestDist && best && note.t < best.t)) {
      best = note;
      bestDist = dist;
    }
  }
  if (!best) return { kind: 'open' };
  taken.add(best.id);
  return { kind: 'glow', note: best };
}

/** 1 is the top of the lane, 0 is the hit line, negative has passed by. */
export function noteTravel(noteTime, songTime, travel = TRAVEL) {
  return (noteTime - songTime) / travel;
}

/** The pad sits at this fraction of the lane. The note's center meets it at travel 0. */
export const HIT_LINE = 0.78;

/**
 * Where to paint one note. `y` is the top of the token in lane pixels.
 * `due` is the moment the hand should meet it. Pure: no DOM.
 */
export function noteFrame(travel, laneHeight, noteSize = 72) {
  const height = Number.isFinite(laneHeight) && laneHeight > 0 ? laneHeight : 0;
  const size = Number.isFinite(noteSize) && noteSize > 0 ? noteSize : 72;
  const along = Number.isFinite(travel) ? travel : 0;
  const near = Math.min(1, Math.max(0, 1 - along));
  const center = (1 - along) * height * HIT_LINE;
  return {
    visible: along <= 1.05,
    y: center - size / 2,
    scale: 0.7 + near * 0.35,
    due: along <= 0.16 && along >= -0.06,
    passed: along < -0.08,
  };
}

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
