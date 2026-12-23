import assert from 'node:assert/strict';
import test from 'node:test';
import { STORY } from '../src/games/maestro/story/script.js';
import { freshSave, isEmptySave, loadProgress, newGame, parseSave, sanitize, saveProgress, seatsOf, SAVE_KEY } from '../src/games/maestro/save.js';

function memory() { const d = new Map(); return { getItem: (k) => (d.has(k) ? d.get(k) : null), setItem: (k, v) => d.set(k, String(v)) }; }
const throwing = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('full'); } };

test('v2 round trip keeps every valid field', () => {
  const store = memory();
  const s = freshSave();
  Object.assign(s, { chapter: 2, beat: 4, reach: [2, 4], solved: ['P01', 'P02', 'P03', 'P04'], choices: { bow: 'point', lamp: 'wren' }, mended: { bow: true }, heard: ['vivaldi-spring'], ting: 8, puzzle: { id: 'P05', state: { placed: { harp: [1, 1] } } }, pieces: [{ n: 1, notes: [0, 1, 2, -1, -1, -1, -1, -1], inst: 'flute', pad: true, tempo: 2, dyn: 3, emblem: 4 }] });
  assert.equal(saveProgress(s, store), true);
  const back = loadProgress(store);
  assert.equal(back.chapter, 2); assert.equal(back.beat, 4);
  assert.deepEqual(back.solved, ['P01', 'P02', 'P03', 'P04']);
  assert.deepEqual(back.choices, { bow: 'point', lamp: 'wren' });
  assert.deepEqual(back.puzzle.state.placed, { harp: [1, 1] });
  assert.equal(back.pieces[0].inst, 'flute');
  assert.equal(JSON.parse(store.getItem(SAVE_KEY)).v, 2);
  assert.equal(SAVE_KEY, 'sparkle-games:maestro');
});

test('v1 migrates: heard recordings kept, the lanes are gone, nothing written back by loading', () => {
  const store = memory();
  const v1 = JSON.stringify({ v: 1, difficulty: 'medium', played: ['mozart-nachtmusik'], finished: ['chopin-nocturne', 'ghost', 'chopin-nocturne'] });
  store.setItem(SAVE_KEY, v1);
  const s = loadProgress(store);
  assert.equal(s.v, 2); assert.deepEqual(s.heard, ['chopin-nocturne']); assert.equal(s.chapter, 0); assert.equal('difficulty' in s, false);
  assert.equal(store.getItem(SAVE_KEY), v1, 'loading does not overwrite the old data');
  assert.equal(isEmptySave(s), false, 'a heard recording means Continue');
});

test('her own tunes do not make a story save: Begin stays Begin', () => {
  const s = freshSave(); s.pieces = [{ n: 1, notes: [0, 1, 2, -1, -1, -1, -1, -1], inst: 'flute', tempo: 2, dyn: 3 }];
  assert.ok(isEmptySave(s));
});

test('a kept tune may be one bar or two; any other length is dropped', () => {
  const mk = (n) => ({ n: 1, notes: Array.from({ length: n }, (_, i) => (i % 3 === 0 ? 2 : -1)), inst: 'harp', tempo: 1, dyn: 2 });
  const s = sanitize({ v: 2, pieces: [mk(8), mk(16), mk(12)], desk: { notes: mk(16).notes, inst: 'celesta', tempo: 3, dyn: 4 } });
  assert.deepEqual(s.pieces.map((p) => p.notes.length), [8, 16]);
  assert.equal(s.desk.notes.length, 16);
});

test('junk saves never crash and never lose the rest', () => {
  for (const raw of ['', 'nope', '{"v":99,"x":[1,', '[]', '"hi"', 'null', '{"v":3}', '{"v":0}', undefined, null, 42]) assert.deepEqual(parseSave(raw), freshSave(), String(raw));
  const junk = parseSave('{"v":2,"chapter":"zz","done":7,"progress":null}');
  assert.equal(junk.v, 2); assert.equal(junk.chapter, 0); assert.ok(isEmptySave(junk));
  const mixed = sanitize({ v: 2, chapter: 9, beat: 99, solved: ['P02', 'P01', 'P01', 'X1'], choices: { bow: 'dance', lamp: 'wren' }, mended: { bow: 'yes', lamp: true }, ting: 40, desk: { notes: [9, 9], inst: 'kazoo', tempo: 12 }, settings: { voice: false } });
  assert.equal(mixed.chapter, 0); assert.equal(mixed.beat, 0);
  assert.deepEqual(mixed.solved, ['P01', 'P02']);
  assert.deepEqual(mixed.choices, { lamp: 'wren' });
  assert.deepEqual(mixed.mended, { lamp: true });
  assert.equal(mixed.ting, 0); assert.equal(mixed.desk.inst, 'celesta'); assert.equal(mixed.desk.tempo, 3); assert.equal(mixed.settings.voice, false); assert.equal(mixed.settings.sound, true);
  const ok = sanitize({ v: 2, chapter: 1, beat: 99 });
  assert.equal(ok.beat, 0, 'a beat past the chapter becomes its start');
});

test('storage that throws still lets the game play', () => {
  assert.deepEqual(loadProgress(throwing), freshSave());
  assert.equal(saveProgress(freshSave(), throwing), false);
  assert.doesNotThrow(() => newGame(freshSave()));
});

test('every board state is cleaned against the puzzle, eight pieces at most, and new game keeps settings and her own tunes', () => {
  const s = sanitize({ v: 2, chapter: 2, beat: 3, puzzle: { id: 'P05', state: { placed: { harp: [1, 1], horn: [9, 9], violin: [1, 2], cello: [1, 2] } } }, pieces: Array.from({ length: 12 }, (_, i) => ({ n: i + 1, notes: [0, 1, 2, 3, 4, -1, -1, -1], inst: 'harp', tempo: 1, dyn: 2 })) });
  assert.deepEqual(s.puzzle.state.placed, { harp: [1, 1], violin: [1, 2] });
  assert.equal(s.pieces.length, 8);
  const fresh = newGame({ ...s, settings: { voice: false, sound: false } });
  assert.deepEqual(fresh.settings, { voice: false, sound: false }); assert.equal(fresh.pieces.length, 8); assert.deepEqual(fresh.desk, s.desk); assert.equal(fresh.chapter, 0); assert.deepEqual(fresh.solved, []);
});

test('seats are the arrivals told before the furthest point she has reached', () => {
  const at = (chapter, beat) => ({ ...freshSave(), chapter, beat, reach: [chapter, beat] });
  assert.deepEqual(seatsOf(at(0, 0)), []);
  assert.deepEqual(seatsOf(at(1, 3)), ['violin']);           // before P02's scene
  assert.deepEqual(seatsOf(at(1, 5)), ['violin', 'cello']);
  assert.equal(seatsOf(at(5, STORY[5].beats.length - 1).constructor === Object ? { ...at(5, 11), ting: 16 } : at(5, 11)).length, 10);
  // replaying a chapter takes nobody away
  const replay = { ...at(1, 0), reach: [5, 11], ting: 8 };
  assert.equal(seatsOf(replay).length, 10);
});
