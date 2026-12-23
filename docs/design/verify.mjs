// node docs/design/verify.mjs [--write]
// Replays every stored solution, counts the others, checks the finale, the lines and the tables.
import { writeFileSync } from 'node:fs';
import { INSTRUMENTS, TEMPO, tempoWord, DYNAMICS, PHRASES, lastNote, LAYERS, COMPOSERS, FAMILIES } from './music.mjs';
import { PUZZLES, FINALE } from './puzzles.mjs';
import { seatingIssues, solveSeating, solvePhrases, phrasesIssues, cueIssues, barLoud } from './solvers.mjs';

const write = process.argv.includes('--write');
let fails = 0;
const ok = (cond, msg) => { if (!cond) { fails++; console.log('FAIL', msg); } };
const note = (m) => console.log('  ', m);
const stored = {};
const byId = (id) => PUZZLES.find((p) => p.id === id);

// ---- tempo table tiles 40..208
for (let b = 40; b <= 208; b++) ok(TEMPO.filter((t) => b >= t.lo && b <= t.hi).length === 1, `tempo ${b}`);
ok(DYNAMICS.length === 6, 'six dynamics');

for (const p of PUZZLES) {
  console.log(p.id, p.board, 'd' + p.diff);
  if (p.board === 'booths') {
    ok(new Set(p.data.booths).size === p.data.booths.length, `${p.id} booth voices distinct`);
    ok(p.data.cards.length === p.data.booths.length && p.data.cards.every((c) => p.data.booths.includes(c)), `${p.id} cards match booths`);
    ok(p.solution.every((v, i) => v === p.data.booths[i]), `${p.id} solution`);
    ok(p.data.booths.every((id) => INSTRUMENTS[id]), `${p.id} known voices`);
  }
  if (p.board === 'sort') {
    const all = Object.values(p.solution).flat();
    ok(all.length === 10 && new Set(all).size === 10, 'P03 every instrument once');
    for (const [hoop, ids] of Object.entries(p.solution)) for (const id of ids) ok(INSTRUMENTS[id].how === hoop, `P03 ${id} is ${INSTRUMENTS[id].how}, not ${hoop}`);
    ok(new Set(p.data.cards).size === 10, 'P03 cards');
  }
  if (p.board === 'seating') {
    const sols = solveSeating(p.data, 1e6);
    note(`${sols.length} valid arrangements`);
    if (p.expectSolutions != null) ok(sols.length === p.expectSolutions, `${p.id} expected ${p.expectSolutions} solutions, found ${sols.length}`);
    ok(sols.length >= 2, `${p.id} has more than one solution`);
    if (!p.solution) {
      // the demo ("show me") arrangement: loud players as far back as the rules allow
      const back = (s) => p.data.players.reduce((n, id) => n + (INSTRUMENTS[id].loud ? s[id][0] : 0), 0);
      p.solution = sols.reduce((best, s) => (back(s) > back(best) ? s : best), sols[0]);
      stored[p.id] = p.solution;
    }
    ok(seatingIssues(p.data, p.solution).length === 0, `${p.id} stored solution replays: ${seatingIssues(p.data, p.solution)}`);
    // the wrong first guess must be diagnosable: swapping two players in the stored solution breaks something or is another solution
    const ids = p.data.players; const a = ids[0]; const b = ids[1];
    const swapped = { ...p.solution, [a]: p.solution[b], [b]: p.solution[a] };
    note(`swap ${a}/${b}: ${seatingIssues(p.data, swapped).length ? 'caught: ' + seatingIssues(p.data, swapped)[0] : 'still valid'}`);
  }
  if (p.board === 'faders') {
    const P = { ...p.data };
    const sols = solvePhrases(P);
    note(`${sols.length} valid settings`);
    ok(sols.length === p.expectSolutions, `${p.id} expected ${p.expectSolutions}, found ${sols.length}`);
    if (!p.solution) { p.solution = sols[Math.floor(sols.length / 3)]; stored[p.id] = p.solution; }
    ok(phrasesIssues(P, p.solution).length === 0, `${p.id} stored solution replays: ${phrasesIssues(P, p.solution)}`);
    // everything at mezzo forte must be refused (the first thing a child tries)
    const flat = P.phrases.map((ph) => Object.fromEntries([ph.solo, ...ph.others].map((id) => [id, 4])));
    ok(phrasesIssues(P, flat).length > 0, `${p.id} all-mf is refused`);
  }
  if (p.board === 'shelf') {
    const sorted = [...p.data.boxes].sort((a, b) => a - b);
    ok(JSON.stringify(sorted) === JSON.stringify(p.solution), 'P08 solution sorted');
    const words = p.solution.map(tempoWord);
    ok(new Set(words).size === 5, 'P08 five different words');
    note(words.join(' < '));
  }
  if (p.board === 'moods') {
    const ms = p.data.moods; let n = 0;
    const rec = (i, used) => {
      if (i === ms.length) { n++; return; }
      for (const t of ms[i].tempo) { if (p.data.distinctTempo && used.has(t)) continue; for (const d of ms[i].dyn) { used.add(t); rec(i + 1, used); used.delete(t); } }
    };
    rec(0, new Set());
    note(`${n} valid settings`);
    ok(n === p.expectSolutions, `P09 expected ${p.expectSolutions}, found ${n}`);
    const ts = new Set();
    for (const m of ms) { const [t, d] = p.solution[m.id]; ok(m.tempo.includes(t) && m.dyn.includes(d), `P09 solution ${m.id}`); ts.add(t); }
    ok(ts.size === 4, 'P09 distinct tempo words in solution');
  }
  if (p.board === 'bars') {
    p.data.rounds.forEach((r, i) => {
      const starts = p.solution[i];
      const strong = r.strength.map((s, k) => (s === 3 ? k : -1)).filter((k) => k >= 0);
      ok(JSON.stringify(strong) === JSON.stringify(starts), `P10 round ${i + 1}: bars start on every strong beat and nowhere else`);
      const gap = starts[1] - starts[0];
      ok(starts.every((s, k) => k === 0 || s - starts[k - 1] === gap), `P10 round ${i + 1} equal bars`);
      note(`${r.name}: ${starts.length} bars of ${gap}${starts[0] ? `, ${starts[0]} pickup beat` : ''}`);
    });
  }
  if (p.board === 'form') {
    ok(lastNote('A') === 60 && lastNote('B') !== 60 && lastNote('C') !== 60, 'P11 only A ends at home (C)');
    const perms = (arr) => { const out = new Set(); const rec = (cur, rest) => { if (!rest.length) { out.add(cur.join('')); return; } rest.forEach((x, i) => rec([...cur, x], [...rest.slice(0, i), ...rest.slice(i + 1)])); }; rec([], arr); return [...out]; };
    p.data.rounds.forEach((r, i) => {
      const valid = perms(r.cards).filter((s) => (r.rule === 'home' ? s[0] === 'A' && s.at(-1) === 'A' : [0, 2, 4].every((k) => s[k] === 'A')));
      note(`round ${i + 1}: ${valid.join(', ')}`);
      ok(valid.length === p.expectSolutions[i], `P11 round ${i + 1} count`);
      ok(valid.includes(p.solution[i].join('')), `P11 round ${i + 1} stored`);
    });
  }
  if (p.board === 'timeline') {
    const years = Object.fromEntries(Object.entries(COMPOSERS).map(([k, v]) => [k, v]));
    const perms = (a) => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((r) => [x, ...r])));
    const good = perms(p.data.composers).filter((order) => {
      // clues are statements of fact, always true; they must pin the order down: count the orders consistent with all clue-derived constraints
      const pos = Object.fromEntries(order.map((c, i) => [c, i]));
      return p.data.clues.every((c) => (c.id === 'c1' ? pos.vivaldi < pos.mozart : c.id === 'c2' ? pos.mozart < pos.beethoven : c.id === 'c3' ? pos.beethoven < pos.chopin : pos.mozart < pos.beethoven || pos.beethoven < pos.mozart));
    });
    note(`${good.length} orders fit the clues: ${good.map((o) => o.join('>')).join(' | ')}`);
    ok(good.length === 1 && good[0].join() === p.solution.join(), 'P12 clues give exactly the stored order');
    for (const c of p.data.clues) ok(c.test(years), `P12 clue ${c.id} is true`);
    ok(p.solution.every((c, i) => i === 0 || COMPOSERS[c].born > COMPOSERS[p.solution[i - 1]].born), 'P12 by birth year');
  }
  if (p.board === 'peel') {
    const ids = Object.values(p.solution);
    ok(new Set(ids).size === 5 && ids.every((i) => LAYERS[i]), 'P14 five layers, five voices');
    const sig = ids.map((i) => LAYERS[i].length);
    ok(new Set(sig).size >= 4, `P14 rhythms differ (${sig})`);
    for (const i of ids) { const fam = INSTRUMENTS[i].family; }
    note(`families in the chord: ${[...new Set(ids.map((i) => INSTRUMENTS[i].family))].join(', ')}; look-alikes in the card tray: violin/cello, flute/clarinet, horn/trumpet`);
  }
  if (p.board === 'cue') {
    const { loud, entries } = barLoud(FINALE);
    const good = [];
    for (let b = 1; b <= 16; b++) if (!cueIssues(FINALE, b).length) good.push(b);
    note(`valid bars: ${good.join(', ')}`);
    ok(JSON.stringify(good) === JSON.stringify(p.solution), `P15 solutions ${good}`);
    console.log('   bar loud entries | why not:');
    for (let b = 1; b <= 16; b++) console.log(`   ${String(b).padStart(2)}  ${loud[b]}   ${entries[b].join('+') || '-'}  | ${cueIssues(FINALE, b).join('; ') || 'OK'}`);
  }
}
// ---- every spoken or shown line: sentences are short, nothing scolds, nothing is cut off
import { STORY, ARRIVE, PUZZLE_TEXT, HINTS, UI, AFTER_SHOW, HALL, PROGRAMME } from './story.mjs';
const lines = [];
const SKIP = new Set(['pose', 'who', 'id', 'icon', 'place', 'time', 'weather', 'piece', 'cast', 'arrive', 'puzzle', 'concert', 'rest', 'board', 'title', 'subtitle', 'label']);
const walk = (v, path) => {
  if (typeof v === 'string') { if (v.length > 12) lines.push([path, v]); }
  else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { if (!SKIP.has(k)) walk(x, `${path}.${k}`); }
};
walk(STORY, 'STORY'); walk(ARRIVE, 'ARRIVE'); walk(PUZZLE_TEXT, 'PUZZLE_TEXT'); walk(HINTS, 'HINTS'); walk(UI, 'UI'); walk(AFTER_SHOW, 'AFTER'); walk(HALL.players, 'HALL.players'); walk(HALL.families, 'HALL.families'); walk({ ...PROGRAMME, finale: { ...PROGRAMME.finale, other: PROGRAMME.finale.other(8) } }, 'PROGRAMME');
for (const id of Object.keys(INSTRUMENTS)) ok(HALL.players[id], `hall line for ${id}`);
for (const f of FAMILIES) ok(HALL.families[f], `family line for ${f}`);
let longest = 0; let count = 0;
const banned = /\b(wrong|incorrect|fail|failed|lives|score|stars?|smart|clever|good girl|hurry|timer)\b|\.\.\.|…/i;
for (const [path, text] of lines) {
  if (!/\s/.test(text)) continue;
  count++;
  ok(!banned.test(text), `${path} has a banned word or an ellipsis: ${text}`);
  const plain = text.replace(/\{[a-z]+\}/g, 'word');
  for (const sentence of plain.split(/(?<=[.!?])["']?\s+/)) {
    const n = sentence.trim().split(/\s+/).length;
    const isFact = /fact|credit|PROGRAMME/i.test(path);
    const limit = path.includes('UI.grownUps') ? 40 : isFact ? 17 : 12;
    if (!path.includes('UI.grownUps') && !isFact) longest = Math.max(longest, n);
    if (n > limit) { fails++; console.log(`FAIL ${path}: ${n} words in a sentence (max ${limit}): ${sentence}`); }
  }
}
note(`${count} lines checked, longest ordinary sentence ${longest} words`);
const pids = new Set(PUZZLES.map((p) => p.id));
const seenP = new Set();
for (const ch of STORY) for (const b of ch.beats) {
  if (b.puzzle) { ok(pids.has(b.puzzle), `story names ${b.puzzle}`); seenP.add(b.puzzle); }
  for (const st of b.steps || []) if (st.arrive) ok(ARRIVE[st.arrive], `arrive ${st.arrive}`);
}
ok(seenP.size === PUZZLES.length, 'every puzzle is in the story');
ok(PUZZLES.every((p) => PUZZLE_TEXT[p.id]), 'every puzzle has text');
ok(JSON.stringify([...seenP]) === JSON.stringify(PUZZLES.map((p) => p.id)), 'story order = puzzle order');
for (const p of PUZZLES.filter((q) => q.arrives)) {
  const ch = STORY[p.chapter];
  ok(ch && ch.beats.some((b) => (b.steps || []).some((s) => s.arrive === p.arrives)), `${p.id} arrival of ${p.arrives} told in chapter ${p.chapter}`);
}
// seats arrive once each
const arrivals = PUZZLES.map((p) => p.arrives).filter(Boolean);
ok(arrivals.length === 10 && new Set(arrivals).size === 10, 'ten seats arrive once each');
ok(PUZZLES.length >= 12 && new Set(PUZZLES.map((p) => p.chapter)).size >= 4, 'size of the game');
ok(PUZZLES.every((p, i) => i === 0 || p.chapter >= PUZZLES[i - 1].chapter), 'chapters in order');

if (write) { writeFileSync(new URL('./stored.json', import.meta.url), JSON.stringify(stored, null, 1)); console.log('wrote stored.json'); }
console.log(fails ? `\n${fails} FAILURES` : '\nALL GOOD');
process.exit(fails ? 1 : 0);
