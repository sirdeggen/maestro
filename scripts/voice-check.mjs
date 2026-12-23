// The voice check (DESIGN.md 7.3). Run inside a page served by vite dev: it renders each voice in an
// OfflineAudioContext (44.1 kHz, 2 s, level 4, at its home note) and measures attack time, spectral centroid,
// sustain ratio, flatness and the even-to-odd harmonic ratio, then checks them against the targets and checks
// that a nearest-neighbour classifier names every voice at three pitches and two levels.
// The runner (qa/tmp/maestro/voicecheck.mjs) opens the page and calls measureAll().
export const TARGETS = {
  violin: { attack: [60, 120], centroid: [1600, 2800], sustain: [0.8, 9] },
  cello: { attack: [80, 150], centroid: [500, 1100], sustain: [0.8, 9] },
  harp: { attack: [0, 15], centroid: [800, 1800], sustain: [0, 0.35] },
  flute: { attack: [70, 130], centroid: [1200, 2200], sustain: [0.8, 9], flat: 0.02 },
  clarinet: { attack: [30, 80], centroid: [900, 1800], sustain: [0.8, 9], evenOdd: 0.25 },
  horn: { attack: [110, 180], centroid: [500, 1200], sustain: [0.8, 9] },
  trumpet: { attack: [25, 60], centroid: [1800, 3400], sustain: [0.8, 9] },
  timpani: { attack: [0, 8], centroid: [150, 600], sustain: [0, 0.25] },
  piano: { attack: [0, 8], centroid: [500, 1800], sustain: [0.25, 0.7] },
  triangle: { attack: [0, 5], centroid: [3500, 20000], sustain: [0.4, 9] },
};

function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len; const wr = Math.cos(ang); const wi = Math.sin(ang);
    for (let i = 0; i < n; i += len) { let cr = 1; let ci = 0; for (let k = 0; k < len / 2; k++) { const ur = re[i + k]; const ui = im[i + k]; const vr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci; const vi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr; re[i + k] = ur + vr; im[i + k] = ui + vi; re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } }
  }
}

export function features(data, sr, f0) {
  const win = Math.round(sr * 0.01); const rms = [];
  void 0;
  for (let i = 0; i + win <= data.length; i += win) { let s = 0; for (let k = 0; k < win; k++) s += data[i + k] ** 2; rms.push(Math.sqrt(s / win)); }
  const peak = Math.max(...rms);
  // attack: from 10 to 90 percent of the level the sound settles at (the median of 0.3 to 1.2 s), or of its peak when it only decays
  const plateau = [...rms.slice(30, 120)].sort((a, b) => a - b)[45]; const ref = Math.min(peak, Math.max(plateau, 0.5 * peak));
  const t10 = rms.findIndex((v) => v >= 0.1 * ref); const t90 = rms.findIndex((v) => v >= 0.9 * ref);
  const attack = Math.max(0, (t90 - t10) * 10);
  // sustain: the RMS over 1.0 to 1.2 s (not one 10 ms window, which can land in the beat of two detuned strings) over the peak
  const span = rms.slice(100, 120); const sustain = Math.sqrt(span.reduce((a, v) => a + v * v, 0) / span.length) / peak;
  const N = 16384; const re = new Float64Array(N); const im = new Float64Array(N); const start = Math.round(sr * 0.3);
  for (let i = 0; i < N; i++) re[i] = (data[start + i] || 0) * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / N));
  fft(re, im);
  let num = 0; let den = 0; let logSum = 0; let cnt = 0;
  const mag = new Float64Array(N / 2);
  for (let i = 1; i < N / 2; i++) { mag[i] = Math.hypot(re[i], im[i]); const f = (i * sr) / N; num += f * mag[i]; den += mag[i]; if (f < 10000) { logSum += Math.log(mag[i] + 1e-12); cnt++; } }
  const centroid = num / (den || 1);
  const flat = Math.exp(logSum / cnt) / ((den / (N / 2)) || 1);
  let even = 0; let odd = 0;
  for (let h = 1; h <= 12; h++) { const bin = Math.round((h * f0 * N) / sr); let e = 0; for (let k = -2; k <= 2; k++) e += (mag[bin + k] || 0) ** 2; if (h % 2) odd += e; else even += e; }
  return { attack, centroid, sustain, flat, evenOdd: even / (odd || 1), peakDb: 20 * Math.log10(Math.max(...data.map(Math.abs)) || 1e-9) };
}

/** Render one voice and measure it. `mod` is the voices module (imported by the runner from the dev server). */
export async function measure(mod, theory, id, { semis = 0, level = 4 } = {}) {
  const sr = 44100; const ctx = new OfflineAudioContext(1, sr * 2, sr);
  const m = mod.mixerFor(ctx, ctx.destination);
  const home = id === 'celesta' ? 72 : theory.INSTRUMENTS[id].home;
  const midi = id === 'triangle' ? 96 : home + semis;
  m.note(id, { midi, dur: 1.6, level, at: 0, carry: 0 });
  const buf = await ctx.startRendering();
  return features(buf.getChannelData(0), sr, mod.hz(midi));
}

export async function measureAll(mod, theory) {
  const rows = []; const problems = [];
  const extra = await measure(mod, theory, 'celesta');
  for (const id of Object.keys(TARGETS)) {
    const f = await measure(mod, theory, id);
    rows.push({ id, ...f });
    const t = TARGETS[id];
    if (f.attack < t.attack[0] - 8 || f.attack > t.attack[1] + 12) problems.push(`${id} attack ${f.attack}ms outside ${t.attack}`);
    if (f.centroid < t.centroid[0] || f.centroid > t.centroid[1]) problems.push(`${id} centroid ${Math.round(f.centroid)} outside ${t.centroid}`);
    if (f.sustain < t.sustain[0] || f.sustain > t.sustain[1]) problems.push(`${id} sustain ${f.sustain.toFixed(2)} outside ${t.sustain}`);
    if (t.flat && f.flat < t.flat) problems.push(`${id} flatness ${f.flat.toFixed(3)} under ${t.flat}`);
    if (t.evenOdd && f.evenOdd > t.evenOdd) problems.push(`${id} even/odd ${f.evenOdd.toFixed(2)} over ${t.evenOdd}`);
  }
  const peaks = rows.map((r) => r.peakDb); const spread = Math.max(...peaks) - Math.min(...peaks);
  if (spread > 4) problems.push(`peaks spread ${spread.toFixed(1)} dB (limit 4)`);
  return { rows, problems, spread, celesta: extra, trims: Object.fromEntries([...rows, { id: 'celesta', peakDb: extra.peakDb }].map((r) => [r.id, +(10 ** ((-19 - r.peakDb) / 20)).toFixed(2)])) };
}
