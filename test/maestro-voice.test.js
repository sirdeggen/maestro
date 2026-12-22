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
const { LINES, creditLine, endLine, leadSentence, linesAhead } = await import('../src/games/maestro/lines.js');
const { PIECES, pieceById } = await import('../src/games/maestro/pieces.js');
const { INSTRUMENTS } = await import('../src/games/maestro/instruments.js');
const { RECORDINGS } = await import('../src/games/maestro/credits.js');
const { VOICE_CREDIT } = await import('../src/voice/index.js');
const { planChunks, respell, spokenText } = await import('../src/voice/text.js');

const DIR = new URL('../src/games/maestro/', import.meta.url);
const gameSource = readFileSync(new URL('game.js', DIR), 'utf8');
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
  speech.prepare([LINES.lobby, chopin.fact, beethoven.along]);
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
  assert.equal(said, [LINES.lobby, chopin.fact, beethoven.along].map((line) => respell(line, RESPELL)).join(' '));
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
  const along = speech.speak(beethoven.along);
  assert.deepEqual(await lobby, { how: 'model', done: false });
  const clips = audio.started.slice(before);
  assert.equal(clips.length, 3);
  assert.ok(clips[0].stopped && clips[1].stopped, 'the lobby line stopped');
  assert.equal(clips[2].stopped, false);
  clips[2].onended();
  assert.deepEqual(await along, { how: 'model', done: true });

  const fact = speech.speak(chopin.fact);
  speech.cancel();
  assert.deepEqual(await fact, { how: 'model', done: false });
  assert.ok(audio.started.slice(before + 3).every((clip) => clip.stopped));
});

test('a line not made yet is made at once when the model is ready', async () => {
  const before = audio.started.length;
  const line = speech.speak(INSTRUMENTS[0].line);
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

  const along = speech.speak(chopin.along);
  assert.equal(spoken.at(-1).text, 'You played along with Chopin.', 'the iPad voice has its own way with names');
  spoken.at(-1).onend();
  assert.deepEqual(await along, { how: 'system', done: true });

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
    ...PIECES.flatMap((piece) => [piece.fact, piece.along, piece.led]),
    ...INSTRUMENTS.map((item) => item.line),
    ...RECORDINGS.map(creditLine),
  ];
  const all = lines.join('\n');
  for (const [word, form] of Object.entries(RESPELL)) {
    assert.ok(all.includes(word), `${word} is in a line`);
    assert.equal(respell(word, RESPELL), form);
  }
  assert.equal(respell(chopin.fact, RESPELL).split('.')[0], 'Frederick Sho-pan wrote piano songs for the night, called nocturnes');
  assert.equal(respell(creditLine(RECORDINGS[0]), RESPELL).split('. ')[1], 'Creative Commons Attribution Share Alike 4.0');
  assert.equal(respell(LINES.lobby, RESPELL), 'Mice-tro. We listen, then we play along.');
  // Whole words only: the cards keep their own spelling.
  assert.equal(respell('Beethovens', RESPELL), 'Beethovens');
  assert.match(chopin.fact, /^Frédéric Chopin/);
});

