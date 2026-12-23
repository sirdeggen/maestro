// Save v2. Same key as ever; a v1 payload ({ v:1, difficulty, played, finished }) migrates to a
// fresh story with its heard recordings kept. Every field is checked by type and range on load,
// unknown fields are dropped and a bad field becomes its default. Nothing here throws.
import { PUZZLES } from './puzzles/data.js';
import { puzzleById, sanitizeState } from './puzzles/logic.js';
import { STORY } from './story/script.js';
import { INSTRUMENTS } from './music/theory.js';

export const SAVE_KEY = 'sparkle-games:maestro';
export const PIECE_IDS = ['vivaldi-spring', 'beethoven-fifth', 'mozart-nachtmusik', 'chopin-nocturne'];
const HEARD_IDS = [...PIECE_IDS, 'aurelia'];
const PUZZLE_IDS = PUZZLES.map((p) => p.id);
const CHOICES = { bow: ['bow', 'point'], lamp: ['wren', 'clarinet'], trumpet: ['ask', 'tell'], cold: ['scarf', 'heat'], 'bow-finale': ['share', 'bow'] };
const MENDABLE = ['bow', 'lamp', 'trumpet', 'bow-finale'];
const VOICES = ['celesta', ...Object.keys(INSTRUMENTS)];

export const emptyDesk = () => ({ notes: [-1, -1, -1, -1, -1, -1, -1, -1], inst: 'celesta', pad: false, tempo: 3, dyn: 4 });

export function freshSave() {
  return {
    v: 2, chapter: 0, beat: 0, reach: [0, 0], solved: [], choices: {}, mended: {}, heard: [], ting: 0, puzzle: null,
    desk: emptyDesk(), pieces: [], settings: { voice: true, sound: true }, t: 0,
  };
}

const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);
const int = (v, lo, hi, d) => (Number.isInteger(v) && v >= lo && v <= hi ? v : d);
const unique = (list, ok) => (Array.isArray(list) ? [...new Set(list.filter(ok))] : []);

function sanitizeDesk(raw) {
  const d = emptyDesk();
  if (!isObj(raw)) return d;
  if (Array.isArray(raw.notes) && (raw.notes.length === 8 || raw.notes.length === 16)) d.notes = raw.notes.map((n) => int(n, -1, 4, -1));
  if (VOICES.includes(raw.inst)) d.inst = raw.inst;
  d.pad = raw.pad === true;
  d.tempo = int(raw.tempo, 0, 7, 3);
  d.dyn = int(raw.dyn, 1, 6, 4);
  return d;
}

function sanitizePieces(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (const p of raw.slice(0, 8)) {
    if (!isObj(p) || !Array.isArray(p.notes) || (p.notes.length !== 8 && p.notes.length !== 16)) continue;
    const d = sanitizeDesk(p);
    if (!p.notes.some((n) => Number.isInteger(n) && n >= 0)) continue;
    out.push({ n: int(p.n, 1, 9999, out.length + 1), notes: d.notes, inst: d.inst, pad: d.pad, tempo: d.tempo, dyn: d.dyn, emblem: int(p.emblem, 0, 5, out.length % 6) });
  }
  return out;
}

