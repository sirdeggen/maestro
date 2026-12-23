// P12: four composers, four times. Each clue card has a lamp that lights while the clue is true of the current
// order. The portraits go into four niches along a rail from "Long ago" to "Nearer now". The years appear once the
// order is right, not before: the clues alone give the order.
import { COMPOSERS } from '../music/theory.js';
import { LABELS } from '../story/script.js';
import { clueTrue } from '../puzzles/check.js';
import { lamp } from '../art/ui.js';
import { rectOf, dragAction } from './parts.js';

const FACE = '<ellipse cx="50" cy="52" rx="20" ry="24" fill="#F2D0B1" stroke="#8A6A24" stroke-width="1.4"/><circle cx="43" cy="50" r="2.4" fill="#33200F"/><circle cx="57" cy="50" r="2.4" fill="#33200F"/><path d="M44 62Q50 66 56 62" stroke="#B5604E" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="38" cy="58" rx="4" ry="3" fill="#E9A58F" opacity=".5"/><ellipse cx="62" cy="58" rx="4" ry="3" fill="#E9A58F" opacity=".5"/>';
const PORTRAIT = {
  vivaldi: `<path d="M20 100C20 76 34 70 50 70C66 70 80 76 80 100Z" fill="#6E1426"/><path d="M40 70L50 84L60 70Z" fill="#F4E9D2"/><path d="M24 54C20 22 40 14 50 14C60 14 80 22 76 54C80 70 70 76 66 72C66 56 66 40 50 34C34 40 34 56 34 72C30 76 20 70 24 54Z" fill="#B5532E"/>${FACE}<path d="M28 44C34 24 66 24 72 44C64 34 36 34 28 44Z" fill="#B5532E"/>`,
  mozart: `<path d="M18 100C18 76 32 70 50 70C68 70 82 76 82 100Z" fill="#7C9BC9"/><path d="M38 70L50 90L62 70Z" fill="#F4E9D2"/><path d="M50 66V90" stroke="#C9A24B" stroke-width="2"/><path d="M26 56C20 28 34 12 50 12C66 12 80 28 74 56C80 62 72 74 66 66C66 48 62 38 50 34C38 38 34 48 34 66C28 74 20 62 26 56Z" fill="#F4F0E6" stroke="#CDBF9F" stroke-width="1.4"/><circle cx="26" cy="62" r="6" fill="#F4F0E6" stroke="#CDBF9F"/><circle cx="74" cy="62" r="6" fill="#F4F0E6" stroke="#CDBF9F"/>${FACE}<path d="M28 42C34 24 66 24 72 42C62 32 38 32 28 42Z" fill="#F4F0E6" stroke="#CDBF9F"/>`,
  beethoven: `<path d="M18 100C18 76 32 70 50 70C68 70 82 76 82 100Z" fill="#2A2327"/><path d="M36 70L50 88L64 70Z" fill="#F4E9D2"/><path d="M22 56C14 24 30 8 50 10C70 8 86 24 78 56C84 66 74 76 70 66C70 48 66 36 50 32C34 36 30 48 30 66C26 76 16 66 22 56Z" fill="#6A5A4E"/>${FACE}<path d="M26 44C32 18 68 18 74 44C66 30 34 30 26 44Z" fill="#6A5A4E"/><path d="M30 28L26 16M44 22L42 8M58 22L62 8M72 28L78 16" stroke="#6A5A4E" stroke-width="5" stroke-linecap="round"/>`,
  chopin: `<path d="M20 100C20 76 34 70 50 70C66 70 80 76 80 100Z" fill="#17121A"/><path d="M40 70L50 82L60 70Z" fill="#F4E9D2"/><path d="M42 74H58L50 84Z" fill="#6E1426"/><path d="M26 52C22 24 38 14 50 14C64 14 78 26 74 52C74 44 70 38 64 34C54 40 40 38 34 34C30 40 26 44 26 52Z" fill="#3A2418"/>${FACE}<path d="M28 44C36 26 64 26 72 44C64 34 38 34 28 44Z" fill="#3A2418"/>`,
};
const portraitSvg = (id) => `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="oval-${id}"><ellipse cx="50" cy="52" rx="40" ry="46"/></clipPath></defs><ellipse cx="50" cy="52" rx="44" ry="49" fill="#241B21" stroke="url(#gold)" stroke-width="5"/><g clip-path="url(#oval-${id})"><rect width="100" height="110" fill="#3A2B38"/>${PORTRAIT[id]}</g></svg>`;
const SHORT = { vivaldi: 'Vivaldi', mozart: 'Mozart', beethoven: 'Beethoven', chopin: 'Chopin' };

