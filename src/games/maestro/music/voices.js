// The ten voices and the celesta, made of oscillators and noise. Each is a recipe from DESIGN.md
// section 7.2; the ear puzzles are fair only if the voices are, and scripts/voice-check.mjs measures them.
// Everything is built on the context the shared mixer hands out and ends by itself.
import { INSTRUMENTS } from './theory.js';
import { mulberry32 } from './rng.js';

export const PEAK = 0.5;
/** A fixed lift so a quiet mark is still audible on an iPad; one dynamic step is still 4 dB. */
export const MAKEUP_DB = 9;

export const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);
/** level (1..6) and the voice's carry to a gain. -32 dB at pp, 4 dB a step, carry counts as steps. */
export function levelGain(level, carry = 0) {
  const db = -32 + 4 * (level - 1) + 4 * carry;
  return PEAK * 10 ** ((db + MAKEUP_DB) / 20);
}
export const levelDb = (level, carry = 0) => -32 + 4 * (level - 1) + 4 * carry;

const noiseBeds = new WeakMap();
function noiseBed(ctx) {
  let b = noiseBeds.get(ctx);
  if (!b) {
    const rnd = mulberry32(7);
    b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 1.2), ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1;
    noiseBeds.set(ctx, b);
  }
  return b;
}

// small builders -----------------------------------------------------------------------------
function osc(ctx, type, freq, t, stop, detune = 0) {
  const o = ctx.createOscillator();
  o.type = type; o.frequency.value = freq; o.detune.value = detune;
  o.start(t); o.stop(stop);
  return o;
}
function gain(ctx, v = 1) { const g = ctx.createGain(); g.gain.value = v; return g; }
function filt(ctx, type, f, q = 0.7, g = 0) {
  const n = ctx.createBiquadFilter();
  n.type = type; n.frequency.value = f; n.Q.value = q; n.gain.value = g;
  return n;
}
function chain(...nodes) { for (let i = 0; i < nodes.length - 1; i++) nodes[i].connect(nodes[i + 1]); return [nodes[0], nodes[nodes.length - 1]]; }
/** Attack, hold to the end of the note, release. The release ends the stop time. */
function sustain(g, t, dur, peak, a, r) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + a);
  g.gain.setValueAtTime(peak, t + Math.max(a, dur));
  g.gain.linearRampToValueAtTime(0.0001, t + Math.max(a, dur) + r);
  return t + Math.max(a, dur) + r + 0.02;
}
function vibrato(ctx, oscs, t, rate, cents, delay, fade, stop) {
  const lfo = osc(ctx, 'sine', rate, t, stop);
  const depth = gain(ctx, 0);
  depth.gain.setValueAtTime(0, t + delay);
  depth.gain.linearRampToValueAtTime(cents, t + delay + fade);
  lfo.connect(depth);
  for (const o of oscs) depth.connect(o.detune);
}
function burst(ctx, out, t, len, type, f, q, peak) {
  const s = ctx.createBufferSource();
  s.buffer = noiseBed(ctx);
  const fl = filt(ctx, type, f, q);
  const g = gain(ctx, 0);
  g.gain.setValueAtTime(peak, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  s.connect(fl); fl.connect(g); g.connect(out);
  s.start(t, 0.1); s.stop(t + len + 0.02);
}
/** Breath: band-passed noise that rises over the attack and holds. */
function breath(ctx, out, t, dur, f, q, peak, attack) {
  const s = ctx.createBufferSource();
  s.buffer = noiseBed(ctx); s.loop = true;
  const fl = filt(ctx, 'bandpass', f, q);
  const g = gain(ctx, 0);
  const stop = sustain(g, t, dur, peak, attack, 0.12);
  s.connect(fl); fl.connect(g); g.connect(out);
  s.start(t); s.stop(stop);
}
function partial(ctx, out, t, f, amp, decay, stop, type = 'sine') {
  const o = osc(ctx, type, f, t, stop);
  const g = gain(ctx, 0);
  g.gain.setValueAtTime(amp, t);
  g.gain.setTargetAtTime(0.0001, t, decay / 4);
  o.connect(g); g.connect(out);
  return o;
}

// the voices ---------------------------------------------------------------------------------
// Each: (ctx, out, t, { f, dur, level }) -> stop time. `out` is the note's own gain node.
export const VOICES = {
  violin(ctx, out, t, { f, dur, level }) {
    const stop = t + dur + 0.4;
    const a = osc(ctx, 'sawtooth', f, t, stop, -9); const b = osc(ctx, 'sawtooth', f, t, stop, 9);
    const g = gain(ctx, 0); const end = sustain(g, t, dur, 0.22, 0.1, 0.18);
    const [head] = chain(gain(ctx, 1), filt(ctx, 'peaking', 650, 0.8, 5), filt(ctx, 'peaking', 1800, 0.8, 3), filt(ctx, 'lowpass', 1800 + 500 * level, 0.7), g, out);
    const bg = gain(ctx, 0.2); a.connect(head); b.connect(bg); bg.connect(head); // the second string is quieter, so the pair thickens the sound without beating
    vibrato(ctx, [a, b], t, 5.5, 4, 0.16, 0.3, stop);
    burst(ctx, out, t, 0.06, 'bandpass', 4000, 1.5, 0.02);
    return end;
  },
  cello(ctx, out, t, { f, dur, level }) {
    const stop = t + dur + 0.5;
    const a = osc(ctx, 'sawtooth', f, t, stop, -24); const b = osc(ctx, 'sawtooth', f, t, stop, 24);
    const g = gain(ctx, 0); const end = sustain(g, t, dur, 0.24, 0.15, 0.22);
    const [head] = chain(gain(ctx, 1), filt(ctx, 'lowpass', 520 + 130 * level, 0.8), filt(ctx, 'peaking', 220, 0.6, 4), g, out);
    const bg = gain(ctx, 0.2); a.connect(head); b.connect(bg); bg.connect(head);
    vibrato(ctx, [a, b], t, 4.8, 4, 0.22, 0.3, stop);
    return end;
  },
  harp(ctx, out, t, { f, dur, midi }) {
    const R = [1, 2, 3, 4, 5.02]; const A = [1, 0.8, 0.6, 0.42, 0.28]; const D = [1.8, 1.3, 0.9, 0.6, 0.4];
    const k = Math.max(0.35, 1 - (midi - 60) / 80);
    const mix = gain(ctx, 0.3);
    const stop = t + 2.2;
    if (dur < 0.4) { mix.gain.setValueAtTime(0.3, t + dur); mix.gain.linearRampToValueAtTime(0.0001, t + dur + 0.15); }
    mix.connect(out);
    R.forEach((r, i) => partial(ctx, mix, t, f * r, A[i], D[i] * k, stop));
    burst(ctx, out, t, 0.012, 'highpass', 2000, 0.7, 0.08);
    return Math.min(stop, dur < 0.4 ? t + dur + 0.2 : stop);
  },
  flute(ctx, out, t, { f, dur }) {
    const stop = t + dur + 0.4;
    const o1 = osc(ctx, 'sine', f, t, stop); const o2 = osc(ctx, 'sine', f * 2, t, stop); const o3 = osc(ctx, 'sine', f * 3, t, stop);
    const m2 = gain(ctx, 0.12); const m3 = gain(ctx, 0.05);
    const g = gain(ctx, 0); const end = sustain(g, t, dur, 0.42, 0.09, 0.14);
    const lp = filt(ctx, 'lowpass', 2600);
    o1.connect(lp); o2.connect(m2); m2.connect(lp); o3.connect(m3); m3.connect(lp);
    chain(lp, g, out);
    vibrato(ctx, [o1, o2, o3], t, 5, 6, 0.25, 0.3, stop);
    breath(ctx, out, t, dur, 2200, 0.8, 0.012, 0.09);
    return end;
  },
  clarinet(ctx, out, t, { f, dur, level }) {
    const stop = t + dur + 0.4;
    const n = 6; const re = new Float32Array(2 * n + 2); const im = new Float32Array(2 * n + 2);
    for (let h = 1; h <= 11; h += 2) im[h] = 1 / h;
    const o = ctx.createOscillator();
    o.setPeriodicWave(ctx.createPeriodicWave(re, im)); o.frequency.value = f; o.start(t); o.stop(stop);
    const g = gain(ctx, 0); const end = sustain(g, t, dur, 0.5, 0.045, 0.12);
    chain(o, filt(ctx, 'lowpass', 1300 + 250 * level, 0.7), g, out);
    breath(ctx, out, t, dur, 2500, 0.7, 0.01, 0.045);
    return end;
  },
  horn(ctx, out, t, { f, dur, level }) {
    const stop = t + dur + 0.5;
    const s = osc(ctx, 'sawtooth', f, t, stop); const sine = osc(ctx, 'sine', f, t, stop);
    const lp = filt(ctx, 'lowpass', 400, 0.8);
    lp.frequency.setValueAtTime(400, t); lp.frequency.linearRampToValueAtTime(700 + 300 * level, t + 0.15);
    const g = gain(ctx, 0); const end = sustain(g, t, dur, 0.26, 0.14, 0.25);
    const m = gain(ctx, 0.3);
    s.connect(lp); lp.connect(g); sine.connect(m); m.connect(g); g.connect(out);
    return end;
  },
  trumpet(ctx, out, t, { f, dur, level }) {
    const stop = t + dur + 0.4;
    const s = osc(ctx, 'sawtooth', f, t, stop); const q = osc(ctx, 'square', f, t, stop);
    s.detune.setValueAtTime(-30, t); s.detune.linearRampToValueAtTime(0, t + 0.05);
    q.detune.setValueAtTime(-30, t); q.detune.linearRampToValueAtTime(0, t + 0.05);
    const mq = gain(ctx, 0.3);
    const lp = filt(ctx, 'lowpass', 900, 0.8);
    lp.frequency.setValueAtTime(900, t); lp.frequency.linearRampToValueAtTime(3200 + 400 * level, t + 0.06);
    const g = gain(ctx, 0); const end = sustain(g, t, dur, 0.2, 0.04, 0.12);
    const j = gain(ctx, 1);
    s.connect(j); q.connect(mq); mq.connect(j);
    chain(j, lp, filt(ctx, 'peaking', 1200, 1, 5), g, out);
    return end;
  },
  timpani(ctx, out, t, { f }) {
    const stop = t + 3.2;
    const o = osc(ctx, 'sine', f * 1.35, t, stop);
    o.frequency.setValueAtTime(f * 1.35, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.09);
    const g = gain(ctx, 0.9); g.gain.setValueAtTime(0.9, t); g.gain.setTargetAtTime(0.0001, t + 0.02, 0.8);
    o.connect(g); g.connect(out);
    partial(ctx, out, t, f * 1.5, 0.7, 1.6, t + 1.6);
    partial(ctx, out, t, f * 2.2, 0.4, 1.0, t + 1.2);
    burst(ctx, out, t, 0.03, 'bandpass', 220, 1.2, 0.7);
    return t + 2.4;
  },
  piano(ctx, out, t, { f, dur, midi }) {
    const A = [1, 0.62, 0.4, 0.28, 0.18, 0.12, 0.08, 0.05];
    const B = 0.0004 * (midi - 21) / 87;
    const base = 1.6 - 0.6 * (midi - 21) / 87;
    const mix = gain(ctx, 0.5);
    const hold = Math.max(0.3, Math.min(dur, 3));
    mix.gain.setValueAtTime(0.5, t + hold); mix.gain.linearRampToValueAtTime(0.0001, t + hold + 0.25);
    mix.connect(out);
    for (let n = 1; n <= 8; n++) partial(ctx, mix, t, n * f * Math.sqrt(1 + B * n * n), A[n - 1], base / (1 + 0.45 * n) * 7, t + hold + 0.3);
    burst(ctx, out, t, 0.004, 'bandpass', 3000, 1, 0.06);
    return t + hold + 0.3;
  },
  triangle(ctx, out, t) {
    const R = [1, 2.76, 5.4, 8.93, 13.34]; const A = [1, 0.7, 0.5, 0.35, 0.2]; const D = [3.6, 2.6, 1.8, 1.2, 0.8];
    const mix = gain(ctx, 0.22); mix.connect(out);
    R.forEach((r, i) => partial(ctx, mix, t, 1250 * r, A[i], D[i] * 2.2, t + 3.8));
    burst(ctx, out, t, 0.005, 'highpass', 6000, 0.7, 0.1);
    return t + 3.7;
  },
  celesta(ctx, out, t, { f }) {
    const R = [1, 2.01, 3.99]; const A = [1, 0.25, 0.12]; const D = [1.1, 0.5, 0.25];
    const mix = gain(ctx, 0.5); mix.connect(out);
    R.forEach((r, i) => partial(ctx, mix, t, f * r, A[i], D[i], t + 1.4));
    return t + 1.2;
  },
};
/** Each voice is normalised so that all eleven peak within 4 dB of each other at level 4 (scripts/voice-check.mjs prints the table). */
export const TRIM = { violin: 1.053, cello: 1.41, harp: 0.733, flute: 1.22, clarinet: 0.89, horn: 1.67, trumpet: 1.26, timpani: 0.281, piano: 0.51, triangle: 0.89, celesta: 0.95 };
export const VOICE_IDS = [...Object.keys(INSTRUMENTS), 'celesta'];

// the mixer ---------------------------------------------------------------------------------
const mixers = new WeakMap();

/** One bus per context: voices -> bus -> compressor -> dest. Narration ducks the bus. */
export function mixerFor(ctx, dest) {
  const have = mixers.get(ctx);
  if (have && have.dest === dest) return have;
  const bus = ctx.createGain(); bus.gain.value = 0.9;
  const hand = ctx.createGain(); hand.gain.value = 1; // the conductor's hand: the whole orchestra's level
  // A soft limiter, not a compressor: the first design's DynamicsCompressor (-18 dB, ratio 3) softened every onset by
  // about 80 ms, hiding the very attack the ear puzzles depend on. tanh is transparent at the levels we use and only
  // rounds the rare peak when the whole orchestra is at ff.
  const comp = ctx.createWaveShaper();
  const curve = new Float32Array(2048);
  for (let i = 0; i < curve.length; i++) { const x = (i / (curve.length - 1)) * 2 - 1; curve[i] = Math.tanh(1.5 * x) / Math.tanh(1.5); }
  comp.curve = curve;
  bus.connect(hand); hand.connect(comp); comp.connect(dest);
  const live = new Set();
  const m = {
    ctx, dest, bus, comp, hand,
    /** A sound the recording player or anything else can share. */
    input: bus,
    /**
     * One note. `at` is a context time. Returns the time it ends.
     * opts: { midi, dur (seconds), level 1..6, vel }
     */
    note(id, { midi = INSTRUMENTS[id]?.home ?? 72, dur = 1, level = 4, at = ctx.currentTime, vel = 1, carry } = {}) {
      const make = VOICES[id];
      if (!make) return at;
      const inst = INSTRUMENTS[id];
      const out = ctx.createGain();
      out.gain.value = levelGain(level, carry ?? inst?.carry ?? 0) * vel * (TRIM[id] ?? 1);
      out.connect(bus);
      const rec = { out, end: at };
      try {
        rec.end = make(ctx, out, at, { f: hz(id === 'triangle' ? 96 : midi), dur: Math.max(0.05, dur), level, midi: id === 'triangle' ? 96 : midi }) || at + dur;
      } catch { rec.end = at; }
      live.add(rec);
      setTimeout(() => { try { out.disconnect(); } catch {} live.delete(rec); }, Math.max(0, (rec.end - ctx.currentTime) * 1000) + 400);
      return rec.end;
    },
    /** All voices fade out in 30 ms. */
    stopAll() {
      const t = ctx.currentTime;
      for (const rec of live) {
        try { rec.out.gain.cancelScheduledValues(t); rec.out.gain.setValueAtTime(rec.out.gain.value, t); rec.out.gain.linearRampToValueAtTime(0, t + 0.03); } catch {}
      }
    },
    duck(on) {
      const t = ctx.currentTime;
      bus.gain.cancelScheduledValues(t);
      bus.gain.setValueAtTime(bus.gain.value, t);
      bus.gain.linearRampToValueAtTime(on ? 0.45 : 0.9, t + (on ? 0.15 : 0.4));
    },
    ui(name, at = ctx.currentTime) {
      const g = gain(ctx, 1); g.connect(bus);
      const sines = (list, len, peak) => list.forEach((f) => {
        const o = osc(ctx, 'sine', f, at, at + len + 0.05); const e = gain(ctx, 0);
        e.gain.setValueAtTime(peak, at); e.gain.exponentialRampToValueAtTime(0.0001, at + len);
        o.connect(e); e.connect(g);
      });
      if (name === 'pick') burst(ctx, g, at, 0.18, 'bandpass', 1200, 1, 0.02);
      else if (name === 'place') sines([2100, 3400], 0.06, 0.03);
      else if (name === 'chime') { m.note('celesta', { midi: 84, dur: 0.4, level: 3, at }); m.note('celesta', { midi: 88, dur: 0.5, level: 3, at: at + 0.09 }); }
      else if (name === 'tock') { const o = osc(ctx, 'sine', 220, at, at + 0.1); o.frequency.exponentialRampToValueAtTime(140, at + 0.07); const e = gain(ctx, 0.05); e.gain.setValueAtTime(0.05, at); e.gain.exponentialRampToValueAtTime(0.0001, at + 0.09); o.connect(e); e.connect(g); }
      else if (name === 'tick') burst(ctx, g, at, 0.025, 'highpass', 2500, 0.7, 0.05);
      else if (name === 'accent') sines([880], 0.04, 0.04);
      else if (name === 'page') { const s = ctx.createBufferSource(); s.buffer = noiseBed(ctx); const fl = filt(ctx, 'bandpass', 800, 1); fl.frequency.setValueAtTime(800, at); fl.frequency.linearRampToValueAtTime(2500, at + 0.3); const e = gain(ctx, 0.02); e.gain.setValueAtTime(0.0001, at); e.gain.linearRampToValueAtTime(0.02, at + 0.1); e.gain.linearRampToValueAtTime(0.0001, at + 0.3); s.connect(fl); fl.connect(e); e.connect(g); s.start(at); s.stop(at + 0.32); }
      setTimeout(() => { try { g.disconnect(); } catch {} }, 1200);
    },
  };
  mixers.set(ctx, m);
  return m;
}
