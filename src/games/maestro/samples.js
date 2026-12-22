import { withMix } from '../../sound.js';

/** Short browser-made voices for the hall. Not the concert recordings. */

function tone(ctx, master, { freq, type, start, dur, peak, slide, filter, noise }) {
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slide), start + dur);
  let node = osc;
  if (filter) {
    const biquad = ctx.createBiquadFilter();
    biquad.type = filter.type;
    biquad.frequency.setValueAtTime(filter.freq, start);
    if (filter.q) biquad.Q.value = filter.q;
    node.connect(biquad);
    node = biquad;
  }
  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(peak, start + 0.03);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  node.connect(amp);
  amp.connect(master);
  osc.start(start);
  osc.stop(start + dur + 0.02);
  active.push(osc);
  if (!noise) return;
  const src = ctx.createBufferSource();
  src.buffer = noiseBed(ctx, dur);
  const nAmp = ctx.createGain();
  const nFilter = ctx.createBiquadFilter();
  nFilter.type = 'bandpass';
  nFilter.frequency.value = noise.freq;
  nAmp.gain.setValueAtTime(noise.peak, start);
  nAmp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  src.connect(nFilter);
  nFilter.connect(nAmp);
  nAmp.connect(master);
  src.start(start);
  src.stop(start + dur);
  active.push(src);
}

let active = [];
const beds = new WeakMap();

/** One noise bed per mixer, reused so a tap does not build a fresh buffer. */
function noiseBed(ctx, dur) {
  const rate = ctx.sampleRate || 44100;
  const need = Math.max(1, Math.floor(rate * Math.max(dur, 1.2)));
  let bed = beds.get(ctx);
  if (!bed || bed.length < need) {
    bed = ctx.createBuffer(1, need, rate);
    const data = bed.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    beds.set(ctx, bed);
  }
  return bed;
}

export function stopSample() {
  for (const node of active) {
    try {
      node.stop();
    } catch {
      // Already finished.
    }
  }
  active = [];
}

const VOICES = {
  violin(ctx, master, start) {
    tone(ctx, master, { freq: 660, type: 'sawtooth', start, dur: 1.15, peak: 0.045, slide: 784, filter: { type: 'bandpass', freq: 1400, q: 0.8 } });
    tone(ctx, master, { freq: 990, type: 'triangle', start, dur: 1.05, peak: 0.02, filter: { type: 'lowpass', freq: 2200 } });
  },
  cello(ctx, master, start) {
    tone(ctx, master, { freq: 196, type: 'sawtooth', start, dur: 1.35, peak: 0.05, slide: 165, filter: { type: 'lowpass', freq: 700, q: 0.6 } });
  },
  flute(ctx, master, start) {
    tone(ctx, master, {
      freq: 784, type: 'sine', start, dur: 1.2, peak: 0.05, slide: 880,
      noise: { freq: 1800, peak: 0.012 },
    });
  },
  clarinet(ctx, master, start) {
    tone(ctx, master, { freq: 440, type: 'square', start, dur: 1.15, peak: 0.03, filter: { type: 'lowpass', freq: 1400, q: 0.5 } });
  },
  horn(ctx, master, start) {
    tone(ctx, master, { freq: 311, type: 'sawtooth', start, dur: 1.3, peak: 0.04, slide: 294, filter: { type: 'lowpass', freq: 900, q: 0.7 } });
  },
  timpani(ctx, master, start) {
    tone(ctx, master, {
      freq: 130, type: 'sine', start, dur: 1.1, peak: 0.08, slide: 70,
      noise: { freq: 180, peak: 0.04 },
    });
  },
  piano(ctx, master, start) {
    for (const [freq, peak] of [[262, 0.05], [330, 0.035], [392, 0.028]]) {
      tone(ctx, master, { freq, type: 'sine', start, dur: 1.25, peak });
    }
  },
  harp(ctx, master, start) {
    [523, 659, 784, 1046].forEach((freq, index) => {
      tone(ctx, master, { freq, type: 'sine', start: start + index * 0.14, dur: 0.7, peak: 0.04 });
    });
  },
};

export function playSample(audio, id) {
  const voice = VOICES[id];
  if (!voice) return;
  withMix(audio, (ctx, master, time) => {
    if (ctx.state && ctx.state !== 'running') return;
    stopSample();
    voice(ctx, master, time + 0.02);
  });
}
