// P10: ribbons of beat lamps whose heights show their strength. Tap the gap before a beat to set or remove a bar
// line. Play runs the lamps with sound; a ONE lamp flares at every bar start. A bar with a strong beat inside
// it wears a small bracket, and a bar line before a weak beat leaves a lonely tick-lantern.
import { LABELS } from '../story/script.js';
import { barIssues, barHints } from '../puzzles/check.js';
import { plate } from '../art/ui.js';
import { toViewport } from './parts.js';

const H = { 1: 26, 2: 50, 3: 74 };
export function createBoard(ctx, extras) {
  const { puzzle: p, table, synth } = ctx;
  const rounds = p.data.rounds;
  const root = document.createElement('div'); root.className = 'bars'; table.appendChild(root);
  let geo = null; let timers = []; let unveiled = false;
  // The pillars do not give the answer away: they are all one height until a beat sounds, and each shows its own
  // strength while it is heard. Help (look here, or a hint sound) lifts the veil for good.
  const playBtn = plate({ label: LABELS.bars.play, icon: 'play', kind: 'emerald', id: 'play', onPress: () => play() });
  const nextRound = plate({ label: 'Next round', icon: 'next', kind: 'emerald', id: 'next-round', onPress: () => ctx.commit({ next: true }) });
  nextRound.hidden = true;
  extras.append(playBtn, nextRound);
  const cur = () => rounds[ctx.state.round];
  function layout(w, h, mode) { geo = { w, h, mode }; }
  function render() {
    if (!geo) return;
    const r = cur(); const n = r.strength.length; const lines = ctx.state.lines[ctx.state.round];
    const perRow = n > 8 ? Math.ceil(n / 2) : n; const rows = Math.ceil(n / perRow);
    const unit = Math.min(150, Math.floor((geo.w - 40) / perRow));
    const startX = (geo.w - unit * perRow) / 2;
    const rowH = Math.min(190, (geo.h - 56) / rows);
    const barH = (s) => Math.round(Math.max(22, (rowH - 52)) * { 1: 0.34, 2: 0.64, 3: 1 }[s]);
    const hints = barHints(r, lines);
    let html = `<div class="bround">${rounds.length > 1 ? `Round ${ctx.state.round + 1} of ${rounds.length}` : ''}</div>`;
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / perRow); const col = i % perRow;
      const x = startX + col * unit; const y = 38 + row * rowH;
      const s = r.strength[i]; const isStart = lines.includes(i);
      html += `<div class="bunit ${s === 3 ? 'strong' : s === 2 ? 'mid' : 'weak'}${hints.bumps.includes(i) ? ' bump' : ''}" data-i="${i}" style="left:${x}px;top:${y}px;width:${unit}px;height:${rowH - 8}px"><i class="bar" style="--th:${barH(s)}px;--uh:${barH(2)}px"></i><span class="bl"></span>${hints.bumps.includes(i) ? '<em class="bumpmark" title="two strong beats in one bar">∩</em>' : ''}${s === 3 ? `<b class="lbl">${LABELS.bars.strong}</b>` : (i === 1 || (r.strength[i] === 1 && i === Math.min(n - 1, 1)) ? `<b class="lbl dimlbl">${LABELS.bars.weak}</b>` : '')}</div>`;
      html += `<button type="button" class="gap${isStart ? ' set' : ''}${hints.lonely.includes(i) ? ' lonely' : ''}" data-id="gap:${i}" data-i="${i}" aria-label="Bar line before beat ${i + 1}" style="left:${x - 32}px;top:${y - 6}px;height:${rowH}px"><i></i>${hints.lonely.includes(i) ? '<u class="lonely-lantern"></u>' : ''}</button>`;
    }
    root.innerHTML = html;
    root.classList.toggle('veiled', !unveiled && !ctx.done);
    root.querySelectorAll('.gap').forEach((g) => g.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); const i = Number(g.dataset.i); ctx.commit({ gap: i }); synth.ui('tick'); }));
    root.style.cssText = 'position:absolute;inset:0;';
    roundCheck();
  }
  function unveil() { unveiled = true; root.classList.remove('veiled'); }
  function roundCheck() { nextRound.hidden = !(ctx.state.round < rounds.length - 1 && !barIssues(cur(), ctx.state.lines[ctx.state.round]).length); }
  function play() {
    const r = cur(); const lines = ctx.state.lines[ctx.state.round];
    const len = synth.ticks(r.strength, 100); timers.forEach(clearTimeout); timers = [];
    const units = root.querySelectorAll('.bunit');
    r.strength.forEach((s, i) => {
      timers.push(setTimeout(() => { units[i]?.classList.add('lit'); if (lines.includes(i)) { units[i]?.classList.add('one'); } setTimeout(() => units[i]?.classList.remove('lit', 'one'), 380); }, 60 + i * 600));
    });
    ctx.reaction('listen');
  }
  return {
    layout, render, roundCheck, roundDone: () => nextRound.hidden === false,
    hintRects(move) {
      unveil();
      if (move.next) { const tb = table.getBoundingClientRect(); const r = nextRound.getBoundingClientRect(); return { pieces: [], places: [{ x: r.left - tb.left, y: r.top - tb.top, w: r.width, h: r.height }] }; }
      const g = root.querySelector(`[data-i="${move.gap}"].gap`); if (!g) return { pieces: [], places: [] };
      const tb = table.getBoundingClientRect(); const r = g.getBoundingClientRect(); return { pieces: [], places: [{ x: r.left - tb.left + 4, y: r.top - tb.top, w: r.width - 8, h: r.height }] };
    },
    hintSound() { unveil(); play(); },
    action(move) {
      if (move.next) { const r = nextRound.getBoundingClientRect(); return { kind: 'tap', label: 'next round', at: { x: r.x + r.width / 2, y: r.y + r.height / 2 } }; }
      const g = root.querySelector(`.gap[data-i="${move.gap}"]`); if (!g) return null; const r = g.getBoundingClientRect(); return { kind: 'tap', label: `bar line before beat ${move.gap + 1}`, at: { x: r.x + r.width / 2, y: r.y + r.height / 2 } };
    },
    rect(name) { return table.querySelector(`[data-id="${name}"]`)?.getBoundingClientRect() || null; },
    destroy() { timers.forEach(clearTimeout); },
  };
}
