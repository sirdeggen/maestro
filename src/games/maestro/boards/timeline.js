// P12: four composers, four times. Each clue card has a lamp that lights while the clue is true of the current
// order. The portraits go into four niches along a rail from "Long ago" to "Nearer now". The years appear once the
// order is right, not before: the clues alone give the order.
import { COMPOSERS } from '../music/theory.js';
import { LABELS } from '../story/script.js';
import { clueTrue } from '../puzzles/check.js';
import { lamp } from '../art/ui.js';
import { rectOf, dragAction } from './parts.js';

const SK = '#F2D0B1';
const face = ({ brow = 0, mouth = 'M44 62Q50 66 56 62', nose = 'M50 52Q47 58 51 59', w = 20, h = 24 } = {}) => `<ellipse cx="50" cy="52" rx="${w}" ry="${h}" fill="${SK}" stroke="#8A6A24" stroke-width="1.2"/><path d="M33 56Q32 66 40 72" fill="none" stroke="#D9A88A" stroke-width="3" opacity=".5"/><path d="M${37} ${44 + brow}Q43 ${41 + brow} 48 ${44}M52 44Q57 ${41 + brow} 63 ${44 + brow}" fill="none" stroke="#4A3224" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="43" cy="49" rx="3.3" ry="2.8" fill="#fff"/><ellipse cx="57" cy="49" rx="3.3" ry="2.8" fill="#fff"/><circle cx="43.4" cy="49.2" r="2" fill="#4A3020"/><circle cx="57.4" cy="49.2" r="2" fill="#4A3020"/><circle cx="44" cy="48.4" r=".7" fill="#fff"/><circle cx="58" cy="48.4" r=".7" fill="#fff"/><path d="${nose}" fill="none" stroke="#B8806A" stroke-width="1.6" stroke-linecap="round"/><path d="${mouth}" stroke="#B5604E" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="38" cy="58" rx="4" ry="3" fill="#E9A58F" opacity=".45"/><ellipse cx="62" cy="58" rx="4" ry="3" fill="#E9A58F" opacity=".45"/>`;
const PORTRAIT = {
  // Vivaldi: the red priest. Long red-brown waves, a black cassock and two white clerical bands.
  vivaldi: `<path d="M18 100C18 78 32 72 50 72C68 72 82 78 82 100Z" fill="#1A1418" stroke="#C9A24B" stroke-width="1"/><path d="M50 72V100" stroke="#C9A24B" stroke-width="1" stroke-dasharray="2 3"/><path d="M42 72H58L56 84H44Z" fill="#F4E9D2"/><path d="M50 72V84" stroke="#8A7A5A" stroke-width="1"/><path d="M24 62C14 38 20 14 50 12C80 14 86 38 76 62C84 76 70 86 64 74C66 56 64 40 50 34C36 40 34 56 36 74C30 86 16 76 24 62Z" fill="#B5532E"/><path d="M24 40C20 56 24 70 30 80M76 40C80 56 76 70 70 80" fill="none" stroke="#E08A5A" stroke-width="2" opacity=".7"/>${face({ nose: 'M50 51Q46 59 51 60', brow: -1 })}<path d="M27 46C34 24 66 24 73 46C64 34 36 34 27 46Z" fill="#B5532E"/>`,
  // Mozart: a powdered wig with rolled curls and a black bow, a lace jabot and a pale blue coat.
  mozart: `<path d="M16 100C16 78 32 72 50 72C68 72 84 78 84 100Z" fill="#7C9BC9" stroke="#C9A24B" stroke-width="1"/><circle cx="30" cy="92" r="2" fill="#C9A24B"/><circle cx="70" cy="92" r="2" fill="#C9A24B"/><path d="M38 72C40 80 44 90 50 94C56 90 60 80 62 72Z" fill="#F4E9D2" stroke="#CDBF9F" stroke-width="1"/><path d="M42 78l4 4M46 76l4 6M52 76l-1 6M56 78l-4 5M44 86l4 4M54 86l-4 4" stroke="#CDBF9F" stroke-width="1"/><path d="M22 56C14 30 30 10 50 10C70 10 86 30 78 56Z" fill="#F4F0E6" stroke="#CDBF9F" stroke-width="1.2"/><circle cx="24" cy="58" r="7" fill="#F4F0E6" stroke="#CDBF9F"/><circle cx="24" cy="70" r="6" fill="#F4F0E6" stroke="#CDBF9F"/><circle cx="76" cy="58" r="7" fill="#F4F0E6" stroke="#CDBF9F"/><circle cx="76" cy="70" r="6" fill="#F4F0E6" stroke="#CDBF9F"/><path d="M34 22Q50 12 66 22" fill="none" stroke="#CDBF9F" stroke-width="2"/><path d="M40 16Q50 8 60 16" fill="none" stroke="#CDBF9F" stroke-width="2"/>${face({ brow: 0, mouth: 'M44 62Q50 67 56 62', w: 19 })}<path d="M30 44C36 24 64 24 70 44C62 32 38 32 30 44Z" fill="#F4F0E6" stroke="#CDBF9F"/><path d="M44 12l-6-6 12 3-12 3z M56 12l6-6-12 3 12 3z" fill="#17121A"/><circle cx="50" cy="9" r="2.4" fill="#17121A"/>`,
  // Beethoven: wild dark hair, heavy frowning brows, a high white cravat and a dark coat.
  beethoven: `<path d="M16 100C16 78 32 72 50 72C68 72 84 78 84 100Z" fill="#26362F" stroke="#C9A24B" stroke-width="1"/><path d="M34 72L50 92L66 72L62 66H38Z" fill="#F4E9D2" stroke="#CDBF9F"/><path d="M44 66V76M56 66V76" stroke="#CDBF9F" stroke-width="1"/><path d="M22 58C10 30 22 6 50 8C78 6 90 30 78 58C86 68 72 80 70 66C70 48 66 38 50 34C34 38 30 48 30 66C28 80 14 68 22 58Z" fill="#5E4E44"/><path d="M26 36L12 26M32 24L26 8M44 18L42 2M58 18L62 2M70 24L78 8M76 36L90 26" stroke="#5E4E44" stroke-width="6" stroke-linecap="round"/><path d="M26 36L12 26M32 24L26 8M44 18L42 2M58 18L62 2M70 24L78 8M76 36L90 26" stroke="#8A7468" stroke-width="1.4" stroke-linecap="round" opacity=".6"/>${face({ brow: 0, mouth: 'M44 63Q50 65 56 63', nose: 'M50 51Q46 58 52 59', w: 21 })}<path d="M26 46C32 18 68 18 74 46C66 30 34 30 26 46Z" fill="#5E4E44"/><path d="M35 43L46 41.5M65 43L54 41.5" stroke="#2A1C14" stroke-width="2.6" stroke-linecap="round"/>`,
  // Chopin: soft waves of brown hair swept to one side, a slim dark coat and a dark bow tie.
  chopin: `<path d="M20 100C20 78 34 72 50 72C66 72 80 78 80 100Z" fill="#1B2140" stroke="#C9A24B" stroke-width="1"/><path d="M40 72L50 84L60 72Z" fill="#F4E9D2"/><path d="M42 80L50 84L58 80L58 88L50 84L42 88Z" fill="#17121A"/><path d="M26 54C20 28 34 12 52 12C68 12 80 26 74 54C74 44 70 38 62 34C56 38 44 36 36 30C32 38 28 44 26 54Z" fill="#4A2E1E"/><path d="M30 28C42 16 62 16 72 30" fill="none" stroke="#7A5238" stroke-width="2" opacity=".8"/>${face({ brow: -1, mouth: 'M45 62Q50 65 55 62', nose: 'M50 52Q48 58 51 58', w: 18, h: 24 })}<path d="M28 44C38 24 66 24 72 44C62 34 40 32 28 44Z" fill="#4A2E1E"/><path d="M28 44C30 36 34 32 40 30" fill="none" stroke="#7A5238" stroke-width="1.6" opacity=".8"/>`,
};
const JEWEL = { vivaldi: '#6E1426', mozart: '#1E3A6A', beethoven: '#2F4A3E', chopin: '#3A2A66' };
const portraitSvg = (id) => `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="oval-${id}"><ellipse cx="50" cy="52" rx="40" ry="46"/></clipPath></defs><ellipse cx="50" cy="52" rx="44" ry="49" fill="#241B21" stroke="url(#gold)" stroke-width="5"/><g clip-path="url(#oval-${id})"><rect width="100" height="110" fill="${JEWEL[id]}"/><g stroke="#C9A24B" stroke-opacity=".3" stroke-width=".8">${Array.from({ length: 11 }, (_, i) => `<path d="M50 110L${(i * 10).toFixed(0)} -10"/>`).join('')}</g>${PORTRAIT[id]}</g></svg>`;
const SHORT = { vivaldi: 'Vivaldi', mozart: 'Mozart', beethoven: 'Beethoven', chopin: 'Chopin' };

