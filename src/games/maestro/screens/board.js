// The board frame (DESIGN.md 4.1): top bar, a stage strip with Audrey and Maestra either side of the
// prompt, the table, and the control strip. Every board shares the hands, the hint ladder, Undo and
// the way a puzzle ends: the done line, a ray to the sunburst, and an 84 px Next that waits for her.
import { PUZZLE_TEXT, HINTS, HINT_LABELS, AFTER_SHOW, LABELS, UI } from '../story/script.js';
import { plate, lamp, icon } from '../art/ui.js';
import { bust } from '../art/bust.js';
import { backdrop, lightRay } from '../art/backdrop.js';
import { puzzleById, initState, sanitizeState, applyMove, puzzleIssues, planMoves, hintVars, fillHint, LOGIC } from '../puzzles/logic.js';
import { FINALE } from '../puzzles/data.js';
import { createKit } from '../boards/kit.js';
import { tableDress } from '../art/tabledress.js';
import { solved as markSolved } from '../story/director.js';

const BOARD_MODULES = {
  booths: () => import('../boards/booths.js'), sort: () => import('../boards/sort.js'), seating: () => import('../boards/seating.js'),
  faders: () => import('../boards/faders.js'), shelf: () => import('../boards/shelf.js'), moods: () => import('../boards/moods.js'),
  bars: () => import('../boards/bars.js'), form: () => import('../boards/form.js'), timeline: () => import('../boards/timeline.js'),
  peel: () => import('../boards/peel.js'), cue: () => import('../boards/cue.js'),
};
const TITLES = { P01: 'Two voices', P02: 'Four voices', P03: 'Four ways to begin', P04: 'Families', P05: 'Shadows', P06: 'Ten chairs', P07: 'Let it shine', P08: 'Tempo', P09: 'Moods', P10: 'Bars', P11: 'Home and away', P12: 'Who came first', P13: 'Listening in', P14: 'Making room', P15: 'One ting' };

