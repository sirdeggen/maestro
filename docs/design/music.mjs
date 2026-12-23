// Shared musical facts for Maestro. Plain data, no browser code. The game imports the same
// numbers (src/games/maestro/music/theory.js is this file, trimmed). Verified by verify.mjs.

/** The ten chairs. how = how a sound begins (the four hoops of puzzle P03). */
export const INSTRUMENTS = {
  violin:   { name: 'Violin',      family: 'Strings',    how: 'bowed',   carry: 0,  loud: false, home: 69, player: 'mia',     order: 1 },
  cello:    { name: 'Cello',       family: 'Strings',    how: 'bowed',   carry: 0,  loud: false, home: 57, player: 'luke',    order: 2 },
  harp:     { name: 'Harp',        family: 'Strings',    how: 'plucked', carry: -1, loud: false,  home: 72, player: 'bella',   order: 3 },
  flute:    { name: 'Flute',       family: 'Woodwinds',  how: 'blown',   carry: -1, loud: false,  home: 72, player: 'olivia',  order: 4 },
  clarinet: { name: 'Clarinet',    family: 'Woodwinds',  how: 'blown',   carry: 0,  loud: false, home: 67, player: 'hugh',    order: 5 },
  horn:     { name: 'French horn', family: 'Brass',      how: 'blown',   carry: 1,  loud: true, home: 60, player: 'tristan', order: 6 },
  trumpet:  { name: 'Trumpet',     family: 'Brass',      how: 'blown',   carry: 2,  loud: true, home: 72, player: 'brandt',  order: 7 },
  timpani:  { name: 'Timpani',     family: 'Percussion', how: 'struck',  carry: 1,  loud: true, home: 48, player: 'daddy',   order: 8 },
  piano:    { name: 'Piano',       family: 'Keyboard',   how: 'struck',  carry: 0,  loud: false, home: 64, player: 'maestra', order: 9 },
  triangle: { name: 'Triangle',    family: 'Percussion', how: 'struck',  carry: 1,  loud: false, home: 96, player: 'wren',    order: 10 },
};
export const IDS = Object.keys(INSTRUMENTS);
export const FAMILIES = ['Strings', 'Woodwinds', 'Brass', 'Percussion', 'Keyboard'];

/** Six dynamic marks. One step = 4 dB at the mixer. eff = level + carry. */
export const DYNAMICS = [
  { level: 1, mark: 'pp', word: 'pianissimo', means: 'very soft' },
  { level: 2, mark: 'p',  word: 'piano',      means: 'soft' },
  { level: 3, mark: 'mp', word: 'mezzo piano', means: 'a little soft' },
  { level: 4, mark: 'mf', word: 'mezzo forte', means: 'a little loud' },
  { level: 5, mark: 'f',  word: 'forte',      means: 'loud' },
  { level: 6, mark: 'ff', word: 'fortissimo', means: 'very loud' },
];
export const eff = (id, level) => level + INSTRUMENTS[id].carry;

/** Eight tempo words that tile 40 to 208 beats per minute with no gaps. */
export const TEMPO = [
  { word: 'Largo',     lo: 40,  hi: 59,  means: 'broad and slow' },
  { word: 'Larghetto', lo: 60,  hi: 65,  means: 'a little broad' },
  { word: 'Adagio',    lo: 66,  hi: 75,  means: 'at ease' },
  { word: 'Andante',   lo: 76,  hi: 107, means: 'walking' },
  { word: 'Moderato',  lo: 108, hi: 119, means: 'moderate' },
  { word: 'Allegro',   lo: 120, hi: 155, means: 'cheerful and quick' },
  { word: 'Vivace',    lo: 156, hi: 167, means: 'lively' },
  { word: 'Presto',    lo: 168, hi: 208, means: 'very fast' },
];
export const tempoWord = (bpm) => TEMPO.find((t) => bpm >= t.lo && bpm <= t.hi)?.word ?? null;

export const COMPOSERS = {
  vivaldi:   { name: 'Antonio Vivaldi',        born: 1678, died: 1741, city: 'Venice', piece: 'vivaldi-spring' },
  mozart:    { name: 'Wolfgang Amadeus Mozart', born: 1756, died: 1791, city: 'Salzburg and Vienna', piece: 'mozart-nachtmusik' },
  beethoven: { name: 'Ludwig van Beethoven',   born: 1770, died: 1827, city: 'Bonn and Vienna', piece: 'beethoven-fifth' },
  chopin:    { name: 'Frédéric Chopin',        born: 1810, died: 1849, city: 'Warsaw and Paris', piece: 'chopin-nocturne' },
};

// ---- tunes (original, so the truth is by construction) ---------------------------------------
// Notes are [startBeat, beats, midi]. 4/4 unless said. C4 = 60.

/** The Aurelia tune: three two-bar phrases. A ends on C (home), B on G (away), C on E. */
export const PHRASES = {
  A: [[0,1,60],[1,1,64],[2,1,67],[3,1,64],[4,1,62],[5,1,65],[6,1,64],[7,1,60]],
  B: [[0,1,67],[1,1,71],[2,1,74],[3,1,71],[4,1,69],[5,1,72],[6,1,71],[7,1,67]],
  C: [[0,1,69],[1,1,72],[2,1,76],[3,1,72],[4,1,65],[5,1,69],[6,1,67],[7,1,64]],
};
export const lastNote = (name) => PHRASES[name].at(-1)[2];

/** The hall call every voice plays in the booths: semitones above the instrument's home note. */
export const CALL = {
  default: [[0, 1, 0], [1, 1, 4], [2, 1, 7], [3, 2, 12]],
  timpani: [[0, 1.5, 0], [2, 2, 7]],            // tuned drum: tonic, then the fifth
  triangle: [[0, 1, 0], [1.5, 1, 0], [3, 2, 0]], // ting, ting, ting
  harp: [[0, 0.5, 0], [0.5, 0.5, 4], [1, 0.5, 7], [1.5, 0.5, 12], [2, 2, 7]], // a rippled chord
};

/** Five-layer chord for puzzle P14. Notes [start, beats, midi] over eight beats, C major. */
export const LAYERS = {
  violin:   [[0, 4, 76], [4, 4, 79]],
  flute:    [[0, 2, 79], [2, 2, 76], [4, 4, 72]],
  clarinet: Array.from({ length: 16 }, (_, i) => [i * 0.5, 0.5, i % 4 === 3 ? 71 : 67]),
  horn:     [[0, 8, 48]],
  harp:     Array.from({ length: 8 }, (_, i) => [i, 1, [60, 64, 67, 72][i % 4]]),
};

/** Chord tones (MIDI, low voicing) for the finale. */
export const CHORDS = { C: [60, 64, 67], G: [55, 59, 62], Am: [57, 60, 64], F: [53, 57, 60] };
/** Which chord sits under each half bar (two beats) of each phrase of the tune. */
export const PHRASE_CHORDS = {
  A: [['C', 'C'], ['G', 'C']],
  B: [['G', 'G'], ['Am', 'G']],
  C: [['Am', 'Am'], ['F', 'C']],
};
