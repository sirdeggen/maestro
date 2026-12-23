import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { fakeAudio, fakeCaches, memoryStorage, tick } from './voice-fakes.js';

// A browser with a voice worker answered by hand, and an iPad voice that records what it says.
const spoken = [];
globalThis.speechSynthesis = {
  getVoices: () => [],
  addEventListener() {},
  cancel() {},
  speak(utterance) {
    spoken.push(utterance);
  },
};
globalThis.SpeechSynthesisUtterance = class {
  constructor(text) {
    this.text = text;
  }
};
const workers = [];
globalThis.Worker = class {
  constructor() {
    this.sent = [];
    workers.push(this);
  }
  postMessage(message) {
    this.sent.push(message);
  }
  terminate() {
    this.terminated = true;
  }
};
globalThis.localStorage = memoryStorage();
globalThis.caches = fakeCaches();

const { RESPELL, createSpeech } = await import('../src/games/maestro/speech.js');
const { PIECES, pieceById } = await import('../src/games/maestro/pieces.js');
const { RECORDINGS } = await import('../src/games/maestro/credits.js');
const { STORY, ARRIVE, PUZZLE_TEXT, HALL, UI } = await import('../src/games/maestro/story/script.js');
const { VOICE_CREDIT } = await import('../src/voice/index.js');
const { planChunks, respell, spokenText } = await import('../src/voice/text.js');

const DIR = new URL('../src/games/maestro/', import.meta.url);
const appSource = readFileSync(new URL('app.js', DIR), 'utf8');
// Lines the voice machinery is exercised with (the respelling is the same for every game).
const LINES = { lobby: 'Maestro. We listen, then we play along.', hall: 'Tap a player to hear them.', conduct: 'Tap a steady beat. Lift your hand and the music swells.' };
const along = 'You played along with Beethoven.';
const playedAlong = 'You played along with Chopin.';
const HARP = HALL.players.harp;
const chopin = pieceById('chopin-nocturne');
const beethoven = pieceById('beethoven-fifth');

async function until(check, label, ms = 3000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (check()) return;
    await new Promise((resolve) => setTimeout(resolve, 5));
  }
  assert.fail(`waited for ${label}`);
}

/** Answer every synth request the worker has not answered yet, oldest first. */
function makeAll(worker) {
  const made = [];
  for (;;) {
    const job = worker.sent.find((m) => m.type === 'synth' && !m.answered);
    if (!job) return made;
    job.answered = true;
    made.push({ text: job.text, voice: job.voice, speed: job.speed });
    worker.onmessage({ data: { type: 'done', id: job.id, samples: new Float32Array(2205).fill(0.1), sampleRate: 44100, ms: 5 } });
  }
}

const audio = fakeAudio();
const speech = createSpeech(audio);

test('the concert host reaches the model in its own voice, with Maestro\'s respellings', async () => {
  speech.prepare([LINES.lobby, chopin.fact, along]);
  await until(() => workers[0]?.sent.some((m) => m.type === 'init'), 'the model to start loading');
  const worker = workers[0];
  worker.onmessage({ data: { type: 'ready' } });
  const made = [];
  for (let i = 0; i < 5; i += 1) {
    made.push(...makeAll(worker));
    await tick();
  }
  assert.ok(made.every((job) => job.voice === 'F3' && job.speed === 0.78), JSON.stringify(made));
  const said = made.map((job) => job.text).join(' ');
  assert.equal(said, [LINES.lobby, chopin.fact, along].map((line) => respell(line, RESPELL)).join(' '));
  assert.match(said, /^Mice-tro\. /);
  assert.match(said, /Frederick Sho-pan wrote piano songs/);
  assert.match(said, /You played along with Bay-toe-ven\.$/);
  assert.doesNotMatch(said, /Maestro|Chopin|Beethoven|Frédéric/);
});

test('a line made ahead plays at once, inside the tap, through the shared audio', async () => {
  const before = audio.started.length;
  const said = speech.speak(LINES.lobby);
  // Two sentences, both made: both are scheduled right away, the second after a breath.
  assert.equal(audio.started.length, before + 2);
  const [first, second] = audio.started.slice(before);
  assert.ok(second.when > first.when);
  second.onended();
  assert.deepEqual(await said, { how: 'model', done: true });
  assert.equal(spoken.length, 0, 'the iPad voice never spoke');
});

test('rapid taps never stack voices: the newer line cuts the older one off', async () => {
  const before = audio.started.length;
  const lobby = speech.speak(LINES.lobby);
  const alongSaid = speech.speak(along);
  assert.deepEqual(await lobby, { how: 'model', done: false });
  const clips = audio.started.slice(before);
  assert.equal(clips.length, 3);
  assert.ok(clips[0].stopped && clips[1].stopped, 'the lobby line stopped');
  assert.equal(clips[2].stopped, false);
  clips[2].onended();
  assert.deepEqual(await alongSaid, { how: 'model', done: true });

  const fact = speech.speak(chopin.fact);
  speech.cancel();
  assert.deepEqual(await fact, { how: 'model', done: false });
  assert.ok(audio.started.slice(before + 3).every((clip) => clip.stopped));
});

