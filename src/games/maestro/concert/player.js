// Starts a recording on the tap that asked for it, through the shared mixer, and keeps an honest clock.
// Bytes are fetched with no audio context; the buffer source is made only once the mixer runs (on an iPad,
// the finger lifting). A source that dies early or a clock that jumps is a glitch, not the ending.
import { armConcert, createLibrary, READY_MS } from './library.js';
import { bufferCovers, concertStillGoing, endedTooSoon, outputLatency, smoothSongTime, songTimeAt } from './clock.js';
import { charts } from '../charts.js';
import { pieceUrl } from '../audio-files.js';
import { mixerFor } from '../music/voices.js';

export const chartOf = (id) => charts.find((c) => c.id === id) || null;

export function libraryFor(app) {
  if (!app.library) {
    app.library = createLibrary(async (id) => {
      const res = await fetch(pieceUrl(id));
      if (!res.ok) throw new Error('missing recording');
      return res.arrayBuffer();
    });
  }
  return app.library;
}

/** warm: fetch the bytes early so a slow download never spends the gesture. */
export function warm(app, id) { libraryFor(app).bytesFor(id).catch(() => {}); }

export function createPlayer(app, id, { onEnd, onFail } = {}) {
  const audio = app.audio; const library = libraryFor(app);
  const chart = chartOf(id);
  let source = null; let ended = false; let settled = false; let readyTimer = 0; let token = 0;
  let ctxRef = null; let gainNode = null; let timeFn = () => 0;
  const nowMs = () => performance.now();

  const api = {
    get playing() { return Boolean(source) && !ended; },
    time: () => (source ? timeFn() : 0),
    setGain(v) { if (gainNode && ctxRef) try { gainNode.gain.setTargetAtTime(v, ctxRef.currentTime, 0.12); } catch { /* ignore */ } },
    stop() {
      token += 1; clearTimeout(readyTimer); ended = true;
      if (source) { try { source.onended = null; source.stop(); } catch { /* ignore */ } try { source.disconnect(); } catch { /* ignore */ } }
      source = null;
    },
    /** Start from the top. Resolves true when sound is playing, false when it would not start. */
    start() {
      api.stop(); ended = false; settled = false; const mine = ++token;
      return new Promise((resolve) => {
        const finish = (ok) => { if (settled) return; settled = true; clearTimeout(readyTimer); resolve(Boolean(ok)); };
        const fail = () => { if (settled) return; finish(false); if (mine === token) onFail?.(); };
        const mount = (ctx, buffer, time) => {
          if (mine !== token || source) return false;
          if (chart && !bufferCovers(buffer?.duration, chart.duration)) { library.forget(id); return false; }
          try {
            const latency = outputLatency(ctx);
            const node = ctx.createBufferSource(); node.buffer = buffer;
            const g = ctx.createGain(); const when = typeof time === 'number' ? time : ctx.currentTime;
            g.gain.setValueAtTime(0.9, when);
            node.connect(g); g.connect(mixerFor(ctx, app.audio.output()).input);
            const startAt = when + 0.08; node.start(startAt, 0);
            source = node; ctxRef = ctx; gainNode = g;
            let shown = -0.08 - latency; let lastWall = nowMs(); const armedAt = lastWall;
            timeFn = () => {
              const raw = songTimeAt(ctx.currentTime, startAt, latency, 0);
              const wall = nowMs(); const step = Math.max(0, (wall - lastWall) / 1000); lastWall = wall;
              shown = smoothSongTime(raw, shown, step, 1); return shown;
            };
            node.onended = () => {
              if (source !== node || ended) return;
              const early = (chart && concertStillGoing(timeFn(), chart.duration)) || endedTooSoon((nowMs() - armedAt) / 1000, chart?.duration || 0);
              if (early) { source = null; try { node.disconnect(); } catch { /* ignore */ } fail2(); return; }
              ended = true; onEnd?.();
            };
          } catch { return false; }
          clearTimeout(readyTimer); finish(true); return true;
        };
        const fail2 = () => { if (mine === token) onFail?.(); };
        readyTimer = setTimeout(() => { if (!source) fail(); }, READY_MS);
        const cached = library.bufferFor(id);
        if (cached) {
          armConcert(audio, (ctx, _d, time) => { mount(ctx, cached, time); }).then(() => { if (source) finish(true); else fail(); });
          return;
        }
        let wake = () => {}; const woke = new Promise((r) => { wake = r; });
        armConcert(audio, (ctx) => wake(ctx)).then((res) => { if (!res.played) wake(null); });
        woke.then((ctx) => {
          if (settled || mine !== token) return null;
          const live = ctx && (!ctx.state || ctx.state === 'running') ? ctx : (audio.context?.() && audio.context().state === 'running' ? audio.context() : null);
          if (!live) { fail(); return null; }
          return library.decode(live, id);
        }).then((buffer) => {
          if (!buffer || settled || mine !== token) return null;
          return armConcert(audio, (ctx, _d, time) => { mount(ctx, buffer, time); });
        }).then(() => { if (!settled) { if (source) finish(true); else fail(); } }).catch(() => fail());
      });
    },
  };
  return api;
}
