// The ambient bed (section 7.6): the hall tone, and weather in story scenes. Off with the Sound switch.
import { withMix } from '../../../sound.js';
import { mixerFor } from './voices.js';
import { mulberry32 } from './rng.js';

export function createAmbient(audio) {
  let timer = 0; let nodes = []; let kind = null; let alive = true;
  const rnd = mulberry32(11);

  function stopNodes(fade = 0.6) {
    for (const n of nodes) {
      try { n.g.gain.cancelScheduledValues(0); n.g.gain.setTargetAtTime(0, n.ctx.currentTime, fade / 3); n.src.stop(n.ctx.currentTime + fade + 0.2); } catch {}
    }
    nodes = [];
  }
  function noiseBuf(ctx) {
    const b = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate); const d = b.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) { const w = rnd() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
    return b;
  }
  function loopNoise(ctx, dest, type, f, q, db, tremolo = 0) {
    const src = ctx.createBufferSource(); src.buffer = noiseBuf(ctx); src.loop = true;
    const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    const g = ctx.createGain(); g.gain.value = 0.0001;
    src.connect(fl); fl.connect(g); g.connect(dest);
    g.gain.setTargetAtTime(10 ** (db / 20), ctx.currentTime, 0.8);
    if (tremolo) {
      const l = ctx.createOscillator(); l.frequency.value = tremolo; const lg = ctx.createGain(); lg.gain.value = 10 ** (db / 20) * 0.25;
      l.connect(lg); lg.connect(g.gain); l.start();
    }
    src.start();
    nodes.push({ ctx, g, src });
  }
  function oboe(ctx, dest) {
    const t = ctx.currentTime + 0.05;
    for (const f of [440, 440.8]) {
      const o = ctx.createOscillator(); o.frequency.value = f; const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(10 ** (-42 / 20) * 0.7, t + 0.6); g.gain.setValueAtTime(10 ** (-42 / 20) * 0.7, t + 1.9); g.gain.linearRampToValueAtTime(0.0001, t + 2.5);
      o.connect(g); g.connect(dest); o.start(t); o.stop(t + 2.6);
    }
  }
  function schedule(ctx, dest) {
    clearTimeout(timer);
    timer = setTimeout(() => { if (alive && kind) { withMix(audio, (c, d) => oboe(c, mixerFor(c, d).bus)); schedule(ctx, dest); } }, (25 + rnd() * 15) * 1000);
  }
  const api = {
    /** 'hall' | 'rain' | 'storm' | null */
    set(next, weather = null) {
      const key = next ? `${next}:${weather}` : null;
      if (key === kind) return;
      kind = key;
      stopNodes();
      clearTimeout(timer);
      if (!next) return;
      withMix(audio, (ctx, dest) => {
        if (kind !== key) return;
        const bus = mixerFor(ctx, dest).bus;
        loopNoise(ctx, bus, 'lowpass', 400, 0.7, -44, 0.07);
        if (weather === 'rain') loopNoise(ctx, bus, 'bandpass', 5000, 0.6, -46, 0.3);
        if (weather === 'storm') loopNoise(ctx, bus, 'bandpass', 4200, 0.5, -44, 0.2);
        schedule(ctx, bus);
      });
    },
    /** One thunder swell (the Fifth). */
    thunder() {
      withMix(audio, (ctx, dest) => {
        const bus = mixerFor(ctx, dest).bus; const t = ctx.currentTime;
        const src = ctx.createBufferSource(); src.buffer = noiseBuf(ctx);
        const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 120;
        const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(10 ** (-34 / 20), t + 0.9); g.gain.linearRampToValueAtTime(0.0001, t + 2.5);
        src.connect(fl); fl.connect(g); g.connect(bus); src.start(t); src.stop(t + 2.6);
      });
    },
    destroy() { alive = false; clearTimeout(timer); stopNodes(0.2); },
  };
  return api;
}
