// The resting scene: the stage as it is now, lit. What she made is in the picture. Three equal plates and
// nothing happens by itself. After about three chapters in one sitting, a soft pause is offered once.
import { STORY, UI, PAUSE } from '../story/script.js';
import { plate } from '../art/ui.js';
import { hallBase } from './hallbase.js';
import { portrait } from '../art/hud.js';

export function restScreen(app, { chapter, id }) {
  const ch = STORY[chapter];
  const screen = document.createElement('div'); screen.className = 'screen rest';
  // each chapter rests in its own place, with the players who have arrived so far; only the Finale is the gala hall
  const own = chapter >= 1 && chapter <= 4 && ch.place;
  let stack = null;
  const floorLine = own ? () => { if (!stack || !box?.box.isConnected) return null; const r = stack.getBoundingClientRect(); const b = box.box.getBoundingClientRect(); return r.height ? r.top - b.top - 6 : null; } : null;
  const box = hallBase(app, { floorLine, place: own ? ch.place : 'hall', sceneOpts: { mode: 'rest', gala: chapter === 5 }, back: null, cast: [{ who: 'audrey', pose: 'glad', at: own ? 'gap' : 'podium' }] });
  screen.appendChild(box.box);
  const ui = document.createElement('div'); ui.className = 'ui'; screen.appendChild(ui);
  app.addHome(ui);
  const top = document.createElement('div'); top.className = 'topbar'; top.innerHTML = `<span class="title">${ch.title}</span>`;
  ui.appendChild(top);
  const finale = chapter === 5;
  // she has reached the end of a chapter in this sitting
  if (!app.sitting.counted?.has(chapter)) { app.sitting.counted = (app.sitting.counted || new Set()).add(chapter); app.sitting.chapters += 1; }
  const cap = document.createElement('div'); cap.className = 'caption'; cap.dataset.id = 'plate';
  const line = UI.rest.lines[id];
  cap.innerHTML = `<div class="words"><div class="text narr">${line}</div></div>`;
  const row = document.createElement('div'); row.className = 'rest-plates';
  const rects = {};
  const mk = (name, p) => { rects[name] = p; row.appendChild(p); };
  mk('rest-stay', plate({ label: UI.rest.stay, icon: 'hall', id: 'rest-stay', size: 'main', onPress: async () => { const m = await import('./hall.js'); app.go(m.hallScreen, { back: 'rest' }); } }));
  if (finale) mk('rest-next', plate({ label: UI.rest.again, icon: 'again', id: 'rest-next', size: 'main', onPress: () => pickChapter() }));
  else mk('rest-next', plate({ label: UI.rest.next, icon: 'next', id: 'rest-next', size: 'main', onPress: async () => { const d = await import('../story/director.js'); d.startChapter(app, chapter + 1); } }));
  mk('rest-free', plate({ label: UI.rest.play, icon: 'note', id: 'rest-free', size: 'main', onPress: async () => { const m = await import('./desk.js'); app.go(m.deskScreen, { back: 'rest' }); } }));
  const lectern = plate({ label: 'Programme', icon: 'book', id: 'programme', onPress: async () => { const m = await import('./programme.js'); app.go(m.programmeScreen, { back: 'rest' }); } });
  rects.programme = lectern;
  stack = document.createElement('div'); stack.className = 'rest-stack';
  ui.appendChild(stack);
  stack.append(row, cap);
  const lec = document.createElement('div'); lec.className = 'rest-lectern'; lec.appendChild(lectern); ui.appendChild(lec);

  function pickChapter() {
    const ov = document.createElement('div'); ov.className = 'overlay'; ov.dataset.id = 'chapters';
    const card = document.createElement('div'); card.className = 'card';
    card.innerHTML = '<h2>Play a chapter again</h2>';
    const r = document.createElement('div'); r.className = 'row';
    STORY.slice(1).forEach((c, i) => r.appendChild(plate({ label: `${i + 1}. ${c.title}`, icon: 'baton', size: 'main', onPress: async () => { ov.remove(); const d = await import('../story/director.js'); d.startChapter(app, i + 1); } })));
    r.appendChild(plate({ label: 'Close', icon: 'close', onPress: () => ov.remove() }));
    card.appendChild(r); ov.appendChild(card); screen.appendChild(ov);
  }
  let pauseEl = null;
  if (app.sitting.chapters >= 3 && !app.sitting.paused && !finale) {
    app.sitting.paused = true;
    pauseEl = document.createElement('div'); pauseEl.className = 'rest-pause';
    pauseEl.innerHTML = `<div class="portrait"><div>${portrait('maestra', 'speaking')}</div></div><div class="words"><div class="name">Maestra</div><div class="text">${PAUSE.lines.map((l) => l.text).join(' ')}</div></div>`;
    const pr = document.createElement('div'); pr.className = 'row';
    pr.append(plate({ label: PAUSE.options[0].label, icon: 'moon', id: 'pause-rest', size: 'main', onPress: () => { app.hush(); app.save(); app.go(titleLoader(), {}); } }), plate({ label: PAUSE.options[1].label, icon: 'baton', id: 'pause-go', size: 'main', onPress: () => { pauseEl.remove(); app.hush(); } }));
    pauseEl.appendChild(pr);
    ui.appendChild(pauseEl);
    setTimeout(() => app.say(PAUSE.lines.map((l) => l.text).join(' '), 'maestra'), 900);
  } else setTimeout(() => app.say(line, 'narrator'), 900);
  app.ambient.set(app.s.settings.sound ? 'hall' : null);
  if (own) { requestAnimationFrame(() => box.resize(false)); setTimeout(() => box.resize(false), 400); }
  return {
    el: screen,
    destroy() { box.destroy(); },
    resize(c) { box.resize(c); if (own) requestAnimationFrame(() => box.resize(false)); },
    info: () => ({ screen: 'rest' }),
    rect: (name) => rects[name]?.getBoundingClientRect() || null,
  };
}
restScreen.screenName = 'rest';
function titleLoader() { return (app) => { let f; const holder = document.createElement('div'); import('./title.js').then((m) => { const t = m.titleScreen(app); holder.replaceWith(t.el); app.screen = t; }); return { el: holder }; }; }
