// Small exact solvers used by verify.mjs. The game ships the same checkers (not the searchers)
// as src/games/maestro/puzzles/check.js so any valid arrangement is accepted, not only the stored one.
import { INSTRUMENTS, eff } from './music.mjs';

// ---- seating ---------------------------------------------------------------------------------
export function seatingIssues(p, placed) {
  // placed: { id: [row, col] }. Returns the list of broken rules (empty = solved).
  const bad = [];
  const ids = p.players;
  const cells = new Set();
  for (const id of ids) {
    const at = placed[id];
    if (!at) { bad.push(`${id} unseated`); continue; }
    const k = at.join(',');
    if (cells.has(k)) bad.push(`${id} shares a chair`);
    cells.add(k);
    if (!p.chairs.some((c) => c[0] === at[0] && c[1] === at[1])) bad.push(`${id} not on a chair`);
  }
  if (bad.length) return bad;
  const at = (id) => placed[id];
  for (const r of p.rules) {
    if (r.t === 'fixed' && (at(r.id)[0] !== r.at[0] || at(r.id)[1] !== r.at[1])) bad.push(`fixed ${r.id}`);
    if (r.t === 'row' && at(r.id)[0] !== r.row) bad.push(`row ${r.id}`);
    if (r.t === 'familyRow') {
      for (const id of ids) if (r.families.includes(INSTRUMENTS[id].family) && at(id)[0] !== r.row) bad.push(`familyRow ${id}`);
    }
    if (r.t === 'leftOf' && !(at(r.a)[0] === at(r.b)[0] && at(r.a)[1] < at(r.b)[1])) bad.push(`leftOf ${r.a} ${r.b}`);
    if (r.t === 'nextTo' && !(at(r.a)[0] === at(r.b)[0] && at(r.b)[1] === at(r.a)[1] + 1)) bad.push(`nextTo ${r.a} ${r.b}`);
    if (r.t === 'behind' && !(at(r.a)[1] === at(r.b)[1] && at(r.a)[0] === at(r.b)[0] + 1)) bad.push(`behind ${r.a} ${r.b}`);
    if (r.t === 'adjacent' && Math.abs(at(r.a)[0] - at(r.b)[0]) + Math.abs(at(r.a)[1] - at(r.b)[1]) !== 1) bad.push(`adjacent ${r.a} ${r.b}`);
    if (r.t === 'shadow') {
      for (const g of ids) if (!INSTRUMENTS[g].loud) for (const l of ids) {
        if (INSTRUMENTS[l].loud && Math.abs(at(g)[1] - at(l)[1]) <= 1 && at(g)[0] > at(l)[0]) bad.push(`shadow ${l} over ${g}`);
      }
    }
    if (r.t === 'loudBehind') {
      for (const l of ids) if (INSTRUMENTS[l].loud) for (const q of ids) if (!INSTRUMENTS[q].loud && INSTRUMENTS[q].family !== 'Keyboard' && at(q)[0] > at(l)[0]) bad.push(`loudBehind ${l} in front of ${q}`);
    }
    if (r.t === 'familyOrder') {
      const rank = { Strings: 0, Woodwinds: 1, Brass: 2, Percussion: 3 };
      for (const a of ids) for (const b of ids) if (rank[INSTRUMENTS[a].family] < rank[INSTRUMENTS[b].family] && at(a)[0] > at(b)[0]) bad.push(`familyOrder ${a} behind ${b}`);
    }
    if (r.t === 'together') {
      const fam = {};
      for (const id of ids) (fam[INSTRUMENTS[id].family] ||= []).push(id);
      for (const [f, list] of Object.entries(fam)) {
        if (list.length < 2) continue;
        const seen = new Set([list[0]]); const q = [list[0]];
        while (q.length) { const a = q.pop(); for (const b of list) if (!seen.has(b) && Math.abs(at(a)[0] - at(b)[0]) + Math.abs(at(a)[1] - at(b)[1]) === 1) { seen.add(b); q.push(b); } }
        if (seen.size !== list.length) bad.push(`together ${f}`);
      }
    }
  }
  return bad;
}

