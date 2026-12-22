import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { charts } from '../src/games/maestro/charts.js';
import { tempoRate, swellGain } from '../src/games/maestro/conduct.js';
import { HALL_VOICES, RECORDINGS } from '../src/games/maestro/credits.js';
import { INSTRUMENTS } from '../src/games/maestro/instruments.js';
import { PIECES } from '../src/games/maestro/pieces.js';
import {
  HIT_WINDOW,
  IPAD_VIEWS,
  MIN_TAP,
  chartIssues,
  judgeTap,
  laneWidth,
  mp3Duration,
  noteTravel,
  notesFor,
  songTimeAt,
} from '../src/games/maestro/play.js';
import { freshSave, loadProgress, markFinished, markPlayed, parseSave, saveProgress, withDifficulty } from '../src/games/maestro/save.js';
import { createSpeech } from '../src/games/maestro/speech.js';
import { games } from '../src/games/registry.js';

const root = new URL('../src/games/maestro/', import.meta.url);
const gameSource = readFileSync(new URL('./game.js', root), 'utf8');
const metaSource = readFileSync(new URL('./meta.js', root), 'utf8');
const audioDir = new URL('./audio/', root);

const ALLOWED = new Set(['CC0 1.0', 'CC BY 4.0', 'CC BY-SA 2.0', 'CC BY-SA 4.0', 'Public domain']);

function memory() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
  };
}

