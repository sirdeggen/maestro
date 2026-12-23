// The ten pure checkers. Each takes a whole arrangement and returns the list of broken rules
// (empty means solved). They are the single source for the lamps on the boards, the hint
// ladder and the tests, and every valid answer passes, not only the stored one.
import { INSTRUMENTS, eff, TEMPO, tempoWord, COMPOSERS } from '../music/theory.js';

const manhattan = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);

/** booths and peel: placed[slot] = cardId. `wanted[slot]` is the instrument that belongs there. */
export function matchIssues(wanted, placed) {
  const bad = [];
  wanted.forEach((id, i) => { if (placed[i] !== id) bad.push(i); });
  return bad;
}

/** sort: hoops[hoop] = [cardId]. Returns the cards that lie in a hoop they do not belong to or are missing. */
export function sortIssues(cards, hoops) {
  const bad = [];
  const seen = new Set();
  for (const [hoop, list] of Object.entries(hoops || {})) {
    for (const id of list || []) {
      seen.add(id);
      if (INSTRUMENTS[id]?.how !== hoop) bad.push(id);
    }
  }
  for (const id of cards) if (!seen.has(id)) bad.push(id);
  return bad;
}

/** seating: placed[id] = [row, col]. */
export function seatingIssues(p, placed) {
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
    if (r.t === 'adjacent' && manhattan(at(r.a), at(r.b)) !== 1) bad.push(`adjacent ${r.a} ${r.b}`);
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
        while (q.length) { const a = q.pop(); for (const b of list) if (!seen.has(b) && manhattan(at(a), at(b)) === 1) { seen.add(b); q.push(b); } }
        if (seen.size !== list.length) bad.push(`together ${f}`);
      }
    }
  }
  return bad;
}

/** Which rules (by index into p.rules) are met by the pieces seated so far. Used for the rule lamps. */
export function ruleStatus(p, placed) {
  return p.rules.map((rule) => {
    const sub = { ...p, rules: [rule] };
    const ids = p.players;
    if (!ids.every((id) => placed[id])) {
      // Rules that only need the players they name can already be lit.
      const need = rule.t === 'fixed' || rule.t === 'row' ? [rule.id]
        : rule.t === 'familyRow' ? ids.filter((id) => rule.families.includes(INSTRUMENTS[id].family))
          : ['leftOf', 'nextTo', 'behind', 'adjacent'].includes(rule.t) ? [rule.a, rule.b] : null;
      if (!need || !need.every((id) => placed[id])) return false;
      const part = { ...sub, players: need, chairs: p.chairs };
      return seatingIssues(part, placed).length === 0;
    }
    return seatingIssues(sub, placed).length === 0;
  });
}

/** Chairs that a loud player shadows, given who is seated. Returns Set of "r,c". */
export function shadowCells(placed) {
  const set = new Set();
  for (const [id, at] of Object.entries(placed)) {
    if (!INSTRUMENTS[id]?.loud || !at) continue;
    for (let r = at[0] + 1; r <= 12; r++) for (let c = at[1] - 1; c <= at[1] + 1; c++) set.add(`${r},${c}`);
  }
  return set;
}

// ---- faders --------------------------------------------------------------------------------
export function phraseIssues(ph, levels, { floor = 2, margin = 1 } = {}) {
  const bad = [];
  const ids = [ph.solo, ...ph.others];
  for (const id of ids) if (!(levels?.[id] >= 1 && levels[id] <= 6)) bad.push(`${id} level`);
  if (bad.length) return bad;
  for (const id of ph.others) if (levels[id] < floor) bad.push(`${id} below floor`);
  const top = Math.max(...ph.others.map((id) => eff(id, levels[id])));
  if (eff(ph.solo, levels[ph.solo]) < top + margin) bad.push(`${ph.solo} hidden`);
  return bad;
}
export const phraseSum = (ph, levels) => [ph.solo, ...ph.others].reduce((s, id) => s + levels[id], 0);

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

/** How brightly the soloist's spotlight shines, 0 to 1: how far its level beats the loudest other. */
export function spotlight(ph, levels, margin = 1) {
  const top = Math.max(...ph.others.map((id) => eff(id, levels[id] ?? 4)));
  const d = eff(ph.solo, levels[ph.solo] ?? 4) - top;
  return Math.max(0, Math.min(1, (d + 1) / (margin + 1) * 0.5 + (d >= margin ? 0.5 : 0)));
}

