// A choice: a spotlight iris on Audrey, two equal plates, and the story's own lines after she chooses.
// Both choices are kind, neither is graded, and each can be mended later in the Hall.
import { STORY, ARRIVE } from '../story/script.js';
import { stageBox } from '../art/stagebox.js';
import { plate } from '../art/ui.js';
import { miniSun, portrait, SPEAKER_NAME } from '../art/hud.js';
import { poseFor } from './story.js';

export function choiceScreen(app, { choice, chapter, onDone, mend = false }) {
  const ch = STORY[chapter];
  const screen = document.createElement('div'); screen.className = 'screen choice';
  const place = ch.place;
  const box = stageBox(app, { place, seats: app.seats(), cast: [{ who: 'audrey', pose: 'glad' }], ...(place === 'gala-hall' ? { sceneOpts: { gala: true } } : {}) });
  screen.appendChild(box.box);
  const iris = document.createElement('div'); iris.className = 'iris'; screen.appendChild(iris);
  const ui = document.createElement('div'); ui.className = 'ui'; screen.appendChild(ui);
  app.addHome(ui);
  const cap = document.createElement('div'); cap.className = 'caption top'; cap.dataset.id = 'plate'; ui.appendChild(cap);
  const row = document.createElement('div'); row.className = 'choice-plates'; ui.appendChild(row);
  const rects = {};
  let steps = []; let i = -1; let shownAt = 0; let alive = true; let after = false; let current = null;

  const moveIris = () => {
    const s = box.world?.scale || 1; const slot = box.world.scene.slots.audrey;
    const p = box.toScreen ? null : null;
    const bw = app.vw; const bh = app.vh;
    const W = box.world.W; const H = box.world.H;
    const x = (bw - W * s) / 2 + slot[0] * s; const y = (bh - H * s) / 2 + (slot[1] - slot[2] * 0.55) * s;
    iris.style.setProperty('--ix', `${x}px`); iris.style.setProperty('--iy', `${y}px`); iris.style.setProperty('--ir', `${slot[2] * s * 0.95}px`);
  };
  moveIris();

  function showLine(st, tag) {
    current = st; shownAt = performance.now();
    const who = st.who || 'narrator';
    const speaker = who !== 'narrator' ? who : null;
    if (speaker) box.world.setCast(castFor(speaker, st));
    cap.innerHTML = `${speaker ? `<div class="portrait"><div>${portrait(speaker, speaker === 'audrey' ? 'speaking' : poseFor(speaker, st))}</div></div>` : ''}<div class="words">${speaker ? `<div class="name">${SPEAKER_NAME[speaker]}</div>` : ''}<div class="text${speaker ? '' : ' narr'}">${st.text}</div></div>${tag ? '' : ''}`;
    cap.classList.remove('enter'); void cap.offsetWidth; cap.classList.add('enter');
    app.say(st.text, speaker || 'narrator');
  }
  function castFor(speaker, st) {
    const audreyPose = speaker === 'audrey' ? poseFor('audrey', st) : 'glad';
    const list = [{ who: 'audrey', pose: audreyPose }];
    if (after && speaker === 'maestra' && box.world.scene.slots.maestra) list.push({ who: 'maestra', pose: poseFor('maestra', st) });
    return list;
  }
  function advance() {
    if (!alive || performance.now() - shownAt < 250) return;
    app.unlock();
    i += 1;
    if (i >= steps.length) { app.hush(); if (!after) return; onDone?.(); return; }
    showLine(steps[i]);
    if (i === steps.length - 1 && !after) { /* buttons are already on screen */ }
  }
  screen.addEventListener('pointerdown', (e) => { if (e.target.closest('button') || !steps.length) return; advance(); });

  // before lines, then the buttons
  const before = choice.before || [];
  const first = before[0];
  setTimeout(() => { if (first) { steps = before; i = 0; showLine(first); } showButtons(); }, 450);
  function showButtons() {
    if (mend) return;
    for (const opt of choice.options) {
      const b = plate({ label: opt.label, icon: opt.icon, id: `choice:${opt.id}`, size: 'main', wide: true, onPress: () => choose(opt) });
      b.classList.add('choice-plate'); rects[`choice:${opt.id}`] = b; row.appendChild(b);
    }
  }
  function choose(opt) {
    if (after) return;
    app.unlock(); after = true; row.innerHTML = '';
    app.set((s) => ({ ...s, choices: { ...s.choices, [choice.id]: opt.id } }));
    // Audrey's own motion: a bow, or a half-turn to point to the players
    const pose = opt.icon === 'bow' ? 'bow' : opt.icon === 'point' ? 'point' : 'glad';
    box.world.setCast([{ who: 'audrey', pose }]);
    steps = opt.after; i = -1; shownAt = 0;
    setTimeout(advance, 650);
  }
  if (mend) { setTimeout(() => { after = true; steps = choice.mend.after; i = -1; shownAt = 0; box.world.setCast([{ who: 'audrey', pose: 'point' }]); advance(); }, 450); }
  app.ambient.set(null);
  return {
    el: screen, destroy() { alive = false; box.destroy(); }, resize(c) { box.resize(c); moveIris(); },
    info: () => ({ screen: 'choice', choice: { id: choice.id, options: choice.options.map((o) => o.id), after } }),
    rect: (name) => rects[name]?.getBoundingClientRect() || (name === 'plate' ? cap.getBoundingClientRect() : null),
    advance,
  };
}
choiceScreen.screenName = 'choice';
