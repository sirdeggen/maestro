// The fifteen puzzles. One source of truth: DESIGN.md tables are generated from this file
// (render.mjs) and the game imports it (trimmed) as src/games/maestro/puzzles/data.js.
// verify.mjs replays every stored solution and counts the rest.
import { readFileSync, existsSync } from 'node:fs';
import { PHRASES, LAYERS, COMPOSERS } from './music.mjs';

// Stored solutions that a search found (P05, P06, P14). Regenerate with: node verify.mjs --write
const STORED = (() => {
  const f = new URL('./stored.json', import.meta.url);
  return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : {};
})();

const grid = (R, C) => { const a = []; for (let r = 1; r <= R; r++) for (let c = 1; c <= C; c++) a.push([r, c]); return a; };

export const PUZZLES = [
  // ---------------------------------------------------------------- chapter 1: Spring (ear)
  {
    id: 'P01', chapter: 1, board: 'booths', diff: 1, arrives: 'violin',
    idea: 'Every instrument has a voice of its own.',
    data: { booths: ['timpani', 'violin'], cards: ['violin', 'timpani'] },
    solution: ['timpani', 'violin'],
  },
  {
    id: 'P02', chapter: 1, board: 'booths', diff: 2, arrives: 'cello',
    idea: 'Voices can be matched by how they begin: pluck, breath, bow.',
    data: { booths: ['flute', 'harp', 'cello', 'trumpet'], cards: ['trumpet', 'flute', 'cello', 'harp'] },
    solution: ['flute', 'harp', 'cello', 'trumpet'],
  },
  {
    id: 'P03', chapter: 1, board: 'sort', diff: 3, arrives: 'harp',
    idea: 'A sound begins in four ways: bow, pluck, breath, strike.',
    data: {
      hoops: ['bowed', 'plucked', 'blown', 'struck'],
      cards: ['trumpet', 'piano', 'violin', 'flute', 'timpani', 'harp', 'clarinet', 'triangle', 'cello', 'horn'],
    },
    solution: {
      bowed: ['violin', 'cello'], plucked: ['harp'],
      blown: ['flute', 'clarinet', 'horn', 'trumpet'], struck: ['piano', 'timpani', 'triangle'],
    },
  },
  // ---------------------------------------------------------------- chapter 2: Night Music (families, seats)
  {
    id: 'P04', chapter: 2, board: 'seating', diff: 3, arrives: 'flute',
    idea: 'Players of one family sit together.',
    data: {
      chairs: grid(3, 2),
      players: ['horn', 'violin', 'timpani', 'flute', 'cello', 'clarinet'],
      rules: [
        { t: 'familyRow', families: ['Strings'], row: 1 },
        { t: 'familyRow', families: ['Woodwinds'], row: 2 },
        { t: 'familyRow', families: ['Brass', 'Percussion'], row: 3 },
        { t: 'leftOf', a: 'violin', b: 'cello' },
      ],
    },
    solution: { violin: [1, 1], cello: [1, 2], flute: [2, 1], clarinet: [2, 2], horn: [3, 1], timpani: [3, 2] },
    expectSolutions: 4,
  },
  {
    id: 'P05', chapter: 2, board: 'seating', diff: 5, arrives: 'clarinet',
    idea: 'A loud player casts a sound shadow on the chairs behind it.',
    data: {
      chairs: grid(3, 4),
      players: ['trumpet', 'harp', 'clarinet', 'timpani', 'violin', 'flute', 'horn', 'cello'],
      rules: [
        { t: 'fixed', id: 'harp', at: [1, 1] },
        { t: 'shadow' }, { t: 'loudBehind' },
        { t: 'nextTo', a: 'violin', b: 'cello' },
        { t: 'behind', a: 'clarinet', b: 'flute' },
      ],
    },
    solution: null, searched: true,
    expectSolutions: 744,
  },
  {
    id: 'P06', chapter: 2, board: 'seating', diff: 7, arrives: 'horn',
    idea: 'Ten chairs: families stay together and nobody stands in a shadow.',
    data: {
      chairs: grid(4, 4),
      players: ['triangle', 'horn', 'piano', 'cello', 'harp', 'timpani', 'flute', 'violin', 'trumpet', 'clarinet'],
      rules: [
        { t: 'together' }, { t: 'shadow' }, { t: 'familyOrder' },
        { t: 'fixed', id: 'harp', at: [1, 1] }, { t: 'fixed', id: 'piano', at: [1, 4] },
        { t: 'row', id: 'triangle', row: 4 }, { t: 'row', id: 'timpani', row: 4 },
        { t: 'leftOf', a: 'violin', b: 'cello' },
        { t: 'behind', a: 'clarinet', b: 'flute' },
        { t: 'adjacent', a: 'horn', b: 'trumpet' },
      ],
    },
    solution: null, searched: true,
    expectSolutions: 132,
  },
  // ---------------------------------------------------------------- chapter 3: The Fifth (soft, loud, slow, fast)
  {
    id: 'P07', chapter: 3, board: 'faders', diff: 4, arrives: 'trumpet',
    idea: 'To let a quiet voice shine, make the loud ones softer.',
    data: { phrases: [{ solo: 'flute', others: ['trumpet', 'cello'] }], floor: 2, margin: 1 },
    solution: [{ flute: 6, trumpet: 2, cello: 3 }],
    expectSolutions: 3,
  },
  {
    id: 'P08', chapter: 3, board: 'shelf', diff: 4, arrives: 'timpani',
    idea: 'Tempo is how fast the beat goes, and it has names.',
    data: { boxes: [184, 70, 132, 44, 92], tune: 'A' },
    solution: [44, 70, 92, 132, 184], // slowest to fastest
  },
  {
    id: 'P09', chapter: 3, board: 'moods', diff: 6, arrives: null,
    idea: 'Speed and volume together make a feeling.',
    data: {
      moods: [
        { id: 'lullaby', tempo: ['Largo', 'Larghetto', 'Adagio'], dyn: ['pp', 'p'] },
        { id: 'parade',  tempo: ['Andante', 'Moderato'],         dyn: ['mf', 'f'] },
        { id: 'walk',    tempo: ['Andante', 'Moderato'],         dyn: ['mp', 'mf'] },
        { id: 'storm',   tempo: ['Vivace', 'Presto'],            dyn: ['f', 'ff'] },
      ],
      distinctTempo: true,
    },
    solution: { lullaby: ['Adagio', 'p'], parade: ['Moderato', 'f'], walk: ['Andante', 'mp'], storm: ['Presto', 'ff'] },
    expectSolutions: 192,
  },
  // ---------------------------------------------------------------- chapter 4: Nocturne (bars, form, time)
  {
    id: 'P10', chapter: 4, board: 'bars', diff: 5, arrives: 'piano',
    idea: 'Strong beats open a bar. Count them to find where each bar begins.',
    data: {
      rounds: [
        { name: 'waltz',  strength: [3,1,1, 3,1,1, 3,1,1, 3,1,1] },
        { name: 'march',  strength: [3,1,2,1, 3,1,2,1, 3,1,2,1, 3,1,2,1] },
        { name: 'pickup', strength: [1, 3,1,2,1, 3,1,2,1, 3,1,2,1] },
      ],
    },
    solution: [[0, 3, 6, 9], [0, 4, 8, 12], [1, 5, 9]],
  },
  {
    id: 'P11', chapter: 4, board: 'form', diff: 6, arrives: null,
    idea: 'A tune goes away and comes home: A, B, A.',
    data: {
      rounds: [
        { slots: 3, cards: ['B', 'A', 'A'], rule: 'home' },
        { slots: 5, cards: ['C', 'A', 'B', 'A', 'A'], rule: 'refrain' },
      ],
    },
    solution: [['A', 'B', 'A'], ['A', 'B', 'A', 'C', 'A']],
    expectSolutions: [1, 2],
  },
  {
    id: 'P12', chapter: 4, board: 'timeline', diff: 6, arrives: null,
    idea: 'Composers lived in different times, and some never met.',
    data: {
      composers: ['mozart', 'chopin', 'vivaldi', 'beethoven'],
      // text = what the card says; holds = the fact is true of the real years; before = [a, b] means a was born before b
      // (the ordering the clue gives). The clues together fix the order; verify.mjs derives that, it is not hard-coded.
      clues: [
        { id: 'c1', text: 'Vivaldi was gone before Mozart was born.', before: ['vivaldi', 'mozart'], holds: (y) => y.vivaldi.died < y.mozart.born },
        { id: 'c2', text: 'Mozart was already a famous young player when Beethoven was born.', before: ['mozart', 'beethoven'], holds: (y) => y.beethoven.born - y.mozart.born >= 10 && y.beethoven.born - y.mozart.born <= 16 },
        { id: 'c3', text: 'When Beethoven died, Chopin was already a teenager.', before: ['beethoven', 'chopin'], holds: (y) => y.beethoven.died - y.chopin.born >= 13 && y.beethoven.died - y.chopin.born <= 19 },
        { id: 'c4', text: 'Mozart had been gone almost twenty years when Chopin was born.', before: ['mozart', 'chopin'], holds: (y) => y.chopin.born - y.mozart.died >= 17 && y.chopin.born - y.mozart.died <= 19 },
      ],
    },
    solution: ['vivaldi', 'mozart', 'beethoven', 'chopin'],
  },
  // ---------------------------------------------------------------- chapter 5: The Finale
  {
    id: 'P13', chapter: 5, board: 'peel', diff: 7, arrives: null,
    idea: 'Many sounds at once can be pulled apart by listening to one at a time.',
    data: { layers: ['A', 'B', 'C', 'D', 'E'], cards: ['harp', 'trumpet', 'flute', 'cello', 'horn', 'clarinet', 'violin', 'piano', 'timpani', 'triangle'] },
    solution: { A: 'violin', B: 'flute', C: 'clarinet', D: 'horn', E: 'harp' },
  },
  {
    id: 'P14', chapter: 5, board: 'faders', diff: 8, arrives: null,
    idea: 'Four phrases, four soloists: make room in turn, inside one hall.',
    data: {
      phrases: [
        { solo: 'flute',   others: ['violin', 'horn'] },
        { solo: 'horn',    others: ['flute', 'violin', 'timpani'] },
        { solo: 'violin',  others: ['flute', 'trumpet'] },
        { solo: 'trumpet', others: ['flute', 'violin', 'horn', 'timpani'] },
      ],
      floor: 2, margin: 1, budget: [10, 11, 10, 14], smooth: 2, rise: { from: 2, to: 3, by: 1 },
    },
    solution: null, searched: true,
    expectSolutions: 80,
  },
  {
    id: 'P15', chapter: 5, board: 'cue', diff: 10, arrives: 'triangle',
    idea: 'The quietest player shines when the room makes space: listen for it.',
    data: { finale: 'aurelia' },
    solution: [8, 16], // both are right; 16 is the silence after the last chord
  },
];