// ---- shelf ---------------------------------------------------------------------------------
/** order[slot] = bpm or null. Returns slots that are out of order or empty. */
export function shelfIssues(order) {
  const bad = [];
  order.forEach((b, i) => { if (b == null) bad.push(i); else if (i > 0 && order[i - 1] != null && order[i - 1] > b) bad.push(i); });
  return bad;
}

// ---- moods ---------------------------------------------------------------------------------
export function moodIssues(data, set) {
  const bad = [];
  for (const m of data.moods) {
    const s = set?.[m.id];
    if (!s || !m.tempo.includes(s[0]) || !m.dyn.includes(s[1])) bad.push(m.id);
  }
  if (!bad.length && data.distinctTempo) {
    const words = data.moods.map((m) => set[m.id][0]);
    words.forEach((w, i) => { if (words.indexOf(w) !== i) bad.push(`taken ${data.moods[i].id}`); });
  }
  return bad;
}
/** Tempo words that two scenes both use (for the "Used already" lantern). */
export function takenWords(set) {
  const count = {};
  for (const s of Object.values(set || {})) if (s?.[0]) count[s[0]] = (count[s[0]] || 0) + 1;
  return new Set(Object.keys(count).filter((w) => count[w] > 1));
}

// ---- bars ----------------------------------------------------------------------------------
/** starts: sorted beat indices that open a bar. Right when every strong beat (3) opens a bar, nothing else does, and bars are equal. */
export function barIssues(round, starts) {
  const s = round.strength;
  const want = [];
  s.forEach((v, i) => { if (v === 3) want.push(i); });
  const have = [...new Set(starts)].sort((a, b) => a - b);
  const bad = [];
  want.forEach((i) => { if (!have.includes(i)) bad.push(`missing ${i}`); });
  have.forEach((i) => { if (!want.includes(i)) bad.push(`extra ${i}`); });
  if (!bad.length) {
    const gaps = have.slice(1).map((v, k) => v - have[k]);
    if (gaps.some((g) => g !== gaps[0])) bad.push('uneven');
  }
  return bad;
}
/** Bar line lamps: bars that hold a strong beat that is not their first, and lonely bar lines before weak beats. */
export function barHints(round, starts) {
  const s = round.strength;
  const have = [...new Set(starts)].sort((a, b) => a - b);
  const bumps = []; const lonely = [];
  have.forEach((st, k) => {
    const end = k + 1 < have.length ? have[k + 1] : s.length;
    for (let i = st + 1; i < end; i++) if (s[i] === 3) bumps.push(i);
    if (s[st] !== 3) lonely.push(st);
  });
  return { bumps, lonely };
}

// ---- form ----------------------------------------------------------------------------------
/** slots: the card letters in order (null for empty). */
export function formIssues(round, slots) {
  const bad = [];
  if (slots.some((c) => !c)) return ['empty'];
  if (round.rule === 'home') {
    if (slots[0] !== 'A') bad.push('start is not home');
    if (slots[slots.length - 1] !== 'A') bad.push('end is not home');
  } else if (round.rule === 'refrain') {
    [0, 2, 4].forEach((i) => { if (slots[i] !== 'A') bad.push(`refrain ${i}`); });
  }
  return bad;
}

// ---- timeline ------------------------------------------------------------------------------
export function timelineIssues(data, order) {
  const bad = [];
  const pos = (id) => order.indexOf(id);
  for (const c of data.clues) {
    const a = pos(c.before[0]); const b = pos(c.before[1]);
    if (a < 0 || b < 0 || a > b) bad.push(c.id);
  }
  if (!bad.length) {
    const born = order.map((id) => COMPOSERS[id].born);
    if (born.some((y, i) => i && born[i - 1] > y)) bad.push('order');
  }
  return bad;
}
export function clueTrue(clue, order) {
  const a = order.indexOf(clue.before[0]); const b = order.indexOf(clue.before[1]);
  return a >= 0 && b >= 0 && a < b;
}

// ---- cue (finale) --------------------------------------------------------------------------
export function barLoud(finale) {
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
  const tingEff = 5 + INSTRUMENTS.triangle.carry;
  if (!(tingEff >= loud[bar] + 2)) bad.push('buried at the start');
  if (bar < n && !(tingEff - 2 >= loud[bar + 1])) bad.push('ring buried');
  if (entries[bar].length) bad.push('steps on an entrance');
  if (bar < n && entries[bar + 1].length) bad.push('an entrance steps on the ring');
  return bad;
}

export { TEMPO, tempoWord };
