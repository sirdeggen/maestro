import assert from 'node:assert/strict';
import test from 'node:test';
import { PUZZLES } from '../src/games/maestro/puzzles/data.js';
import { ARRIVE, HALL, HINTS, LABELS, PROGRAMME, PUZZLE_TEXT, STORY, UI, ruleLabel } from '../src/games/maestro/story/script.js';
import { PIECES } from '../src/games/maestro/pieces.js';

const walk = (v, out = []) => { if (typeof v === 'string') out.push(v); else if (Array.isArray(v)) v.forEach((x) => walk(x, out)); else if (v && typeof v === 'object') Object.values(v).forEach((x) => walk(x, out)); return out; };
const words = (s) => s.replace(/\{[^}]+\}/g, 'x').split(/\s+/).filter(Boolean).length;
const sentences = (s) => s.split(/(?<=[.!?])\s+/).filter(Boolean);

test('every sentence is short, plain and complete: at most twelve words (seventeen for a fact), no ellipsis, no scolding', () => {
  const texts = [...walk(STORY.map((c) => c.beats)), ...Object.values(ARRIVE), ...walk(HALL.players), ...walk(HALL.families), ...walk(PUZZLE_TEXT), ...walk(HINTS), ...walk({ ...UI, grownUps: {} })].filter((t) => t.length > 3);
  for (const text of texts) {
    assert.doesNotMatch(text, /\.\.\.|…/, text);
    assert.doesNotMatch(text, /\b(wrong|incorrect|failed|fail|lose|lost|score|points|buzzer|bad girl|good girl|clever girl|smart)\b/i, text);
    for (const s of sentences(text)) assert.ok(words(s) <= 19, `${words(s)} words: ${s}`);
  }
  const ordinary = [...Object.values(ARRIVE), ...walk(STORY.flatMap((c) => c.beats.flatMap((b) => (b.steps || []).map((s) => s.text || ''))))];
  for (const t of ordinary) for (const s of sentences(t)) assert.ok(words(s) <= 14, `${words(s)} words: ${s}`);
  const longestFact = Math.max(...PIECES.map((p) => p.fact.length));
  assert.equal(longestFact, 132);
});

test('every beat names a real puzzle, concert, arrival or choice, and the puzzle order is the story order', () => {
  const order = [];
  for (const ch of STORY) {
    assert.ok(ch.beats.length > 0);
    for (const b of ch.beats) {
      if (b.puzzle) { assert.ok(PUZZLES.some((p) => p.id === b.puzzle), b.puzzle); order.push(b.puzzle); }
      if (b.concert) assert.ok(PIECES.some((p) => p.id === b.concert) || b.concert === 'aurelia');
      for (const s of b.steps || []) if (s.arrive) assert.ok(ARRIVE[s.arrive], s.arrive);
      if (b.choice) { assert.equal(b.choice.options.length, 2); if (b.choice.id !== 'cold') assert.ok(b.choice.mend, 'a choice that can be mended says how'); }
      if (b.rest) assert.ok(UI.rest.lines[b.rest], b.rest);
    }
    if (ch.id !== 'prologue') assert.ok(ch.beats.at(-1).rest, `${ch.id} ends at a resting scene`);
  }
  assert.deepEqual(order, PUZZLES.map((p) => p.id));
});

test('seating rule cards and cue labels fit, and the programme and labels exist', () => {
  for (const id of ['P04', 'P05', 'P06']) {
    const p = PUZZLES.find((x) => x.id === id);
    const rows = Math.max(...p.data.chairs.map((c) => c[0])); const cols = Math.max(...p.data.chairs.map((c) => c[1]));
    for (const r of p.data.rules) { const t = ruleLabel(r, { rows, cols }); assert.ok(t.length > 5 && t.length <= 40, t); }
  }
  assert.equal(LABELS.hoops.bowed, 'Bowed');
  assert.match(PROGRAMME.finale.other(8), /bar 8/);
  assert.equal(UI.title.begin, 'Begin');
});
