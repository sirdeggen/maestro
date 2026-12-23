// The Music Desk (free play): eight columns, five notes of a pentatonic ladder (C D E G A), so any tune sounds
// well. Ten voices and the music box, a speed word and a volume mark, and up to eight kept pieces.
import { UI } from '../story/script.js';
import { INSTRUMENTS, TEMPO, DYNAMICS } from '../music/theory.js';
import { deskBpm, DESK_ROWS } from '../music/schedule.js';
import { plate, icon } from '../art/ui.js';
import { instrumentSvg } from '../art/instruments.js';
import { dialEl } from '../boards/parts.js';
import { PLAYER_NAME } from '../art/players.js';
import { backdrop } from '../art/backdrop.js';

const NOTE_NAMES = ['A', 'G', 'E', 'D', 'C'];   // top to bottom; index into rows is 4 - row
const VOICES = ['celesta', 'violin', 'cello', 'harp', 'flute', 'clarinet', 'horn', 'trumpet', 'timpani', 'piano', 'triangle'];

export function deskScreen(app, { back = 'title' }) {
  const screen = document.createElement('div'); screen.className = 'screen desk';
  screen.innerHTML = `<div class="bg-set">${backdrop(5, 15)}</div><div class="bg-wall"></div><div class="ui"><div class="topbar"><span class="title">${UI.free.title}</span><div class="medal" aria-hidden="true"></div><div class="topright"></div></div>
    <div class="deskwrap"><div class="gridcol"><div class="hintline">${UI.free.hint}</div><div class="gridbox"></div></div>
    <div class="sidecol"><div class="voices"></div><div class="dials"></div></div></div>
    <div class="controls desk-controls"></div></div>`;
  const ui = screen.querySelector('.ui'); app.addHome(ui);
  const gridbox = screen.querySelector('.gridbox'); const voicesEl = screen.querySelector('.voices'); const dialsEl = screen.querySelector('.dials'); const ctl = screen.querySelector('.desk-controls');
  const backBtn = plate({ label: UI.nav.back, icon: 'back', id: 'back', onPress: async () => { app.synth.stop(); if (back === 'rest') { const d = await import('../story/director.js'); d.show(app); } else { const m = await import('./title.js'); app.go(m.titleScreen, {}); } } });
  screen.querySelector('.topright').appendChild(backBtn);
  let d = JSON.parse(JSON.stringify(app.s.desk));
  const undo = [];
  const save = () => app.set((s) => ({ ...s, desk: JSON.parse(JSON.stringify(d)) }));
  const cells = []; let page = 0;   // a tune is one bar of eight, or two; she sees one bar at a time
  // ladder labels and the grid: rows top (A) to bottom (C)
  const rowsEl = document.createElement('div'); rowsEl.className = 'rows';
  for (let r = 0; r < 5; r++) {
    const row = document.createElement('div'); row.className = 'drow';
    const lab = document.createElement('span'); lab.className = 'rlab'; lab.textContent = NOTE_NAMES[r]; row.appendChild(lab);
    for (let c = 0; c < 8; c++) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'cell'; b.dataset.row = String(4 - r); b.dataset.id = `cell:${c}:${4 - r}`; b.setAttribute('aria-label', `column ${c + 1}, note ${NOTE_NAMES[r]}`);
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); app.unlock(); toggle(page * 8 + c, 4 - r); });
      row.appendChild(b); cells.push(b);
    }
    rowsEl.appendChild(row);
  }
  const lampRow = document.createElement('div'); lampRow.className = 'drow lamps'; lampRow.innerHTML = '<span class="rlab"></span>' + Array.from({ length: 8 }, () => '<i class="clamp"></i>').join('');
  // one bar or two: the second bar is added by opening its tab
  const barRow = document.createElement('div'); barRow.className = 'barrow';
  const bars = [0, 1].map((i) => { const t = plate({ label: i === 0 ? 'Bar 1' : (d.notes.length > 8 ? 'Bar 2' : 'Add a bar'), icon: i === 0 ? null : 'note', id: `bar:${i}`, onPress: () => {
    if (i === 1 && d.notes.length === 8) { undo.push(JSON.stringify(d)); d.notes = [...d.notes, ...Array(8).fill(-1)]; save(); t.querySelector('.plate-label').textContent = 'Bar 2'; }
    page = i; paint(); } }); barRow.appendChild(t); return t; });
  gridbox.append(barRow, rowsEl, lampRow);
  function toggle(c, row) {
    undo.push(JSON.stringify(d)); if (undo.length > 40) undo.shift();
    d.notes[c] = d.notes[c] === row ? -1 : row; save(); paint();
    if (d.notes[c] >= 0) playNote(row);
  }
  const homeOf = () => (d.inst === 'celesta' ? 72 : INSTRUMENTS[d.inst].home);
  function playNote(row) {
    app.synth.run((m, t) => { m.stopAll(); m.note(d.inst, { midi: homeOf() + DESK_ROWS[row], dur: 0.6, level: d.dyn, at: t + 0.03 }); });
  }
  function paint() {
    if (page * 8 >= d.notes.length) page = 0;
    cells.forEach((b, i) => { const c = page * 8 + (i % 8); const row = 4 - Math.floor(i / 8); b.classList.toggle('on', d.notes[c] === row); });
    bars.forEach((t, i) => { t.classList.toggle('sel', i === page); t.classList.toggle('plus', i * 8 >= d.notes.length); });
    voices.forEach((v) => v.classList.toggle('sel', v.dataset.v === d.inst));
    medal.innerHTML = d.inst === 'celesta' ? voices[0].querySelector('svg').outerHTML : instrumentSvg(d.inst, { size: 96 });
    pad.classList.toggle('sel', d.pad); pad.setAttribute('aria-pressed', String(d.pad));
  }
  const medal = screen.querySelector('.medal');
  // voices
  const voices = VOICES.map((v) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'voice'; b.dataset.v = v; b.dataset.id = `voice:${v}`;
    const name = v === 'celesta' ? 'Music box' : INSTRUMENTS[v].name;
    b.setAttribute('aria-label', name);
    b.innerHTML = v === 'celesta' ? `<svg viewBox="0 0 100 100" class="inst"><rect x="14" y="40" width="72" height="44" rx="6" fill="#6E1426" stroke="#C9A24B" stroke-width="4"/><path d="M14 52H86" stroke="#C9A24B" stroke-width="2"/><circle cx="50" cy="30" r="10" fill="none" stroke="#E3C27A" stroke-width="4"/><path d="M50 40V16" stroke="#E3C27A" stroke-width="4"/></svg><span>${name}</span>` : `${instrumentSvg(v, { size: 52 })}<span>${name}</span>`;
    b.addEventListener('click', (e) => { e.preventDefault(); app.unlock(); undo.push(JSON.stringify(d)); d.inst = v; save(); paint(); playNote(2); });
    voicesEl.appendChild(b); return b;
  });
  const pad = document.createElement('button'); pad.type = 'button'; pad.className = 'padsw'; pad.dataset.id = 'pad'; pad.textContent = 'With strings';
  pad.addEventListener('pointerdown', (e) => { e.preventDefault(); d.pad = !d.pad; save(); paint(); });
  const speed = dialEl({ label: 'Speed', size: 76, values: TEMPO.map((t) => t.word), index: d.tempo, id: 'dial:speed', onChange: (i) => { d.tempo = i; save(); } });
  const vol = dialEl({ label: 'Volume', size: 76, values: DYNAMICS.map((m) => m.mark), index: d.dyn - 1, id: 'dial:vol', onChange: (i) => { d.dyn = i + 1; save(); } });
  dialsEl.append(pad, speed, vol);
  // controls
  const msg = document.createElement('div'); msg.className = 'deskmsg'; msg.setAttribute('aria-live', 'polite');
  let playing = null;
  const playBtn = plate({ label: UI.free.play, icon: 'play', kind: 'emerald', size: 'main', id: 'play', onPress: () => {
    app.unlock(); const len = app.synth.deskPiece(d, { rows: DESK_ROWS }); const total = d.notes.length; const sec = 60 / deskBpm(d.tempo);
    clearInterval(playing); let k = 0; const lamps = lampRow.querySelectorAll('.clamp');
    playing = setInterval(() => { if (k < total && Math.floor(k / 8) !== page) { page = Math.floor(k / 8); paint(); } lamps.forEach((l, i) => l.classList.toggle('on', i === k % 8 && k < total)); k += 1; if (k > total) { clearInterval(playing); lamps.forEach((l) => l.classList.remove('on')); } }, sec * 1000);
  } });
  const keep = plate({ label: UI.free.save, icon: 'keep', id: 'keep', onPress: () => {
    if (!d.notes.some((n) => n >= 0)) return;
    const same = (p) => p.inst === d.inst && p.notes.length === d.notes.length && p.pad === d.pad && p.tempo === d.tempo && p.dyn === d.dyn && p.notes.every((n, i) => n === d.notes[i]);
    if (app.s.pieces.some(same)) { msg.textContent = UI.free.already; app.say(UI.free.already, 'narrator'); return; }
    if (app.s.pieces.length >= 8) {
      msg.innerHTML = ''; msg.append(UI.free.full + ' ');
      msg.appendChild(plate({ label: UI.free.mypieces, icon: 'book', id: 'mypieces', onPress: async () => { app.synth.stop(); const m = await import('./programme.js'); app.go(m.programmeScreen, { back: 'desk', hallBack: back, page: 'pieces' }); } }));
      app.say(UI.free.full, 'narrator'); return;
    }
    const n = (app.s.pieces.reduce((m, p) => Math.max(m, p.n), 0)) + 1;
    app.set((s) => ({ ...s, pieces: [...s.pieces, { n, notes: [...d.notes], inst: d.inst, pad: d.pad, tempo: d.tempo, dyn: d.dyn, emblem: s.pieces.length % 6 }] }));
    msg.textContent = UI.free.saved; app.say(UI.free.saved, 'narrator'); app.synth.ui('chime');
  } });
  const undoBtn = plate({ label: UI.nav.undo, icon: 'undo', id: 'undo', repeat: true, onPress: () => { const p = undo.pop(); if (!p) return; d = JSON.parse(p); save(); paint(); speed.set(d.tempo); vol.set(d.dyn - 1); } });
  const clearBtn = plate({ label: 'Clear', icon: 'clear', id: 'clear', onPress: () => { undo.push(JSON.stringify(d)); d.notes = Array(d.notes.length).fill(-1); save(); paint(); } });
  ctl.append(undoBtn, clearBtn, playBtn, keep, msg);
  paint();
  app.ambient.set(null);
  setTimeout(() => app.say(UI.free.hint, 'narrator'), 600);
  return { el: screen, destroy() { clearInterval(playing); }, resize() {}, info: () => ({ screen: 'desk' }), rect: (name) => (name === 'back' ? backBtn.getBoundingClientRect() : screen.querySelector(`[data-id="${name}"]`)?.getBoundingClientRect() || null) };
}
deskScreen.screenName = 'desk';