export function createBoard(ctx) {
  const { kit, table, puzzle: p, synth } = ctx;
  const comps = p.data.composers; const clues = p.data.clues;
  let geo = null;
  const rail = document.createElement('div'); rail.className = 'rail'; table.appendChild(rail);
  const railLabels = document.createElement('div'); railLabels.className = 'rail-labels'; railLabels.innerHTML = `<span>${LABELS.timeline.left}</span><span>${LABELS.timeline.right}</span>`; table.appendChild(railLabels);
  const niches = comps.map((_, i) => { const d = document.createElement('div'); d.className = 'niche'; d.dataset.id = `niche:${i + 1}`; d.innerHTML = '<em></em>'; table.appendChild(d); return d; });
  const clueEls = clues.map((c) => { const d = document.createElement('div'); d.className = 'clue'; const l = lamp(false, 22); const t = document.createElement('span'); t.textContent = c.text;
    // a small portrait of each composer the clue names, in the order the clue names them; a tap says the clue
    const who = comps.map((id) => [c.text.indexOf(SHORT[id]), id]).filter(([i]) => i >= 0).sort((a, b) => a[0] - b[0]).map(([, id]) => id);
    const th = document.createElement('span'); th.className = 'cthumbs'; th.setAttribute('aria-hidden', 'true'); th.innerHTML = who.map((id) => `<i>${portraitSvg(`t${id}`.slice(1))}</i>`).join('');
    d.append(l, th, t); d.tabIndex = 0; d.setAttribute('role', 'button'); d.addEventListener('click', () => ctx.say(c.text, 'narrator')); table.appendChild(d); return { c, el: d, lamp: l }; });
  comps.forEach((id) => {
    kit.add(`port:${id}`, `<div class="port">${portraitSvg(id)}<span>${SHORT[id]}</span></div>`, { w: 108, h: 128, handlers: {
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
    kit.resize; comps.forEach((id) => kit.resize(`port:${id}`, Math.min(108, nw - 8), Math.min(128, nh - 8)));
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
