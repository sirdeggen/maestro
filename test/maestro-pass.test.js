import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { CAST } from '../src/cast.js';
import { armConcert, createLibrary } from '../src/games/maestro/concert.js';
import { INSTRUMENTS } from '../src/games/maestro/instruments.js';
import { shiftToFit } from '../src/games/maestro/hall.js';
import { HIT_LINE, bufferCovers, concertStillGoing, endedTooSoon, noteFrame, smoothSongTime } from '../src/games/maestro/play.js';
import { instrumentSvg, playerSvg, portrait } from '../src/games/maestro/pictures.js';

const root = new URL('../src/games/maestro/', import.meta.url);
const gameSource = readFileSync(new URL('./game.js', root), 'utf8');
const hallSource = readFileSync(new URL('./hall.js', root), 'utf8');

test('the hall is a painted stage, not a WebGL scene', () => {
  assert.doesNotMatch(hallSource, /from 'three'|THREE\./);
  assert.match(hallSource, /trackDrag/);
  assert.match(hallSource, /instrumentSvg/);
  assert.match(gameSource, /import\('\.\/hall\.js'\)/);
  assert.match(gameSource, /armConcert/);
  assert.match(gameSource, /createLibrary/);
  assert.match(gameSource, /noteFrame/);
  assert.doesNotMatch(gameSource, /ma-canvas|from 'three'/);
});

test('each instrument is a layered wooden drawing, and the players are the cast', () => {
  for (const item of INSTRUMENTS) {
    const svg = instrumentSvg(item.id, { id: `t-${item.id}`, label: item.name });
    assert.match(svg, /feGaussianBlur/, item.id);
    assert.match(svg, /-grain/, item.id);
    assert.ok(svg.length > 600, item.id);
  }
  const violin = playerSvg('violin', 0, 'play');
  assert.match(violin, new RegExp(CAST.audrey.hair));
  assert.match(violin, /class="ma-doll"/);
  assert.match(violin, /class="ma-bow"/);
  const cello = playerSvg('cello', 0, 'play');
  assert.match(cello, new RegExp(CAST.luke.hair));
  const plaque = portrait('beethoven-fifth', 'pick');
  assert.match(plaque, /ma-plaque/);
  assert.match(plaque, new RegExp(CAST.daddy.hair));
  assert.match(plaque, /feGaussianBlur/);
});

test('a jumped audio clock does not skip the concert, and a short decode is refused', () => {
  assert.equal(smoothSongTime(10.016, 10, 0.016, 1), 10.016);
  assert.ok(Math.abs(smoothSongTime(80, 10, 0.016, 1) - (10 + 0.016 * 1.08 + 0.002)) < 1e-9);
  assert.equal(smoothSongTime(3, 10, 0.016, 1), 3);
  assert.equal(endedTooSoon(8, 70), true);
  assert.equal(endedTooSoon(60, 70), false);
  assert.equal(smoothSongTime(12, null, 0, 1), 12);
  assert.equal(bufferCovers(70.1, 70.243), true);
  assert.equal(bufferCovers(69.4, 70.243), true);
  assert.equal(bufferCovers(12, 70.243), false);
  assert.equal(concertStillGoing(12, 70.243), true);
  assert.equal(concertStillGoing(69, 70.243), false);
  assert.match(hallSource, /visibility = 'hidden'/);
  assert.equal(shiftToFit(-40, 0, 1000, 120, 260, 16), -40);
  assert.equal(shiftToFit(-40, 0, 800, 760, 900, 16), -156);
  assert.equal(shiftToFit(-80, 0, 800, -30, 90, 16), -34);
});

test('a note meets the pad when its travel is zero', () => {
  const height = 400;
  const size = 72;
  const hit = noteFrame(0, height, size);
  assert.equal(HIT_LINE, 0.78);
  assert.ok(Math.abs(hit.y + size / 2 - height * HIT_LINE) < 1e-9);
  assert.equal(hit.due, true);
  assert.equal(hit.passed, false);
  assert.equal(noteFrame(1.2, height, size).visible, false);
  assert.equal(noteFrame(-0.1, height, size).passed, true);
  assert.equal(noteFrame(0.2, height, size).due, false);
});

test('a recording starts only once the mixer runs the queued tap', async () => {
  let queued = null;
  const audio = {
    play(fn) {
      queued = fn;
      return new Promise((resolve) => {
        queued.resolve = resolve;
      });
    },
  };
  let started = null;
  const pending = armConcert(audio, (ctx, _dest, time) => {
    started = { state: ctx.state, time };
  });
  assert.equal(started, null);
  queued({ state: 'running', currentTime: 4.5 }, {}, 4.5);
  queued.resolve({ played: true });
  assert.deepEqual(started, { state: 'running', time: 4.5 });
  assert.deepEqual(await pending, { played: true });

  let blown = 0;
  const dropped = await armConcert({
    play(fn) {
      try {
        fn({ currentTime: 1 }, {}, 1);
      } catch {
        return Promise.resolve({ played: false });
      }
      return Promise.resolve({ played: true });
    },
  }, () => {
    blown += 1;
    throw new Error('no speaker');
  });
  assert.equal(blown, 1);
  assert.deepEqual(dropped, { played: false });
});

test('recordings are fetched once, retried after a miss, and decoded once', async () => {
  let fetches = 0;
  const lib = createLibrary(async () => {
    fetches += 1;
    if (fetches === 1) throw new Error('offline');
    return new Uint8Array(32).buffer;
  });
  await assert.rejects(lib.bytesFor('spring'));
  const raw = await lib.bytesFor('spring');
  assert.equal(fetches, 2);
  assert.equal(await lib.bytesFor('spring'), raw);
  assert.equal(fetches, 2);

  let decoded = 0;
  const ctx = {
    decodeAudioData(copy, ok) {
      decoded += 1;
      assert.notEqual(copy, raw);
      assert.equal(copy.byteLength, raw.byteLength);
      ok({ id: 'pcm' });
    },
  };
  const [first, second] = await Promise.all([lib.decode(ctx, 'spring'), lib.decode(ctx, 'spring')]);
  assert.equal(first, second);
  assert.equal(decoded, 1);
  assert.equal(lib.bufferFor('spring'), first);

  const failing = createLibrary(async () => new Uint8Array(16).buffer);
  await failing.bytesFor('fifth');
  let tries = 0;
  const flaky = {
    decodeAudioData(_copy, ok, bad) {
      tries += 1;
      if (tries === 1) bad(new Error('bad file'));
      else ok({ id: 'ready' });
    },
  };
  await assert.rejects(failing.decode(flaky, 'fifth'));
  assert.deepEqual(await failing.decode(flaky, 'fifth'), { id: 'ready' });
  assert.equal(tries, 2);

  failing.forget('fifth');
  assert.equal(failing.bufferFor('fifth'), null);
  assert.equal(await failing.bytesFor('fifth') instanceof ArrayBuffer, true);
});