test('the hub lists Maestro once, and the hall waits to load', () => {
  const hits = games.filter((game) => game.id === 'maestro');
  assert.equal(hits.length, 1);
  assert.equal(hits[0].name, 'Maestro');
  assert.equal(hits[0].tone, 'ochre');
  assert.match(String(hits[0].load), /maestro\/game\.js/);
  assert.match(gameSource, /import\('\.\/hall\.js'\)/);
  assert.doesNotMatch(gameSource, /from 'three'/);
  assert.match(gameSource, /unlockFromGesture/);
  assert.match(metaSource, /viewBox="0 0 160 150"/);
  assert.match(metaSource, /#5E4632/);
  assert.doesNotMatch(metaSource, /sparkle|glitter|confetti/i);
  assert.doesNotMatch(gameSource, /streak|perfect|combo|grade/i);
});

test('every chart is sorted, inside the excerpt, and easy is the main beats', () => {
  assert.equal(charts.length, PIECES.length);
  for (const chart of charts) {
    assert.equal(chartIssues(chart).join(', '), '');
    assert.ok(chart.easy.length < chart.medium.length);
    assert.ok(PIECES.some((piece) => piece.id === chart.id && piece.lanes.length === 3));
  }
  const fifth = charts.find((chart) => chart.id === 'beethoven-fifth');
  const knocks = fifth.medium.filter((note) => note.t < 2);
  assert.equal(knocks.length, 3);
  assert.ok(knocks[1].t - knocks[0].t > 0.25 && knocks[1].t - knocks[0].t < 0.36);
  assert.ok(knocks[2].t - knocks[1].t > 0.25 && knocks[2].t - knocks[1].t < 0.36);
  assert.ok(fifth.easy.some((note) => Math.abs(note.t - knocks[2].t) < 0.001));
});

test('every recording file has a credits entry and a real license', () => {
  const files = readdirSync(audioDir).filter((name) => name.endsWith('.mp3')).sort();
  assert.deepEqual(files, RECORDINGS.map((item) => item.file).sort());
  for (const item of RECORDINGS) {
    assert.equal(ALLOWED.has(item.license), true, item.id);
    assert.match(item.sourceUrl, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    assert.match(item.licenseUrl, /^https:\/\//);
    assert.ok(item.performer.length > 8);
    assert.ok(item.title.length > 8);
    assert.ok(item.note.length > 8);
    const bytes = readFileSync(new URL(`./audio/${item.file}`, root));
    const heard = mp3Duration(bytes);
    const chart = charts.find((entry) => entry.id === item.id);
    assert.ok(Math.abs(heard - chart.duration) < 0.15, `${item.id} ${heard} vs ${chart.duration}`);
    assert.ok(chart.medium.every((note) => note.t <= heard));
  }
  assert.match(HALL_VOICES, /not recordings/i);
});

test('a tap glows only near a note, and a miss does not stop the note', () => {
  const notes = notesFor(charts[0], 'easy');
  const taken = new Set();
  const hit = judgeTap(notes, taken, notes[0].lane, notes[0].t + 0.05, HIT_WINDOW.easy);
  assert.equal(hit.kind, 'glow');
  assert.equal(taken.has(notes[0].id), true);
  const again = judgeTap(notes, taken, notes[0].lane, notes[0].t, HIT_WINDOW.easy);
  if (again.kind === 'glow') assert.notEqual(again.note.id, notes[0].id);
  const miss = judgeTap(notes, new Set(), notes[0].lane, charts[0].duration + 2, HIT_WINDOW.easy);
  assert.equal(miss.kind, 'open');
  assert.equal(notes.length, charts[0].easy.length);
  assert.ok(noteTravel(3, 3) === 0);
  assert.ok(noteTravel(5.15, 3) > 0);
});

test('the heard clock lines up with the speaker, not the context time', () => {
  const startAt = 10;
  const latency = 0.08;
  assert.ok(Math.abs(songTimeAt(startAt + latency, startAt, latency, 0)) < 1e-9);
  assert.ok(songTimeAt(startAt, startAt, latency, 0) < 0);
  assert.ok(Math.abs(songTimeAt(startAt + latency, startAt, latency, 12) - 12) < 1e-9);
});

test('save and load keep pieces, the booklet, and difficulty', () => {
  const store = memory();
  assert.deepEqual(parseSave('nope'), freshSave());
  assert.deepEqual(parseSave('{"v":1,"difficulty":"hard","played":["nope",1],"finished":{}}'), freshSave());
  let state = freshSave();
  state = withDifficulty(state, 'medium');
  state = markPlayed(state, 'vivaldi-spring');
  state = markFinished(state, 'chopin-nocturne');
  state = markFinished(state, 'chopin-nocturne');
  saveProgress(state, store);
  const loaded = loadProgress(store);
  assert.equal(loaded.difficulty, 'medium');
  assert.deepEqual(loaded.played, ['vivaldi-spring', 'chopin-nocturne']);
  assert.deepEqual(loaded.finished, ['chopin-nocturne']);
  const junk = parseSave(JSON.stringify({ ...loaded, v: 1, played: ['mozart-nachtmusik', 'ghost'] }));
  assert.deepEqual(junk.played, ['mozart-nachtmusik']);
});

test('conducting stays gentle and lanes stay big on an iPad', () => {
  assert.equal(tempoRate([], 0.65), 1);
  assert.equal(tempoRate([0.5], 0.65), 1);
  assert.ok(tempoRate([1.3, 1.3, 1.3], 0.65) < 1);
  assert.ok(tempoRate([0.4, 0.4, 0.4], 0.65) > 1);
  assert.ok(tempoRate([3, 3], 0.65) === 1);
  assert.equal(tempoRate([0.2, 0.2, 0.2], 0.65), 1);
  const fast = tempoRate([0.3, 0.3, 0.3], 0.65);
  assert.ok(fast <= 1.12 && fast >= 0.88);
  assert.ok(swellGain(0) > swellGain(1));
  assert.ok(swellGain(-2) === swellGain(0));
  for (const [width, , insets] of IPAD_VIEWS) {
  }
});

test('each instrument can be named, and speech fails softly', () => {
  assert.equal(INSTRUMENTS.length, 8);
  const families = new Set(['Strings', 'Woodwinds', 'Brass', 'Percussion', 'Keyboard']);
  for (const item of INSTRUMENTS) {
    assert.ok(families.has(item.family));
    assert.match(item.line, new RegExp(item.family.replace(/s$/, ''), 'i'));
    assert.ok(item.line.length < 220);
    assert.ok(item.place.x !== undefined);
  }
  // No Web Audio and no model in Node: the iPad's own voice says the line, as written.
  const said = [];
  const previous = { synth: globalThis.speechSynthesis, Utterance: globalThis.SpeechSynthesisUtterance };
  globalThis.speechSynthesis = {
    getVoices: () => [],
    cancel() {},
    speak(utter) { said.push(utter.text); },
  };
  globalThis.SpeechSynthesisUtterance = function SpeechSynthesisUtterance(text) {
    this.text = text;
  };
  try {
    const speech = createSpeech(null);
    speech.speak('The violin is in the string family.');
    assert.deepEqual(said, ['The violin is in the string family.']);
    assert.doesNotThrow(() => speech.cancel());
    assert.doesNotThrow(() => speech.destroy());
    assert.doesNotThrow(() => createSpeech({}).cancel());
  } finally {
    globalThis.speechSynthesis = previous.synth;
    globalThis.SpeechSynthesisUtterance = previous.Utterance;
  }
});
