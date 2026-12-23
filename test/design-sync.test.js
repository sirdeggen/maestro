import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { build } from '../scripts/sync-design.mjs';

test('the shipped puzzle, story and music data are exactly what docs/design generates', async () => {
  const files = await build();
  for (const [name, text] of Object.entries(files)) {
    const have = readFileSync(new URL(`../src/games/maestro/${name}`, import.meta.url), 'utf8');
    assert.equal(have, text, `${name} is out of date: run node scripts/sync-design.mjs`);
  }
});
