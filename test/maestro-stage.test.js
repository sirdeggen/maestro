import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { charts } from '../src/games/maestro/charts.js';
import { PIECES } from '../src/games/maestro/pieces.js';
import { notesFor } from '../src/games/maestro/play.js';
import {
  SEATS,
  SOLO_EVERY,
  clapCount,
  nearestBeat,
  ovation,
  playerFor,
  pulseAt,
  standing,
  warmth,
  withSolos,
} from '../src/games/maestro/stage.js';

const gameSource = readFileSync(new URL('../src/games/maestro/game.js', import.meta.url), 'utf8');

test('solos come every few notes, never first, and on every chart', () => {
  for (const chart of charts) {
    for (const level of ['easy', 'medium']) {
      const notes = withSolos(notesFor(chart, level));
      assert.equal(notes[0].solo, false);
      const solos = notes.filter((note) => note.solo).length;
      assert.equal(solos, Math.floor(notes.length / SOLO_EVERY), `${chart.id} ${level}`);
      assert.ok(solos >= 3, `${chart.id} ${level} has solos`);
    }
  }
});

test('the hall only warms, starts gently, and someone always listens', () => {
  assert.equal(warmth(0, 0), 0);
  assert.ok(warmth(2, 2) < 0.5, 'two early taps do not fill the hall');
  assert.equal(warmth(10, 10), 1);
  assert.equal(warmth(3, 40, 0.8), 0.8, 'missed notes never cool the hall');
  assert.ok(warmth(30, 40) > warmth(10, 40));
  assert.equal(standing(0), 1);
  assert.equal(standing(1), SEATS);
  assert.ok(standing(0.5) > standing(0.2));
});

test('every ending cheers; bigger shares get a bigger ovation', () => {
  for (const [met, total] of [[0, 0], [0, 50], [10, 50], [40, 50]]) {
    const told = ovation(met, total);
    assert.ok(told.line.length > 10);
    assert.doesNotMatch(told.line, /miss|fail|lost|wrong|try again/i);
  }
  assert.equal(ovation(45, 50).size, 'hall');
  assert.equal(ovation(20, 50).size, 'many');
  assert.equal(ovation(2, 50).size, 'front');
  assert.ok(clapCount('hall') > clapCount('many'));
  assert.ok(clapCount('many') > clapCount('front'));
});

test('conducting finds the nearest main beat and pulses on it', () => {
  const beats = [1, 2, 3, 4];
  assert.equal(nearestBeat([], 1), null);
  assert.equal(nearestBeat(beats, 2.1).t, 2);
  assert.equal(nearestBeat(beats, 2.9).t, 3);
  assert.equal(nearestBeat(beats, 0).t, 1);
  assert.equal(nearestBeat(beats, 9).t, 4);
  assert.ok(Math.abs(nearestBeat(beats, 2.1).off - 0.1) < 1e-9);
  assert.equal(pulseAt(beats, 2), 1);
  assert.ok(pulseAt(beats, 2.1) > 0 && pulseAt(beats, 2.1) < 1);
  assert.equal(pulseAt(beats, 2.6), 0);
  assert.ok(pulseAt(beats, 2.2) > 0, 'just after a beat, before the halfway point');
});

test('every lane has a player, and every piece a home note for its solo bell', () => {
  for (const piece of PIECES) {
    assert.ok(piece.home > 200 && piece.home < 1000, piece.id);
    for (const name of piece.lanes) {
      assert.match(playerFor(name), /^(violin|cello|flute|horn|piano)$/);
    }
  }
  assert.equal(playerFor('Low keys'), 'piano');
  assert.equal(playerFor('Bass'), 'cello');
  assert.equal(playerFor('Brass'), 'horn');
  assert.equal(playerFor('Winds'), 'flute');
  assert.equal(playerFor('Violins'), 'violin');
  assert.doesNotMatch(gameSource, /streak|perfect|combo|grade/i);
});

test('the pick screen explains Easy and Medium, stars finished pieces, and every tap shows', () => {
  assert.match(gameSource, /the main beats/);
  assert.match(gameSource, /more notes/);
  assert.match(gameSource, /ma-piece-done/);
  assert.match(gameSource, /is-press/);
});
