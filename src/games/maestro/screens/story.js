// A story scene: the chapter's place, the cast, and the caption plate. A tap advances (not sooner
// than 250 ms after a line appeared); Hear again repeats the line. Nothing advances by itself.
import { STORY, ARRIVE } from '../story/script.js';
import { stageBox } from '../art/stagebox.js';
import { portrait, SPEAKER_NAME, miniSun } from '../art/hud.js';
import { plate, icon } from '../art/ui.js';
import { PLAYER } from '../art/players.js';

const POSE_OK = { audrey: ['idle', 'speaking', 'glad', 'thinking', 'listening', 'conducting', 'bow', 'point'], maestra: ['idle', 'speaking', 'glad', 'laughing', 'thinking', 'listening'], wren: ['idle', 'hiding', 'glad', 'thinking', 'ting', 'speaking'] };
export const poseFor = (who, step) => {
  const p = step?.pose;
  const mapped = p === 'idle' ? 'speaking' : p;
  return POSE_OK[who]?.includes(mapped) ? mapped : 'speaking';
};
/** Wren shows herself only when the story has noticed her. */
const REVEAL = { 'spring/p02': (text) => /copper hair/.test(text) };

export function storyScreen(app, { chapter, beat, onDone, steps: customSteps = null, cast: customCast = null, place: customPlace = null, restLine = null }) {
  const ch = STORY[chapter]; const b = ch.beats[beat];
  const steps = customSteps || b.steps;
  const castIds = customCast || b.cast || ['audrey', 'maestra'];
  const screen = document.createElement('div');
  screen.className = 'screen story';
  const seats = app.seats();
  const reveal = REVEAL[`${ch.id}/${b?.id}`];
  let wrenSeen = !reveal;
  const wrenHides = ch.id === 'spring' || ch.id === 'night-music' || (ch.id === 'finale' && ['open', 'p13', 'p14'].includes(b?.id));
  const castList = (speaker, poses = {}) => castIds.filter((w) => w !== 'wren' || wrenSeen).map((w) => ({ who: w, pose: poses[w] || (w === 'wren' && wrenHides ? 'hiding' : 'idle'), dim: speaker && w !== speaker }));
  const box = stageBox(app, { place: customPlace || ch.place, seats, cast: castList(null) });
  screen.appendChild(box.box);
  const ui = document.createElement('div'); ui.className = 'ui'; screen.appendChild(ui);
  app.addHome(ui);
  const top = document.createElement('div'); top.className = 'topbar';
  top.innerHTML = `<span class="title"></span>${miniSun(app.s.solved.length)}`;
  const right = document.createElement('div'); right.className = 'topright';
  const hear = plate({ label: 'Hear again', icon: 'hear', kind: 'burgundy', id: 'hear', onPress: () => speakCurrent() });
  right.appendChild(hear); top.appendChild(right); ui.appendChild(top);
  const cap = document.createElement('div'); cap.className = 'caption'; cap.dataset.id = 'plate'; cap.setAttribute('aria-live', 'polite');
  ui.appendChild(cap);

  let i = -1; let shownAt = 0; let current = null; let ended = false; let alive = true;
  const shownSeats = [...seats];

  function show(step) {
    current = step; shownAt = performance.now();
    const who = step.who || 'narrator';
    let text = step.text; let speaker = null;
    if (step.arrive) {
      text = ARRIVE[step.arrive];
      if (!shownSeats.includes(step.arrive)) { shownSeats.push(step.arrive); box.world.drawSeats(shownSeats, step.arrive); }
      app.synth.call(step.arrive, 3);
    } else if (step.hears) {
      app.synth.call(step.hears, 3);
    }
    if (who !== 'narrator' && !step.arrive) speaker = who;
    if (reveal && reveal(text) && !wrenSeen) { wrenSeen = true; }
    const poses = {}; if (speaker) poses[speaker] = poseFor(speaker, step);
    box.world.setCast(castList(speaker, poses));
    const isNarr = !speaker;
    cap.classList.remove('enter'); void cap.offsetWidth; cap.classList.add('enter');
    cap.innerHTML = `${speaker ? `<div class="portrait"><div>${portrait(speaker, poses[speaker])}</div></div>` : ''}<div class="words">${speaker ? `<div class="name">${SPEAKER_NAME[speaker]}</div>` : ''}<div class="text${isNarr ? ' narr' : ''}">${text}</div></div><svg class="ping" viewBox="0 0 26 26" aria-hidden="true"><path d="M5 9L13 18L21 9" fill="none" stroke="#E3C27A" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    current.text = text;
    app.say(text, speaker || 'narrator');
    app.prepare(steps.slice(i + 1, i + 4).map((s) => s.text || ARRIVE[s.arrive]).filter(Boolean));
  }
  function speakCurrent() { if (current) app.say(current.text, current.who === 'narrator' || current.arrive ? 'narrator' : current.who); }
  function next() {
    if (ended || !alive) return;
    if (performance.now() - shownAt < 250) return;
    app.unlock();
    i += 1;
    if (i >= steps.length) { ended = true; app.hush(); onDone?.(); return; }
    show(steps[i]);
  }
  const tapTarget = (e) => { if (e.target.closest('button')) return; next(); };
  screen.addEventListener('pointerdown', tapTarget);
  // the weather of the place
  const weather = ch.id === 'spring' ? 'rain' : ch.id === 'fifth' ? 'storm' : null;
  app.ambient.set(app.s.settings.sound ? 'hall' : null, weather);
  const first = () => { i = 0; shownAt = performance.now() - 1000; show(steps[0]); };
  setTimeout(() => alive && first(), 60);
  return {
    el: screen,
    destroy() { alive = false; box.destroy(); },
    resize(changed) { box.resize(changed); },
    info: () => ({ screen: 'story', line: current ? { who: current.who || 'narrator', text: current.text || '' } : null }),
    rect: (name) => { if (name === 'plate') return cap.getBoundingClientRect(); if (name === 'hear') return hear.getBoundingClientRect(); return null; },
    advance: next,
  };
}
storyScreen.screenName = 'story';
