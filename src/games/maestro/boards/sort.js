// P03: four hoops, four ways to begin a sound. Cards start face-down; a dropped card flips and shows how
// its sound begins. It stays in its own hoop; in another, it slides out and the hoop's picture glows.
import { INSTRUMENTS } from '../music/theory.js';
import { LABELS } from '../story/script.js';
import { instrumentSvg } from '../art/instruments.js';
import { cardHtml, NAMES, rectOf, dragAction } from './parts.js';

const PICT = {
  bowed: '<path d="M8 40Q30 28 52 40" fill="none" stroke="#CDBF9F" stroke-width="1.6"/><path d="M6 20L54 34" stroke="#F4E9D2" stroke-width="3" stroke-linecap="round"/><path d="M6 20L54 34" stroke="#2A1A10" stroke-width="1" stroke-linecap="round"/>',
  plucked: '<path d="M8 36H52" stroke="#CDBF9F" stroke-width="1.4"/><path d="M8 36Q30 28 52 36" fill="none" stroke="#CDBF9F" stroke-width="1" opacity=".6"/><path d="M26 10C22 12 22 22 26 28L28 34L34 30L32 22C34 16 32 10 26 10Z" fill="#F2D0B1" stroke="#8A6A24" stroke-width="1.2"/>',
  blown: '<circle cx="24" cy="30" r="14" fill="#F2D0B1" stroke="#8A6A24" stroke-width="1.2"/><circle cx="17" cy="33" r="5" fill="#E9A58F" opacity=".7"/><circle cx="31" cy="33" r="5" fill="#E9A58F" opacity=".7"/><circle cx="24" cy="36" r="3" fill="#8C2F36"/><circle cx="19" cy="26" r="1.8" fill="#33200F"/><circle cx="29" cy="26" r="1.8" fill="#33200F"/><path d="M40 32H54M40 26H52M40 38H52" stroke="#E3C27A" stroke-width="1.8" stroke-linecap="round"/>',
  struck: '<ellipse cx="30" cy="42" rx="20" ry="7" fill="#F4E9D2" stroke="#C9A24B" stroke-width="2"/><path d="M10 42V50C10 56 50 56 50 50V42" fill="#B5532E" stroke="#5E2A14" stroke-width="1.2"/><path d="M42 8L32 36" stroke="#3A2418" stroke-width="2.6" stroke-linecap="round"/><circle cx="43" cy="7" r="4.4" fill="#F4E9D2" stroke="#8A6A24"/>',
};
const pict = (h, size = 56) => `<svg viewBox="0 0 60 60" width="${size}" height="${size}" aria-hidden="true">${PICT[h]}</svg>`;