export function sanitize(raw) {
  if (!isObj(raw)) return freshSave();
  if (raw.v === 1) {
    const s = freshSave();
    s.heard = unique(raw.finished, (id) => PIECE_IDS.includes(id));
    return s;
  }
  if (raw.v !== 2) return freshSave();
  const s = freshSave();
  s.chapter = int(raw.chapter, 0, STORY.length - 1, 0);
  s.beat = int(raw.beat, 0, STORY[s.chapter].beats.length - 1, 0);
  const rc = Array.isArray(raw.reach) ? int(raw.reach[0], 0, STORY.length - 1, 0) : 0;
  const rb = Array.isArray(raw.reach) ? int(raw.reach[1], 0, STORY[rc].beats.length - 1, 0) : 0;
  s.reach = rc > s.chapter || (rc === s.chapter && rb > s.beat) ? [rc, rb] : [s.chapter, s.beat];
  const solved = unique(raw.solved, (id) => PUZZLE_IDS.includes(id));
  s.solved = PUZZLE_IDS.filter((id) => solved.includes(id));
  for (const [k, ok] of Object.entries(CHOICES)) if (isObj(raw.choices) && ok.includes(raw.choices[k])) s.choices[k] = raw.choices[k];
  for (const k of MENDABLE) if (isObj(raw.mended) && raw.mended[k] === true) s.mended[k] = true;
  s.heard = unique(raw.heard, (id) => HEARD_IDS.includes(id));
  s.ting = int(raw.ting, 0, 16, 0);
  if (isObj(raw.puzzle) && puzzleById(raw.puzzle.id) && !s.solved.includes(raw.puzzle.id)) {
    const p = puzzleById(raw.puzzle.id);
    s.puzzle = { id: p.id, state: sanitizeState(p, raw.puzzle.state) };
  }
  s.desk = sanitizeDesk(raw.desk);
  s.pieces = sanitizePieces(raw.pieces);
  if (isObj(raw.settings)) s.settings = { voice: raw.settings.voice !== false, sound: raw.settings.sound !== false };
  s.t = Number.isFinite(raw.t) && raw.t > 0 ? raw.t : 0;
  return s;
}

export function parseSave(raw) {
  if (typeof raw !== 'string' || !raw) return freshSave();
  try {
    return sanitize(JSON.parse(raw));
  } catch {
    return freshSave();
  }
}

/** "No save": chapter 0, beat 0, nothing solved, no pieces. */
export const isEmptySave = (s) => s.chapter === 0 && s.beat === 0 && s.solved.length === 0 && s.heard.length === 0;   // story progress only: her own tunes do not make Continue

// ---- storage. Storage can throw; the game still plays from memory. ------------------------
let memory = null;

export function loadProgress(storage) {
  let store = null;
  try { store = storage ?? globalThis.localStorage; } catch { store = null; }
  if (!store) return freshSave();
  try {
    return parseSave(store.getItem('sparkle-games:maestro'));
  } catch {
    return freshSave();
  }
}

/** Returns true when the write reached storage. Never throws. */
export function saveProgress(state, storage) {
  memory = state;
  let store = null;
  try { store = storage ?? globalThis.localStorage; } catch { store = null; }
  if (!store) return false;
  try {
    store.setItem('sparkle-games:maestro', JSON.stringify({ ...state, t: Date.now() }));
    return true;
  } catch {
    return false;
  }
}
export const memorySave = () => memory;

/** New game keeps the settings and puts everything else away. */
export function newGame(state) {
  const s = freshSave();
  s.settings = { ...state.settings };
  // her own tunes belong to free play, not to the story: they are never put away
  s.pieces = state.pieces; s.desk = state.desk;
  return s;
}

// ---- derived, never stored ----------------------------------------------------------------
export const rays = (s) => s.solved.length;

function showsBeat(beat, s) {
  if (!beat.when) return true;
  if (beat.when.is != null) return s.ting === beat.when.is;
  if (beat.when.not != null) return s.ting !== 0 && s.ting !== beat.when.not;
  return true;
}
export { showsBeat };

/** The seats that have arrived: every arrival told in the beats before the furthest point she has reached (replaying a chapter never takes a player away). */
export function seatsOf(s) {
  const seats = [];
  const [rc, rb] = s.reach || [s.chapter, s.beat];
  for (let c = 0; c <= rc; c++) {
    const beats = STORY[c].beats;
    const end = c === rc ? rb : beats.length;
    for (let b = 0; b < end; b++) {
      const beat = beats[b];
      if (!beat?.steps || !showsBeat(beat, s)) continue;
      for (const st of beat.steps) if (st.arrive && !seats.includes(st.arrive)) seats.push(st.arrive);
    }
  }
  return seats;
}
