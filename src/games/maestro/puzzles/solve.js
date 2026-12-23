// The searchers. The checkers in check.js accept any valid answer; these find valid answers so
// that Help can propose a move that keeps what she has already placed. Results are cached.
import { INSTRUMENTS } from '../music/theory.js';
import { seatingIssues, phraseIssues, phraseSum } from './check.js';

const cache = new Map();

export function solveSeating(p, limit = 1e6) {
  const out = [];
  const placed = {};
  const used = new Set();
  const weight = (id) => (p.rules.some((r) => r.t === 'fixed' && r.id === id) ? 0
    : p.rules.some((r) => (r.t === 'row' && r.id === id) || (r.t === 'familyRow' && r.families.includes(INSTRUMENTS[id].family))) ? 1 : 2);
  const order = [...p.players].sort((a, b) => weight(a) - weight(b) || INSTRUMENTS[a].family.localeCompare(INSTRUMENTS[b].family));
  const near = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1;
  const partialOk = (id) => {
    const at = placed[id];
    for (const r of p.rules) {
      if (r.t === 'together') {
        const fam = INSTRUMENTS[id].family;
        const list = p.players.filter((x) => INSTRUMENTS[x].family === fam);
        if (list.length > 1 && list.every((x) => placed[x])) {
          const seen = new Set([list[0]]); const q = [list[0]];
          while (q.length) { const a = q.pop(); for (const b of list) if (!seen.has(b) && near(placed[a], placed[b])) { seen.add(b); q.push(b); } }
          if (seen.size !== list.length) return false;
        }
      }
      if (r.t === 'fixed' && r.id === id && (at[0] !== r.at[0] || at[1] !== r.at[1])) return false;
      if (r.t === 'row' && r.id === id && at[0] !== r.row) return false;
      if (r.t === 'familyRow' && r.families.includes(INSTRUMENTS[id].family) && at[0] !== r.row) return false;
      const both = (a, b) => placed[a] && placed[b];
      if (r.t === 'leftOf' && both(r.a, r.b) && !(placed[r.a][0] === placed[r.b][0] && placed[r.a][1] < placed[r.b][1])) return false;
      if (r.t === 'nextTo' && both(r.a, r.b) && !(placed[r.a][0] === placed[r.b][0] && placed[r.b][1] === placed[r.a][1] + 1)) return false;
      if (r.t === 'behind' && both(r.a, r.b) && !(placed[r.a][1] === placed[r.b][1] && placed[r.a][0] === placed[r.b][0] + 1)) return false;
      if (r.t === 'adjacent' && both(r.a, r.b) && !near(placed[r.a], placed[r.b])) return false;
      if (r.t === 'shadow') {
        for (const g of Object.keys(placed)) if (!INSTRUMENTS[g].loud) for (const l of Object.keys(placed)) {
          if (INSTRUMENTS[l].loud && Math.abs(placed[g][1] - placed[l][1]) <= 1 && placed[g][0] > placed[l][0]) return false;
        }
      }
    }
    return true;
  };
  const go = (i) => {
    if (out.length >= limit) return;
    if (i === order.length) { if (seatingIssues(p, placed).length === 0) out.push(structuredClone(placed)); return; }
    const id = order[i];
    for (const c of p.chairs) {
      const k = c.join(',');
      if (used.has(k)) continue;
      placed[id] = c; used.add(k);
      if (partialOk(id)) go(i + 1);
      delete placed[id]; used.delete(k);
    }
  };
  go(0);
  return out;
}

export function solvePhrases(P) {
  const out = [];
  const cur = [];
  const rec = (i) => {
    if (i === P.phrases.length) {
      if (P.rise) {
        const s = (k) => phraseSum(P.phrases[k], cur[k]);
        if (s(P.rise.to) < s(P.rise.from) + P.rise.by) return;
      }
      out.push(cur.map((x) => ({ ...x }))); return;
    }
    const ph = P.phrases[i];
    const ids = [ph.solo, ...ph.others];
    const lv = {};
    const dfs = (k) => {
      if (k === ids.length) {
        if (phraseIssues(ph, lv, P).length) return;
        if (P.budget && phraseSum(ph, lv) > P.budget[i]) return;
        if (i > 0 && P.smooth != null) for (const id of ids) if (cur[i - 1][id] != null && Math.abs(cur[i - 1][id] - lv[id]) > P.smooth) return;
        cur[i] = { ...lv }; rec(i + 1); return;
      }
      for (let L = 1; L <= 6; L++) { lv[ids[k]] = L; dfs(k + 1); }
    };
    dfs(0);
  };
  rec(0);
  return out;
}

/** Every valid answer of an open puzzle (seating or faders), found once and kept. */
export function allSolutions(puzzle) {
  if (cache.has(puzzle.id)) return cache.get(puzzle.id);
  let list = [];
  if (puzzle.board === 'seating') list = solveSeating(puzzle.data);
  else if (puzzle.board === 'faders') list = solvePhrases(puzzle.data);
  cache.set(puzzle.id, list);
  return list;
}