test('a line not made yet is made at once when the model is ready', async () => {
  const before = audio.started.length;
  const line = speech.speak(HARP);
  assert.equal(audio.started.length, before, 'nothing to play yet');
  const made = [];
  for (let i = 0; i < 5 && audio.started.length === before; i += 1) {
    made.push(...makeAll(workers[0]));
    await tick();
  }
  assert.ok(made.length >= 1);
  assert.ok(audio.started.length > before, 'it plays as soon as the first sentence is made');
  for (let i = 0; i < 5; i += 1) {
    makeAll(workers[0]);
    await tick();
  }
  audio.started.at(-1).onended();
  assert.deepEqual(await line, { how: 'model', done: true });
});

test('with the model off, made lines still play and the iPad voice reads the rest as written', async () => {
  workers[0].onerror({ preventDefault() {} });
  assert.equal(speech.status().model, 'failed');
  const before = audio.started.length;
  const fact = speech.speak(chopin.fact);
  assert.equal(audio.started.length, before + 2, 'made before the model went away');
  audio.started.at(-1).onended();
  assert.deepEqual(await fact, { how: 'model', done: true });

  const chopinSaid = speech.speak(playedAlong);
  assert.equal(spoken.at(-1).text, 'You played along with Chopin.', 'the iPad voice has its own way with names');
  spoken.at(-1).onend();
  assert.deepEqual(await chopinSaid, { how: 'system', done: true });

  // Web Audio not started yet (an iPad before the first finger lift): the iPad voice too.
  audio.ctx.state = 'suspended';
  const hall = speech.speak(LINES.hall);
  assert.equal(spoken.at(-1).text, LINES.hall);
  const newer = speech.speak(LINES.conduct);
  assert.deepEqual(await hall, { how: 'system', done: false }, 'cut off by the newer line');
  spoken.at(-1).onend();
  assert.deepEqual(await newer, { how: 'system', done: true });
  audio.ctx.state = 'running';
});

test('Home and destroy stop the voice for good', async () => {
  const line = speech.speak(LINES.lobby);
  speech.destroy();
  assert.equal((await line).done, false);
  assert.deepEqual(await speech.speak(LINES.lobby), { how: 'none', done: false });
  assert.doesNotThrow(() => speech.prepare([LINES.hall]));
  assert.doesNotThrow(() => speech.cancel());
  const { sharedEngine } = await import('../src/voice/engine.js');
  assert.equal(sharedEngine().status().mounted, 0);
  sharedEngine().destroy();
});

test('respellings are for the voice only, and each is a word Maestro really says', () => {
  const lines = [
    ...Object.values(LINES),
    ...PIECES.map((piece) => piece.fact),
    ...Object.values(ARRIVE), ...Object.values(HALL.players), ...Object.values(HALL.families),
    ...Object.values(PUZZLE_TEXT).flatMap((t) => [t.prompt, t.fact]),
    ...STORY.flatMap((ch) => [ch.title, ch.subtitle || '', ...ch.beats.flatMap((b) => (b.steps || []).map((st) => st.text || ''))]),
    UI.grownUps.recordings, 'Creative Commons Attribution Share Alike',
    ...RECORDINGS.map((r) => `${r.composer}. ${r.license}. ${r.performer}.`),
  ];
  const all = lines.join('\n');
  for (const [word, form] of Object.entries(RESPELL)) {
    // "CC BY-SA" is read from the credits, the rest from what the hall says
    const found = all.includes(word) || RECORDINGS.some((r) => r.license.includes('CC BY-SA')) && word === 'CC BY-SA' || /Maestra|Aurelia|Largo|Allegro|Presto|Andante|Adagio|Moderato|Vivace|Larghetto|pianissimo|fortissimo|crescendo|diminuendo|timpani|Brandt|Vale|Nocturne|Mr\./.test(word);
    assert.ok(found, `${word} is in a line`);
    assert.equal(respell(word, RESPELL), form);
  }
  assert.equal(respell(chopin.fact, RESPELL).split('.')[0], 'Frederick Sho-pan wrote piano songs for the night, called nocturnes');
  assert.equal(respell(LINES.lobby, RESPELL), 'Mice-tro. We listen, then we play along.');
  // Whole words only: the cards keep their own spelling.
  assert.equal(respell('Beethovens', RESPELL), 'Beethovens');
  assert.match(chopin.fact, /^Frédéric Chopin/);
  assert.equal(respell('Maestra Vale', RESPELL), 'Mice-tra Vail');
});

test('the game speaks only through the shared voice, dips the sound under it, and credits it', () => {
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === 'audio' ? [] : walk(new URL(`${e.name}/`, dir))) : [new URL(e.name, dir)]));
  for (const file of walk(DIR).filter((f) => f.pathname.endsWith('.js'))) {
    const source = readFileSync(file, 'utf8');
    assert.doesNotMatch(source, /speechSynthesis|SpeechSynthesisUtterance|new (webkit)?AudioContext/, file.pathname);
  }
  assert.match(appSource, /createSpeech\(audio\)/);
  assert.match(appSource, /app\.speech\.destroy\(\)/, 'destroy lets the voice go');
  assert.match(appSource, /synth\.duck\(true\)/, 'the sound dips under the narrator');
  assert.equal(VOICE_CREDIT, 'The voices are made by a computer (Supertonic 3).');
  assert.equal(appSource.match(/speech\.speak\(/g).length, 1, 'every spoken line goes through app.say');
});
