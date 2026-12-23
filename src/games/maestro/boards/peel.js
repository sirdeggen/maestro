// P13: five strips of light, A to E, five players playing at once. Tap a strip to hear only that layer. A card dropped on a
// strip is a guess: it stays only if it is that layer's instrument; otherwise it goes home and the strip glows half
// if the card is at least from the right family.
import { INSTRUMENTS, LAYERS } from '../music/theory.js';
import { LABELS } from '../story/script.js';
import { wantedFor } from '../puzzles/logic.js';
import { cardHtml, NAMES, rectOf, dragAction, tapAction } from './parts.js';
import { plate, lamp } from '../art/ui.js';

export function createBoard(ctx, extras) {
  const { kit, table, puzzle: p, synth } = ctx;
  const want = wantedFor(p); const cards = p.data.cards; const layers = p.data.layers;
  let geo = null; let busy = false;
  const heard = new Set();   // strips she has listened to: a card is a guess about a voice she has heard
  const strips = layers.map((l, i) => {
    const el = document.createElement('div'); el.className = 'strip-glass'; el.dataset.id = `strip:${l}`;
    const lp = lamp(false, 24); el.innerHTML = `<b>${LABELS.peel.strip(l)}</b><canvas class="wave" width="300" height="40"></canvas><span class="got"></span>`; el.prepend(lp);
    const cv = el.querySelector('canvas'); const x = cv.getContext('2d'); x.strokeStyle = 'rgba(255,240,192,.6)'; x.lineWidth = 2; x.beginPath();
    for (let k = 0; k <= 300; k += 2) { const y = 20 + Math.sin(k * (0.05 + i * 0.018) + i) * (6 + i * 2) * Math.sin(k * 0.012 + 1); k ? x.lineTo(k, y) : x.moveTo(k, y); } x.stroke();
    el.addEventListener('pointerdown', (e) => { if (kit.selected()) { const sel = kit.selected(); kit.deselect(); tryDrop(sel.slice(5), i); return; } e.preventDefault(); synth.layers([want[i]]); heard.add(i); el.classList.add('heard'); lit(i); ctx.reaction('listen'); });
    table.appendChild(el); return { el, lamp: lp, got: el.querySelector('.got') };
  });
  const lit = (i) => { strips[i].el.classList.add('playing'); setTimeout(() => strips[i].el.classList.remove('playing'), 3300); };
  cards.forEach((c) => kit.add(`card:${c}`, cardHtml(c), { w: 84, h: 104, handlers: {
    targets: () => strips.map((s, i) => ({ key: `strip:${i}`, ...stripRect(i), glowEl: s.el })),
    drop: (id, key) => { if (!key) { render(); return; } tryDrop(c, Number(key.slice(6))); },
    press: () => { synth.call(c, 4); ctx.reaction('listen'); },
    tap: () => 'select',
  } }));
  extras.appendChild(plate({ label: LABELS.peel.all, icon: 'hear', id: 'all', onPress: () => { synth.layers(want); strips.forEach((_, i) => lit(i)); ctx.reaction('listen'); } }));
  function tryDrop(c, i) {
    if (busy || ctx.state.placed.includes(c) || ctx.state.placed[i]) { render(); return; }
    if (!heard.has(i)) { // listen first: the strip asks to be tapped, and the card waits
      const s = strips[i].el; s.classList.add('ask'); setTimeout(() => s.classList.remove('ask'), 1400); ctx.say(LABELS.peel.listenFirst); render(); return;
    }
    busy = true; const t = kit.get(`card:${c}`); const r = stripRect(i);
    kit.place(`card:${c}`, r.x + r.w - t.w - 8, r.y - 20, { z: 10, scale: 0.8 }); synth.call(c, 4);
    if (want[i] === c) { strips[i].lamp.classList.add('on'); setTimeout(() => { busy = false; ctx.commit({ card: c, slot: i }); ctx.reaction('fit'); synth.ui('place'); }, 600); }
    else {
      const near = INSTRUMENTS[c].family === INSTRUMENTS[want[i]].family; if (near) strips[i].lamp.classList.add('half'); ctx.reaction('think');
      setTimeout(() => { strips[i].lamp.classList.remove('half'); busy = false; render(); }, 900);
    }
  }
  const stripRect = (i) => ({ x: geo.sx, y: geo.sy + i * (geo.sh + geo.sg), w: geo.sw, h: geo.sh });
  function layout(w, h, mode) {
    const L = mode === 'L'; const S = mode === 'S';
    const sh = S ? 52 : Math.max(56, Math.min(64, Math.floor((h - 20) / 5.6)));
    const cw = S ? 72 : L ? 92 : 88; const ch = Math.round(cw * (S ? 1.25 : 1.22));
    const sw = L ? Math.min(520, w - 4 * (cw + 8) - 40) : w - 20; const sx = 12; const sg = L ? 10 : S ? 6 : 8;
    geo = { w, h, L, S, sh, sw, sx, sy: 10, sg, cw, ch };
    cards.forEach((c) => kit.resize(`card:${c}`, cw, ch));
    strips.forEach((s, i) => { const r = stripRect(i); s.el.style.cssText = `position:absolute;left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;`; });
  }
  function render() {
    if (!geo) return;
    const placed = ctx.state.placed; const free = cards.filter((c) => !placed.includes(c));
    const { cw, ch, L } = geo;
    free.forEach((c, k) => {
      let x; let y;
      if (L) { const cols = 4; const rows = Math.ceil(cards.length / cols); x = geo.sx + geo.sw + 24 + (k % cols) * (cw + 8); y = Math.max(8, (geo.h - rows * (ch + 6)) / 2) + Math.floor(k / cols) * (ch + 6); }
      else { const perRow = 5; x = (geo.w - (perRow * (cw + 2) - 2)) / 2 + (k % perRow) * (cw + 2); y = geo.sy + 5 * (geo.sh + geo.sg) + 6 + Math.floor(k / perRow) * (ch + 2); }
      kit.place(`card:${c}`, x, y, { z: 2 }); kit.get(`card:${c}`).el.style.pointerEvents = '';
    });
    placed.forEach((c, i) => { if (!c) { strips[i].got.textContent = ''; strips[i].lamp.classList.remove('on'); return; } strips[i].got.textContent = NAMES[c]; strips[i].lamp.classList.add('on'); const r = stripRect(i); kit.place(`card:${c}`, r.x + r.w - geo.cw * 0.6 - 6, r.y + 2, { z: 5, scale: 0.5 }); kit.get(`card:${c}`).el.style.pointerEvents = 'none'; });
  }
  return {
    layout, render,
    hintRects(move) { return { pieces: [rectOf(kit.get(`card:${move.card}`))], places: [stripRect(move.slot)] }; },
    hintSound(move, shown) { synth.layers([move.card]); },
    action(move) {
      if (!heard.has(move.slot)) return tapAction(table, stripRect(move.slot), `listen to strip ${layers[move.slot]}`);
      return dragAction(table, rectOf(kit.get(`card:${move.card}`)), stripRect(move.slot), `${move.card} to strip ${layers[move.slot]}`);
    },
    rect(name) { if (name.startsWith('strip:')) return table.querySelector(`[data-id="${name}"]`)?.getBoundingClientRect(); if (name.startsWith('card:')) return kit.get(name)?.el.getBoundingClientRect(); return null; },
    destroy() {},
  };
}
