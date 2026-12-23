import assert from 'node:assert/strict';
import test from 'node:test';
import { plateChecks, report } from '../docs/design/geometry.mjs';

test('every board fits every viewport the design names, with the worst-case safe areas', () => {
  const { rows, bad } = report();
  assert.equal(rows.length, 55);
  assert.deepEqual(rows.filter((r) => !r.ok), []);
  assert.equal(bad, 0);
});

test('every plate fits its label and the longest lines fit their holders', () => {
  const checks = plateChecks();
  assert.ok(checks.length >= 16);
  assert.deepEqual(checks.filter((c) => !c.ok), []);
});
