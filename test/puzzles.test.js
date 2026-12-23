import assert from 'node:assert/strict';
import test from 'node:test';
import { FINALE, PUZZLES } from '../src/games/maestro/puzzles/data.js';
import { PUZZLE_TEXT } from '../src/games/maestro/story/script.js';
import { INSTRUMENTS, TEMPO } from '../src/games/maestro/music/theory.js';
import { barIssues, cueIssues, formIssues, moodIssues, phrasesIssues, seatingIssues, shelfIssues, timelineIssues } from '../src/games/maestro/puzzles/check.js';
import { applyMove, initState, planMoves, puzzleById, puzzleIssues, sanitizeState } from '../src/games/maestro/puzzles/logic.js';
import { solvePhrases, solveSeating } from './support/solvers.js';

const byId = (id) => PUZZLES.find((p) => p.id === id);

test('fifteen puzzles in five chapters, each with a stored solution that its checker accepts', () => {
  assert.equal(PUZZLES.length, 15);
  for (const p of PUZZLES) {
    assert.ok(p.solution, p.id);
    assert.ok(PUZZLE_TEXT[p.id].prompt && PUZZLE_TEXT[p.id].fact, `${p.id} has text`);
  }
  assert.deepEqual([...new Set(PUZZLES.map((p) => p.chapter))], [1, 2, 3, 4, 5]);
  assert.equal(seatingIssues(byId('P04').data, byId('P04').solution).length, 0);
  assert.equal(seatingIssues(byId('P05').data, byId('P05').solution).length, 0);
  assert.equal(seatingIssues(byId('P06').data, byId('P06').solution).length, 0);
  assert.equal(phrasesIssues(byId('P07').data, byId('P07').solution).length, 0);
  assert.equal(phrasesIssues(byId('P14').data, byId('P14').solution).length, 0);
  assert.equal(shelfIssues(byId('P08').solution).length, 0);
  assert.equal(moodIssues(byId('P09').data, byId('P09').solution).length, 0);
  byId('P10').data.rounds.forEach((r, i) => assert.equal(barIssues(r, byId('P10').solution[i]).length, 0));
  byId('P11').data.rounds.forEach((r, i) => assert.equal(formIssues(r, byId('P11').solution[i]).length, 0));
  assert.equal(timelineIssues(byId('P12').data, byId('P12').solution).length, 0);
  for (const bar of byId('P15').solution) assert.equal(cueIssues(FINALE, bar).length, 0);
});

test('the solver counts are the numbers in the design, and another valid answer passes', () => {
  for (const [id, n] of [['P04', 4], ['P05', 744], ['P06', 132]]) {
    const sols = solveSeating(byId(id).data);
    assert.equal(sols.length, n, id);
    const middle = sols[Math.floor(sols.length / 2)];
    assert.equal(seatingIssues(byId(id).data, middle).length, 0, `${id} another valid answer`);
  }
  for (const [id, n] of [['P07', 3], ['P14', 80]]) {
    const sols = solvePhrases(byId(id).data);
    assert.equal(sols.length, n, id);
    assert.equal(phrasesIssues(byId(id).data, sols[Math.floor(sols.length / 2)]).length, 0);
  }
  // P09: 192 settings
  let n = 0;
  const ms = byId('P09').data.moods;
  const rec = (i, used) => { if (i === ms.length) { n += 2 * 2 * 2 * 2; return; } for (const t of ms[i].tempo) if (!used.has(t)) { used.add(t); rec(i + 1, used); used.delete(t); } };
  rec(0, new Set());
  assert.equal(n, 192);
});

