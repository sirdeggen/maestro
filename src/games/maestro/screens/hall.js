// The Hall: the stage as she has built it. Tap a player to hear them, a family arc to hear the family,
// the sunburst to count its rays, the lectern for the programme, and mend a choice with a kind second try.
import { HALL, UI, STORY, PUZZLE_TEXT } from '../story/script.js';
import { INSTRUMENTS, FAMILIES } from '../music/theory.js';
import { plate } from '../art/ui.js';
import { miniSun } from '../art/hud.js';
import { PLAYER, PLAYER_NAME } from '../art/players.js';
import { hallBase } from './hallbase.js';
import { DESK_ROWS } from '../music/schedule.js';

export function hallScreen(app, { back = 'title' }) {
  const screen = document.createElement('div'); screen.className = 'screen hall';
  const seats = app.seats();
  const box = hallBase(app, { sceneOpts: { mode: 'hall' }, back: 'idle', seats });
  screen.appendChild(box.box);
  const ui = document.createElement('div'); ui.className = 'ui'; screen.appendChild(ui);
  app.addHome(ui);
  const top = document.createElement('div'); top.className = 'topbar'; top.innerHTML = '<span class="title">The Hall</span>';
  const sunBtn = document.createElement('button'); sunBtn.type = 'button'; sunBtn.className = 'sunbtn'; sunBtn.setAttribute('aria-label', 'Count the rays'); sunBtn.dataset.id = 'sunburst'; sunBtn.innerHTML = '';
  top.appendChild(sunBtn);
  const right = document.createElement('div'); right.className = 'topright';
  const backBtn = plate({ label: UI.nav.back, icon: 'back', id: 'back', onPress: () => goBack() });
  right.appendChild(backBtn); top.appendChild(right); ui.appendChild(top);
  const hint = document.createElement('div'); hint.className = 'hall-hint'; hint.textContent = UI.hall.hint;
  const layer = document.createElement('div'); layer.className = 'hit-layer'; ui.appendChild(layer);
  // on a phone the controls sit together on a sheet under the picture; elsewhere the sheet adds no box of its own
  const sheet = document.createElement('div'); sheet.className = 'hall-sheet'; ui.appendChild(sheet);
  const line = document.createElement('div'); line.className = 'caption hall-line'; line.hidden = true;
  const mends = document.createElement('div'); mends.className = 'mends';

  async function goBack() {
    if (back === 'rest') { const d = await import('../story/director.js'); d.show(app); } else { const m = await import('./title.js'); app.go(m.titleScreen, {}); }
  }
  function say(text, who = 'narrator', name = '') { line.hidden = false; line.innerHTML = `<div class="words">${name ? `<div class="name">${name}</div>` : ''}<div class="text">${text}</div></div>`; app.say(text, who); }
  let hitBtns = [];
  function build() {
    layer.innerHTML = ''; hitBtns = [];
    const plan = box.world.plan;
    // back tier first, so the players in front are on top where their boxes overlap
    for (const id of [...seats].sort((a, b) => plan[a].y - plan[b].y)) {
      const p = plan[id]; const sc = box.toScreen(p.x, p.y);
      // a player's box covers the figure from the feet to above the head of the tallest (adults are drawn longer)
      const ph = app.vw < 520; const w = Math.max(ph ? 34 : 72, 150 * p.s * sc.s * (ph ? 0.8 : 1.1)); const h = Math.max(ph ? 60 : 96, 392 * p.s * sc.s * 1.12);
      const b = document.createElement('button'); b.type = 'button'; b.className = 'hit'; b.dataset.id = `player:${id}`; b.setAttribute('aria-label', `${PLAYER_NAME[id]}, ${INSTRUMENTS[id].name}`);
      b.style.cssText = `left:${Math.max(0, Math.min(app.vw - w, sc.x - w / 2))}px;top:${sc.y - h}px;width:${w}px;height:${h}px;`;
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); tapPlayer(id, sc, h); });
      layer.appendChild(b); hitBtns.push(b);
    }
    // the sunburst button sits over the rays above the arch
    { const open = box.world.scene.openRect; const c = box.toScreen(box.world.W / 2, open.top - 62); const k = c.s; sunBtn.style.cssText = `left:${c.x - 150 * k}px;top:${c.y - 50 * k}px;width:${300 * k}px;height:${Math.max(72, 100 * k)}px;transform:none;`; }
    // family arcs: labels on the floor
    const fams = { Strings: ['violin', 'cello', 'harp'], Woodwinds: ['flute', 'clarinet'], Brass: ['horn', 'trumpet'], Percussion: ['timpani', 'triangle'], Keyboard: ['piano'] };
    let fy = 140; const fams_ = [];
    for (const [fam, ids] of Object.entries(fams)) {
      const here = ids.filter((i) => seats.includes(i)); if (!here.length) continue;
      const b = plate({ label: fam, icon: null, id: `family:${fam}`, onPress: () => tapFamily(fam, here) });
      b.classList.add('fam'); b.style.top = `${fy}px`; fy += 76; fams_.push(b);
    }
    // the lectern
    const lec = plate({ label: 'Programme', icon: 'book', id: 'programme', onPress: async () => { const m = await import('./programme.js'); app.go(m.programmeScreen, { back: 'hall', hallBack: back }); } });
    lec.classList.add('lectern');
    sheet.replaceChildren(line, hint, ...fams_, lec, mends);
    mends.innerHTML = '';
    const c = app.s.choices; const m = app.s.mended;
    const addMend = (key, label, icon, fn) => mends.appendChild(plate({ label, icon, id: `mend:${key}`, onPress: fn }));
    if (c.bow === 'bow' && !m.bow) addMend('bow', 'Thank the players (Spring)', 'point', () => mend('spring', 'bow', (s) => ({ ...s, mended: { ...s.mended, bow: true } })));
    if (c['bow-finale'] === 'bow' && !m['bow-finale']) addMend('bow-finale', 'Thank the players (Finale)', 'point', () => mend('finale', 'bow-finale', (s) => ({ ...s, mended: { ...s.mended, 'bow-finale': true } })));
    if (c.trumpet === 'tell' && !m.trumpet) addMend('trumpet', 'Ask again', 'ask', () => mend('fifth', 'trumpet', (s) => ({ ...s, mended: { ...s.mended, trumpet: true } })));
    if (app.s.pieces.length) addMend('mypiece', 'Play my piece', 'note', () => { const pc = app.s.pieces[app.s.pieces.length - 1]; app.unlock(); const len = app.synth.deskPiece(pc, { rows: DESK_ROWS }); if (seats.includes(pc.inst)) { box.world.drawSeats(seats, null, { [pc.inst]: 'play' }); setTimeout(() => box.world.drawSeats(seats), len * 1000); } });
    if (c.lamp) addMend('lamp', 'Move the lamp', 'lamp-wren', () => mend('night-music', 'lamp', (s) => ({ ...s, choices: { ...s.choices, lamp: s.choices.lamp === 'wren' ? 'clarinet' : 'wren' } })));
  }
  function tapPlayer(id, sc, h) {
    app.unlock();
    const len = app.synth.call(id, 4);
    say(HALL.players[id], 'narrator', `${PLAYER_NAME[id]}, ${INSTRUMENTS[id].name} (${INSTRUMENTS[id].family})`);
    box.world.drawSeats(seats, null, { [id]: 'play' });
    setTimeout(() => { box.world.drawSeats(seats); }, len * 1000 + 200);
  }
  function tapFamily(fam, ids) { app.unlock(); app.synth.callMany(ids, 4); say(HALL.families[fam]); }
  sunBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); app.unlock(); const n = app.s.solved.length; say(HALL.sunburst(n)); app.synth.ui('chime'); });
  async function mend(chId, choiceId, change) {
    const chIdx = STORY.findIndex((c) => c.id === chId);
    const b = STORY[chIdx].beats.find((x) => x.choice && x.choice.id === choiceId);
    app.set(change);
    const m = await import('./choice.js');
    app.go(m.choiceScreen, { choice: b.choice, chapter: chIdx, mend: true, onDone: () => app.go(hallScreen, { back }) });
  }
  build();
  app.ambient.set(app.s.settings.sound ? 'hall' : null);
  setTimeout(() => app.say(UI.hall.hint, 'narrator'), 700);
  return {
    el: screen, destroy() { box.destroy(); }, resize(c) { box.resize(c); setTimeout(build, 30); },
    info: () => ({ screen: 'hall' }),
    rect: (name) => (name === 'back' ? backBtn.getBoundingClientRect() : layer.querySelector(`[data-id="${name}"]`)?.getBoundingClientRect() || null),
  };
}
hallScreen.screenName = 'hall';
