// Board logic as pure state. Every board has: init, sanitize (against the puzzle's own data),
// apply (a move gives a new state), issues (empty means solved) and plan (the moves that lead
// from here to a valid arrangement, keeping what she has already placed where it can).
// States have exactly the shape DESIGN.md section 8 saves. Nothing here touches the page.
import { PUZZLES } from './data.js';
import { INSTRUMENTS, TEMPO, DYNAMICS } from '../music/theory.js';
import {
  barIssues, cueIssues, formIssues, matchIssues, moodIssues, phrasesIssues, seatingIssues,
  shelfIssues, sortIssues, timelineIssues,
} from './check.js';
import { allSolutions } from './solve.js';

export const puzzleById = (id) => PUZZLES.find((p) => p.id === id) || null;
const MARKS = DYNAMICS.map((d) => d.mark);
const WORDS = TEMPO.map((t) => t.word);
const clone = (x) => JSON.parse(JSON.stringify(x));
const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);
const int = (v, lo, hi, d) => (Number.isInteger(v) && v >= lo && v <= hi ? v : d);

/** The instrument each booth or strip wants, in order. */
export function wantedFor(p) {
  if (p.board === 'booths') return p.data.booths;
  if (p.board === 'peel') return p.data.layers.map((l) => p.solution[l]);
  return [];
}

const letters = (n) => 'ABCDE'.slice(0, n).split('');