export function createBoard(ctx) {
  const { kit, table, puzzle: p, synth } = ctx;
  const hoops = p.data.hoops; const cards = p.data.cards;
  let geo = null; let busy = false;
  const hoopEls = hoops.map((h) => {
    const t = kit.add(`hoop:${h}`, `<div class="hoop"><svg viewBox="0 0 170 170" aria-hidden="true"><circle cx="85" cy="85" r="80" fill="#140E12" fill-opacity=".7" stroke="url(#gold)" stroke-width="8"/><circle cx="85" cy="85" r="70" fill="none" stroke="#8A6A24" stroke-width="2"/></svg><div class="hp">${pict(h, 64)}</div><div class="hl">${LABELS.hoops[h]}</div></div>`, { w: 170, h: 170, drag: false, handlers: { tap: () => { const sel = kit.selected(); if (sel) { kit.deselect(); tryDrop(sel.slice(5), h); } return true; } } });
    return t;
  });
  cards.forEach((c) => {
    kit.add(`card:${c}`, cardHtml(c, { back: true }), { w: 84, h: 104, handlers: {
      targets: () => hoops.map((h) => ({ key: `hoop:${h}`, ...rectOf(kit.get(`hoop:${h}`)), glowEl: kit.get(`hoop:${h}`).el })),
      drop: (id, key) => { if (!key) { render(); return; } tryDrop(c, key.slice(5)); },
      press: () => { if (!busy) synth.call(c, 4); ctx.reaction('listen'); },
      tap: () => 'select',
    } });
  });
  const faceUp = (c) => { const t = kit.get(`card:${c}`); t.el.innerHTML = cardHtml(c); t.el.classList.add('flip'); setTimeout(() => t.el.classList.remove('flip'), 500); };
  const faceDown = (c) => { kit.get(`card:${c}`).el.innerHTML = cardHtml(c, { back: true }); };
  const chip = (c) => { const t = kit.get(`card:${c}`); t.el.innerHTML = `<div class="chip" title="${NAMES[c]}">${instrumentSvg(c, { size: 56 })}</div>`; };

  function tryDrop(c, hoop) {
    if (busy) { render(); return; }
    const done = Object.values(ctx.state.hoops).flat().includes(c); if (done) { render(); return; }
    busy = true; faceUp(c);
    const hb = kit.get(`hoop:${hoop}`);
    const t = kit.get(`card:${c}`);
    kit.place(`card:${c}`, hb.x + (hb.w - t.w) / 2, hb.y + hb.h - t.h - 4, { z: 10, scale: 0.9 });
    const right = INSTRUMENTS[c].how === hoop;
    synth.call(c, 4);
    if (right) {
      hb.el.classList.add('glowok');
      setTimeout(() => { busy = false; hb.el.classList.remove('glowok'); chip(c); ctx.commit({ card: c, hoop }); ctx.reaction('fit'); synth.ui('place'); }, 600);
    } else {
      const own = kit.get(`hoop:${INSTRUMENTS[c].how}`);
      own.el.classList.add('glowhint'); ctx.reaction('think');
      setTimeout(() => { own.el.classList.remove('glowhint'); busy = false; faceDown(c); render(); }, 1000);
    }
  }
  function layout(w, h, mode) {
    const small = mode === 'S'; const port = mode === 'P';
    const hs = small ? 84 : 170; const cw = small ? 64 : (port ? 122 : 90); const ch = small ? 80 : (port ? 150 : 112);
    geo = { w, h, hs, cw, ch, small, port };
    hoops.forEach((hh) => kit.resize(`hoop:${hh}`, hs, hs));
    cards.forEach((c) => { const placed = Object.values(ctx.state.hoops).flat().includes(c); kit.resize(`card:${c}`, placed ? 56 : cw, placed ? 56 : ch); });
    for (const t of table.querySelectorAll('.hoop')) { t.style.setProperty('--hs', `${hs}px`); }
  }
  function render() {
    if (!geo) return;
    const { w, h, hs, cw, ch, small } = geo;
    const gap = Math.min(40, (w - 20 - hs * 4) / 3);
    const x0 = (w - (hs * 4 + gap * 3)) / 2;
    const rows = small ? 3 : (geo.port ? 2 : 1);
    const hy = Math.max(6, (h - hs - 38 - rows * (ch + 6)) / 3);
    const cardsTop = hy + hs + 38;
    hoops.forEach((hh, i) => { kit.place(`hoop:${hh}`, x0 + i * (hs + gap), hy, { anim: false }); });
    const done = ctx.state.hoops;
    const placedIds = new Set(Object.values(done).flat());
    const chipS = small ? 36 : 56;
    hoops.forEach((hh, i) => {
      done[hh].forEach((c, k) => {
        const t = kit.get(`card:${c}`); if (!t.chip) { t.chip = true; chip(c); }
        kit.resize(`card:${c}`, chipS, chipS);
        // the placed cards lie in an arc in the lower half of the hoop, so its picture clue stays in view
        const n = done[hh].length; const cs = Math.min(chipS, Math.round(hs * 0.22));
        kit.resize(`card:${c}`, cs, cs);
        const ang = n === 1 ? Math.PI / 2 : Math.PI * (0.18 + 0.64 * (k / (n - 1)));
        const R = hs * 0.34;
        const cx = x0 + i * (hs + gap) + hs / 2 + R * Math.cos(ang) * (n === 1 ? 0 : 1);
        const cy = hy + hs * 0.5 + R * Math.sin(ang) + (n === 1 ? hs * 0.04 : 0);
        kit.place(`card:${c}`, cx - cs / 2, cy - cs / 2, { z: 5, scale: 1 });
        t.el.style.pointerEvents = 'none';
      });
    });
    const free = cards.filter((c) => !placedIds.has(c));
    const perRow = Math.max(1, Math.ceil(free.length / rows));
    free.forEach((c, k) => {
      const t = kit.get(`card:${c}`); if (t.chip) { t.chip = false; faceDown(c); }
      kit.resize(`card:${c}`, cw, ch); t.el.style.pointerEvents = '';
      const r = Math.floor(k / perRow); const idx = k % perRow;
      const inRow = Math.min(perRow, free.length - r * perRow);
      const rw = inRow * cw + (inRow - 1) * 8;
      kit.place(`card:${c}`, (w - rw) / 2 + idx * (cw + 8), cardsTop + r * (ch + 6), { z: 2 });
    });
  }
  return {
    layout, render,
    hintRects(move) { return { pieces: [rectOf(kit.get(`card:${move.card}`))], places: [rectOf(kit.get(`hoop:${move.hoop}`))] }; },
    hintSound(move) { synth.call(move.card, 4); },
    action(move) { return dragAction(table, rectOf(kit.get(`card:${move.card}`)), rectOf(kit.get(`hoop:${move.hoop}`)), `${move.card} to ${move.hoop}`); },
    rect(name) { if (name.startsWith('hoop:')) return kit.get(name)?.el.getBoundingClientRect(); if (name.startsWith('card:')) return kit.get(name)?.el.getBoundingClientRect(); return null; },
    destroy() {},
  };
}
