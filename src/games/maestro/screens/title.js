// The title: the stage, the name lettered into the arch in gold, Audrey facing us on the podium with her
// baton raised and the ten players seated behind her. The plates sit on their own strip below.
import { STORY, UI } from '../story/script.js';
import { stageBox } from '../art/stagebox.js';
import { plate } from '../art/ui.js';
import { isEmptySave } from '../save.js';

export function titleScreen(app) {
  const screen = document.createElement('div');
  screen.className = 'screen title';
  const s = app.s;
  const fresh = isEmptySave(s);
  const box = stageBox(app, { place: 'hall', seats: app.seats(), sceneOpts: { mode: 'title', sign: true, lit: s.solved.length }, audreyBack: null, cast: [{ who: 'audrey', pose: 'glad', at: 'podium' }], sheet: true });
  screen.appendChild(box.box);
  const ui = document.createElement('div'); ui.className = 'ui'; screen.appendChild(ui);
  app.addHome(ui);
  const strip = document.createElement('div'); strip.className = `title-strip${fresh ? ' fresh' : ''}`; ui.appendChild(strip);
  const rects = {};
  const add = (name, el) => { rects[name] = el; return el; };
  const { go } = { go: async () => {} };

  const begin = async () => {
    app.unlock();
    const d = await import('../story/director.js');
    if (fresh) app.set({ chapter: 0, beat: 0 });
    d.show(app);
  };
  if (fresh) {
    strip.appendChild(add('begin', plate({ label: UI.title.begin, icon: 'baton', kind: 'emerald', size: 'main', id: 'begin', onPress: begin, cls: 'sheen' })));
  } else {
    const wrap = document.createElement('div'); wrap.className = 'primary-wrap';
    const ch = STORY[s.chapter];
    const sub = s.chapter === 0 ? ch.title : UI.continueSub(s.chapter, ch.title);
    wrap.appendChild(add('continue', plate({ label: UI.title.continue, icon: 'baton', kind: 'emerald', size: 'main', id: 'continue', onPress: begin, cls: 'sheen' })));
    const sp = document.createElement('div'); sp.className = 'primary-sub'; sp.textContent = sub; wrap.appendChild(sp);
    strip.appendChild(wrap);
    strip.appendChild(add('newgame', plate({ label: UI.title.newGame, icon: 'again', id: 'newgame', onPress: async () => { const m = await import('./confirm.js'); m.openConfirm(app, screen, { onAgain: async () => { app.newGame(); const d = await import('../story/director.js'); d.show(app); } }); } })));
    strip.appendChild(add('hall', plate({ label: UI.title.hall, icon: 'hall', id: 'hall', onPress: async () => { const m = await import('./hall.js'); app.go(m.hallScreen, { back: 'title' }); } })));
  }
  strip.appendChild(add('freeplay', plate({ label: UI.title.freePlay, icon: 'note', id: 'freeplay', onPress: async () => { const m = await import('./desk.js'); app.go(m.deskScreen, { back: 'title' }); } })));
  if ((!fresh && (s.heard.length || s.solved.length)) || (fresh && s.pieces.length)) strip.appendChild(add('programme', plate({ label: UI.title.programme, icon: 'book', id: 'programme', onPress: async () => { const m = await import('./programme.js'); app.go(m.programmeScreen, { back: 'title' }); } })));
  const settings = document.createElement('div'); settings.className = 'settings';
  const voice = plate({ label: s.settings.voice ? UI.voice.on : UI.voice.off, icon: s.settings.voice ? 'voice' : 'voice-off', id: 'voice', onPress: () => { app.set((x) => ({ ...x, settings: { ...x.settings, voice: !x.settings.voice } })); if (!app.s.settings.voice) app.hush(); relabel(); } });
  const sound = plate({ label: s.settings.sound ? UI.sound.on : UI.sound.off, icon: s.settings.sound ? 'sound' : 'sound-off', id: 'sound', onPress: () => { app.set((x) => ({ ...x, settings: { ...x.settings, sound: !x.settings.sound } })); app.ambient.set(app.s.settings.sound ? 'hall' : null); relabel(); } });
  function relabel() {
    voice.querySelector('.plate-label').textContent = app.s.settings.voice ? UI.voice.on : UI.voice.off;
    sound.querySelector('.plate-label').textContent = app.s.settings.sound ? UI.sound.on : UI.sound.off;
    voice.querySelector('.plate-ico').innerHTML = (app.s.settings.voice ? voiceIcon.on : voiceIcon.off);
    sound.querySelector('.plate-ico').innerHTML = (app.s.settings.sound ? soundIcon.on : soundIcon.off);
  }
  const voiceIcon = { on: voice.querySelector('.plate-ico').innerHTML, off: '' }; const soundIcon = { on: sound.querySelector('.plate-ico').innerHTML, off: '' };
  import('../art/ui.js').then(({ icon }) => { voiceIcon.on = icon('voice'); voiceIcon.off = icon('voice-off'); soundIcon.on = icon('sound'); soundIcon.off = icon('sound-off'); });
  strip.appendChild(voice); strip.appendChild(sound);
  strip.appendChild(add('grownups', plate({ label: UI.title.grownUps, icon: 'grown', id: 'grownups', onPress: async () => { const m = await import('./grownups.js'); m.openGrownups(app, screen); } })));
  app.ambient.set(app.s.settings.sound ? 'hall' : null);
  return {
    el: screen,
    destroy() { box.destroy(); },
    resize(c) { box.resize(c); },
    info: () => ({ screen: 'title' }),
    rect: (name) => (rects[name] ? rects[name].getBoundingClientRect() : null),
  };
}
titleScreen.screenName = 'title';