export const LOGIC = {
  // ------------------------------------------------------------------ booths and peel
  booths: {
    init: (p) => ({ placed: wantedFor(p).map(() => null) }),
    sanitize(p, raw) {
      const want = wantedFor(p); const seen = new Set();
      return { placed: want.map((w, i) => { const c = raw?.placed?.[i]; if (c === w && !seen.has(c)) { seen.add(c); return c; } return null; }) };
    },
    /** A card stays only on its own voice. */
    fits: (p, s, m) => wantedFor(p)[m.slot] === m.card,
    apply(p, s, m) {
      const n = clone(s);
      if (m.slot == null) { n.placed = n.placed.map((c) => (c === m.card ? null : c)); return n; }
      if (wantedFor(p)[m.slot] !== m.card) return n;
      n.placed = n.placed.map((c) => (c === m.card ? null : c));
      n.placed[m.slot] = m.card;
      return n;
    },
    issues: (p, s) => matchIssues(wantedFor(p), s.placed),
    plan(p, s) { const w = wantedFor(p); return w.map((card, slot) => ({ card, slot })).filter((m) => s.placed[m.slot] !== m.card); },
  },
  // ------------------------------------------------------------------ sort
  sort: {
    init: (p) => ({ hoops: Object.fromEntries(p.data.hoops.map((h) => [h, []])) }),
    sanitize(p, raw) {
      const s = LOGIC.sort.init(p); const seen = new Set();
      for (const h of p.data.hoops) for (const id of (Array.isArray(raw?.hoops?.[h]) ? raw.hoops[h] : [])) {
        if (p.data.cards.includes(id) && INSTRUMENTS[id].how === h && !seen.has(id)) { seen.add(id); s.hoops[h].push(id); }
      }
      return s;
    },
    fits: (p, s, m) => INSTRUMENTS[m.card]?.how === m.hoop,
    apply(p, s, m) {
      const n = clone(s);
      for (const h of Object.keys(n.hoops)) n.hoops[h] = n.hoops[h].filter((c) => c !== m.card);
      if (m.hoop && INSTRUMENTS[m.card].how === m.hoop) n.hoops[m.hoop].push(m.card);
      return n;
    },
    issues: (p, s) => sortIssues(p.data.cards, s.hoops),
    plan(p, s) {
      const done = new Set(Object.values(s.hoops).flat());
      return p.data.cards.filter((c) => !done.has(c)).map((card) => ({ card, hoop: INSTRUMENTS[card].how }));
    },
  },
  // ------------------------------------------------------------------ seating
  seating: {
    init: () => ({ placed: {} }),
    sanitize(p, raw) {
      const placed = {}; const cells = new Set();
      if (isObj(raw?.placed)) for (const id of p.data.players) {
        const at = raw.placed[id];
        if (Array.isArray(at) && at.length === 2 && p.data.chairs.some((c) => c[0] === at[0] && c[1] === at[1]) && !cells.has(at.join(','))) {
          cells.add(at.join(',')); placed[id] = [at[0], at[1]];
        }
      }
      return { placed };
    },
    apply(p, s, m) {
      const n = clone(s);
      const from = n.placed[m.id];
      if (m.at) {
        const other = Object.keys(n.placed).find((k) => k !== m.id && n.placed[k][0] === m.at[0] && n.placed[k][1] === m.at[1]);
        if (other) { if (from) n.placed[other] = from; else delete n.placed[other]; }
        n.placed[m.id] = [m.at[0], m.at[1]];
      } else delete n.placed[m.id];
      return n;
    },
    issues: (p, s) => seatingIssues(p.data, s.placed),
    plan(p, s) {
      const sols = allSolutions(p);
      const agree = (sol) => p.data.players.reduce((n, id) => n + (s.placed[id] && sol[id][0] === s.placed[id][0] && sol[id][1] === s.placed[id][1] ? 1 : 0), 0);
      // ties go to the stored answer, which is the one that looks like a real orchestra
      let best = p.solution; let score = p.solution ? agree(p.solution) : -1;
      for (const sol of sols) { const a = agree(sol); if (a > score) { score = a; best = sol; } }
      return p.data.players.filter((id) => !(s.placed[id] && s.placed[id][0] === best[id][0] && s.placed[id][1] === best[id][1])).map((id) => ({ id, at: best[id] }));
    },
  },
  // ------------------------------------------------------------------ faders
  faders: {
    init: (p) => ({ phrase: 0, levels: p.data.phrases.map((ph) => Object.fromEntries([ph.solo, ...ph.others].map((id) => [id, 4]))) }),
    sanitize(p, raw) {
      const s = LOGIC.faders.init(p);
      s.phrase = int(raw?.phrase, 0, p.data.phrases.length - 1, 0);
      p.data.phrases.forEach((ph, i) => {
        for (const id of [ph.solo, ...ph.others]) {
          const v = raw?.levels?.[i]?.[id];
          if (Number.isInteger(v) && v >= 1 && v <= 6) s.levels[i][id] = v;
        }
      });
      return s;
    },
    apply(p, s, m) {
      const n = clone(s);
      if (m.tab != null) n.phrase = int(m.tab, 0, p.data.phrases.length - 1, n.phrase);
      else if (n.levels[m.phrase]?.[m.id] != null) n.levels[m.phrase][m.id] = int(m.level, 1, 6, n.levels[m.phrase][m.id]);
      return n;
    },
    issues: (p, s) => phrasesIssues(p.data, s.levels),
    plan(p, s) {
      const sols = allSolutions(p);
      let best = p.solution; let score = -1;
      for (const sol of sols) {
        let a = 0; sol.forEach((lv, i) => { for (const [id, v] of Object.entries(lv)) if (s.levels[i][id] === v) a++; });
        if (a > score) { score = a; best = sol; }
      }
      const out = [];
      best.forEach((lv, phrase) => { for (const [id, level] of Object.entries(lv)) if (s.levels[phrase][id] !== level) out.push({ phrase, id, level }); });
      return out;
    },
  },
  // ------------------------------------------------------------------ shelf
  shelf: {
    init: (p) => ({ order: p.data.boxes.map(() => null) }),
    sanitize(p, raw) {
      const order = p.data.boxes.map(() => null); const seen = new Set();
      p.data.boxes.forEach((_, i) => { const b = raw?.order?.[i]; if (p.data.boxes.includes(b) && !seen.has(b)) { seen.add(b); order[i] = b; } });
      return { order };
    },
    apply(p, s, m) {
      const n = clone(s);
      const from = n.order.indexOf(m.bpm);
      if (m.slot == null) { if (from >= 0) n.order[from] = null; return n; }
      const other = n.order[m.slot];
      if (from >= 0) n.order[from] = other ?? null;
      n.order[m.slot] = m.bpm;
      return n;
    },
    issues: (p, s) => shelfIssues(s.order),
    plan(p, s) {
      const sorted = [...p.data.boxes].sort((a, b) => a - b);
      return sorted.map((bpm, slot) => ({ bpm, slot })).filter((m) => s.order[m.slot] !== m.bpm);
    },
  },
  // ------------------------------------------------------------------ moods
  moods: {
    init: (p) => ({ set: Object.fromEntries(p.data.moods.map((m) => [m.id, [null, null]])) }),
    sanitize(p, raw) {
      const s = LOGIC.moods.init(p);
      for (const m of p.data.moods) {
        const v = raw?.set?.[m.id];
        if (Array.isArray(v)) s.set[m.id] = [WORDS.includes(v[0]) ? v[0] : null, MARKS.includes(v[1]) ? v[1] : null];
      }
      return s;
    },
    apply(p, s, m) {
      const n = clone(s);
      if (!n.set[m.mood]) return n;
      if (m.tempo !== undefined && (m.tempo === null || WORDS.includes(m.tempo))) n.set[m.mood][0] = m.tempo;
      if (m.mark !== undefined && (m.mark === null || MARKS.includes(m.mark))) n.set[m.mood][1] = m.mark;
      return n;
    },
    issues: (p, s) => moodIssues(p.data, s.set),
    plan(p, s) {
      // Choose distinct tempo words, one per scene, that fit, keeping her words where possible.
      const ms = p.data.moods;
      let best = null; let score = -1;
      const rec = (i, used, pick) => {
        if (i === ms.length) {
          const sc = pick.reduce((a, w, k) => a + (s.set[ms[k].id][0] === w ? 1 : 0), 0);
          if (sc > score) { score = sc; best = [...pick]; }
          return;
        }
        for (const w of ms[i].tempo) if (!used.has(w)) { used.add(w); pick.push(w); rec(i + 1, used, pick); pick.pop(); used.delete(w); }
      };
      rec(0, new Set(), []);
      const out = [];
      ms.forEach((m, k) => {
        const cur = s.set[m.id];
        if (cur[0] !== best[k]) out.push({ mood: m.id, tempo: best[k] });
        const mark = m.dyn.includes(cur[1]) ? cur[1] : (p.solution[m.id][1] && m.dyn.includes(p.solution[m.id][1]) ? p.solution[m.id][1] : m.dyn[0]);
        if (cur[1] !== mark) out.push({ mood: m.id, mark });
      });
      return out;
    },
  },
  // ------------------------------------------------------------------ bars
  bars: {
    init: (p) => ({ round: 0, lines: p.data.rounds.map(() => []) }),
    sanitize(p, raw) {
      const s = LOGIC.bars.init(p);
      s.round = int(raw?.round, 0, p.data.rounds.length - 1, 0);
      p.data.rounds.forEach((r, i) => {
        const l = raw?.lines?.[i];
        if (Array.isArray(l)) s.lines[i] = [...new Set(l.filter((g) => Number.isInteger(g) && g >= 0 && g < r.strength.length))].sort((a, b) => a - b);
      });
      return s;
    },
    apply(p, s, m) {
      const n = clone(s);
      if (m.next) { n.round = Math.min(p.data.rounds.length - 1, n.round + 1); return n; }
      const r = m.round ?? n.round; const list = n.lines[r];
      if (!list || !(m.gap >= 0 && m.gap < p.data.rounds[r].strength.length)) return n;
      const has = list.includes(m.gap);
      const on = m.on ?? !has;
      if (on && !has) list.push(m.gap); else if (!on && has) list.splice(list.indexOf(m.gap), 1);
      list.sort((a, b) => a - b);
      return n;
    },
    roundIssues: (p, s, r = s.round) => barIssues(p.data.rounds[r], s.lines[r]),
    issues: (p, s) => (s.round < p.data.rounds.length - 1 ? ['more rounds'] : barIssues(p.data.rounds[s.round], s.lines[s.round])),
    plan(p, s) {
      const out = [];
      for (let r = s.round; r < p.data.rounds.length; r++) {
        const want = p.solution[r]; const have = r === s.round ? s.lines[r] : [];
        for (const g of have) if (!want.includes(g)) out.push({ round: r, gap: g, on: false });
        for (const g of want) if (!have.includes(g)) out.push({ round: r, gap: g, on: true });
        if (r < p.data.rounds.length - 1) out.push({ next: true });
      }
      return out;
    },
  },
  // ------------------------------------------------------------------ form
  form: {
    init: (p) => ({ round: 0, slots: p.data.rounds.map((r) => Array(r.slots).fill(null)) }),
    sanitize(p, raw) {
      const s = LOGIC.form.init(p);
      s.round = int(raw?.round, 0, p.data.rounds.length - 1, 0);
      p.data.rounds.forEach((r, i) => {
        const pool = [...r.cards]; const l = raw?.slots?.[i];
        if (Array.isArray(l)) for (let k = 0; k < r.slots; k++) { const c = l[k]; const at = pool.indexOf(c); if (c && at >= 0) { pool.splice(at, 1); s.slots[i][k] = c; } }
      });
      return s;
    },
    tray(p, s, r = s.round) {
      const pool = [...p.data.rounds[r].cards];
      for (const c of s.slots[r]) if (c) pool.splice(pool.indexOf(c), 1);
      return pool;
    },
    apply(p, s, m) {
      const n = clone(s);
      if (m.next) { n.round = Math.min(p.data.rounds.length - 1, n.round + 1); return n; }
      const r = n.round; const slots = n.slots[r];
      if (m.from != null) { // move from a slot
        const c = slots[m.from]; if (!c) return n;
        if (m.slot == null) { slots[m.from] = null; return n; }
        slots[m.from] = slots[m.slot]; slots[m.slot] = c; return n;
      }
      if (!LOGIC.form.tray(p, n, r).includes(m.card) || m.slot == null) return n;
      slots[m.slot] = m.card;
      return n;
    },
    issues: (p, s) => (s.round < p.data.rounds.length - 1 ? ['more rounds'] : formIssues(p.data.rounds[s.round], s.slots[s.round])),
    roundIssues: (p, s, r = s.round) => formIssues(p.data.rounds[r], s.slots[r]),
    plan(p, s) {
      const out = [];
      for (let r = s.round; r < p.data.rounds.length; r++) {
        const rd = p.data.rounds[r];
        const want = r === s.round && !formIssues(rd, s.slots[r]).length ? s.slots[r] : p.solution[r];
        const cur = r === s.round ? [...s.slots[r]] : Array(rd.slots).fill(null);
        // Leave the cards already in their place; clear the others, then fill the gaps.
        const pool = [...rd.cards];
        for (let k = 0; k < rd.slots; k++) if (cur[k] === want[k]) pool.splice(pool.indexOf(cur[k]), 1);
        for (let k = 0; k < rd.slots; k++) {
          if (cur[k] === want[k]) continue;
          const wantCard = want[k]; const idx = pool.indexOf(wantCard);
          if (idx >= 0) pool.splice(idx, 1);
          if (cur[k]) out.push({ from: k, slot: null });
          out.push({ card: wantCard, slot: k });
        }
        if (r < p.data.rounds.length - 1) out.push({ next: true });
      }
      return out;
    },
  },
  // ------------------------------------------------------------------ timeline
  timeline: {
    init: (p) => ({ order: p.data.composers.map(() => null) }),
    sanitize(p, raw) {
      const order = p.data.composers.map(() => null); const seen = new Set();
      p.data.composers.forEach((_, i) => { const c = raw?.order?.[i]; if (p.data.composers.includes(c) && !seen.has(c)) { seen.add(c); order[i] = c; } });
      return { order };
    },
    apply(p, s, m) {
      const n = clone(s);
      const from = n.order.indexOf(m.composer);
      if (m.slot == null) { if (from >= 0) n.order[from] = null; return n; }
      const other = n.order[m.slot];
      if (from >= 0) n.order[from] = other ?? null;
      n.order[m.slot] = m.composer;
      return n;
    },
    issues: (p, s) => (s.order.includes(null) ? ['empty'] : timelineIssues(p.data, s.order)),
    plan: (p, s) => p.solution.map((composer, slot) => ({ composer, slot })).filter((m) => s.order[m.slot] !== m.composer),
  },
  // ------------------------------------------------------------------ peel
  peel: null, // set below: same as booths
  // ------------------------------------------------------------------ cue
  cue: {
    init: () => ({ bar: 0 }),
    sanitize: (p, raw) => ({ bar: int(raw?.bar, 0, 16, 0) }),
    apply: (p, s, m) => ({ bar: int(m.bar, 0, 16, 0) }),
    issues: (p, s, finale) => (s.bar ? cueIssues(finale, s.bar) : ['no bar']),
    plan: (p, s) => (p.solution.includes(s.bar) ? [] : [{ bar: p.solution[0] }]),
  },
};
LOGIC.peel = LOGIC.booths;
// Cue needs the finale; the board passes it through `issues`.
export function puzzleIssues(p, s, finale) {
  if (p.board === 'cue') return s.bar ? cueIssues(finale, s.bar) : ['no bar'];
  return LOGIC[p.board].issues(p, s);
}
export const initState = (p) => LOGIC[p.board].init(p);
export const sanitizeState = (p, raw) => LOGIC[p.board].sanitize(p, isObj(raw) ? raw : {});
export const applyMove = (p, s, m) => LOGIC[p.board].apply(p, s, m);
export const planMoves = (p, s) => LOGIC[p.board].plan(p, s);

