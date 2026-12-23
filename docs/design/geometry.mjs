// node docs/design/geometry.mjs : the board-fit sums for every board at every viewport.
// A piece is never under 64 px on a side (the Bible's floor; the design aims for 72 and more). Every number below
// is a CSS px at the stated viewport, with the worst-case iPad safe-area insets.
import { PUZZLES } from './puzzles.mjs';
import { UI, LABELS, PUZZLE_TEXT } from './story.mjs';
import { PIECES } from '../../src/games/maestro/pieces.js';

export const VIEWPORTS = {
  'L1024x768':  { w: 1024, h: 768,  t: 24, b: 21, cls: 'L', A: 72, B: 130, C: 84 },
  'L1366x1024': { w: 1366, h: 1024, t: 24, b: 20, cls: 'L', A: 72, B: 150, C: 84 },
  'P768x1024':  { w: 768,  h: 1024, t: 47, b: 34, cls: 'P', A: 72, B: 200, C: 84 },
  'P744x1133':  { w: 744,  h: 1133, t: 24, b: 20, cls: 'P', A: 72, B: 200, C: 84 },
  'S390x844':   { w: 390,  h: 844,  t: 47, b: 34, cls: 'S', A: 64, B: 150, C: 0, pad: 10 },
};
const PAD = 12; const GAP = 8;
export function boardArea(v) { const p = v.pad ?? PAD; return { w: v.w - 2 * p, h: v.h - v.t - v.b - 2 * p - v.A - v.B - v.C - 3 * GAP }; }

const row = (n, w, gap = 8) => n * w + (n - 1) * gap;
const stack = (...hs) => hs.reduce((s, h) => s + h, 0) + (hs.length - 1) * 8;
const up = (...a) => Math.max(...a);

// each board returns { w, h } needed, for the largest case among its puzzles
export const BOARDS = {
  booths: (c) => ({ L: { w: row(4, 150, 16), h: stack(190, 130) }, P: { w: row(4, 150, 16), h: stack(190, 130) }, S: { w: row(4, 80), h: stack(104, 100) } }[c]),
  sort: (c) => ({ L: { w: row(10, 84, 6), h: stack(170, 104) }, P: { w: up(row(4, 170, 12), row(5, 84, 6)), h: stack(170, 2 * 92 + 6) }, S: { w: up(row(2, 120), row(5, 64, 4)), h: stack(2 * 120 + 8, 2 * 80 + 4) } }[c]),
  seating: (c) => ({ L: { w: row(4, 150, 0) + 12 + (2 * 160 + 8), h: up(stack(4 * 76), stack(5 * 56 + 16)) + 8 + 72 }, P: { w: row(4, 92, 0) + 12 + (2 * 160 + 8), h: stack(4 * 84, 2 * 72 + 4) }, S: { w: row(4, 84, 0), h: stack(4 * 72, 64, 2 * 64 + 4) } }[c]),
  faders: (c) => ({ L: { w: row(5, 120), h: stack(72, 64, 230) }, P: { w: row(5, 120), h: stack(72, 64, 230) }, S: { w: row(5, 68, 4), h: stack(64, 48, 192) } }[c]),
  shelf: (c) => ({ L: { w: row(5, 150), h: stack(56, 150, 130) }, P: { w: row(5, 136), h: stack(56, 150, 130) }, S: { w: row(5, 68, 4), h: stack(56, 110, 100) } }[c]),
  moods: (c) => ({ L: { w: row(4, 230, 12), h: 150 + 8 + 88 }, P: { w: row(2, 350, 12), h: 2 * (120 + 8 + 88) + 12 }, S: { w: row(2, 177, 12), h: 2 * (100 + 6 + 64) + 8 } }[c]),
  bars: (c) => ({ L: { w: row(8, 112, 0), h: stack(150, 150) }, P: { w: row(8, 90, 0), h: stack(150, 150) }, S: { w: row(5, 68, 0), h: 4 * 110 } }[c]),
  form: (c) => ({ L: { w: row(5, 112), h: stack(150, 130) }, P: { w: row(5, 128), h: stack(150, 130) }, S: { w: row(5, 68, 4), h: stack(110, 100) } }[c]),
  timeline: (c) => ({ L: { w: row(4, 140) + 16 + 340, h: up(stack(140, 120), 4 * 84 + 18) }, P: { w: row(4, 128), h: stack(4 * 64 + 12, 128, 110) }, S: { w: row(4, 84, 6), h: stack(4 * 64 + 12, 96, 84) } }[c]),
  peel: (c) => ({ L: { w: 520 + 16 + (3 * 104 + 16), h: up(5 * 64 + 4 * 6, 4 * 80 + 18) }, P: { w: 720, h: stack(5 * 64 + 16, 2 * 92 + 6) }, S: { w: row(5, 64, 4), h: stack(5 * 64 + 16, 2 * 74 + 6) } }[c]),
  cue: (c) => ({ L: { w: row(8, 104, 6), h: 2 * (32 + 96 + 4 + 56) + 8 }, P: { w: row(8, 84, 4), h: 2 * (28 + 84 + 4 + 48) + 8 }, S: { w: row(4, 80, 8), h: 4 * (22 + 68 + 4 + 28) + 12 } }[c]),
};