export function boardScreen(app, { puzzle, onNext }) {
  const p = puzzle;
  const screen = document.createElement('div');
  screen.className = `screen board-screen board-${p.board}`;
  screen.setAttribute('aria-label', TITLES[p.id]); screen.dataset.ch = String(p.chapter);
  screen.innerHTML = `
    <div class="bg-set">${backdrop(p.chapter, app.s.solved.length)}</div>
    <div class="ui">
      <div class="topbar"><div class="topright"></div></div>
      <div class="strip"><div class="fig-l"></div><div class="prompt" aria-live="polite"><span class="ptext"></span></div><div class="fig-r"></div></div>
      <div class="table-wrap"><div class="table"></div></div>
      <div class="controls"></div>
    </div>`;
  const ui = screen.querySelector('.ui');
  app.addHome(ui);
  const $ = (sel) => screen.querySelector(sel);
  const table = $('.table'); const controls = $('.controls'); const topright = $('.topright');
  const ptext = $('.ptext');
  const T = PUZZLE_TEXT[p.id];
  ptext.textContent = T.prompt;

  // ---- state ----------------------------------------------------------------------------------
  const saved = app.s.puzzle && app.s.puzzle.id === p.id ? app.s.puzzle.state : null;
  const alreadySolved = app.s.solved.includes(p.id);
  let state = saved ? sanitizeState(p, saved) : initState(p);
  const undoStack = [];
  let done = false; let practice = false; let rung = 0; let helped = false; let board = null; let showing = false; let alive = true; let nextBtn = null;
  const kit = createKit(table, {});
  const mode = () => (app.o === 'l' ? 'L' : app.vw < 520 ? 'S' : 'P');

  const persist = () => { if (!done && !practice) app.set({ puzzle: { id: p.id, state } }); };

  const ctx = {
    app, puzzle: p, table, kit, synth: app.synth,
    get state() { return state; },
    get mode() { return mode(); },
    get done() { return done; },
    get hintRung() { return rung; },
    say: (t, who) => app.say(t, who),
    finale: FINALE,
    /** Apply a move (a placement, a dial, a level). Returns the new state. */
    commit(move, { silent = false, noUndo = false } = {}) {
      if (done && !showing && !practice) return state;
      const before = state;
      const nx = applyMove(p, state, move);
      if (JSON.stringify(nx) === JSON.stringify(before)) { board?.render?.(); return state; }
      if (!noUndo) { undoStack.push(before); if (undoStack.length > 60) undoStack.shift(); }
      state = nx; persist(); board?.render?.(); lampsOf(); check();
      if (!silent) { rung = 0; setRung(0); }
      return state;
    },
    set(newState) { state = newState; persist(); board?.render?.(); check(); },
    reaction(kind) { react(kind); },
    rectOf(el) { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, cx: r.x + r.width / 2, cy: r.y + r.height / 2 }; },
    issues: () => puzzleIssues(p, state, FINALE),
    solved: () => isSolved(),
  };
  const isSolved = () => !puzzleIssues(p, state, FINALE).length;
  function lampsOf() { board?.lamps?.(); }

  // ---- the figures in the strip -----------------------------------------------------------------
  const figL = $('.fig-l'); const figR = $('.fig-r');
  const mkFig = (kind, pose) => bust(kind, pose, { flip: kind !== 'audrey' });
  const rightKind = p.id === 'P15' ? 'wren' : 'maestra';
  let audPose = 'idle'; let rPose = rightKind === 'wren' ? 'idle' : 'idle';
  function setFigs(a, r) { audPose = a || audPose; rPose = r || rPose; figL.innerHTML = mkFig('audrey', audPose); figR.innerHTML = mkFig(rightKind, rPose); }
  setFigs('idle', 'idle');
  let reactT = 0;
  function react(kind) {
    clearTimeout(reactT);
    if (kind === 'fit') setFigs('glad', null); else if (kind === 'listen') setFigs('listening', null); else if (kind === 'think') setFigs('thinking', null);
    reactT = setTimeout(() => setFigs('idle', 'idle'), kind === 'listen' ? 1800 : 1400);
  }

  // ---- sunburst and controls ------------------------------------------------------------------------
  const bdHost = $('.bg-set');
  const hear = plate({ label: UI.nav.hear, icon: 'hear', id: 'hear', onPress: () => app.say(T.prompt, 'narrator') });
  topright.appendChild(hear);
  const undoBtn = plate({ label: UI.nav.undo, icon: 'undo', id: 'undo', repeat: true, onPress: () => {
    if (!undoStack.length || (done && !practice)) return;
    state = undoStack.pop(); persist(); board?.render?.(); lampsOf(); check(); app.synth.ui('pick');
  } });
  const helpBtn = plate({ label: UI.nav.help, icon: 'help', id: 'help', size: 'main', onPress: () => help() });
  helpBtn.style.minWidth = '84px';
  const lamps = document.createElement('span'); lamps.className = 'rungs'; const L3 = [0, 1, 2].map(() => lamp(false, 14)); L3.forEach((l) => lamps.appendChild(l));
  const helpWrap = document.createElement('div'); helpWrap.className = 'help-wrap'; helpWrap.append(helpBtn, lamps);
  const extras = document.createElement('div'); extras.className = 'extras';
  const spacer = document.createElement('div'); spacer.style.flex = '1';
  nextBtn = plate({ label: UI.nav.next, icon: 'next', kind: 'emerald', size: 'main', id: 'next', onPress: () => { if (!done) return; app.unlock(); onNext?.(); }, cls: 'sheen' });
  nextBtn.hidden = true;
  controls.append(undoBtn, helpWrap, extras, spacer, nextBtn);
  const setRung = (n) => L3.forEach((l, i) => l.classList.toggle('on', i < n));

  // ---- the hint ladder --------------------------------------------------------------------------------
  function dimAndRing(rects, ms = 3200) {
    clearAnnotations();
    table.classList.add('dim-rest');
    for (const r of rects) {
      const d = document.createElement('div'); d.className = 'hintring keep';
      d.style.cssText = `left:${r.x - 6}px;top:${r.y - 6}px;width:${r.w + 12}px;height:${r.h + 12}px;`;
      table.appendChild(d);
    }
    annT = setTimeout(clearAnnotations, ms);
  }
  let annT = 0;
  function clearAnnotations() { clearTimeout(annT); table.classList.remove('dim-rest'); for (const d of table.querySelectorAll('.hintring')) d.remove(); }
  function help() {
    if (done && !showing && !practice) return;
    app.unlock();
    const plan = planMoves(p, state);
    if (!plan.length) return;
    rung = Math.min(3, rung + 1); setRung(rung); board?.render?.();
    const move = plan[0];
    const vars = hintVars(p, state, move);
    const lines = HINTS[p.board];
    if (rung === 1) {
      const pr = board.hintRects?.(move) || { places: [], pieces: [] };
      dimAndRing([...(pr.pieces || []), ...(pr.places || [])].slice(0, 6));
      app.say(fillHint(lines[0], vars), 'maestra'); setPrompt(fillHint(lines[0], vars)); setFigs('point', 'speaking');
    } else if (rung === 2) {
      const pr = board.hintRects?.(move) || { places: [], pieces: [] };
      dimAndRing([...(pr.pieces || []), ...(pr.places || [])]);
      board.hintSound?.(move);
      const line = fillHint(lines[1], vars); app.say(line, 'maestra'); setPrompt(line); setFigs('point', 'speaking');
    } else {
      showMe();
    }
    helpBtn.classList.remove('pressed');
    setTimeout(() => setFigs('idle', 'idle'), 1800);
  }
  function setPrompt(t) { ptext.textContent = t; }
  async function showMe() {
    showing = true; clearAnnotations();
    const lines = HINTS[p.board];
    const wasDone = done;
    // Maestra's baton comes in from the top and does each remaining move, one by one
    const baton = document.createElement('div'); baton.className = 'baton-guide'; baton.innerHTML = `<svg viewBox="0 0 40 120"><path d="M20 118L20 8" stroke="#F4E9D2" stroke-width="5" stroke-linecap="round"/><path d="M20 20L20 8" stroke="#E3C27A" stroke-width="6" stroke-linecap="round"/></svg>`;
    screen.appendChild(baton);
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    let guard = 0;
    for (let plan = planMoves(p, state); plan.length && guard < 40 && alive; plan = planMoves(p, state), guard++) {
      const move = plan[0];
      const pr = board.hintRects?.(move);
      const target = pr?.places?.[0] || pr?.pieces?.[0];
      if (target) { const tb = table.getBoundingClientRect(); baton.style.transform = `translate(${tb.left + target.x + target.w / 2 - 20}px,${tb.top + target.y - 60}px)`; baton.classList.add('on'); }
      const line = fillHint(lines[2], hintVars(p, state, move));
      setPrompt(line); app.say(line, 'maestra');
      await sleep(700);
      state = applyMove(p, state, move); board?.render?.(); lampsOf();
      board.hintSound?.(move, true);
      await sleep(700);
    }
    baton.remove();
    showing = false;
    if (!wasDone) { helped = true; finishPuzzle(true); } else if (practice) practiceDone();
  }

  // ---- finishing --------------------------------------------------------------------------------------------
  function check() {
    if (practice) { if (p.board === 'bars' || p.board === 'form') board?.roundCheck?.(); if (!showing && isSolved()) practiceDone(); return; }
    if (done || showing) return;
    if (p.board === 'bars' || p.board === 'form') { board?.roundCheck?.(); }
    if (isSolved()) finishPuzzle(false);
  }
  // After "Show me" the board starts again for her to try if she likes. It is the same puzzle, already
  // counted: she can place things freely, nothing is saved, no ray is added, and Next stays up.
  function practiceDone() {
    if (!practice) return;
    practice = false;
    clearAnnotations(); setFigs('glad', 'glad'); board?.celebrate?.();
    app.synth.ui('chime'); setPrompt(T.fact);
  }
  // The picture of a solved board: a spotlight drops on the table, the board's own pieces light (the chairs one
  // by one on the seating plan), and a gold ray lights on the sunburst behind with a trail of sparks going to it.
  // the lit chairs and opened booths of the first solution go out when the board starts again
  function resetLights() { for (const c of table.querySelectorAll('.pool, .opened')) c.classList.remove('pool', 'opened'); }
  function solveMoment() {
    board?.celebrate?.();
    if (!alreadySolved) {
      const ray = lightRay(bdHost, app.s.solved.length - 1);
      if (ray && !app.reduced) sparksTo(ray);
    }
    if (app.reduced) return;
    const beam = document.createElement('div'); beam.className = 'solve-beam'; table.appendChild(beam);
    setTimeout(() => beam.remove(), 1500);
    const chairs = [...table.querySelectorAll('.chair-disc')];
    chairs.forEach((c, i) => setTimeout(() => c.classList.add('pool'), 120 * i));
    for (const l of table.querySelectorAll('.booth-inner')) l.classList.add('opened');
  }
  function sparksTo(ray) {
    const a = table.getBoundingClientRect(); const r = ray.getBoundingClientRect();
    const x0 = a.left + a.width / 2; const y0 = a.top + a.height / 2; const x1 = r.left + r.width / 2; const y1 = r.top + r.height / 2;
    for (let i = 0; i < 9; i++) {
      const sp = document.createElement('i'); sp.className = 'spark'; screen.appendChild(sp);
      const jx = (Math.random() - 0.5) * 120; const jy = (Math.random() - 0.5) * 60;
      const an = sp.animate([{ transform: `translate(${x0}px,${y0}px) scale(1)`, opacity: 1 }, { transform: `translate(${(x0 + x1) / 2 + jx}px,${(y0 + y1) / 2 + jy - 80}px) scale(1.2)`, opacity: 1, offset: 0.5 }, { transform: `translate(${x1}px,${y1}px) scale(0.3)`, opacity: 0 }], { duration: 900 + i * 70, delay: i * 60, easing: 'cubic-bezier(.3,.1,.4,1)', fill: 'both' });
      an.onfinish = () => sp.remove();
    }
  }
  function finishPuzzle(withHelp) {
    if (done) return;
    done = true; screen.classList.add('is-done'); clearAnnotations();
    const extra = p.id === 'P15' ? { ting: state.bar || (p.solution[0]) } : {};
    markSolved(app, p.id, extra);
    app.synth.ui('chime'); setTimeout(() => app.synth.ui('tock'), 300);
    setFigs('glad', 'glad');
    solveMoment();
    const fact = !withHelp && T.praise ? `${T.fact} ${T.praise}` : T.fact;
    setPrompt(fact); app.say(fact, 'maestra');
    nextBtn.hidden = false;
    if (withHelp) {
      // the board starts again so she can try it herself, if she likes
      setTimeout(() => { if (!alive) return; state = initState(p); undoStack.length = 0; practice = true; resetLights(); board?.render?.(); lampsOf(); app.say(AFTER_SHOW[0].text, 'maestra'); }, 3600);
    }
  }

  // ---- layout ---------------------------------------------------------------------------------------------------
  let dressEl = null;
  function dress(w, h, m) {
    if (!dressEl) { dressEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); dressEl.setAttribute('class', 'dress'); dressEl.setAttribute('aria-hidden', 'true'); table.prepend(dressEl); }
    dressEl.setAttribute('viewBox', `0 0 ${w} ${h}`); dressEl.setAttribute('width', w); dressEl.setAttribute('height', h);
    dressEl.innerHTML = tableDress(w, h, { small: m === 'S' });
  }
  function layout() {
    const m = mode();
    screen.dataset.mode = m;
    if (m === 'S') { if (!topright.contains(undoBtn)) topright.prepend(undoBtn, helpWrap); } else if (!controls.contains(undoBtn)) controls.prepend(undoBtn, helpWrap);
    requestAnimationFrame(() => {
      if (!alive) return;
      const b = table.getBoundingClientRect();
      dress(Math.floor(b.width), Math.floor(b.height), m);
      board?.layout?.(Math.floor(b.width), Math.floor(b.height), m);
      board?.render?.(); lampsOf();
    });
  }
  const ready = BOARD_MODULES[p.board]().then((mod) => {
    if (!alive) return;
    board = mod.createBoard(ctx, extras);
    layout();
    if (isSolved() && !alreadySolved) { /* restored to a solved state: finish */ finishPuzzle(false); }
    // idle helper: after 25 s of no pointer, Tick sways
    idleStart();
  });
  let idleT = 0; let lastIdle = -1e9;
  function idleStart() {
    const bump = () => { clearTimeout(idleT); idleT = setTimeout(() => { if (!alive || done) return; if (performance.now() - lastIdle > 60000) { lastIdle = performance.now(); lamps.classList.add('wiggle'); helpBtn.classList.add('wiggle'); setTimeout(() => { lamps.classList.remove('wiggle'); helpBtn.classList.remove('wiggle'); }, 3000); } bump(); }, 25000); };
    screen.addEventListener('pointerdown', bump, true); bump();
  }
  app.ambient.set(null);
  app.prepare([T.prompt, T.fact, HINTS[p.board][0]]);
  setTimeout(() => app.say(T.prompt, 'maestra'), 700);

  if (alreadySolved && !saved) { /* replaying a solved puzzle: it counts again but adds no ray */ }

  // ---- the hook ----------------------------------------------------------------------------------------
  const actionFor = (move) => board?.action?.(move) || null;
  return {
    el: screen,
    destroy() { alive = false; clearTimeout(idleT); clearTimeout(annT); clearTimeout(reactT); board?.destroy?.(); kit.destroy(); },
    resize() { layout(); },
    info: () => ({ screen: 'board', puzzle: { id: p.id, board: p.board, diff: p.diff, placed: JSON.parse(JSON.stringify(state)), solved: !puzzleIssues(p, state, FINALE).length, done, hintRung: rung, roundDone: board?.roundDone?.() || false } }),
    next() {
      if (!board) return { kind: 'wait', label: 'loading', dueMs: 200 };
      if (done) return { kind: 'tap', label: 'next', at: ctx.rectOf(nextBtn) };
      if (showing) return { kind: 'wait', label: 'show me', dueMs: 400 };
      const plan = planMoves(p, state);
      if (!plan.length) return { kind: 'wait', label: 'settling', dueMs: 250 };
      return actionFor(plan[0]) || { kind: 'wait', label: 'unknown', dueMs: 250 };
    },
    plan() { return planMoves(p, state).map(actionFor).filter(Boolean); },
    rect(name) {
      if (name === 'next') return nextBtn.hidden ? null : nextBtn.getBoundingClientRect();
      if (name === 'hear') return hear.getBoundingClientRect();
      if (name === 'help') return helpBtn.getBoundingClientRect();
      if (name === 'undo') return undoBtn.getBoundingClientRect();
      if (name === 'plate') return $('.prompt').getBoundingClientRect();
      return board?.rect?.(name) || null;
    },
    solution: () => JSON.parse(JSON.stringify(p.solution)),
    ready,
  };
}
boardScreen.screenName = 'board';
