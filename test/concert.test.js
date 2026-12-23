import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { charts } from '../src/games/maestro/charts.js';
import { armConcert, createLibrary, READY_MS } from '../src/games/maestro/concert/library.js';
import { bufferCovers, concertStillGoing, endedTooSoon, mp3Duration, outputLatency, smoothSongTime, songTimeAt } from '../src/games/maestro/concert/clock.js';
import { markFor, swellGain } from '../src/games/maestro/concert/conduct.js';
import { nearestBeat, pulseAt } from '../src/games/maestro/concert/pulse.js';
import { HALL_VOICES, RECORDINGS } from '../src/games/maestro/credits.js';
import { PIECES } from '../src/games/maestro/pieces.js';

const root = new URL('../src/games/maestro/', import.meta.url);
const ALLOWED = new Set(['CC0 1.0', 'CC BY 4.0', 'CC BY-SA 2.0', 'CC BY-SA 4.0', 'Public domain']);

test('every recording has a credit, a real licence, and a beat list that fits the excerpt', () => {
  const files = readdirSync(new URL('./audio/', root)).filter((n) => n.endsWith('.mp3')).sort();
  assert.deepEqual(files, RECORDINGS.map((r) => r.file).sort());
  assert.equal(charts.length, PIECES.length);
  for (const item of RECORDINGS) {
    assert.ok(ALLOWED.has(item.license), item.id);
    assert.match(item.sourceUrl, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    assert.match(item.licenseUrl, /^https:\/\//);
    assert.ok(item.performer.length > 8 && item.title.length > 8 && item.note.length > 8);
    const heard = mp3Duration(readFileSync(new URL(`./audio/${item.file}`, root)));
    const chart = charts.find((c) => c.id === item.id);
    assert.ok(Math.abs(heard - chart.duration) < 0.15, `${item.id} ${heard} vs ${chart.duration}`);
    assert.ok(chart.beats.length > 20 && chart.beats.every((t, i) => t >= 0 && t <= heard && (!i || t >= chart.beats[i - 1])), item.id);
  }
  assert.match(HALL_VOICES, /not recordings/i);
});

test('Beethoven keeps its two knocks, then the silence the story points at', () => {
  const fifth = charts.find((c) => c.id === 'beethoven-fifth');
  assert.ok(fifth.beats.some((t) => t < 3));
});

test('the heard clock lines up with the speaker, and a jumped clock does not skip the concert', () => {
  assert.ok(Math.abs(songTimeAt(10.08, 10, 0.08, 0)) < 1e-9);
  assert.ok(songTimeAt(10, 10, 0.08, 0) < 0);
  assert.equal(smoothSongTime(10.016, 10, 0.016, 1), 10.016);
  assert.ok(Math.abs(smoothSongTime(80, 10, 0.016, 1) - (10 + 0.016 * 1.08 + 0.002)) < 1e-9);
  assert.equal(endedTooSoon(8, 70), true); assert.equal(endedTooSoon(60, 70), false);
  assert.equal(bufferCovers(70.1, 70.243), true); assert.equal(bufferCovers(12, 70.243), false);
  assert.equal(concertStillGoing(12, 70.243), true); assert.equal(concertStillGoing(69, 70.243), false);
  assert.equal(outputLatency(null), 0.06);
  assert.equal(READY_MS, 5000);
});

test('the silent baton is gentle: hand height sets 0.35 to 1.0, a beat pulses and fades', () => {
  assert.ok(Math.abs(swellGain(0) - 1) < 1e-9); assert.ok(Math.abs(swellGain(1) - 0.35) < 1e-9);
  assert.equal(swellGain(-3), swellGain(0)); assert.equal(swellGain(9), swellGain(1));
  assert.equal(markFor(0), 5); assert.equal(markFor(1), 0);
  const beats = [1, 2, 3];
  assert.equal(pulseAt(beats, 2), 1); assert.ok(pulseAt(beats, 2.08) > 0 && pulseAt(beats, 2.08) < 1); assert.equal(pulseAt(beats, 2.5), 0); assert.equal(pulseAt([], 2), 0);
  assert.equal(nearestBeat(beats, 2.4), 2); assert.equal(nearestBeat([], 1), null);
});

test('recordings are fetched once, retried after a miss and decoded once; a recording starts only once the mixer runs', async () => {
  let fetches = 0; let fail = true;
  const lib = createLibrary(async () => { fetches += 1; if (fail) throw new Error('offline'); return new ArrayBuffer(64); });
  await assert.rejects(lib.bytesFor('a'));
  fail = false;
  await lib.bytesFor('a'); await lib.bytesFor('a');
  assert.equal(fetches, 2);
  let decodes = 0;
  const ctx = { decodeAudioData: (raw, ok) => { decodes += 1; ok({ duration: 70 }); } };
  const [x, y] = await Promise.all([lib.decode(ctx, 'a'), lib.decode(ctx, 'a')]);
  assert.equal(x, y); assert.equal(decodes, 1);
  // armConcert waits for the mixer
  const queued = []; let ran = 0;
  const audio = { play: (fn) => new Promise((resolve) => { queued.push(() => { fn({ currentTime: 0 }, {}, 0); resolve({ played: true }); }); }) };
  const armed = armConcert(audio, () => { ran += 1; });
  assert.equal(ran, 0); queued[0]();
  assert.deepEqual(await armed, { played: true }); assert.equal(ran, 1);
  assert.deepEqual(await armConcert(null, () => {}), { played: false });
});