export function solveSeating(p, limit = 1e6) {
  const out = [];
  const placed = {};
  const used = new Set();
  // Fixed and row-bound players first, then by family, so family rules prune early.
  const weight = (id) => (p.rules.some((r) => r.t === 'fixed' && r.id === id) ? 0 : p.rules.some((r) => (r.t === 'row' && r.id === id) || (r.t === 'familyRow' && r.families.includes(INSTRUMENTS[id].family))) ? 1 : 2);
  const order = [...p.players].sort((a, b) => weight(a) - weight(b) || INSTRUMENTS[a].family.localeCompare(INSTRUMENTS[b].family));
  const partialOk = (id) => {
    const at = placed[id];
    for (const r of p.rules) {
      if (r.t === 'together') {
        const fam = INSTRUMENTS[id].family;
        const list = p.players.filter((x) => INSTRUMENTS[x].family === fam);
        if (list.length > 1 && list.every((x) => placed[x])) {
          const seen = new Set([list[0]]); const q = [list[0]];
          while (q.length) { const a = q.pop(); for (const b of list) if (!seen.has(b) && Math.abs(placed[a][0] - placed[b][0]) + Math.abs(placed[a][1] - placed[b][1]) === 1) { seen.add(b); q.push(b); } }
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
      if (r.t === 'adjacent' && both(r.a, r.b) && Math.abs(placed[r.a][0] - placed[r.b][0]) + Math.abs(placed[r.a][1] - placed[r.b][1]) !== 1) return false;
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

// ---- balance (one phrase) --------------------------------------------------------------------
/** A phrase: { solo, others:[ids], floor, margin }. levels: { id: 1..6 }. */
export function phraseIssues(ph, levels, { floor = 2, margin = 1 } = {}) {
  const bad = [];
  const ids = [ph.solo, ...ph.others];
  for (const id of ids) if (!(levels[id] >= 1 && levels[id] <= 6)) bad.push(`${id} level`);
  if (bad.length) return bad;
  for (const id of ph.others) if (levels[id] < floor) bad.push(`${id} below floor`);
  const top = Math.max(...ph.others.map((id) => eff(id, levels[id])));
  if (eff(ph.solo, levels[ph.solo]) < top + margin) bad.push(`${ph.solo} hidden`);
  return bad;
}
export const phraseSum = (ph, levels) => [ph.solo, ...ph.others].reduce((s, id) => s + levels[id], 0);

export function solvePhrases(P) {
  // P: { phrases:[{solo,others}], floor, margin, budget:[n..], smooth, rise:{from,to,by} }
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
export function phrasesIssues(P, sol) {
  const bad = [];
  P.phrases.forEach((ph, i) => {
    bad.push(...phraseIssues(ph, sol[i], P).map((m) => `phrase ${i + 1}: ${m}`));
    if (P.budget && phraseSum(ph, sol[i]) > P.budget[i]) bad.push(`phrase ${i + 1}: chandelier rattles`);
    if (i > 0 && P.smooth != null) for (const id of Object.keys(sol[i])) if (sol[i - 1][id] != null && Math.abs(sol[i - 1][id] - sol[i][id]) > P.smooth) bad.push(`phrase ${i + 1}: ${id} jumps`);
  });
  if (P.rise && !bad.length) {
    const s = (k) => phraseSum(P.phrases[k], sol[k]);
    if (s(P.rise.to) < s(P.rise.from) + P.rise.by) bad.push('no crescendo');
  }
  return bad;
}

// ---- cue (finale) ----------------------------------------------------------------------------
export function barLoud(finale) {
  // loud[b] = highest eff among sounding players in bar b (1-based). entries[b] = new players.
  const loud = []; const entries = [];
  let prev = new Set();
  finale.bars.forEach((bar, i) => {
    const ids = Object.keys(bar.levels);
    loud[i + 1] = ids.length ? Math.max(...ids.map((id) => eff(id, bar.levels[id]))) : 0;
    entries[i + 1] = ids.filter((id) => !prev.has(id));
    prev = new Set(ids);
  });
  return { loud, entries };
}
export function cueIssues(finale, bar) {
  const { loud, entries } = barLoud(finale);
  const n = finale.bars.length;
  const bad = [];
  const ends = finale.phrases.map((p) => p[1]);
  if (!(bar >= 1 && bar <= n)) return ['no such bar'];
  if (!ends.includes(bar)) bad.push('not where the music arrives');
  const tingEff = 5 + INSTRUMENTS.triangle.carry; // level 5
  if (!(tingEff >= loud[bar] + 2)) bad.push('buried at the start');
  if (bar < n && !(tingEff - 2 >= loud[bar + 1])) bad.push('ring buried');
  if (entries[bar].length) bad.push('steps on an entrance');
  if (bar < n && entries[bar + 1].length) bad.push('an entrance steps on the ring');
  return bad;
}