// ---- the words of the hint ladder ------------------------------------------------------------
const PLACE = ['first', 'second', 'third', 'last'];
const nameOf = (id) => (INSTRUMENTS[id]?.name || id).toLowerCase();

/** Fill {tokens} of a hint line for the move that rung 2 and 3 point at. */
export function hintVars(p, s, m) {
  const v = {};
  if (!m) return v;
  const id = m.card || m.id;
  if (id && INSTRUMENTS[id]) { v.name = nameOf(id); v.how = { bowed: 'bowed', plucked: 'plucked', blown: 'blown', struck: 'struck' }[INSTRUMENTS[id].how]; }
  if (p.board === 'booths') v.name = nameOf(p.data.booths[m.slot]);
  if (p.board === 'peel') { v.name = nameOf(wantedFor(p)[m.slot]); v.strip = p.data.layers[m.slot]; }
  if (p.board === 'faders') { v.name = nameOf(m.id); v.mark = MARKS[m.level - 1]; }
  if (p.board === 'moods') {
    const mood = p.data.moods.find((x) => x.id === m.mood);
    v.mood = { lullaby: 'lullaby', parade: 'parade', walk: 'walk', storm: 'storm' }[m.mood];
    v.word = m.tempo || s.set[m.mood][0] || mood.tempo[0];
    v.mark = m.mark || (mood.dyn.includes(s.set[m.mood][1]) ? s.set[m.mood][1] : mood.dyn[0]);
  }
  if (p.board === 'form') v.name = m.card || '';
  if (p.board === 'timeline') { v.name = COMPOSER_SHORT[m.composer]; v.place = PLACE[m.slot]; }
  if (p.board === 'cue') v.bar = m.bar;
  return v;
}
const COMPOSER_SHORT = { vivaldi: 'Vivaldi', mozart: 'Mozart', beethoven: 'Beethoven', chopin: 'Chopin' };

export function fillHint(text, vars) {
  return String(text).replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? String(vars[k]) : ''));
}
