// P15: Wren has one ting. A ruler of sixteen bars with the four phrases drawn as arches above, and a breath tower
// under each bar showing how loud the hall is. Tap a bar to set Wren's flag there and hear a two-bar preview with the ting.
import { barLoud, cueIssues } from '../puzzles/check.js';
import { LABELS, CUE_WHY } from '../story/script.js';
import { plate, lamp } from '../art/ui.js';

export function createBoard(ctx, extras) {
  const { table, puzzle: p, synth } = ctx;
  const F = ctx.finale; const { loud } = barLoud(F);
  const root = document.createElement('div'); root.className = 'cue'; table.appendChild(root);
  let geo = null;
  const hearAll = plate({ label: LABELS.cue.hear, icon: 'hear', id: 'hear-piece', onPress: () => { synth.finale(ctx.state.bar || 0); ctx.reaction('listen'); } });
  extras.appendChild(hearAll);
  function layout(w, h, mode) { geo = { w, h, mode }; }
  function render() {
    if (!geo) return;
    const { w, h, mode } = geo; const S = mode === 'S'; const perRow = S ? 4 : 8; const rows = 16 / perRow;
    const nw = Math.min(104, Math.floor((w - 28) / perRow) - 6); const top0 = S ? 12 : 8; const rowH = S ? Math.max(98, Math.min(104, Math.floor((h - 128) / rows))) : Math.floor((h - 78) / rows);   // a bar button is at least 64 px high on a phone
    const tower = Math.max(24, rowH - 78); const bar = ctx.state.bar;
    const issues = bar ? cueIssues(F, bar) : [];
    let html = '';
    for (let r = 0; r < rows; r++) {
      const y = top0 + r * rowH; const x0 = (w - (perRow * (nw + 6) - 6)) / 2;
      // arches: each phrase of four bars
      for (let ph = 0; ph < perRow / 4; ph++) {
        const ax = x0 + ph * 4 * (nw + 6); const aw = 4 * (nw + 6) - 6;
        html += `<svg class="arch" style="left:${ax}px;top:${y}px;width:${aw}px;height:26px" viewBox="0 0 ${aw} 26" preserveAspectRatio="none"><path d="M2 24Q${aw / 2} -10 ${aw - 2} 24" fill="none" stroke="#C9A24B" stroke-width="3"/></svg>`;
        if (!S || true) html += `<span class="archend" style="left:${ax + aw - nw}px;top:${y + 6}px;width:${nw}px">${S ? '' : ''}</span>`;
      }
      for (let c = 0; c < perRow; c++) {
        const b = r * perRow + c + 1; const x = x0 + c * (nw + 6); const end = [4, 8, 12, 16].includes(b);
        const lh = Math.round((loud[b] / 8) * tower);
        html += `<button type="button" class="barn${bar === b ? ' sel' : ''}${end ? ' end' : ''}" data-id="bar:${b}" data-b="${b}" aria-label="${LABELS.cue.bar(b)}" style="left:${x}px;top:${y + 30}px;width:${nw}px;height:${rowH - 34}px"><span class="bt" style="height:${lh}px"></span><i class="bn">${b}</i>${bar === b ? '<i class="flag"><svg viewBox="0 0 40 46"><path d="M20 2L36 36H4Z" fill="none" stroke="#BFC6CF" stroke-width="4" stroke-linejoin="round"/><path d="M20 2V-6" stroke="#E3C27A" stroke-width="2"/></svg></i>' : ''}</button>`;
      }
    }
    // Wren's spotlight and the line that says why
    const heard = bar && !issues.length;
    // the reason a bar does not suit the ting is a hint, not a freebie: it appears once she asks for help
    const reason = !bar ? 'Tap a bar to set Wren\'s ting.' : heard ? (bar === 16 ? CUE_WHY.silence : CUE_WHY.heard) : (ctx.hintRung >= 1 ? CUE_WHY[issues[0]] : 'Listen to that bar again. Is the ting heard?');
    html += `<div class="whyline${heard ? ' good' : ''}"><span class="wlamp${heard ? ' on' : ''}"></span><span>${reason}</span></div><div class="archnote">${LABELS.cue.arch}</div>`;
    root.innerHTML = html; root.style.cssText = 'position:absolute;inset:0;';
    root.querySelectorAll('.barn').forEach((n) => n.addEventListener('pointerdown', (e) => {
      e.preventDefault(); const b = Number(n.dataset.b); ctx.commit({ bar: b }); synth.finale(b, { from: Math.max(1, b - 1), to: b, tail: 3 }); ctx.reaction('listen');
    }));
    const wl = root.querySelector('.whyline'); wl.style.cssText = `position:absolute;left:14px;right:${S ? 14 : 190}px;bottom:8px;`;
    const an = root.querySelector('.archnote'); an.style.cssText = S ? 'position:absolute;right:30px;top:2px;' : 'position:absolute;right:20px;bottom:20px;width:160px;text-align:right;';
  }
  return {
    layout, render,
    hintRects(move) { const n = root.querySelector(`[data-b="${move.bar}"]`); if (!n) return { pieces: [], places: [] }; const tb = table.getBoundingClientRect(); const r = n.getBoundingClientRect(); return { pieces: [], places: [{ x: r.left - tb.left, y: r.top - tb.top, w: r.width, h: r.height }] }; },
    hintSound(move) { synth.finale(move.bar, { from: Math.max(1, move.bar - 1), to: move.bar, tail: 3 }); },
    action(move) { const n = root.querySelector(`[data-b="${move.bar}"]`); if (!n) return null; const r = n.getBoundingClientRect(); return { kind: 'tap', label: `bar ${move.bar}`, at: { x: r.x + r.width / 2, y: r.y + r.height / 2 } }; },
    rect(name) { return table.querySelector(`[data-id="${name}"]`)?.getBoundingClientRect() || null; },
    destroy() {},
  };
}
