// P11: phrase cards on a staff. A tune goes away and comes home: the cards are A (home, a circle), B (away, a
// square) and C (nearly home, a diamond). A home lamp at the right end of the staff lights when the last card ends on home.
import { PHRASES } from '../music/theory.js';
import { LABELS } from '../story/script.js';
import { LOGIC } from '../puzzles/logic.js';
import { formIssues } from '../puzzles/check.js';
import { plate } from '../art/ui.js';
import { rectOf, dragAction, tapAction } from './parts.js';

const SHAPE = { A: '<circle cx="20" cy="20" r="14" fill="#6E1426" stroke="#C9A24B" stroke-width="3"/>', B: '<rect x="7" y="7" width="26" height="26" fill="#0F6B54" stroke="#C9A24B" stroke-width="3"/>', C: '<path d="M20 4L36 20L20 36L4 20Z" fill="#8A6A24" stroke="#FFF0C0" stroke-width="3"/>' };
const contour = (L) => { const ns = PHRASES[L].map((n) => n[2]); const lo = Math.min(...ns); const hi = Math.max(...ns); return ns.map((m, i) => `${6 + i * 12},${34 - ((m - lo) / (hi - lo || 1)) * 26}`).join(' '); };

export function createBoard(ctx, extras) {
  const { kit, table, puzzle: p, synth } = ctx;
  let geo = null; let built = -1; let ids = [];
  const staff = document.createElement('div'); staff.className = 'staff'; table.appendChild(staff);
  const home = document.createElement('div'); home.className = 'homelamp'; home.innerHTML = `<svg viewBox="0 0 70 64"><path d="M6 60V30A29 29 0 0 1 64 30V60" fill="none" stroke="url(#gold)" stroke-width="5"/><circle cx="35" cy="34" r="12" class="hb" fill="#2A1A12" stroke="#C9A24B" stroke-width="3"/></svg><span>${LABELS.form.home}</span>`; table.appendChild(home);
  const rl = document.createElement('div'); rl.className = 'bround'; table.appendChild(rl);
  const slotEls = [];
  const playAll = plate({ label: LABELS.form.play, icon: 'play', kind: 'emerald', id: 'play-all', onPress: () => { const sl = ctx.state.slots[ctx.state.round].filter(Boolean); if (sl.length) synth.formAll(sl); ctx.reaction('listen'); } });
  const nextRound = plate({ label: 'Next round', icon: 'next', kind: 'emerald', id: 'next-round', onPress: () => ctx.commit({ next: true }) }); nextRound.hidden = true;
  extras.append(playAll, nextRound);
  const rd = () => p.data.rounds[ctx.state.round];

  function build() {
    kit.clear(); for (const e of slotEls) e.remove(); slotEls.length = 0;
    const r = rd(); ids = r.cards.map((c, i) => `c${i}`);
    for (let k = 0; k < r.slots; k++) { const d = document.createElement('div'); d.className = 'fslot'; d.dataset.id = `slot:${k + 1}`; d.innerHTML = `<span>${LABELS.form.slot(k + 1)}</span>`; table.appendChild(d); slotEls.push(d); }
    r.cards.forEach((L, i) => {
      kit.add(`c${i}`, `<div class="pcard"><svg viewBox="0 0 40 40" class="shape">${SHAPE[L]}</svg><div class="let">${L}</div><svg viewBox="0 0 100 40" class="contour"><polyline points="${contour(L)}" fill="none" stroke="#6E1426" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`, { w: 112, h: 140, handlers: {
        targets: () => slotEls.map((_, k) => ({ key: `slot:${k}`, ...slotRect(k), glowEl: slotEls[k] })),
        drop: (id, key) => {
          const slot = key == null ? null : Number(key.slice(5));
          const cur = ctx.state.slots[ctx.state.round].indexOf(L); // not used for duplicates; see below
          const from = fromSlot(id);
          if (key == null) { if (from >= 0) ctx.commit({ from, slot: null }); else render(); return; }
          if (from >= 0) ctx.commit({ from, slot });
          else ctx.commit({ card: L, slot });
          synth.ui('place');
        },
        press: () => synth.form(L),
        tap: () => 'select',
        dbl: (id) => { const f = fromSlot(id); if (f >= 0) ctx.commit({ from: f, slot: null }); },
      } });
    });
    built = ctx.state.round;
  }
  // which slot a tile sits in: pair slot letters with the unused tile of that letter, in order
  let assign = {};
  function compute() {
    const r = rd(); const used = new Set(); assign = {};
    ctx.state.slots[ctx.state.round].forEach((L, k) => { if (!L) return; const i = r.cards.findIndex((c, j) => c === L && !used.has(`c${j}`)); if (i >= 0) { used.add(`c${i}`); assign[`c${i}`] = k; } });
  }
  const fromSlot = (id) => (assign[id] != null ? assign[id] : -1);
  const slotRect = (k) => ({ x: geo.x0 + k * (geo.cw + geo.gap), y: geo.sy, w: geo.cw, h: geo.ch });
  function layout(w, h, mode) { geo = { w, h, mode }; }
  function render() {
    if (!geo) return;
    if (built !== ctx.state.round) build();
    compute();
    const r = rd(); const S = geo.mode === 'S'; const cw = S ? 68 : Math.max(112, Math.min(210, Math.floor((geo.h - 104) / 2.5), Math.floor((geo.w - 130) / (r.slots + 0.8)))); const ch = Math.round(cw * 1.25);
    const gap = Math.min(14, (geo.w - 100 - r.slots * cw) / Math.max(1, r.slots - 1));
    const x0 = (geo.w - 80 - (r.slots * cw + (r.slots - 1) * gap)) / 2 + 10;
    geo = { ...geo, cw, ch, gap, x0, sy: 52 };
    slotEls.forEach((d, k) => { const sr = slotRect(k); d.style.cssText = `position:absolute;left:${sr.x}px;top:${sr.y}px;width:${sr.w}px;height:${sr.h}px;`; });
    staff.style.cssText = `position:absolute;left:${x0 - 14}px;top:${geo.sy - 8}px;width:${r.slots * (cw + gap) - gap + 28}px;height:${ch + 16}px;`;
    home.style.cssText = `position:absolute;left:${x0 + r.slots * (cw + gap) + 6}px;top:${geo.sy + ch / 2 - 36}px;`;
    rl.textContent = p.data.rounds.length > 1 ? `Round ${ctx.state.round + 1} of ${p.data.rounds.length}` : '';
    const free = r.cards.map((_, i) => `c${i}`).filter((id) => assign[id] == null);
    const ty = geo.sy + ch + 36;
    const tw = free.length * (cw + 10) - 10; const tx = (geo.w - tw) / 2;
    r.cards.forEach((L, i) => {
      const id = `c${i}`; kit.resize(id, cw, ch);
      if (assign[id] != null) { const sr = slotRect(assign[id]); kit.place(id, sr.x, sr.y, { z: 5 }); }
      else { kit.place(id, tx + free.indexOf(id) * (cw + 10), ty, { z: 3 }); }
    });
    const lastL = ctx.state.slots[ctx.state.round][r.slots - 1];
    home.classList.toggle('on', lastL === 'A');
    roundCheck();
  }
  function roundCheck() { nextRound.hidden = !(ctx.state.round < p.data.rounds.length - 1 && !formIssues(rd(), ctx.state.slots[ctx.state.round]).length); }
  const cardTile = (L) => { const r = rd(); const i = r.cards.findIndex((c, j) => c === L && assign[`c${j}`] == null); return i >= 0 ? `c${i}` : null; };
  return {
    layout, render, roundCheck, roundDone: () => nextRound.hidden === false,
    hintRects(move) {
      if (move.next) { const tb = table.getBoundingClientRect(); const r = nextRound.getBoundingClientRect(); return { pieces: [], places: [{ x: r.left - tb.left, y: r.top - tb.top, w: r.width, h: r.height }] }; }
      if (move.from != null) return { pieces: [slotRect(move.from)], places: [] };
      const id = cardTile(move.card); return { pieces: id ? [rectOf(kit.get(id))] : [], places: [slotRect(move.slot)] };
    },
    hintSound(move) { if (move.card) synth.form(move.card); },
    action(move) {
      if (move.next) { const r = nextRound.getBoundingClientRect(); return { kind: 'tap', label: 'next round', at: { x: r.x + r.width / 2, y: r.y + r.height / 2 } }; }
      if (move.from != null) { const id = Object.keys(assign).find((k) => assign[k] === move.from); return dragAction(table, rectOf(kit.get(id)), { x: geo.w / 2 - 40, y: geo.h - 70, w: 80, h: 60 }, 'return card to tray'); }
      const id = cardTile(move.card); if (!id) return null;
      return dragAction(table, rectOf(kit.get(id)), slotRect(move.slot), `card ${move.card} to place ${move.slot + 1}`);
    },
    rect(name) { return table.querySelector(`[data-id="${name}"]`)?.getBoundingClientRect() || null; },
    destroy() {},
  };
}
