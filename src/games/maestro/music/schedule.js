// What each puzzle plays (DESIGN.md section 7.4) and the live finale (7.5). `Synth` wraps the
// shared mixer: every sound starts inside the tap that asked for it, one at a time, and every
// call returns its length in seconds at once, so lamps and animations never wait for the audio.
import { withMix } from '../../../sound.js';
import { INSTRUMENTS, TEMPO, PHRASES, LAYERS, CALL, CHORDS, PHRASE_CHORDS, DYNAMICS } from './theory.js';
import { FINALE } from '../puzzles/data.js';
import { mixerFor } from './voices.js';

export const DETENT_BPM = { Largo: 50, Larghetto: 62, Adagio: 70, Andante: 92, Moderato: 114, Allegro: 138, Vivace: 162, Presto: 184 };
export const beatSec = (bpm) => 60 / bpm;
const near = (list, target) => list.reduce((b, n) => (Math.abs(n - target) < Math.abs(b - target) ? n : b));
/** The pitch of chord note `pc` (0..11 pitch class from a chord list) nearest to `center`. */
function chordTone(chord, index, center) {
  const pcs = CHORDS[chord].map((m) => m % 12);
  const pc = pcs[index % pcs.length];
  const options = [];
  for (let o = 0; o < 11; o++) options.push(o * 12 + pc);
  return near(options, center);
}

/** A list of [startBeat, beats, midi] to the notes a voice plays, with its length in seconds. */
export function noteList(notes, { bpm = 100, shift = 0, gate = 0.94 } = {}) {
  const sec = beatSec(bpm);
  const list = notes.map(([s, b, midi]) => ({ at: s * sec, dur: b * sec * gate, midi: midi + shift }));
  const end = notes.reduce((m, [s, b]) => Math.max(m, s + b), 0) * sec;
  return { list, end };
}

export function callNotes(id) {
  const inst = INSTRUMENTS[id];
  const call = CALL[id] || CALL.default;
  const bpm = 100; const sec = beatSec(bpm);
  const list = call.map(([s, b, semi]) => ({ at: s * sec, dur: b * sec * 0.95, midi: inst.home + semi }));
  return { list, end: call.reduce((m, [s, b]) => Math.max(m, s + b), 0) * sec };
}

