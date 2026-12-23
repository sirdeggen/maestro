// P08: five music boxes play one tune at five speeds. Each has a pendulum swinging at its own beat; line them up
// from slowest to fastest. When the row is in order the pendulums fall into a wave and the tempo words appear.
import { TEMPO, tempoWord } from '../music/theory.js';
import { LABELS } from '../story/script.js';
import { plate } from '../art/ui.js';
import { rectOf, dragAction } from './parts.js';

export function createBoard(ctx, extras) {
  const { kit, table, puzzle: p, synth } = ctx;
  const boxes = p.data.boxes; const n = boxes.length;
  let geo = null;
  const slotEls = boxes.map((_, i) => { const d = document.createElement('div'); d.className = 'shelf-slot'; d.dataset.id = `slot:${i + 1}`; table.appendChild(d); return d; });
  const words = boxes.map(() => { const d = document.createElement('div'); d.className = 'tempo-word'; table.appendChild(d); return d; });
  const ribbon = document.createElement('div'); ribbon.className = 'shelf-ribbon'; ribbon.innerHTML = `<span>${LABELS.shelf.ribbon[0]}</span><i>›</i><span>${LABELS.shelf.ribbon[1]}</span><i>›</i><span>${LABELS.shelf.ribbon[2]}</span>`; table.appendChild(ribbon);
  boxes.forEach((bpm) => {
    const half = (60 / bpm).toFixed(3);
    kit.add(`box:${bpm}`, `<div class="mbox"><svg viewBox="0 0 120 130" aria-hidden="true"><rect x="10" y="70" width="100" height="54" rx="6" fill="url(#velvetV)" stroke="url(#gold)" stroke-width="4"/><path d="M14 90H106" stroke="#C9A24B" stroke-width="2"/><circle cx="60" cy="100" r="9" fill="url(#gold)" stroke="#5E4514"/><rect x="20" y="36" width="80" height="38" rx="19" fill="url(#brass)" stroke="#5E4514" stroke-width="2"/><path d="M34 44V68M46 44V68M58 44V68M70 44V68M82 44V68" stroke="#5E4514" stroke-width="2"/><path d="M110 98H122" stroke="#E3C27A" stroke-width="4" stroke-linecap="round"/></svg><div class="pend" style="--half:${half}s"><i class="rod"></i><i class="bob"></i></div></div>`, { w: 120, h: 130, handlers: {
      targets: () => slotEls.map((_, i) => ({ key: `slot:${i}`, ...slotRect(i), glowEl: slotEls[i] })),
      drop: (id, key) => { if (!key) { render(); return; } ctx.commit({ bpm, slot: Number(key.slice(5)) }); synth.ui('place'); },
      press: () => { synth.box(bpm); ctx.reaction('listen'); },
      tap: () => 'select',
      dbl: () => ctx.commit({ bpm, slot: null }),
    } });
  });
  extras.appendChild(plate({ label: LABELS.shelf.row, icon: 'hear', id: 'hear-row', onPress: () => { const order = ctx.state.order.filter((b) => b != null); synth.row(order.length ? order : [...boxes].sort((a, b) => a - b)); ctx.reaction('listen'); } }));
  const slotRect = (i) => ({ x: geo.x0 + i * (geo.sw + geo.gap), y: geo.sy, w: geo.sw, h: geo.sh });
  function layout(w, h, mode) {
    const S = mode === 'S'; const sw = Math.min(S ? 68 : mode === 'P' ? 136 : 150, Math.floor((w - 24) / n) - 6); const bw = Math.min(120, sw);
    const sh = S ? 96 : 150; const gap = Math.max(4, Math.min(20, (w - 24 - n * sw) / Math.max(1, n - 1)));
    const x0 = (w - (n * sw + (n - 1) * gap)) / 2; const sy = S ? 54 : 70;
    geo = { w, h, sw, sh, gap, x0, sy, bw, by: sy + sh + 28 };
    slotEls.forEach((d, i) => { const r = slotRect(i); d.style.cssText = `position:absolute;left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;`; });
    ribbon.style.cssText = `position:absolute;left:${x0}px;width:${n * sw + (n - 1) * gap}px;top:8px;`;
    boxes.forEach((b) => kit.resize(`box:${b}`, bw, Math.round(bw * 1.08)));
  }
  function render() {
    if (!geo) return;
    const order = ctx.state.order; const sorted = !ctx.issues().length;
    const tray = boxes.filter((b) => !order.includes(b));
    const tw = tray.length * (geo.bw + 12) - 12; const tx = (geo.w - tw) / 2;
    boxes.forEach((b) => {
      const at = order.indexOf(b); const t = kit.get(`box:${b}`);
      if (at >= 0) { const r = slotRect(at); kit.place(`box:${b}`, r.x + (r.w - t.w) / 2, r.y + (r.h - t.h) / 2 + 6, { z: 4 }); t.el.style.setProperty('--wave', `${at * 0.12}s`); }
      else { const i = tray.indexOf(b); kit.place(`box:${b}`, tx + i * (geo.bw + 12), geo.by + 10 + (i % 2) * 10, { z: 3 }); t.el.style.setProperty('--wave', '0s'); }
      t.el.classList.toggle('waving', sorted);
    });
    words.forEach((d, i) => { const b = order[i]; const r = slotRect(i); d.style.cssText = `position:absolute;left:${r.x}px;width:${r.w}px;top:${r.y + r.h + 2}px;`; d.textContent = sorted && b != null ? tempoWord(b) : ''; });
  }
  return {
    layout, render,
    hintRects(move) { return { pieces: [rectOf(kit.get(`box:${move.bpm}`))], places: [slotRect(move.slot)] }; },
    hintSound(move) { synth.box(move.bpm); },
    action(move) { return dragAction(table, rectOf(kit.get(`box:${move.bpm}`)), slotRect(move.slot), `box ${move.bpm} to slot ${move.slot + 1}`); },
    rect(name) { if (name.startsWith('box:')) return kit.get(name)?.el.getBoundingClientRect(); if (name.startsWith('slot:')) return slotEls[Number(name.slice(5)) - 1]?.getBoundingClientRect(); return null; },
    destroy() {},
  };
}