export function report() {
  const rows = []; let bad = 0;
  for (const [id, v] of Object.entries(VIEWPORTS)) {
    const a = boardArea(v);
    for (const [name, fn] of Object.entries(BOARDS)) {
      const n = fn(v.cls);
      const ok = n.w <= a.w && n.h <= a.h;
      if (!ok) bad++;
      rows.push({ vp: id, board: name, need: `${n.w}x${n.h}`, have: `${a.w}x${a.h}`, slack: `${a.w - n.w}, ${a.h - n.h}`, ok });
    }
  }
  return { rows, bad };
}

// ---- text and plates (Andika bold averages about 0.62 em a letter; plates are label + icon 36 + 2 x 20 padding)
const plate = (label, px = 18, icon = true) => Math.ceil(label.length * px * 0.62 + (icon ? 36 : 0) + 40);
export function plateChecks() {
  const out = [];
  const add = (what, need, have) => out.push({ what, need, have, ok: need <= have });
  const t = UI.title;
  const titleRow = [t.newGame, t.hall, t.freePlay, t.programme].map((l) => plate(l));
  add('title strip, four plates in a row, P768', titleRow.reduce((a, b) => a + b, 0) + 3 * 10, 744);
  add('title strip, P744', titleRow.reduce((a, b) => a + b, 0) + 3 * 10, 720);
  add('title strip, two plates, S390', Math.max(titleRow[0] + titleRow[1], titleRow[2] + titleRow[3]) + 10, 366);
  add('primary plate "Continue" + picture (260 minimum)', Math.max(260, plate('Continue', 22) + 60), 996);
  const rest = [UI.rest.stay, UI.rest.next, UI.rest.again].map((l) => plate(l));
  add('resting plates in a row, L1024', rest[0] + rest[1] + rest[2] + 20, 996);
  add('resting plate widest ("Play a chapter again"), stacked, S390', rest[2], 366);
  const choices = ['Give it to the clarinet', 'Give it to Wren', 'Point to the players', 'Say it is too loud', 'Ask Maestra for the heat'].map((l) => plate(l));
  add('choice plates side by side, P744', 2 * Math.max(...choices) + 12, 720);
  add('choice plate stacked, S390', Math.max(...choices), 366);
  add('"Hear the whole piece" plate in the P15 control strip (L1024)', plate(LABELS.cue.hear) + 96 + 84 + 8 * 4 + 88, 996);
  add('control strip L: Undo 96 + Help 84 + Play 84 + flag 88 + Next 260', 96 + 84 + 84 + 88 + 260 + 4 * 12, 996);
  add('control strip P744', 96 + 84 + 84 + 88 + 200 + 4 * 8, 720);
  // longest instruction in the prompt plate: lines needed in the strip
  const longest = Math.max(...PUZZLES.map((p) => PUZZLE_TEXT[p.id].prompt.length));
  const lines = (chars, px, width) => Math.ceil(chars / Math.floor((width - 32) / (px * 0.58)));
  // the header holds Audrey's bust at the left and Maestra's at the right (L only); the plate takes what is left and may be as tall as the header
  add(`prompt (${longest} chars) lines in the header, L1024 (needs 3)`, lines(longest, 25, 595 - 40) * 33 + 60, 210);
  add('prompt, P768 (Audrey only; needs 4 lines)', lines(longest, 25, 436 - 40) * 33 + 60, 280);
  add('prompt, S390 at 24 px (needs 4 lines)', lines(longest, 24, 366) * 32 + 20, 150);
  const facts = PIECES.map((p) => p.fact.length);
  const fl = Math.max(...facts);
  add(`longest kept fact (${fl} chars), story plate, L1024 (needs 3 lines)`, lines(fl, 26, 880) * 35 + 20 + 44, 768 * 0.4);
  add('same, S390 at 24 px', lines(fl, 24, 366) * 32 + 20 + 44, 844 * 0.45);
  return out;
}
export const longestKeptFact = () => Math.max(...PIECES.map((p) => p.fact.length));

if (import.meta.url === `file://${process.argv[1]}`) {
  const { rows, bad } = report();
  console.log('board'.padEnd(10), 'viewport'.padEnd(12), 'needs'.padEnd(10), 'has'.padEnd(10), 'slack (w, h)');
  for (const r of rows) console.log(r.board.padEnd(10), r.vp.padEnd(12), r.need.padEnd(10), r.have.padEnd(10), r.slack, r.ok ? '' : '  <-- DOES NOT FIT');
  const pc = plateChecks(); let pbad = 0;
  console.log('\nplates and text');
  for (const c of pc) { if (!c.ok) pbad++; console.log((c.ok ? 'ok  ' : 'FAIL'), c.what, `need ${Math.round(c.need)}, have ${Math.round(c.have)}`); }
  console.log(bad + pbad ? `\n${bad + pbad} DO NOT FIT` : '\nEVERYTHING FITS');
  process.exit(bad + pbad ? 1 : 0);
}
