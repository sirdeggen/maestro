import assert from 'node:assert/strict';
import test from 'node:test';
import { CALL, CHORDS, DYNAMICS, INSTRUMENTS, LAYERS, PHRASES, PHRASE_CHORDS, TEMPO, tempoWord } from '../src/games/maestro/music/theory.js';
import { FINALE } from '../src/games/maestro/puzzles/data.js';
import { barLoud, cueIssues } from '../src/games/maestro/puzzles/check.js';
import { DETENT_BPM, callNotes, chordAt, deskBpm, finalePlan, noteList } from '../src/games/maestro/music/schedule.js';
import { levelDb, levelGain } from '../src/games/maestro/music/voices.js';
import { mulberry32 } from '../src/games/maestro/music/rng.js';

test('tempo words tile 40 to 208 and every detent tempo is in its own word', () => {
  for (let b = 40; b <= 208; b += 1) assert.ok(tempoWord(b), `bpm ${b}`);
  for (const t of TEMPO) assert.equal(tempoWord(DETENT_BPM[t.word]), t.word);
  assert.equal(deskBpm(3), 92);
  assert.equal(TEMPO.length, 8);
});

test('one dynamic step is four decibels, and carry counts as a step', () => {
  for (let l = 1; l < 6; l += 1) assert.equal(levelDb(l + 1) - levelDb(l), 4);
  assert.equal(levelDb(5, -1), levelDb(4, 0));
  assert.equal(levelDb(1), -32);
  assert.ok(levelGain(6) > levelGain(1));
  assert.ok(Math.abs(20 * Math.log10(levelGain(5) / levelGain(4)) - 4) < 1e-9);
  assert.equal(DYNAMICS.length, 6);
});

test('the Aurelia tune ends on home, away and nearly home, and its chords hold every strong beat', () => {
  assert.equal(PHRASES.A.at(-1)[2], 60); assert.equal(PHRASES.B.at(-1)[2], 67); assert.equal(PHRASES.C.at(-1)[2], 64);
  for (const [name, phrase] of Object.entries(PHRASES)) {
    assert.equal(phrase.length, 8);
    phrase.forEach(([start, , midi]) => {
      if (start % 2) return;
      const chord = PHRASE_CHORDS[name][Math.floor(start / 4)][Math.floor((start % 4) / 2)];
      assert.ok(CHORDS[chord].some((c) => c % 12 === midi % 12), `${name} ${start} ${chord}`);
    });
  }
});

test('the finale: bars 8 and 16 are the only places the ting is heard', () => {
  const ok = []; for (let b = 1; b <= 16; b += 1) if (!cueIssues(FINALE, b).length) ok.push(b);
  assert.deepEqual(ok, [8, 16]);
  const { loud, entries } = barLoud(FINALE);
  assert.equal(loud[16], 0); assert.deepEqual(entries[10], ['horn']); assert.deepEqual(entries[12], ['timpani']);
  assert.equal(chordAt(15, 0), 'C'); assert.equal(chordAt(16, 0), null);
  const plan = finalePlan(8);
  assert.equal(plan.filter((n) => n.id === 'triangle').length, 1);
  assert.equal(plan.find((n) => n.id === 'triangle').bar, 8);
  assert.equal(finalePlan(16).find((n) => n.id === 'triangle').at, 15 * 4 * 0.6);
  assert.ok(plan.every((n) => n.level >= 1 && n.level <= 6));
  assert.ok(!plan.some((n) => n.bar === 16 && n.id !== 'triangle'), 'bar 16 is silence');
  // nobody plays a bar they rest in
  for (const n of plan) if (n.id !== 'triangle') assert.ok(FINALE.bars[n.bar - 1].levels[n.id] != null, `${n.id} in bar ${n.bar}`);
  // the plan is the same twice (seeded, nothing random)
  assert.deepEqual(finalePlan(8), plan);
});

test('hall calls, layers and note lists have the lengths the design gives', () => {
  for (const id of Object.keys(INSTRUMENTS)) { const c = callNotes(id); assert.ok(c.list.length >= 2 && c.end > 1.5 && c.end < 5, id); }
  assert.equal(callNotes('triangle').list.length, 3);
  assert.equal(callNotes('triangle').list.every((n) => n.midi === INSTRUMENTS.triangle.home), true);
  assert.equal(Object.keys(LAYERS).length, 5);
  assert.equal(noteList(PHRASES.A, { bpm: 60 }).end, 8);
  assert.ok(CALL.default && CALL.timpani && CALL.harp);
  const r1 = mulberry32(5); const r2 = mulberry32(5);
  assert.equal(r1(), r2());
});
