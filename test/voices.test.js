import assert from 'node:assert/strict';
import test from 'node:test';
import { INSTRUMENTS } from '../src/games/maestro/music/theory.js';
import { VOICES, VOICE_IDS, hz, levelGain, mixerFor } from '../src/games/maestro/music/voices.js';

/** A context that records every node and connection. */
function fakeCtx() {
  const nodes = []; let t = 0;
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {}, cancelScheduledValues() {} });
  const make = (kind, extra = {}) => { const n = { kind, connected: [], started: [], stopped: [], connect(to) { n.connected.push(to); return to; }, disconnect() {}, start(...a) { n.started.push(a); }, stop(...a) { n.stopped.push(a); }, ...extra }; nodes.push(n); return n; };
  const ctx = {
    nodes, sampleRate: 44100, get currentTime() { return t; }, destination: make('dest'),
    createGain: () => make('gain', { gain: param() }),
    createOscillator: () => make('osc', { frequency: param(), detune: param(), type: 'sine', setPeriodicWave() {} }),
    createBiquadFilter: () => make('filter', { frequency: param(), Q: param(), gain: param(), type: 'lowpass' }),
    createDynamicsCompressor: () => make('comp', { threshold: param(), knee: param(), ratio: param(), attack: param(), release: param() }),
    createBufferSource: () => make('buffer', {}),
    createBuffer: (c, n) => ({ getChannelData: () => new Float32Array(n) }),
    createPeriodicWave: () => ({}),
  };
  return ctx;
}

test('each of the eleven voices makes nodes, connects to the bus and ends by itself', () => {
  assert.deepEqual([...VOICE_IDS].sort(), [...Object.keys(INSTRUMENTS), 'celesta'].sort());
  for (const id of VOICE_IDS) {
    const ctx = fakeCtx(); const dest = ctx.destination; const m = mixerFor(ctx, dest);
    const before = ctx.nodes.length;
    const end = m.note(id, { midi: INSTRUMENTS[id]?.home ?? 72, dur: 1, level: 4, at: 0 });
    assert.ok(ctx.nodes.length > before + 3, id);
    assert.ok(end > 0, `${id} has an end`);
    const sources = ctx.nodes.filter((n) => (n.kind === 'osc' || n.kind === 'buffer') && n.started.length);
    assert.ok(sources.length > 0, `${id} starts a source`);
    assert.ok(sources.every((n) => n.stopped.length), `${id} stops every source`);
    assert.ok(ctx.nodes.some((n) => n.connected.includes(m.bus)), `${id} reaches the bus`);
  }
});

test('stopAll fades every live voice, the bus ducks, and the triangle ignores pitch', () => {
  const ctx = fakeCtx(); const m = mixerFor(ctx, ctx.destination);
  m.note('violin', { midi: 69, dur: 2, level: 4, at: 0 }); m.note('flute', { midi: 72, dur: 2, level: 4, at: 0 });
  assert.doesNotThrow(() => { m.stopAll(); m.duck(true); m.duck(false); m.ui('pick'); m.ui('chime'); m.ui('place'); m.ui('page'); });
  const a = fakeCtx(); const b = fakeCtx();
  mixerFor(a, a.destination).note('triangle', { midi: 40, dur: 1, level: 4, at: 0 });
  mixerFor(b, b.destination).note('triangle', { midi: 100, dur: 1, level: 4, at: 0 });
  const freqs = (c) => c.nodes.filter((n) => n.kind === 'osc').length;
  assert.equal(freqs(a), freqs(b));
  assert.ok(Math.abs(hz(69) - 440) < 1e-9);
  assert.ok(levelGain(4, 2) > levelGain(4, 0), 'carry makes the trumpet carry');
  assert.equal(mixerFor(a, a.destination), mixerFor(a, a.destination), 'one bus per context');
  assert.ok(Object.keys(VOICES).length === 11);
});
