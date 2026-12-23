// The app object: state with autosave, the router with its curtain, orientation, speech and sound.
// Screens are factories `(app, params) => { el, destroy?, info?(), resize?() }`.
import { createSpeech } from './speech.js';
import { createSynth } from './music/schedule.js';
import { createAmbient } from './music/ambient.js';
import { freshSave, loadProgress, newGame, saveProgress, seatsOf } from './save.js';
import { installPlateStyles, homeButton } from './art/ui.js';
import { installDefs } from './art/defs.js';
import { velvetPanel } from './art/stagekit.js';

export function createApp(root, { audio, onHome }) {
  installDefs();
  const el = document.createElement('div');
  el.className = 'mx';
  installPlateStyles(el);
  root.appendChild(el);
  const host = document.createElement('div');
  host.className = 'screen-host';
  host.style.cssText = 'position:absolute;inset:0;';
  el.appendChild(host);

  const reducedQuery = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  const app = {
    el, host, audio, onHome,
    s: loadProgress(),
    o: 'l', vw: 1024, vh: 768,
    reduced: Boolean(reducedQuery?.matches),
    busy: false,
    screen: null, screenName: 'none', screenParams: null,
    sitting: { chapters: 0, paused: false },
    listeners: new Set(),
    storageOk: true,
  };
  app.speech = createSpeech(audio);
  app.synth = createSynth(audio, { soundOn: () => app.s.settings.sound });
  app.ambient = createAmbient(audio);

  // ---- state ---------------------------------------------------------------------------
  app.save = () => { app.storageOk = saveProgress(app.s); };
  app.set = (patch) => {
    app.s = typeof patch === 'function' ? patch(app.s) : { ...app.s, ...patch };
    const [rc, rb] = app.s.reach;
    if (app.s.chapter > rc || (app.s.chapter === rc && app.s.beat > rb)) app.s.reach = [app.s.chapter, app.s.beat];
    app.save();
  };
  app.seats = () => seatsOf(app.s);
  app.newGame = () => { app.s = newGame(app.s); app.sitting.chapters = 0; app.save(); };
  const flush = () => app.save();
  addEventListener('pagehide', flush);
  const vis = () => { if (document.hidden) { flush(); app.speech.cancel(); app.synth.stop(); } };
  document.addEventListener('visibilitychange', vis);

  // ---- orientation -----------------------------------------------------------------------
  function measure() {
    const r = el.getBoundingClientRect();
    app.vw = Math.max(1, Math.round(r.width)); app.vh = Math.max(1, Math.round(r.height));
    const o = app.vh > app.vw ? 'p' : 'l';
    const changed = o !== app.o;
    app.o = o;
    const unit = o === 'l' ? Math.min(app.vw / 1024, app.vh / 768) : Math.min(app.vw / 768, app.vh / 1024);
    el.style.setProperty('--u', `${unit}px`);
    el.dataset.o = o;
    el.dataset.size = app.vw < 520 ? 's' : 'n';
    return changed;
  }
  measure();
  app.measure = measure;
  const ro = new ResizeObserver(() => {
    const changed = measure();
    app.screen?.resize?.(changed);
  });
  ro.observe(el);

  // ---- speech, with the sound ducked under the narrator -----------------------------------
  let speakToken = 0;
  app.say = (text, who = 'narrator') => {
    if (!text) return Promise.resolve();
    const token = ++speakToken;
    if (!app.s.settings.voice) { app.synth.duck(false); return Promise.resolve(); }
    const mapped = who === 'maestra' || who === 'narrator' ? 'narrator' : who === 'wren' ? 'bella' : who;
    app.synth.duck(true);
    let p;
    try { p = app.speech.speak(text, { who: mapped }); } catch { p = Promise.resolve(); }
    return Promise.resolve(p).catch(() => {}).then((r) => { if (token === speakToken) app.synth.duck(false); return r; });
  };
  app.hush = () => { speakToken++; app.speech.cancel(); app.synth.duck(false); };
  app.prepare = (texts) => { try { app.speech.prepare(texts); } catch { /* voice is optional */ } };
  app.unlock = () => { try { audio?.unlockFromGesture?.(); } catch { /* silent */ } };

  // ---- the curtain ----------------------------------------------------------------------------
  const curtain = document.createElement('div');
  curtain.className = `curtain${app.reduced ? ' fade' : ''}`;
  const panel = (cls, flip) => `<div class="half ${cls}"><svg viewBox="0 0 520 780" preserveAspectRatio="none" aria-hidden="true"><g ${flip ? 'transform="translate(520 0) scale(-1 1)"' : ''}>${velvetPanel(0, 0, 520, 780, { folds: 8 })}<rect x="500" y="0" width="20" height="780" fill="url(#goldV)"/><rect width="520" height="780" fill="url(#edgeR)"/></g></svg></div>`;
  curtain.innerHTML = panel('l', false) + panel('r', true);
  el.appendChild(curtain);
  const wait = (ms) => new Promise((r) => setTimeout(r, app.reduced ? Math.min(ms, 260) : ms));

  /**
   * Show a screen. The curtains close, the old screen is swapped for the new one, the curtains open.
   * `kind` 'iris' or 'none' skips the curtain (concert to choice, first screen).
   */
  app.go = async (factory, params = {}, { curtain: useCurtain = true, name = '' } = {}) => {
    if (app.busy) await new Promise((r) => { const t = setInterval(() => { if (!app.busy) { clearInterval(t); r(); } }, 50); });
    app.busy = true;
    try {
      if (useCurtain && app.screen) { curtain.classList.add('closed'); await wait(620); }
      app.hush(); app.synth.stop();
      const old = app.screen;
      try { old?.destroy?.(); } catch { /* old screen gone */ }
      host.innerHTML = '';
      app.screenName = name || factory.screenName || 'screen';
      app.screenParams = params;
      let made = null;
      try { made = factory(app, params); } catch (e) { console.error(e); made = { el: document.createElement('div') }; }
      app.screen = made;
      if (made?.el) host.appendChild(made.el);
      made?.resize?.(false);
      if (useCurtain) { await wait(80); curtain.classList.remove('closed'); await wait(640); }
    } finally {
      app.busy = false;
    }
  };

  app.addHome = (parent) => { const h = homeButton(() => { app.hush(); app.save(); app.onHome?.(); }); parent.appendChild(h); return h; };

  app.destroy = () => {
    removeEventListener('pagehide', flush);
    document.removeEventListener('visibilitychange', vis);
    ro.disconnect();
    try { app.screen?.destroy?.(); } catch { /* ignore */ }
    app.hush(); app.ambient.destroy(); app.synth.stop(); app.speech.destroy();
    el.remove();
  };
  return app;
}
export { freshSave };
