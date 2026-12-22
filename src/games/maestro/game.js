import { CAST } from '../../cast.js';
import { loop } from '../../kit/motion.js';
import { pieceUrl } from './audio-files.js';
import { BACK, BATON, BOOK, HALL, HOME, NOTE_MARK, PLAY, SPEAKER, STAR, instrumentSvg, playerSvg, portrait } from './art.js';
import { chartById } from './charts.js';
import { READY_MS, armConcert, createLibrary } from './concert.js';
import { tempoRate, swellGain } from './conduct.js';
import { HALL_VOICES, RECORDINGS } from './credits.js';
import './game.css';
import { instrumentById, INSTRUMENTS } from './instruments.js';
import { LINES, creditLine, endLine, linesAhead } from './lines.js';
import { PIECES, pieceById } from './pieces.js';
import {
  HIT_WINDOW,
  LEAD,
  bufferCovers,
  concertStillGoing,
  endedTooSoon,
  judgeTap,
  noteFrame,
  noteTravel,
  notesFor,
  outputLatency,
  smoothSongTime,
} from './play.js';
import { playSample, stopSample } from './samples.js';
import {
  SEATS,
  clapCount,
  nearestBeat,
  ovation,
  playerFor,
  pulseAt,
  standing,
  warmth,
  withSolos,
} from './stage.js';
import {
  loadProgress,
  markFinished,
  markPlayed,
  saveProgress,
  withDifficulty,
} from './save.js';
import { createSpeech } from './speech.js';
import { bindPress } from '../../press.js';
import { VOICE_CREDIT } from '../../sound.js';

// While the host talks over a playing piece, the music dips by 6 dB, so a line (-21 LUFS) sits
// about 10 dB over the recordings (-25 to -29 LUFS) and still over their loudest bars.
const DUCK = 0.5;
// A tap this close to a main beat lights the players while conducting.
const BEAT_NEAR = 0.16;
// The audience, left to right: the family first, then friends. They stand from the middle out.
const AUDIENCE = ['mommy', 'audrey', 'mia', 'luke', 'daddy', 'olivia', 'bella', 'hugh', 'tristan', 'audrey', 'mia', 'luke', 'daddy', 'mommy'];
const COAT = {
  audrey: '#9DB08F',
  mia: '#C98A6A',
  daddy: '#C9A77C',
  mommy: '#93AAB7',
  luke: '#E6D5B8',
  olivia: '#D4A857',
  bella: '#9DB08F',
  hugh: '#C9A77C',
  tristan: '#93AAB7',
};
const RISE = Array.from({ length: SEATS }, (_, i) => i)
  .sort((a, b) => Math.abs(a - (SEATS - 1) / 2) - Math.abs(b - (SEATS - 1) / 2));
const NOTE_PX = 72;

function stageMarkup() {
  return `
    <div class="ma-stage" aria-hidden="true">
      <div class="ma-proscenium">
        <div class="ma-curtain ma-curtain-l"></div>
        <div class="ma-curtain ma-curtain-r"></div>
        <div class="ma-players"></div>
        <div class="ma-footlights" aria-hidden="true"></div>
      </div>
      <div class="ma-ribbon"><span class="ma-ribbon-fill"></span></div>
    </div>
  `;
}

function crowdMarkup() {
  const seats = AUDIENCE.slice(0, SEATS).map((id, i) => {
    const person = CAST[id];
    const coat = COAT[id] || '#C9A77C';
    return `<span class="ma-fan" style="--fan:${coat};--hair:${person.hair};--sway:${(i % 3) * 0.12}s"></span>`;
  }).join('');
  return `<div class="ma-crowd" aria-hidden="true">${seats}</div>`;
}