test('each screen makes ahead what its next taps will say', () => {
  const nocturne = pieceById('chopin-nocturne');
  assert.deepEqual(linesAhead({ view: 'lobby', line: LINES.lobby }), [LINES.lobby, LINES.conduct]);
  assert.deepEqual(linesAhead({ view: 'pick', mode: 'play', line: LINES.lobby }), [LINES.lobby]);
  assert.deepEqual(linesAhead({ view: 'pick', mode: 'conduct', line: LINES.lobby }), [LINES.lobby, LINES.conduct]);

  // The stage: every instrument's first sentence, then the rest of each, then the hint.
  const lines = INSTRUMENTS.map((item) => item.line);
  const hall = linesAhead({ view: 'hall', line: LINES.hall });
  assert.deepEqual(hall, [...lines.map(leadSentence), ...lines, LINES.hall]);
  assert.equal(leadSentence(lines[0]), 'The violin is in the string family.');
  const harp = INSTRUMENTS.at(-1).line;
  const picked = linesAhead({ view: 'hall', line: harp });
  assert.equal(picked[0], harp, 'the instrument on the card first');
  assert.equal(picked.length, INSTRUMENTS.length * 2 + 1);
  // A first sentence made alone is the same clip as the start of its whole line.
  for (const text of [...lines, ...PIECES.map((piece) => piece.fact)]) {
    assert.equal(planChunks(spokenText(leadSentence(text), RESPELL)).length, 1, text);
    assert.equal(planChunks(spokenText(text, RESPELL))[0], spokenText(leadSentence(text), RESPELL), text);
  }

  // Playing: the line said at the end first, then what the speaker button reads.
  assert.deepEqual(linesAhead({ view: 'play', mode: 'play', piece: nocturne, line: nocturne.fact }), [nocturne.along, nocturne.fact]);
  assert.deepEqual(linesAhead({ view: 'conduct', mode: 'conduct', piece: nocturne, line: LINES.conduct }), [nocturne.led, LINES.conduct, nocturne.fact]);
  assert.equal(endLine(nocturne, 'conduct'), nocturne.led);
  assert.deepEqual(linesAhead({ view: 'play', mode: 'play', piece: nocturne, ended: true, line: nocturne.along }), [nocturne.along, nocturne.fact]);
  assert.deepEqual(linesAhead({ view: 'conduct', mode: 'conduct', piece: nocturne, ended: true, line: nocturne.led }), [nocturne.led, nocturne.fact, LINES.conduct]);

  // The Program: the composer just played first, then the other finished ones.
  const finished = ['vivaldi-spring', 'chopin-nocturne', 'mozart-nachtmusik'];
  const facts = [nocturne.fact, pieceById('vivaldi-spring').fact, pieceById('mozart-nachtmusik').fact];
  assert.deepEqual(linesAhead({ view: 'book', piece: nocturne, finished, line: LINES.book }), [LINES.book, ...facts.map(leadSentence), ...facts]);
  assert.deepEqual(linesAhead({ view: 'book', finished: [], line: LINES.bookEmpty }), [LINES.bookEmpty]);

  assert.deepEqual(linesAhead({ view: 'credits', line: creditLine(RECORDINGS[0]), credits: RECORDINGS, creditIndex: 0 }), [creditLine(RECORDINGS[0]), creditLine(RECORDINGS[1])]);
  assert.deepEqual(linesAhead({ view: 'credits', line: creditLine(RECORDINGS.at(-1)), credits: RECORDINGS, creditIndex: RECORDINGS.length - 1 }), [creditLine(RECORDINGS.at(-1))]);
});

test('the game speaks only through the shared voice, dips the music under it, and credits it', () => {
  for (const name of readdirSync(DIR).filter((file) => file.endsWith('.js'))) {
    const source = readFileSync(new URL(name, DIR), 'utf8');
    assert.doesNotMatch(source, /speechSynthesis|SpeechSynthesisUtterance|new (webkit)?AudioContext/, name);
  }
  assert.match(gameSource, /const speech = createSpeech\(audio\);/);
  assert.match(gameSource, /timers\.clear\(\);\n\s+speech\.destroy\(\);/, 'destroy lets the voice go');
  assert.match(gameSource, /prepareAhead\(\);\n\s+\}\n\n\s+\/\*\* Have the voice make/, 'every screen change makes lines ahead');
  assert.match(gameSource, /gain\.connect\(dip\);\n\s+dip\.connect\(audio\.output\(\)\);/, 'the music has its own dip stage');
  assert.match(gameSource, /spoken\.textContent = VOICE_CREDIT;/);
  assert.equal(VOICE_CREDIT, 'The voices are made by a computer (Supertonic 3).');
  // Every spoken line goes through talk(), so the music dips under it.
  assert.equal(gameSource.match(/speech\.speak\(/g).length, 1);
});
