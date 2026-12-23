import assert from 'node:assert/strict';
import test from 'node:test';
import { HINTS } from '../src/games/maestro/story/script.js';
import { FINALE, PUZZLES } from '../src/games/maestro/puzzles/data.js';
import { applyMove, fillHint, hintVars, initState, planMoves, puzzleIssues } from '../src/games/maestro/puzzles/logic.js';

test('rung 2 points at a move that a valid answer contains, and rung 3 plays the rest to a solved board', () => {
  for (const p of PUZZLES) {
    const start = initState(p);
    const plan = planMoves(p, start);
    assert.ok(plan.length > 0, p.id);
    const vars = hintVars(p, start, plan[0]);
    for (const line of HINTS[p.board]) {
      const text = fillHint(line, vars);
      assert.doesNotMatch(text, /\{|\}/, `${p.id}: ${text}`);
    }
    let s = start;
    for (let i = 0; i < 80; i += 1) { const pl = planMoves(p, s); if (!pl.length) break; s = applyMove(p, s, pl[0]); }
    assert.deepEqual(puzzleIssues(p, s, FINALE), [], p.id);
  }
});

test('Help keeps a placement of hers that can still be part of a valid answer', () => {
  const p = PUZZLES.find((x) => x.id === 'P06');
  let s = initState(p);
  s = applyMove(p, s, { id: 'harp', at: [1, 1] });
  s = applyMove(p, s, { id: 'piano', at: [1, 4] });
  s = applyMove(p, s, { id: 'triangle', at: [4, 1] });
  const plan = planMoves(p, s);
  for (const id of ['harp', 'piano', 'triangle']) assert.ok(!plan.some((m) => m.id === id), id);
  // a mistake she made is moved: the horn in a row-1 chair is not in any valid answer
  s = applyMove(p, s, { id: 'horn', at: [1, 2] });
  assert.ok(planMoves(p, s).some((m) => m.id === 'horn'));
});

test('the hint lines are the same words the design lists, with every token filled', () => {
  assert.equal(HINTS.booths[0], 'Tap a booth. Listen to how its sound begins.');
  assert.equal(fillHint(HINTS.cue[1], { bar: 8 }), 'Look at bar 8.');
  assert.equal(fillHint(HINTS.timeline[1], { name: 'Mozart', place: 'second' }), 'Mozart comes second.');
});
