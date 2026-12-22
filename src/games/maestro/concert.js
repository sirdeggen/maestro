// The recordings start on the tap that asked for them.
// Bytes are fetched with no audio context, so a slow download does not spend the gesture.
// The buffer source is created only from audio.play, which runs once the shared mixer
// is actually running — on an iPad, that is the finger lifting, not the press.

/** How long the screen may say it is getting the music ready before it offers another try. */
export const READY_MS = 5000;

/**
 * Fetch and decode cache for the four excerpts.
 * `fetchBytes(id)` resolves an ArrayBuffer. A failed fetch is forgotten, so the next tap retries.
 * Decode is shared: two callers for the same id wait on one decodeAudioData.
 */
export function createLibrary(fetchBytes) {
  const jobs = new Map();
  const buffers = new Map();
  const decoding = new Map();

  function bytesFor(id) {
    if (!jobs.has(id)) {
      const job = Promise.resolve()
        .then(() => fetchBytes(id))
        .then((raw) => {
          if (!raw || typeof raw.byteLength !== 'number' || raw.byteLength < 8) {
            throw new Error('missing recording');
          }
          return raw;
        });
      jobs.set(id, job);
      job.catch(() => {
        if (jobs.get(id) === job) jobs.delete(id);
      });
    }
    return jobs.get(id);
  }

  function bufferFor(id) {
    return buffers.get(id) || null;
  }

  /** Drop a bad download or a short decode so the next tap fetches again. */
  function forget(id) {
    if (jobs.get(id)) jobs.delete(id);
    buffers.delete(id);
    decoding.delete(id);
  }

  function keep(id, buffer) {
    if (buffer) buffers.set(id, buffer);
    return buffer || null;
  }

  function decode(ctx, id) {
    const have = buffers.get(id);
    if (have) return Promise.resolve(have);
    if (!ctx || typeof ctx.decodeAudioData !== 'function') {
      return Promise.reject(new Error('no mixer'));
    }
    if (decoding.has(id)) return decoding.get(id);
    const job = bytesFor(id).then((raw) => {
      const cached = buffers.get(id);
      if (cached) return cached;
      // A copy: decodeAudioData may detach the buffer it is given.
      return decodeBuffer(ctx, raw.slice(0)).then((buffer) => keep(id, buffer));
    });
    decoding.set(id, job);
    const clear = () => {
      if (decoding.get(id) === job) decoding.delete(id);
    };
    job.then(clear, clear);
    return job;
  }

  return { bytesFor, bufferFor, keep, decode, forget };
}

/**
 * decodeAudioData is a promise on current iPadOS and a callback pair on older ones.
 * Either form settles this promise once.
 */
function decodeBuffer(ctx, copy) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const ok = (buffer) => {
      if (settled) return;
      settled = true;
      if (!buffer) reject(new Error('decode'));
      else resolve(buffer);
    };
    const bad = (err) => {
      if (settled) return;
      settled = true;
      reject(err instanceof Error ? err : new Error('decode'));
    };
    let result = null;
    try {
      result = ctx.decodeAudioData(copy, ok, bad);
    } catch (err) {
      bad(err);
      return;
    }
    if (result && typeof result.then === 'function') result.then(ok, bad);
  });
}

/**
 * Run `arm(ctx, dest, time)` once the shared mixer is running.
 * Uses `audio.play` when it exists, so a suspended context waits for this tap's lift
 * instead of starting a source the iPad will drop.
 * Resolves `{ played }`. Never rejects.
 */
export function armConcert(audio, arm) {
  if (!audio || typeof arm !== 'function') return Promise.resolve({ played: false });
  if (typeof audio.play === 'function') {
    try {
      const pending = audio.play((ctx, dest, time) => {
        const when = typeof time === 'number' ? time : (ctx?.currentTime || 0);
        arm(ctx, dest, when);
      });
      if (pending && typeof pending.then === 'function') {
        return pending.then(
          (result) => ({ played: Boolean(result?.played) }),
          () => ({ played: false }),
        );
      }
      return Promise.resolve({ played: true });
    } catch {
      return Promise.resolve({ played: false });
    }
  }
  const ctx = audio.context?.() ?? null;
  const dest = audio.output?.() ?? null;
  if (!ctx || !dest || (ctx.state && ctx.state !== 'running')) {
    return Promise.resolve({ played: false });
  }
  try {
    arm(ctx, dest, ctx.currentTime || 0);
    return Promise.resolve({ played: true });
  } catch {
    return Promise.resolve({ played: false });
  }
}