export function createSynth(audio, { soundOn = () => true } = {}) {
  let tail = 0;
  const run = (fn) => withMix(audio, (ctx, dest, t) => { const m = mixerFor(ctx, dest); fn(m, t); });
  const api = {
    /** Cut whatever is sounding (30 ms fade). */
    stop() { run((m) => m.stopAll()); },
    duck(on) { run((m) => m.duck(on)); },
    /** Play a list for one voice. Returns seconds. */
    voiceNotes(id, { list, end }, { level = 4, cut = true, lead = 0.04 } = {}) {
      run((m, t) => { if (cut) m.stopAll(); for (const n of list) m.note(id, { midi: n.midi, dur: n.dur, level, at: t + lead + n.at }); });
      return end;
    },
    call(id, level = 4) { return api.voiceNotes(id, callNotes(id), { level }); },
    /** The hall call of several players together (a family). */
    callMany(ids, level = 4) {
      let end = 0;
      run((m, t) => { m.stopAll(); for (const id of ids) for (const n of callNotes(id).list) m.note(id, { midi: n.midi, dur: n.dur, level, at: t + 0.04 + n.at }); });
      for (const id of ids) end = Math.max(end, callNotes(id).end);
      return end;
    },
    ui(name) { if (soundOn()) run((m, t) => m.ui(name, t)); },
    /** Raw access for the concert and the Desk: fn(mixer, t0). */
    run,
    /** Seating: one C major chord from every seated player; shadowed players are 12 dB down. */
    chord(players, shadowed = new Set()) {
      const dur = 2.4;
      run((m, t) => {
        m.stopAll();
        players.forEach((id, i) => {
          const inst = INSTRUMENTS[id]; const midi = near([60, 64, 67].flatMap((x) => [x - 24, x - 12, x, x + 12, x + 24]), inst.home);
          const level = shadowed.has(id) ? Math.max(1, 4 - 3) : 4;
          m.note(id, { midi, dur, level, at: t + 0.04 + i * 0.03, vel: 1 });
        });
      });
      return dur + 0.4;
    },
    /** P07 and P14: the soloist carries phrases A then B; the others hold chord tones. levels: { id: level }. */
    phrase(ph, levels, bpm = 112) {
      const tune = [...PHRASES.A, ...PHRASES.B.map(([s, b, mm]) => [s + 8, b, mm])];
      const sec = beatSec(bpm); const total = 16 * sec;
      const solo = INSTRUMENTS[ph.solo];
      const shiftSolo = solo.home >= 72 ? 12 : solo.home <= 48 ? -12 : 0;
      run((m, t) => {
        m.stopAll();
        for (const [s, b, midi] of tune) m.note(ph.solo, { midi: midi + shiftSolo, dur: b * sec * 0.92, level: levels[ph.solo], at: t + 0.04 + s * sec });
        ph.others.forEach((id, i) => {
          const inst = INSTRUMENTS[id];
          [0, 4, 8, 12].forEach((beat, k) => {
            const chordName = ['C', 'C', 'G', 'C'][k];
            const midi = id === 'timpani' ? (k === 2 ? 43 : 48) : chordTone(chordName, (i + k) % 3, inst.home);
            m.note(id, { midi, dur: 4 * sec * 0.96, level: levels[id], at: t + 0.04 + beat * sec });
          });
        });
      });
      return total + 0.2;
    },
    /** P08: phrase A in celesta at a music box's tempo (two bars). */
    box(bpm) { return api.voiceNotes('celesta', noteList(PHRASES.A, { bpm, gate: 0.85 }), { level: 4 }); },
    /** P08: the first beats of each box, one after another, in the order of the shelf. */
    row(bpms) {
      let t0 = 0; const parts = [];
      for (const bpm of bpms) { const sec = beatSec(bpm); parts.push({ at: t0, bpm }); t0 += 3.2 * sec + 0.25; }
      run((m, t) => { m.stopAll(); for (const { at, bpm } of parts) { const sec = beatSec(bpm); PHRASES.A.slice(0, 4).forEach(([s0, b, midi]) => { if (s0 * sec + at - at >= 0) m.note('celesta', { midi, dur: sec * 0.85, level: 4, at: t + 0.04 + at + s0 * sec }); }); } });
      return t0 + 0.4;
    },
    /** P09: phrase A in a mood's voice, at the dial settings. Loops once for a longer taste. */
    mood(voice, bpm, level) {
      const a = noteList([...PHRASES.A, ...PHRASES.A.map(([s, b, mm]) => [s + 8, b, mm])], { bpm, gate: 0.9 });
      const id = voice;
      const shift = INSTRUMENTS[id] && INSTRUMENTS[id].home < 69 ? 0 : 0;
      return api.voiceNotes(id, { list: a.list.map((n) => ({ ...n, midi: n.midi + shift })), end: a.end }, { level });
    },
    /** P10: a tick on every beat, strong beats louder, with a celesta note on strong beats. */
    ticks(strength, bpm = 100) {
      const sec = beatSec(bpm);
      run((m, t) => {
        m.stopAll();
        strength.forEach((s, i) => {
          const at = t + 0.05 + i * sec;
          m.ui(s === 3 ? 'accent' : 'tick', at);
          if (s === 3) m.note('celesta', { midi: 84, dur: 0.3, level: 4, at });
          else if (s === 2) m.note('celesta', { midi: 79, dur: 0.2, level: 2, at });
        });
      });
      return strength.length * sec + 0.3;
    },
    /** P11: a phrase in celesta. */
    form(letter, bpm = 100) { return api.voiceNotes('celesta', noteList(PHRASES[letter], { bpm, gate: 0.9 }), { level: 4 }); },
    formAll(letters, bpm = 100) {
      const notes = [];
      letters.forEach((l, i) => PHRASES[l] && PHRASES[l].forEach(([s, b, mm]) => notes.push([s + i * 8, b, mm])));
      return api.voiceNotes('celesta', noteList(notes, { bpm, gate: 0.9 }), { level: 4 });
    },
    /** P13: the five layers. `which` is a list of instrument ids. */
    layers(which, bpm = 100) {
      const sec = beatSec(bpm); let end = 0;
      run((m, t) => {
        m.stopAll();
        for (const id of which) for (const [s, b, midi] of LAYERS[id]) m.note(id, { midi, dur: b * sec * 0.95, level: 4, at: t + 0.04 + s * sec });
      });
      for (const id of which) for (const [s, b] of LAYERS[id]) end = Math.max(end, (s + b) * sec);
      return end + 0.2;
    },
    /** P13: the five layers; `which` may hold instrument ids from the layer table. */
    /** P15 and the live finale. Plays bars [from..to] with the ting in `ting` (0 = none). scale 0..1 level lift. */
    finale(ting, { from = 1, to = 16, tail = 4 } = {}) {
      const plan = finalePlan(ting);
      const sec = beatSec(FINALE.bpm); const t0 = (from - 1) * 4 * sec;
      run((m, t) => {
        m.stopAll();
        for (const n of plan) {
          if (n.bar < from || n.bar > to) continue;
          m.note(n.id, { midi: n.midi, dur: n.dur, level: n.level, at: t + 0.06 + n.at - t0 });
        }
      });
      return (to - from + 1) * 4 * sec + (to >= 16 ? tail : 0.6);
    },
    /** Desk. */
    deskPiece(piece, { rows }) {
      const bpm = deskBpm(piece.tempo); const sec = beatSec(bpm);
      const id = piece.inst;
      const home = id === 'celesta' ? 72 : INSTRUMENTS[id].home;
      run((m, t) => {
        m.stopAll();
        piece.notes.forEach((n, i) => {
          if (n < 0) return;
          m.note(id, { midi: home + rows[n], dur: sec * 0.92, level: piece.dyn, at: t + 0.06 + i * sec });
        });
        if (piece.pad) {
          const lvl = Math.max(1, piece.dyn - 2);
          for (const mm of [48, 55]) m.note('cello', { midi: mm, dur: piece.notes.length * sec, level: lvl, at: t + 0.06 });
        }
      });
      return piece.notes.length * sec + 0.4;
    },
  };
  return api;
}