export function createBoard(ctx) {
  const { kit, table, puzzle: p, synth } = ctx;
  const comps = p.data.composers; const clues = p.data.clues;
  let geo = null;
  const rail = document.createElement('div'); rail.className = 'rail'; table.appendChild(rail);
  const railLabels = document.createElement('div'); railLabels.className = 'rail-labels'; railLabels.innerHTML = `<span>${LABELS.timeline.left}</span><span>${LABELS.timeline.right}</span>`; table.appendChild(railLabels);
  const niches = comps.map((_, i) => { const d = document.createElement('div'); d.className = 'niche'; d.dataset.id = `niche:${i + 1}`; d.innerHTML = '<em></em>'; table.appendChild(d); return d; });
  const clueEls = clues.map((c) => { const d = document.createElement('div'); d.className = 'clue'; const l = lamp(false, 22); const t = document.createElement('span'); t.textContent = c.text; d.append(l, t); table.appendChild(d); return { c, el: d, lamp: l }; });
  comps.forEach((id) => {
    kit.add(`port:${id}`, `<div class="port">${portraitSvg(id)}<span>${SHORT[id]}</span></div>`, { w: 92, h: 112, handlers: {
      targets: () => niches.map((_, i) => ({ key: `niche:${i}`, ...nicheRect(i), glowEl: niches[i] })),
      drop: (tid, key) => { if (!key) { if (ctx.state.order.includes(id)) ctx.commit({ composer: id, slot: null }); else render(); return; } ctx.commit({ composer: id, slot: Number(key.slice(6)) }); synth.ui('place'); },
      press: () => synth.ui('pick'),
      tap: () => 'select',
      dbl: () => ctx.commit({ composer: id, slot: null }),
    } });
  });
  const nicheRect = (i) => ({ x: geo.nx + i * (geo.nw + geo.ng), y: geo.ny, w: geo.nw, h: geo.nh });
  function layout(w, h, mode) {
    const L = mode === 'L'; const S = mode === 'S';
    const cluesW = L ? 340 : w - 20;
    const areaW = L ? w - cluesW - 30 : w - 20; const nw = Math.min(L ? 140 : S ? 72 : 128, Math.floor((areaW - 30) / 4) - 8); const nh = Math.round(nw * 1.22);
    const cH = L ? 84 : S ? 60 : 64;
    geo = { w, h, L, S, nw, nh, ng: 10, cluesW, cH };
    if (L) { geo.nx = 14 + (areaW - (4 * nw + 30)) / 2; geo.ny = 44; geo.ty = geo.ny + nh + 40; geo.cx = w - cluesW - 8; geo.cy = 10; }
    else { const cg = S ? 4 : 6; geo.cx = 10; geo.cy = 6; geo.cg = cg; geo.ny = 6 + 4 * (cH + cg) + (S ? 14 : 30); geo.nx = (w - (4 * nw + 30)) / 2; geo.ty = geo.ny + nh + (S ? 30 : 42); }
    kit.resize; comps.forEach((id) => kit.resize(`port:${id}`, Math.min(92, nw - 8), Math.min(112, nh - 8)));
  }
  function render() {
    if (!geo) return;
    const { L, nw, nh, cH, cluesW } = geo;
    niches.forEach((d, i) => { const r = nicheRect(i); d.style.cssText = `position:absolute;left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px;`; });
    rail.style.cssText = `position:absolute;left:${geo.nx - 6}px;width:${4 * nw + 3 * geo.ng + 12}px;top:${geo.ny - 14}px;`;
    railLabels.style.cssText = `position:absolute;left:${geo.nx - 6}px;width:${4 * nw + 3 * geo.ng + 12}px;top:${geo.ny + nh + 4}px;`;
    clueEls.forEach((c, i) => { c.el.style.cssText = `position:absolute;left:${geo.cx}px;top:${geo.cy + i * (cH + (geo.cg || 6))}px;width:${cluesW - 4}px;height:${cH}px;`; c.lamp.classList.toggle('on', clueTrue(c.c, ctx.state.order)); });
    const free = comps.filter((id) => !ctx.state.order.includes(id)); const pw = kit.get(`port:${comps[0]}`).w;
    const trayW = free.length * (pw + 10) - 10; const tx = L ? geo.nx + (4 * nw + 30 - trayW) / 2 : (geo.w - trayW) / 2;
    const solved = !ctx.issues().length;
    comps.forEach((id) => {
      const at = ctx.state.order.indexOf(id); const t = kit.get(`port:${id}`);
      if (at >= 0) { const r = nicheRect(at); kit.place(`port:${id}`, r.x + (r.w - t.w) / 2, r.y + 6, { z: 4 }); }
      else kit.place(`port:${id}`, tx + free.indexOf(id) * (pw + 10), geo.ty, { z: 3 });
      const years = COMPOSERS[id]; t.el.querySelector('span').textContent = solved ? `${SHORT[id]} ${years.born}–${years.died}` : SHORT[id];
    });
    niches.forEach((d, i) => { d.classList.toggle('filled', Boolean(ctx.state.order[i])); });
  }
  return {
    layout, render,
    hintRects(move) { return { pieces: [rectOf(kit.get(`port:${move.composer}`))], places: [nicheRect(move.slot)] }; },
    hintSound() {},
    action(move) { return dragAction(table, rectOf(kit.get(`port:${move.composer}`)), nicheRect(move.slot), `${move.composer} to place ${move.slot + 1}`); },
    rect(name) { if (name.startsWith('niche:')) return niches[Number(name.slice(6)) - 1]?.getBoundingClientRect(); if (name.startsWith('card:')) return kit.get(`port:${name.slice(5)}`)?.el.getBoundingClientRect(); return null; },
    destroy() {},
  };
}
