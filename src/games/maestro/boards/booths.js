// P01, P02: velvet booths, each with a voice. Tap a booth to hear it; give it the card that is the same voice.
// A card dropped on a booth plays its own voice and the booth's at the same moment: the same voice fuses
// into one sound, a different one is heard beside it, and the card goes home.
import { INSTRUMENTS } from '../music/theory.js';
import { wantedFor } from '../puzzles/logic.js';
import { cardHtml, NAMES, rectOf, dragAction, tapAction } from './parts.js';
import { lamp } from '../art/ui.js';

export function createBoard(ctx, extras) {
  const { kit, table, puzzle: p, app, synth } = ctx;
  const wanted = wantedFor(p);
  const n = wanted.length;
  const cards = p.data.cards;
  let geo = null; let busy = false;
  const booths = [];

  function boothHtml(i) {
    return `<svg viewBox="0 0 150 190" preserveAspectRatio="none" aria-hidden="true"><path d="M4 186V70A71 71 0 0 1 146 70V186Z" fill="#14040A" stroke="url(#gold)" stroke-width="5"/><path d="M14 186V72A61 61 0 0 1 136 72V186Z" fill="url(#velvet)"/><path d="M75 12V186M44 22V186M106 22V186" stroke="#A63248" stroke-width="2" opacity=".28"/><path d="M14 186V72A61 61 0 0 1 136 72V186Z" fill="url(#shade)"/><path d="M14 90C40 70 110 70 136 90" fill="none" stroke="#FFF0C0" stroke-width="1.5" opacity=".25"/></svg><div class="num"></div><div class="plaque"><span>${i + 1}</span></div>`;
  }
  // booths
  wanted.forEach((id, i) => {
    const el = document.createElement('div');
    const t = kit.add(`booth:${i}`, `<div class="booth-inner" style="width:100%;height:100%;position:relative">${boothHtml(i)}</div>`, {
      w: 150, h: 190, drag: false,
      handlers: {
        tap: () => {
          const sel = kit.selected();
          if (sel && sel.startsWith('card:')) { const c = sel.slice(5); kit.deselect(); tryDrop(c, i); return true; }
          playBooth(i); return true;
        },
      },
    });
    const num = t.el.querySelector('.num'); const l = lamp(false, 24); num.appendChild(l);
    booths.push({ t, lamp: l, plaque: t.el.querySelector('.plaque span') });
  });
  // cards
  cards.forEach((c) => {
    kit.add(`card:${c}`, cardHtml(c), { w: 104, h: 130, handlers: {
      targets: () => booths.map((b, i) => ({ key: `booth:${i}`, ...rectOf(b.t), glowEl: b.t.el })),
      drop: (id, key, info) => { if (!key) { render(); return; } tryDrop(c, Number(key.split(':')[1])); },
      press: () => { if (!busy) synth.call(c, 4); ctx.reaction('listen'); },
      tap: () => 'select',
    } });
  });

  function playBooth(i) { if (busy) return; synth.call(wanted[i], 4); ctx.reaction('listen'); booths[i].t.el.classList.add('pulse'); setTimeout(() => booths[i].t.el.classList.remove('pulse'), 600); lampPulse(i); }
  function lampPulse(i) { booths[i].lamp.classList.add('on'); setTimeout(() => { if (!ctx.state.placed[i]) booths[i].lamp.classList.remove('on'); }, 1200); }

  function tryDrop(card, i) {
    if (busy || ctx.state.placed.includes(card)) { render(); return; }
    if (ctx.state.placed[i]) { render(); return; }
    // both voices at once, the same call
    synth.callMany([card, wanted[i]], 4);
    const fits = wanted[i] === card;
    busy = true;
    const t = kit.get(`card:${card}`); const b = booths[i].t;
    kit.place(`card:${card}`, b.x + (b.w - t.w) / 2, b.y + geo.bh * 0.12, { z: 10, scale: 0.9 });
    if (fits) {
      booths[i].lamp.classList.add('on');
      // the sound made visible: gold arcs ripple out of the booth and a spotlight cone falls on the card
      if (!ctx.app.reduced) { const rp = document.createElement('i'); rp.className = 'sound-ripple'; rp.innerHTML = '<b></b><b></b><b></b><s></s>'; b.el.appendChild(rp); setTimeout(() => rp.remove(), 1500); }
      setTimeout(() => { busy = false; ctx.commit({ card, slot: i }); ctx.reaction('fit'); synth.ui('place'); }, 650);
    } else {
      booths[i].lamp.classList.add('half');
      // seen without sound: the card shakes, an amber lamp pulses above it and the booth's velvet dims
      const miss = document.createElement('i'); miss.className = 'miss-lamp'; b.el.appendChild(miss);
      t.el.classList.add('wobble'); b.el.classList.add('misfit');
      ctx.reaction('think');
      setTimeout(() => { booths[i].lamp.classList.remove('half'); t.el.classList.remove('wobble'); b.el.classList.remove('misfit'); miss.remove(); busy = false; render(); }, 900);
    }
  }

  function layout(w, h, mode) {
    const small = mode === 'S';
    // booths and cards grow with the table, so a tall or wide table is not left mostly empty
    const bw0 = n <= 2 ? 200 : 150; const cw0 = n <= 2 ? 132 : 120;
    const f = small ? 1 : Math.max(0.92, Math.min(2.1, (h - 48) / (190 + 42 + cw0 * 1.22), (w - 40) / (n * bw0 + (n - 1) * 30)));
    const bw = small ? 80 : Math.round(bw0 * f); const bh = small ? 104 : Math.round(190 * f); const cw = small ? 80 : Math.round(cw0 * f); const ch = small ? 100 : Math.round(cw * 1.22);
    const gap = Math.min(small ? 14 : 36, (w - 24 - n * bw) / Math.max(1, n - 1));
    const total = n * bw + (n - 1) * gap;
    const topPad = Math.max(10, (h - (bh + ch + 36)) / 2);
    geo = { bw, bh, cw, ch, x0: (w - total) / 2, gap, y0: topPad, y1: topPad + bh + 34, w, h };
    booths.forEach((b) => kit.resize(`booth:${booths.indexOf(b)}`, bw, bh));
    cards.forEach((c) => kit.resize(`card:${c}`, cw, ch));
  }
  function render() {
    if (!geo) return;
    const placed = ctx.state.placed;
    booths.forEach((b, i) => {
      kit.place(`booth:${i}`, geo.x0 + i * (geo.bw + geo.gap), geo.y0, { anim: false });
      b.lamp.classList.toggle('on', Boolean(placed[i])); b.lamp.classList.remove('half');
      b.plaque.textContent = placed[i] ? NAMES[placed[i]] : String(i + 1);
    });
    // trays: cards not yet placed, spread along the bottom
    const free = cards.filter((c) => !placed.includes(c));
    const tw = free.length * geo.cw + (free.length - 1) * 16; const tx = (geo.w - tw) / 2;
    cards.forEach((c) => {
      const slot = placed.indexOf(c);
      if (slot >= 0) { const b = kit.get(`booth:${slot}`); kit.place(`card:${c}`, b.x + (b.w - geo.cw * 0.9) / 2, b.y + geo.bh * 0.12, { z: 5, scale: 0.9 }); kit.get(`card:${c}`).el.style.pointerEvents = 'none'; }
      else { const k = free.indexOf(c); kit.get(`card:${c}`).el.style.pointerEvents = ''; kit.place(`card:${c}`, tx + k * (geo.cw + 16), geo.y1 + 8, { z: 2 }); }
    });
  }
  return {
    layout, render,
    hintRects(move) { const t = kit.get(`card:${move.card}`); const b = kit.get(`booth:${move.slot}`); return { pieces: [rectOf(t)], places: [rectOf(b)] }; },
    hintSound(move, shown) { synth.callMany([move.card, wanted[move.slot]], 4); },
    action(move) { return dragAction(table, rectOf(kit.get(`card:${move.card}`)), rectOf(kit.get(`booth:${move.slot}`)), `card ${move.card} to booth ${move.slot + 1}`); },
    rect(name) {
      if (name.startsWith('booth:')) return kit.get(`booth:${Number(name.slice(6)) - 1}`)?.el.getBoundingClientRect();
      if (name.startsWith('card:')) return kit.get(name)?.el.getBoundingClientRect();
      return null;
    },
    destroy() {},
  };
}