export function mount(root, { audio, onHome }) {
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const speech = createSpeech(audio);
  let alive = true;
  let progress = loadProgress();
  let view = 'lobby';
  let pickMode = 'play';
  let piece = null;
  let line = LINES.lobby;
  let hall = null;
  let hallToken = 0;
  let playToken = 0;
  let source = null;
  let transport = null;
  let ended = false;
  let notes = [];
  let taken = new Set();
  let speakTimer = 0;
  let creditIndex = 0;
  let tapTimes = [];
  let conductPointer = null;
  let talkTurn = 0;
  let talking = false;
  let aheadKey = '';
  let met = 0;
  let passed = 0;
  let heat = 0;
  let beats = [];
  let taps = 0;
  let onBeat = 0;
  let stopFrame = null;
  let laneHeight = 0;
  let dueLane = 0;
  let lastBeat = -1;
  let readyTimer = 0;
  let ribbonFill = null;
  let armedWall = 0;
  const library = createLibrary(async (id) => {
    const res = await fetch(pieceUrl(id));
    if (!res.ok) throw new Error('missing recording');
    return res.arrayBuffer();
  });
  const timers = new Set();

  root.innerHTML = `
    <section class="screen ma" data-game="maestro" data-view="lobby" aria-label="Maestro">
      <header class="ma-bar">
        <button class="home-btn" type="button" aria-label="Home">${HOME}</button>
        <button class="ma-icon ma-back" type="button" aria-label="Back" hidden>${BACK}</button>
        <h1 class="ma-title">Maestro</h1>
        <button class="ma-icon ma-speak" type="button" aria-label="Read aloud">${SPEAKER}</button>
      </header>
      <div class="ma-body">
        <div class="ma-lobby">
          <div class="ma-modes">
            <button class="ma-mode" type="button" data-mode="hall">${HALL}<span>Hall</span></button>
            <button class="ma-mode" type="button" data-mode="play">${PLAY}<span>Play</span></button>
            <button class="ma-mode" type="button" data-mode="conduct">${BATON}<span>Conduct</span></button>
            <button class="ma-mode" type="button" data-mode="book">${BOOK}<span>Program</span></button>
          </div>
          <button class="ma-thanks" type="button">Thanks</button>
        </div>
        <div class="ma-hall" hidden>
          <p class="ma-hall-wait">Warming the hall…</p>
          <p class="ma-drag">Drag to look around</p>
          <div class="ma-flat" hidden></div>
          <div class="ma-card" hidden>
            <p class="ma-family"></p>
            <h2 class="ma-card-name"></h2>
            <p class="ma-card-line"></p>
          </div>
        </div>
        <div class="ma-pick" hidden>
          <div class="ma-diff"></div>
          <div class="ma-pieces"></div>
        </div>
        <div class="ma-play" hidden>
          ${stageMarkup()}
          <p class="ma-status" hidden>Getting the music ready…</p>
          <div class="ma-lanes"></div>
          ${crowdMarkup()}
        </div>
        <div class="ma-conduct" hidden>
          ${stageMarkup()}
          <div class="ma-field">
            <p class="ma-conduct-hint">Tap a steady beat. Higher is louder.</p>
            <span class="ma-pulse" aria-hidden="true"></span>
            <div class="ma-baton" aria-hidden="true">${BATON}</div>
          </div>
          ${crowdMarkup()}
        </div>
        <div class="ma-book" hidden></div>
        <div class="ma-credits" hidden>
          <button class="ma-icon ma-prev" type="button" aria-label="Previous">${BACK}</button>
          <div class="ma-credit"></div>
          <button class="ma-icon ma-next" type="button" aria-label="Next">${BACK}</button>
        </div>
        <div class="ma-end" hidden>
          <div class="ma-end-card">
            <div class="ma-end-art"></div>
            <p class="ma-end-title"></p>
            <p class="ma-end-detail"></p>
            <div class="ma-end-crowd"></div>
            <p class="ma-end-cheer"></p>
            <div class="ma-end-actions">
              <button class="ma-again" type="button">Again</button>
              <button class="ma-to-book" type="button">Program</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;

  const screen = root.querySelector('.ma');
  const homeBtn = screen.querySelector('.home-btn');
  const backBtn = screen.querySelector('.ma-back');
  const speakBtn = screen.querySelector('.ma-speak');
  const title = screen.querySelector('.ma-title');
  const lobby = screen.querySelector('.ma-lobby');
  const hallView = screen.querySelector('.ma-hall');
  const hallWait = screen.querySelector('.ma-hall-wait');
  const dragHint = screen.querySelector('.ma-drag');
  const flat = screen.querySelector('.ma-flat');
  const card = screen.querySelector('.ma-card');
  const familyEl = screen.querySelector('.ma-family');
  const cardName = screen.querySelector('.ma-card-name');
  const cardLine = screen.querySelector('.ma-card-line');
  const pick = screen.querySelector('.ma-pick');
  const diffRow = screen.querySelector('.ma-diff');
  const pieceRow = screen.querySelector('.ma-pieces');
  const play = screen.querySelector('.ma-play');
  const status = screen.querySelector('.ma-status');
  const lanes = screen.querySelector('.ma-lanes');
  const conduct = screen.querySelector('.ma-conduct');
  const conductHint = screen.querySelector('.ma-conduct-hint');
  const field = screen.querySelector('.ma-field');
  const baton = screen.querySelector('.ma-baton');
  const book = screen.querySelector('.ma-book');
  const credits = screen.querySelector('.ma-credits');
  const credit = screen.querySelector('.ma-credit');
  const endCard = screen.querySelector('.ma-end');
  const endArt = screen.querySelector('.ma-end-art');
  const endTitle = screen.querySelector('.ma-end-title');
  const endDetail = screen.querySelector('.ma-end-detail');
  const endCrowd = screen.querySelector('.ma-end-crowd');
  const endCheer = screen.querySelector('.ma-end-cheer');
  const pulse = screen.querySelector('.ma-pulse');

  /** The view the music is playing in: its stage, ribbon and audience. */
  function room() {
    return view === 'conduct' ? conduct : play;
  }

  function later(fn, ms) {
    const id = setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
    return id;
  }

  function unlockCanvas() {
    audio.unlockFromGesture();
  }

  hallView.addEventListener('pointerdown', unlockCanvas, { capture: true });

  bindPress(homeBtn, () => {
    audio.unlockFromGesture();
    shutdown();
    onHome();
  });
  bindPress(backBtn, () => {
    audio.unlockFromGesture();
    hush();
    clearTimeout(speakTimer);
    stopSample();
    haltAudio();
    if (view === 'play' || view === 'conduct') view = 'pick';
    else view = 'lobby';
    endCard.hidden = true;
    show();
  });
  bindPress(speakBtn, () => {
    audio.unlockFromGesture();
    stopSample();
    clearTimeout(speakTimer);
    talk(line);
  });
  for (const button of screen.querySelectorAll('.ma-mode')) {
    bindPress(button, () => {
      audio.unlockFromGesture();
      const mode = button.dataset.mode;
      if (mode === 'hall') openHall();
      else if (mode === 'book') {
        view = 'book';
        show();
      } else {
        pickMode = mode;
        view = 'pick';
        show();
        warmAll();
      }
    });
  }
  bindPress(screen.querySelector('.ma-thanks'), () => {
    audio.unlockFromGesture();
    view = 'credits';
    show();
  });
  bindPress(screen.querySelector('.ma-prev'), () => turnCredit(-1), { repeat: true });
  bindPress(screen.querySelector('.ma-next'), () => turnCredit(1), { repeat: true });
  bindPress(screen.querySelector('.ma-again'), () => {
    audio.unlockFromGesture();
    hush();
    endCard.hidden = true;
    if (pickMode === 'conduct') {
      view = 'conduct';
      line = LINES.conduct;
      show();
      talk(line);
    } else {
      view = 'play';
      line = piece.fact;
      show();
      begin(0, LEAD);
    }
  });
  bindPress(screen.querySelector('.ma-to-book'), () => {
    audio.unlockFromGesture();
    hush();
    endCard.hidden = true;
    haltAudio();
    view = 'book';
    show();
  });

  field.addEventListener('pointerdown', onConductDown);
  field.addEventListener('pointermove', onConductMove);
  field.addEventListener('pointerup', onConductUp);
  field.addEventListener('pointercancel', onConductUp);

  const observer = new ResizeObserver(() => {
    laneHeight = lanes.clientHeight || laneHeight;
    hall?.resize(hallView.clientWidth, hallView.clientHeight);
  });
  observer.observe(hallView);
  observer.observe(lanes);

  show();
  warmAll();
  devBoot();

  function show() {
    lobby.hidden = view !== 'lobby';
    hallView.hidden = view !== 'hall';
    pick.hidden = view !== 'pick';
    play.hidden = view !== 'play';
    conduct.hidden = view !== 'conduct';
    book.hidden = view !== 'book';
    credits.hidden = view !== 'credits';
    backBtn.hidden = view === 'lobby';
    screen.dataset.view = view;
    screen.dataset.piece = piece?.id || '';
    title.textContent = heading();
    if (view !== 'hall') closeHall();
    if (view !== 'play' && view !== 'conduct') haltAudio();
    if (view === 'pick') renderPick();
    if (view === 'book') renderBook();
    if (view === 'credits') renderCredits();
    if (view === 'lobby') {
      line = LINES.lobby;
      piece = null;
    }
    if (view === 'pick') line = LINES.lobby;
    if ((view === 'play' || view === 'conduct') && piece) resetStage();
    prepareAhead();
  }

  /** Have the voice make the lines this screen will likely say next, before the tap. */
  function prepareAhead() {
    const lines = linesAhead({
      view,
      mode: pickMode,
      piece,
      ended: ended && !endCard.hidden,
      finished: progress.finished,
      line,
      credits: RECORDINGS,
      creditIndex,
    });
    const key = lines.join('\n');
    if (key === aheadKey) return;
    aheadKey = key;
    speech.prepare(lines);
  }

  /** Say a line; a playing piece dips under it and comes back when it ends or is cut off. */
  function talk(text) {
    const turn = ++talkTurn;
    talking = true;
    transport?.duck(true);
    const said = speech.speak(text);
    said.then(() => {
      if (turn !== talkTurn) return;
      talking = false;
      transport?.duck(false);
    });
    return said;
  }

  /** Stop the host at once; a dipped piece comes back up. */
  function hush() {
    talkTurn += 1;
    talking = false;
    transport?.duck(false);
    speech.cancel();
  }

  function heading() {
    if (view === 'hall') return 'Hall';
    if (view === 'pick') return pickMode === 'conduct' ? 'Conduct' : 'Play';
    if ((view === 'play' || view === 'conduct') && piece) return piece.title;
    if (view === 'book') return 'Program';
    if (view === 'credits') return 'Thanks';
    return 'Maestro';
  }

  function renderPick() {
    diffRow.replaceChildren();
    for (const [id, label, hint] of [['easy', 'Easy', 'the main beats'], ['medium', 'Medium', 'more notes']]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'ma-diff-btn';
      button.dataset.on = progress.difficulty === id ? '1' : '0';
      button.innerHTML = `<span class="ma-diff-marks">${NOTE_MARK.repeat(id === 'medium' ? 3 : 1)}</span><span class="ma-diff-name"></span><span class="ma-diff-hint"></span>`;
      button.querySelector('.ma-diff-name').textContent = label;
      button.querySelector('.ma-diff-hint').textContent = hint;
      button.setAttribute('aria-label', `${label}, ${hint}`);
      bindPress(button, () => {
        audio.unlockFromGesture();
        progress = withDifficulty(progress, id);
        saveProgress(progress);
        renderPick();
      });
      diffRow.append(button);
    }
    pieceRow.replaceChildren();
    for (const item of PIECES) {
      const button = document.createElement('button');
      button.type = 'button';
      const done = progress.finished.includes(item.id);
      button.className = `ma-piece${done ? ' is-done' : ''}`;
      button.innerHTML = `${portrait(item.id, 'pick')}<span class="ma-piece-copy"><span class="ma-piece-name"></span><span class="ma-piece-detail"></span></span>${done ? `<span class="ma-piece-done" aria-hidden="true">${STAR}</span>` : ''}`;
      button.setAttribute('aria-label', `${item.title}, ${item.familiar}${done ? ', played to the end' : ''}`);
      button.querySelector('.ma-piece-name').textContent = item.title;
      button.querySelector('.ma-piece-detail').textContent = item.familiar;
      bindPress(button, () => {
        audio.unlockFromGesture();
        choosePiece(item);
      });
      pieceRow.append(button);
    }
  }

  function choosePiece(item) {
    piece = item;
    endCard.hidden = true;
    tapTimes = [];
    // A line still going from the last screen stops; conducting says its own hint instead.
    hush();
    if (pickMode === 'conduct') {
      view = 'conduct';
      line = LINES.conduct;
      show();
      conductHint.hidden = false;
      talk(line);
      return;
    }
    view = 'play';
    line = item.fact;
    show();
    begin(0, LEAD);
  }

  function renderBook() {
    book.replaceChildren();
    if (!progress.finished.length) {
      const empty = document.createElement('p');
      empty.className = 'ma-empty';
      empty.textContent = 'When a piece plays to the end, the composer sits in your program.';
      book.append(empty);
    }
    const grid = document.createElement('div');
    grid.className = 'ma-book-grid';
    for (const item of PIECES) {
      const done = progress.finished.includes(item.id);
      const cardEl = document.createElement(done ? 'button' : 'div');
      cardEl.className = `ma-page${done ? '' : ' is-blank'}`;
      if (done) {
        cardEl.type = 'button';
        cardEl.innerHTML = `${portrait(item.id, 'book')}<span class="ma-page-name"></span>`;
        cardEl.querySelector('.ma-page-name').textContent = item.familiar;
        bindPress(cardEl, () => {
          audio.unlockFromGesture();
          line = item.fact;
          const told = book.querySelector('.ma-told');
          if (told) told.textContent = item.fact;
          talk(item.fact);
          prepareAhead();
        });
      } else {
        cardEl.innerHTML = '<span class="ma-page-name"></span>';
        cardEl.querySelector('.ma-page-name').textContent = item.title;
      }
      grid.append(cardEl);
    }
    book.append(grid);
    const told = document.createElement('p');
    told.className = 'ma-told';
    const first = PIECES.find((item) => progress.finished.includes(item.id));
    told.textContent = first ? first.fact : '';
    book.append(told);
    line = progress.finished.length ? LINES.book : LINES.bookEmpty;
  }

  function renderCredits() {
    const item = RECORDINGS[creditIndex];
    credit.replaceChildren();
    const block = document.createElement('div');
    block.className = 'ma-credit-copy';
    const headingEl = document.createElement('h2');
    headingEl.textContent = item.composer;
    const work = document.createElement('p');
    work.textContent = item.title;
    const who = document.createElement('p');
    who.textContent = item.performer;
    const license = document.createElement('p');
    license.className = 'ma-license';
    license.textContent = item.license;
    const note = document.createElement('p');
    note.textContent = item.note;
    const source = document.createElement('p');
    source.className = 'ma-source';
    source.textContent = item.sourceUrl;
    const voices = document.createElement('p');
    voices.textContent = HALL_VOICES;
    const spoken = document.createElement('p');
    spoken.textContent = VOICE_CREDIT;
    block.append(headingEl, work, who, license, note, source, voices, spoken);
    credit.append(block);
    line = creditLine(item);
    screen.querySelector('.ma-prev').dataset.on = creditIndex === 0 ? '0' : '1';
    screen.querySelector('.ma-next').dataset.on = creditIndex === RECORDINGS.length - 1 ? '0' : '1';
  }

  function turnCredit(delta) {
    const next = creditIndex + delta;
    if (next < 0 || next >= RECORDINGS.length) return;
    creditIndex = next;
    renderCredits();
    prepareAhead();
  }

  function openHall(selectId) {
    haltAudio();
    hush();
    view = 'hall';
    line = LINES.hall;
    show();
    bootHall(selectId);
  }

  function bootHall(selectId) {
    const token = ++hallToken;
    hallWait.hidden = false;
    flat.hidden = true;
    card.hidden = true;
    dragHint.hidden = false;
    screen.dataset.instrument = '';
    line = LINES.hall;
    prepareAhead();
    import('./hall.js').then((mod) => {
      if (!alive || token !== hallToken) return;
      hall?.destroy();
      hall = null;
      try {
        hall = mod.createHall(hallView, {
          reduced,
          onReady() {
            if (alive) hallWait.hidden = true;
          },
          onSelect(id) {
            explain(id);
          },
        });
        hall.resize(hallView.clientWidth, hallView.clientHeight);
        if (selectId) hall.select(selectId);
      } catch {
        if (alive && token === hallToken) showFlat(selectId);
      }
    }).catch(() => {
      if (alive && token === hallToken) showFlat(selectId);
    });
  }

  function showFlat(selectId) {
    hall?.destroy();
    hall = null;
    hallWait.hidden = true;
    dragHint.hidden = true;
    flat.hidden = false;
    flat.replaceChildren();
    for (const item of INSTRUMENTS) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'ma-flat-btn';
      button.innerHTML = `<span class="ma-flat-art">${instrumentSvg(item.id, { id: `flat-${item.id}`, label: item.name })}</span><span class="ma-flat-name"></span>`;
      button.querySelector('.ma-flat-name').textContent = item.name;
      bindPress(button, () => {
        audio.unlockFromGesture();
        explain(item.id);
      });
      flat.append(button);
    }
    if (selectId) explain(selectId);
  }

  function explain(id) {
    const item = instrumentById(id);
    if (!item) return;
    card.hidden = false;
    dragHint.hidden = true;
    familyEl.textContent = item.family;
    cardName.textContent = item.name;
    cardLine.textContent = item.line;
    line = item.line;
    screen.dataset.instrument = id;
    clearTimeout(speakTimer);
    // A new instrument stops the last one's words, so its own sound is heard.
    hush();
    prepareAhead();
    // withMix waits for the lift, so the sample still belongs to the tap that asked.
    playSample(audio, id);
    speakTimer = later(() => {
      if (alive && line === item.line) talk(item.line);
    }, 900);
  }

  function closeHall() {
    hallToken += 1;
    hall?.destroy();
    hall = null;
  }

  function nowMs() {
    return globalThis.performance?.now?.() ?? Date.now();
  }

  function runningContext(ctx) {
    if (!ctx || typeof ctx.decodeAudioData !== 'function') return null;
    if (ctx.state && ctx.state !== 'running') return null;
    return ctx;
  }

  function clearReady() {
    if (!readyTimer) return;
    clearTimeout(readyTimer);
    timers.delete(readyTimer);
    readyTimer = 0;
  }

  function warmAll() {
    for (const item of PIECES) library.bytesFor(item.id).catch(() => {});
  }

  /** After a piece is playing, decode the others one at a time so the next tap is instant. */
  function warmOthers(currentId) {
    const ctx = runningContext(audio.context?.());
    if (!ctx) return;
    const rest = PIECES.filter((item) => item.id !== currentId && !library.bufferFor(item.id));
    const step = () => {
      const item = rest.shift();
      if (!item || !alive) return;
      library.decode(ctx, item.id).then(step, step);
    };
    step();
  }

  function musicRetry() {
    if (!alive || source) return;
    playToken += 1;
    clearReady();
    const retry = 'The music needs another try.';
    status.hidden = view !== 'play';
    status.textContent = retry;
    if (view === 'conduct') {
      conductHint.hidden = false;
      conductHint.textContent = retry;
    }
  }

  function connectPiece(ctx, buffer, offset, lead, time) {
    const latency = outputLatency(ctx);
    const node = ctx.createBufferSource();
    node.buffer = buffer;
    const gain = ctx.createGain();
    const when = typeof time === 'number' ? time : ctx.currentTime;
    gain.gain.setValueAtTime(0.9, when);
    // Its own stage after the swell, so the host's dip never fights the conductor's hand.
    const dip = ctx.createGain();
    dip.gain.setValueAtTime(talking ? DUCK : 1, when);
    node.connect(gain);
    gain.connect(dip);
    dip.connect(audio.output());
    const startAt = when + Math.max(0.05, lead);
    node.start(startAt, Math.max(0, offset));
    source = node;
    let anchorCtx = startAt;
    let anchorFile = Math.max(0, offset);
    let rate = 1;
    // Expected place at the moment the source is armed (the lead-in, before the first sample).
    let shown = anchorFile - Math.max(0.05, lead) - latency;
    let lastWall = nowMs();
    const armedAt = lastWall;
    const remain = Math.max(0, (chartById(piece?.id)?.duration || 0) - anchorFile);
    const tooSoon = () => endedTooSoon((nowMs() - armedAt) / 1000, remain);
    const songTime = () => {
      const raw = anchorFile + (ctx.currentTime - anchorCtx) * rate - latency;
      const wall = nowMs();
      const wallStep = Math.max(0, (wall - lastWall) / 1000);
      const next = smoothSongTime(raw, shown, wallStep, rate);
      lastWall = wall;
      if (Number.isFinite(raw) && next < raw - 1e-4) anchorFile -= raw - next;
      shown = next;
      return next;
    };
    node.onended = () => {
      if (source !== node || ended) return;
      const chart = chartById(piece?.id);
      // A clock jump or a source that dies early is not the bow. The child can tap again.
      if ((chart && concertStillGoing(songTime(), chart.duration)) || tooSoon()) {
        source = null;
        transport = null;
        try {
          node.disconnect();
        } catch {
          // The speaker already let go of it.
        }
        if (stopFrame) {
          stopFrame();
          stopFrame = null;
        }
        musicRetry();
        return;
      }
      finishRun();
    };
    return {
      songTime,
      tooSoon,
      setRate(next) {
        const heard = songTime();
        const now = ctx.currentTime;
        anchorCtx = now;
        anchorFile = heard + latency;
        shown = heard;
        lastWall = nowMs();
        rate = next;
        node.playbackRate.setValueAtTime(next, now);
      },
      setGain(value) {
        gain.gain.setTargetAtTime(value, ctx.currentTime, 0.12);
      },
      duck(on) {
        dip.gain.setTargetAtTime(on ? DUCK : 1, ctx.currentTime, on ? 0.08 : 0.3);
      },
    };
  }

  /**
   * Start the excerpt on this tap. If the buffer is already decoded, audio.play
   * runs inside the gesture (the lift, on an iPad). Otherwise the same play()
   * wakes the mixer, and the source starts once decode finishes while it is running.
   */
  function begin(offset, lead) {
    haltAudio();
    armedWall = nowMs();
    const mine = playToken;
    const id = piece?.id;
    ended = false;
    notes = [];
    taken = new Set();
    lanes.replaceChildren();
    resetStage();
    const chart = chartById(id);
    if (view === 'play' && chart) mountNotes(chart);
    const waiting = 'Getting the music ready…';
    status.hidden = view !== 'play';
    status.textContent = waiting;
    conductHint.hidden = view !== 'conduct';
    if (view === 'conduct') conductHint.textContent = waiting;
    if (!id) return Promise.resolve(false);

    return new Promise((resolve) => {
      let settled = false;
      const finish = (ok) => {
        if (settled) return;
        settled = true;
        resolve(Boolean(ok));
      };
      const fail = () => {
        if (settled) return;
        finish(false);
        if (!alive || mine !== playToken || source) return;
        if (view !== 'play' && view !== 'conduct') return;
        musicRetry();
      };
      const mountPiece = (ctx, buffer, time) => {
        if (!alive || mine !== playToken || !piece || piece.id !== id || source) return false;
        const expected = chartById(id);
        if (expected && !bufferCovers(buffer?.duration, expected.duration)) {
          library.forget(id);
          return false;
        }
        try {
          transport = connectPiece(ctx, buffer, offset, lead, time);
        } catch {
          return false;
        }
        clearReady();
        const chart = chartById(id);
        beats = chart ? chart.easy.map((note) => note.t) : [];
        progress = markPlayed(progress, id);
        saveProgress(progress);
        status.hidden = true;
        conductHint.hidden = true;
        if (view === 'play' && chart && !notes.length) mountNotes(chart);
        ensureLoop();
        later(() => {
          if (alive && source) warmOthers(id);
        }, 500);
        finish(true);
        return true;
      };

      readyTimer = later(() => {
        if (!source) fail();
      }, READY_MS);

      const cached = library.bufferFor(id);
      if (cached) {
        armConcert(audio, (ctx, _dest, time) => {
          mountPiece(ctx, cached, time);
        }).then(() => {
          if (source) finish(true);
          else fail();
        });
        return;
      }

      let releaseWake = () => {};
      const woke = new Promise((resolveWake) => {
        releaseWake = resolveWake;
      });
      // Queued before any await, so this tap's lift can wake the mixer.
      armConcert(audio, (ctx) => releaseWake(ctx)).then((result) => {
        if (!result.played) releaseWake(null);
      });

      woke.then((ctx) => {
        if (settled || mine !== playToken) return null;
        const live = runningContext(ctx) || runningContext(audio.context?.());
        if (!live) {
          fail();
          return null;
        }
        return library.decode(live, id);
      }).then((buffer) => {
        if (!buffer || settled || mine !== playToken) return null;
        return armConcert(audio, (ctx, _dest, time) => {
          mountPiece(ctx, buffer, time);
        });
      }).then(() => {
        if (settled) return;
        if (source) finish(true);
        else fail();
      }).catch(() => fail());
    });
  }

  function mountNotes(chart) {
    const list = notesFor(chart, progress.difficulty);
    lanes.replaceChildren();
    const columns = [];
    piece.lanes.forEach((name, index) => {
      const lane = document.createElement('button');
      lane.type = 'button';
      lane.className = 'ma-lane';
      lane.dataset.lane = String(index);
      lane.setAttribute('aria-label', name);
      const pad = document.createElement('span');
      pad.className = 'ma-pad';
      const label = document.createElement('span');
      label.className = 'ma-lane-name';
      label.textContent = name;
      pad.append(label);
      lane.append(pad);
      lane.addEventListener('pointerdown', (event) => onLane(event, lane, index));
      lanes.append(lane);
      columns.push(lane);
    });
    notes = withSolos(list).map((note) => {
      const el = document.createElement('span');
      el.className = `ma-note${note.solo ? ' is-solo' : ''}`;
      el.dataset.lane = String(note.lane);
      el.innerHTML = note.solo ? STAR : NOTE_MARK;
      el.style.visibility = 'hidden';
      columns[note.lane].append(el);
      return { ...note, el, met: false, shown: false, passed: false };
    });
    passed = 0;
  }

  /** The players for this piece take their seats; the hall starts quiet. */
  function resetStage() {
    met = 0;
    passed = 0;
    heat = 0;
    taps = 0;
    onBeat = 0;
    if (!piece) return;
    const here = room();
    const seats = here.querySelector('.ma-players');
    seats.replaceChildren();
    piece.lanes.forEach((name, index) => {
      const seat = document.createElement('span');
      const kind = playerFor(name);
      seat.className = 'ma-player';
      seat.dataset.lane = String(index);
      seat.dataset.kind = kind;
      seat.innerHTML = playerSvg(kind, index, view);
      seats.append(seat);
    });
    ribbonFill = here.querySelector('.ma-ribbon-fill');
    if (ribbonFill) ribbonFill.style.transform = 'scaleX(0)';
    here.style.setProperty('--pulse', '0');
    here.style.setProperty('--beat', `${chartById(piece.id)?.easyPeriod || 0.7}s`);
    laneHeight = lanes.clientHeight || laneHeight;
    dueLane = 0;
    lastBeat = -1;
    seatCrowd(here.querySelector('.ma-crowd'), standing(0));
  }

  function seatCrowd(crowd, up) {
    if (!crowd) return;
    const fans = crowd.children;
    const rising = new Set(RISE.slice(0, up));
    for (let i = 0; i < fans.length; i += 1) fans[i].classList.toggle('is-up', rising.has(i));
  }

  /** A section plays its note: the player lifts, a note floats up, the hall warms. */
  function cheer(lane, solo) {
    const here = room();
    const seat = here.querySelector(`.ma-player[data-lane="${lane}"]`);
    if (seat) {
      seat.classList.remove('is-playing', 'is-solo');
      void seat.offsetWidth;
      seat.classList.add(solo ? 'is-solo' : 'is-playing');
      const float = document.createElement('span');
      float.className = 'ma-float';
      float.innerHTML = solo ? STAR : NOTE_MARK;
      seat.append(float);
      later(() => float.remove(), 900);
      later(() => seat.classList.remove('is-playing', 'is-solo'), solo ? 900 : 320);
    }
    const crowd = here.querySelector('.ma-crowd');
    seatCrowd(crowd, standing(heat));
    if (solo && crowd) {
      crowd.classList.remove('is-cheer');
      void crowd.offsetWidth;
      crowd.classList.add('is-cheer');
      later(() => crowd.classList.remove('is-cheer'), 900);
    }
  }

  /** A soft bell on the piece's home note for a solo: it sits inside the music. */
  function soloBell() {
    const home = piece?.home;
    if (!home) return;
    audio.tone?.({ freq: home, dur: 0.5, type: 'sine', gain: 0.035 });
    audio.tone?.({ freq: home * 2, dur: 0.4, type: 'sine', gain: 0.018, delay: 0.04 });
  }

  /** A round of applause: soft claps scattered over a moment, more for a bigger ovation. */
  function applause(size) {
    if (!audio.context()) return;
    const count = clapCount(size);
    for (let i = 0; i < count; i += 1) {
      const at = Math.random() * 1600 + (i / count) * 600;
      later(() => {
        if (alive) audio.whoosh?.(0.035 + Math.random() * 0.05);
      }, at);
    }
  }

  function onLane(event, lane, index) {
    if (event.cancelable) event.preventDefault();
    audio.unlockFromGesture();
    if (!transport || ended) {
      // A failed start can be asked again. A start already under way is left alone.
      if (!ended && piece && status.textContent !== 'Getting the music ready…') begin(0, LEAD);
      return;
    }
    const window = HIT_WINDOW[progress.difficulty] || HIT_WINDOW.easy;
    const result = judgeTap(notes, taken, index, transport.songTime(), window);
    if (result.kind !== 'glow') {
      // No note here, but the tap still shows: the ring presses, and nothing else changes.
      lane.classList.remove('is-press');
      void lane.offsetWidth;
      lane.classList.add('is-press');
      later(() => lane.classList.remove('is-press'), 180);
      return;
    }
    const note = result.note;
    note.met = true;
    note.el.classList.add('is-met');
    met += 1;
    heat = warmth(met, Math.max(passed, met), heat);
    lane.classList.remove('is-glow');
    void lane.offsetWidth;
    lane.classList.add('is-glow');
    later(() => lane.classList.remove('is-glow'), 240);
    const burst = document.createElement('span');
    burst.className = `ma-burst${note.solo ? ' is-solo' : ''}`;
    if (note.solo) burst.textContent = 'Bravo!';
    lane.append(burst);
    later(() => burst.remove(), 700);
    if (note.solo) soloBell();
    cheer(index, note.solo);
  }

  function placeNotes(song) {
    if (!laneHeight) laneHeight = lanes.clientHeight || 0;
    let dueMask = 0;
    for (const note of notes) {
      const frame = noteFrame(noteTravel(note.t, song), laneHeight, NOTE_PX);
      const el = note.el;
      if (!frame.visible) {
        if (note.shown) {
          note.shown = false;
          el.style.visibility = 'hidden';
        }
        continue;
      }
      if (!note.shown) {
        note.shown = true;
        el.style.visibility = 'visible';
      }
      el.style.transform = `translate3d(-50%, ${frame.y.toFixed(1)}px, 0) scale(${frame.scale.toFixed(3)})`;
      const faded = frame.passed && !note.met;
      if (note.passed !== faded) {
        note.passed = faded;
        el.classList.toggle('is-passed', faded);
      }
      if (frame.due && !note.met) dueMask |= 1 << note.lane;
    }
    if (dueMask !== dueLane) {
      dueLane = dueMask;
      const buttons = lanes.children;
      for (let i = 0; i < buttons.length; i += 1) {
        buttons[i].classList.toggle('is-due', (dueMask & (1 << i)) !== 0);
      }
    }
    while (passed < notes.length && notes[passed].t < song) passed += 1;
  }

  function onFrame() {
    if (!alive || !transport || ended || !piece) return;
    const song = transport.songTime();
    if (view === 'play') placeNotes(song);
    const chart = chartById(piece.id);
    if (chart && ribbonFill) {
      const along = Math.min(1, Math.max(0, song / chart.duration));
      ribbonFill.style.transform = `scaleX(${along.toFixed(4)})`;
    }
    if (beats.length) {
      const beat = pulseAt(beats, song);
      if (Math.abs(beat - lastBeat) > 0.04) {
        lastBeat = beat;
        const shown = beat.toFixed(3);
        room().style.setProperty('--pulse', shown);
        if (view === 'conduct') pulse.style.setProperty('--pulse', shown);
      }
    }
    if (chart && song >= chart.duration - 0.08 && !transport.tooSoon?.()) finishRun();
  }

  function ensureLoop() {
    if (stopFrame) return;
    stopFrame = loop(() => onFrame());
  }

  function finishRun() {
    if (ended || !piece) return;
    const chart = chartById(piece.id);
    const heardFor = armedWall ? (nowMs() - armedWall) / 1000 : 0;
    // A jumped audio clock can ask for the bow while the piece is still in its first minute.
    if (chart && heardFor < chart.duration * 0.75) {
      haltAudio();
      musicRetry();
      return;
    }
    ended = true;
    const item = piece;
    const mode = pickMode;
    haltAudio();
    progress = markFinished(progress, item.id);
    saveProgress(progress);
    endArt.innerHTML = portrait(item.id, 'end');
    endTitle.textContent = endLine(item, mode);
    endDetail.textContent = `${item.title}. ${item.detail}`;
    const told = mode === 'conduct'
      ? ovation(onBeat, Math.max(taps, 12))
      : ovation(met, notes.length);
    endCheer.textContent = told.line;
    endCrowd.innerHTML = crowdMarkup();
    seatCrowd(endCrowd.querySelector('.ma-crowd'), told.size === 'hall' ? SEATS : standing(Math.max(heat, 0.25)));
    endCrowd.querySelector('.ma-crowd').classList.add('is-cheer');
    endCard.hidden = false;
    applause(told.size);
    line = endTitle.textContent;
    hush();
    talk(line);
    prepareAhead();
  }

  function onConductDown(event) {
    if (view !== 'conduct' || !piece) return;
    if (event.cancelable) event.preventDefault();
    audio.unlockFromGesture();
    hush();
    conductPointer = event.pointerId;
    field.setPointerCapture?.(event.pointerId);
    if (!transport) {
      begin(0, 0.12).then(() => {
        if (alive && transport && !ended) hand(event, true);
      });
      return;
    }
    hand(event, true);
  }

  function onConductMove(event) {
    if (event.pointerId !== conductPointer || !transport || ended) return;
    hand(event, false);
  }

  function onConductUp(event) {
    if (event.pointerId === conductPointer) conductPointer = null;
  }

  function hand(event, isTap) {
    const rect = field.getBoundingClientRect();
    if (!rect.width || !rect.height || !transport) return;
    const x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height));
    baton.style.left = '0px';
    baton.style.top = '0px';
    baton.style.transform = `translate3d(${(x * rect.width).toFixed(1)}px, ${(y * rect.height).toFixed(1)}px, 0) translate(-50%, -50%)`;
    transport.setGain(swellGain(y));
    if (!isTap) return;
    ripple(x, y);
    const song = transport.songTime();
    const near = nearestBeat(beats, song);
    taps += 1;
    if (near && near.off < BEAT_NEAR) {
      onBeat += 1;
      heat = warmth(onBeat, Math.max(taps, onBeat), heat);
      pulse.classList.remove('is-with');
      void pulse.offsetWidth;
      pulse.classList.add('is-with');
      later(() => pulse.classList.remove('is-with'), 360);
      cheer(near.index % piece.lanes.length, false);
    }
    const now = performance.now() / 1000;
    tapTimes.push(now);
    if (tapTimes.length > 5) tapTimes.shift();
    const gaps = [];
    for (let i = 1; i < tapTimes.length; i += 1) gaps.push(tapTimes[i] - tapTimes[i - 1]);
    const chart = chartById(piece.id);
    transport.setRate(tempoRate(gaps, chart.easyPeriod));
  }

  /** A ring where the hand touched, so every tap shows. */
  function ripple(x, y) {
    const ring = document.createElement('span');
    ring.className = 'ma-ripple';
    ring.style.left = `${x * 100}%`;
    ring.style.top = `${y * 100}%`;
    field.append(ring);
    later(() => ring.remove(), 700);
  }

  function haltAudio() {
    playToken += 1;
    clearReady();
    if (stopFrame) {
      stopFrame();
      stopFrame = null;
    }
    transport = null;
    const node = source;
    source = null;
    if (node) {
      node.onended = null;
      try {
        node.stop();
      } catch {
        // The excerpt already finished.
      }
      node.disconnect();
    }
  }

  function shutdown() {
    alive = false;
    clearTimeout(speakTimer);
    for (const id of timers) clearTimeout(id);
    timers.clear();
    speech.destroy();
    stopSample();
    haltAudio();
    closeHall();
    observer.disconnect();
    hallView.removeEventListener('pointerdown', unlockCanvas, { capture: true });
    field.removeEventListener('pointerdown', onConductDown);
    field.removeEventListener('pointermove', onConductMove);
    field.removeEventListener('pointerup', onConductUp);
    field.removeEventListener('pointercancel', onConductUp);
  }

  function devBoot() {
    if (!import.meta.env.DEV) return;
    const params = new URLSearchParams(window.location.search);
    const asked = params.get('maestro');
    if (!asked) return;
    const selected = pieceById(params.get('piece'));
    const at = Number(params.get('at'));
    if (asked === 'hall') openHall(params.get('instrument') || 'violin');
    else if (asked === 'book') {
      view = 'book';
      show();
    } else if (asked === 'credits') {
      view = 'credits';
      show();
    } else if ((asked === 'play' || asked === 'conduct') && selected) {
      pickMode = asked;
      piece = selected;
      view = asked;
      line = asked === 'conduct' ? LINES.conduct : selected.fact;
      show();
      const listen = document.createElement('button');
      listen.type = 'button';
      listen.className = 'ma-listen';
      listen.textContent = 'Listen';
      (asked === 'play' ? play : conduct).append(listen);
      bindPress(listen, () => {
        audio.unlockFromGesture();
        listen.remove();
        const offset = Number.isFinite(at) && at > 0 ? at : 0;
        begin(offset, offset ? 0.15 : LEAD);
      });
    } else if (asked === 'play' || asked === 'conduct') {
      pickMode = asked;
      view = 'pick';
      show();
    }
    window.__maestro = {
      get view() { return view; },
      get line() { return line; },
      get instrument() { return screen.dataset.instrument || ''; },
    };
  }

  return { destroy: shutdown };
}
