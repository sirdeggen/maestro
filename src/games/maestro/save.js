import { PIECE_IDS } from './pieces.js';

export const SAVE_KEY = 'sparkle-games:maestro';

const KNOWN = new Set(PIECE_IDS);

export function freshSave() {
  return { v: 1, difficulty: 'easy', played: [], finished: [] };
}

function ids(list) {
  const out = [];
  if (!Array.isArray(list)) return out;
  for (const id of list) {
    if (KNOWN.has(id) && !out.includes(id)) out.push(id);
  }
  return out;
}

export function sanitize(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || raw.v !== 1) return freshSave();
  return {
    v: 1,
    difficulty: raw.difficulty === 'medium' ? 'medium' : 'easy',
    played: ids(raw.played),
    finished: ids(raw.finished),
  };
}

export function parseSave(raw) {
  if (typeof raw !== 'string' || !raw) return freshSave();
  try {
    return sanitize(JSON.parse(raw));
  } catch {
    return freshSave();
  }
}

export function loadProgress(storage) {
  const store = storage ?? globalThis.localStorage;
  if (!store) return freshSave();
  try {
    return parseSave(store.getItem(SAVE_KEY));
  } catch {
    return freshSave();
  }
}

export function saveProgress(state, storage) {
  const store = storage ?? globalThis.localStorage;
  if (!store) return;
  store.setItem(SAVE_KEY, JSON.stringify(sanitize(state)));
}

export function withDifficulty(state, difficulty) {
  return sanitize({ ...state, difficulty: difficulty === 'medium' ? 'medium' : 'easy' });
}

export function markPlayed(state, id) {
  if (!KNOWN.has(id) || state.played.includes(id)) return sanitize(state);
  return sanitize({ ...state, played: [...state.played, id] });
}

export function markFinished(state, id) {
  const next = markPlayed(state, id);
  if (!KNOWN.has(id) || next.finished.includes(id)) return next;
  return sanitize({ ...next, finished: [...next.finished, id] });
}