test('obvious wrong things fail with the right rule', () => {
  const p07 = byId('P07');
  assert.ok(phrasesIssues(p07.data, [{ flute: 4, trumpet: 4, cello: 4 }]).length > 0, 'all mezzo forte');
  assert.ok(phrasesIssues(byId('P14').data, byId('P14').data.phrases.map((ph) => Object.fromEntries([ph.solo, ...ph.others].map((id) => [id, 4])))).length > 0);
  const p05 = byId('P05');
  const sol = structuredClone(p05.solution);
  // the flute directly behind the trumpet puts it in a shadow
  sol.flute = [sol.trumpet[0] + 1, sol.trumpet[1]]; sol.clarinet = [sol.flute[0] + 1, sol.flute[1]];
  assert.ok(seatingIssues(p05.data, sol).some((m) => /shadow|unseated|shares|chair|behind/.test(m)));
  // the lesson of the puzzle holds in every accepted answer: loud players behind the quiet, families in row order
  const real = solveSeating(p05.data).every((a) => ['trumpet', 'horn', 'timpani'].every((l) => ['harp', 'clarinet', 'violin', 'flute', 'cello'].every((q) => a[l][0] >= a[q][0])));
  assert.ok(real, 'P05: nobody quiet sits behind a loud player');
  const front = structuredClone(p05.solution); [front.trumpet, front.violin] = [front.violin, front.trumpet];
  assert.ok(seatingIssues(p05.data, front).length > 0, 'the trumpet in the front row is refused');
  const p06 = byId('P06');
  assert.ok(solveSeating(p06.data).every((a) => a.trumpet[0] >= a.clarinet[0] && a.horn[0] >= a.flute[0]), 'P06: brass never in front of the winds');
  assert.ok(cueIssues(FINALE, 12).length > 0, 'a flag in bar 12');
  assert.deepEqual(formIssues(byId('P11').data.rounds[0], ['B', 'A', 'A']), ['start is not home']);
  assert.deepEqual(cueIssues(FINALE, 8), []);
  assert.deepEqual(cueIssues(FINALE, 16), []);
  assert.ok(shelfIssues([70, 44, 92, 132, 184]).length > 0);
});

test('every board plans its way to a solved state, keeping what she has placed', () => {
  for (const p of PUZZLES) {
    let s = initState(p);
    for (let i = 0; i < 80; i += 1) { const plan = planMoves(p, s); if (!plan.length) break; s = applyMove(p, s, plan[0]); }
    assert.deepEqual(puzzleIssues(p, s, FINALE), [], p.id);
    assert.deepEqual(sanitizeState(p, JSON.parse(JSON.stringify(s))), s, `${p.id} state survives a save`);
  }
  // keeps a correct piece she placed
  const p = byId('P05'); let s = initState(p);
  s = applyMove(p, s, { id: 'harp', at: [1, 1] }); s = applyMove(p, s, { id: 'violin', at: [1, 2] });
  const plan = planMoves(p, s);
  assert.ok(!plan.some((m) => m.id === 'harp' || m.id === 'violin'), 'what she placed correctly is left alone');
});

test('the ten arrivals are unique, the instruments are ten, and the tempo words tile 40 to 208', () => {
  const arrivals = PUZZLES.map((p) => p.arrives).filter(Boolean);
  assert.equal(arrivals.length, 10);
  assert.equal(new Set(arrivals).size, 10);
  assert.equal(Object.keys(INSTRUMENTS).length, 10);
  for (let b = 40; b <= 208; b += 1) assert.equal(TEMPO.filter((t) => b >= t.lo && b <= t.hi).length, 1, `bpm ${b}`);
});

test('puzzleById, and the stored states a board accepts are cleaned against its own data', () => {
  assert.equal(puzzleById('P99'), null);
  const p = byId('P03');
  const dirty = sanitizeState(p, { hoops: { bowed: ['violin', 'violin', 'trumpet', 'ghost'], plucked: 'x', blown: ['trumpet'] } });
  assert.deepEqual(dirty.hoops.bowed, ['violin']);
  assert.deepEqual(dirty.hoops.blown, ['trumpet']);
  const f = sanitizeState(byId('P07'), { phrase: 9, levels: [{ flute: 9, trumpet: 2, cello: 'x' }] });
  assert.equal(f.phrase, 0);
  assert.deepEqual(f.levels[0], { flute: 4, trumpet: 2, cello: 4 });
  assert.deepEqual(sanitizeState(byId('P05'), { placed: { harp: [9, 9], violin: [1, 2], flute: [1, 2] } }).placed, { violin: [1, 2] });
});