// ---------------------------------------------------------------- the finale piece
// 16 bars of 4/4 at 100 beats per minute. levels = dynamic level per sounding player.
const L = (o) => o;
export const FINALE = {
  id: 'aurelia', bpm: 100,
  sections: [
    { bars: [1, 2],   phrase: 'A', tune: 'violin',  shift: 0 },
    { bars: [3, 4],   phrase: 'B', tune: 'violin',  shift: 0 },
    { bars: [5, 6],   phrase: 'C', tune: 'flute',   shift: 12 },
    { bars: [7, 8],   phrase: 'A', tune: 'flute',   shift: 12 },
    { bars: [9, 10],  phrase: 'B', tune: 'trumpet', shift: 0 },
    { bars: [11, 12], phrase: 'C', tune: 'trumpet', shift: 0 },
    { bars: [13, 14], phrase: 'A', tune: 'trumpet', shift: 12 },
  ],
  // Four phrases of four bars. A line ends where its arch ends, and the ruler draws the arches.
  phrases: [[1, 4], [5, 8], [9, 12], [13, 16]],
  // Chords by half bar come from PHRASE_CHORDS for the tune's phrase in each two-bar section; bar 15 is C held.
  bars: [
    { levels: L({ violin: 2, cello: 2, harp: 2 }) },
    { levels: L({ violin: 2, cello: 2, harp: 2 }) },
    { levels: L({ violin: 2, cello: 2, harp: 2 }) },
    { levels: L({ violin: 2, cello: 2, harp: 2 }) },
    { levels: L({ violin: 3, cello: 3, harp: 3, flute: 3, clarinet: 3 }) },
    { levels: L({ violin: 3, cello: 3, harp: 3, flute: 3, clarinet: 3 }) },
    { levels: L({ violin: 4, cello: 4, harp: 4, flute: 4, clarinet: 4 }) },
    { levels: L({ violin: 3, cello: 3, harp: 3, flute: 3, clarinet: 3 }) },
    { levels: L({ violin: 4, cello: 4, harp: 4, flute: 4, clarinet: 4 }) },
    { levels: L({ violin: 4, cello: 4, harp: 4, flute: 4, clarinet: 4, horn: 4 }) },
    { levels: L({ violin: 4, cello: 4, harp: 4, flute: 4, clarinet: 4, horn: 4, trumpet: 4 }) },
    { levels: L({ violin: 5, cello: 5, harp: 5, flute: 5, clarinet: 5, horn: 5, trumpet: 5, timpani: 5 }) },
    { levels: L({ violin: 6, cello: 6, harp: 5, flute: 5, clarinet: 5, horn: 6, trumpet: 6, timpani: 6 }) },
    { levels: L({ violin: 4, cello: 4, harp: 4, flute: 4, clarinet: 4, horn: 4, trumpet: 4, timpani: 3 }) },
    { levels: L({ violin: 2, cello: 2, harp: 2, flute: 2 }) },
    { levels: L({}) },
  ],
};
for (const p of PUZZLES) if (p.solution === null && STORED[p.id]) p.solution = STORED[p.id];
export { PHRASES, LAYERS, COMPOSERS };