export const deskBpm = (tempoIndex) => DETENT_BPM[TEMPO[Math.max(0, Math.min(7, tempoIndex))].word];
export const DESK_ROWS = [0, 2, 4, 7, 9]; // C D E G A above the voice's home note

// ---- the finale as a list of notes, one per sound ------------------------------------------
const sectionOf = (bar) => FINALE.sections.find((s) => bar >= s.bars[0] && bar <= s.bars[1]);

/** Chord name for bar and half (0 or 1). Bar 15 is C, bar 16 has none. */
export function chordAt(bar, half) {
  if (bar >= 15) return bar === 15 ? 'C' : null;
  const sec = sectionOf(bar);
  return PHRASE_CHORDS[sec.phrase][bar - sec.bars[0]][half];
}

let cached = new Map();
export function finalePlan(ting) {
  if (cached.has(ting)) return cached.get(ting);
  const sec = beatSec(FINALE.bpm);
  const out = [];
  const add = (bar, beat, id, midi, beats, level) => {
    out.push({ bar, id, midi, level, at: ((bar - 1) * 4 + beat) * sec, dur: beats * sec * 0.96 });
  };
  FINALE.bars.forEach((b, i) => {
    const bar = i + 1; const has = (id) => b.levels[id] != null;
    if (bar === 15) {
      const chord = 'C';
      if (has('violin')) add(bar, 0, 'violin', chordTone(chord, 1, 76), 3.7, b.levels.violin);
      if (has('cello')) add(bar, 0, 'cello', chordTone(chord, 0, 48), 3.7, b.levels.cello);
      if (has('harp')) [0, 1, 2].forEach((k) => add(bar, k * 0.25, 'harp', chordTone(chord, k, 60 + k * 4), 3, b.levels.harp));
      if (has('flute')) add(bar, 0, 'flute', chordTone(chord, 2, 79), 3.7, b.levels.flute);
      return;
    }
    if (bar === 16) return;
    for (const half of [0, 1]) {
      const chord = chordAt(bar, half); const beat0 = half * 2;
      if (has('cello')) add(bar, beat0, 'cello', chordTone(chord, 0, 48), 2, b.levels.cello);
      if (has('clarinet')) add(bar, beat0, 'clarinet', chordTone(chord, 1, 67), 2, b.levels.clarinet);
      if (has('horn') && bar >= 10) add(bar, beat0, 'horn', chordTone(chord, 2, 55), 2, b.levels.horn);
      if (has('harp')) for (let k = 0; k < 4; k++) add(bar, beat0 + k * 0.5, 'harp', chordTone(chord, [0, 1, 2, 1][k], 60 + [0, 4, 7, 12][k]), 0.5, b.levels.harp);
      if (has('violin') && bar > 4) add(bar, beat0, 'violin', chordTone(chord, 1 + half, 72), 2, b.levels.violin);
      if (has('flute') && bar >= 9 && bar <= 14) add(bar, beat0, 'flute', chordTone(chord, 2, 79), 2, b.levels.flute);
    }
    if (has('timpani')) {
      const root = chordTone(chordAt(bar, 0), 0, 48);
      add(bar, 0, 'timpani', root, 2, b.levels.timpani);
      if (bar !== 14) add(bar, 2, 'timpani', chordTone(chordAt(bar, 1), 0, 48), 2, b.levels.timpani);
    }
  });
  // the tune
  for (const s of FINALE.sections) {
    for (const [st, beats, midi] of PHRASES[s.phrase]) {
      const bar = s.bars[0] + Math.floor(st / 4); const beat = st % 4;
      const lv = FINALE.bars[bar - 1].levels;
      if (lv[s.tune] == null) continue;
      add(bar, beat, s.tune, midi + s.shift, beats, lv[s.tune]);
    }
  }
  if (ting) add(ting, 0, 'triangle', 96, 4, 5);
  out.sort((a, b) => a.at - b.at);
  cached.set(ting, out);
  return out;
}
