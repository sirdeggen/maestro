// The layout check (DESIGN.md 9.5): run inside a browser page that has a screen open. It returns a list of
// problems: page scroll, controls that are too small, labels that do not fit their plate, text that is clipped
// and elements pushed past an edge. The runner (which has Playwright) opens every screen through the dev
// links (?maestro=<screen>) at 1024x768, 768x1024, 1366x1024, 744x1133 and 390x844 and calls this.
export function layoutProblems() {
  const W = innerWidth; const H = innerHeight; const out = [];
  const d = document.scrollingElement;
  if (d.scrollWidth > W + 1 || d.scrollHeight > H + 1) out.push(`page scrolls (${d.scrollWidth}x${d.scrollHeight} in ${W}x${H})`);
  const visible = (e) => { const s = getComputedStyle(e); const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && +s.opacity > 0.05 && s.pointerEvents !== 'none'; };
  const name = (e) => (e.getAttribute('aria-label') || e.dataset.id || e.textContent || e.className || '?').toString().trim().replace(/\s+/g, ' ').slice(0, 30);
  const phone = W < 520;
  for (const e of document.querySelectorAll('.mx button, .mx .plate')) {
    if (!visible(e) || e.closest('.tile.dragging') || e.classList.contains('hit')) continue;   // a player on the stage: the family plates are the 64 px way in
    const r = e.getBoundingClientRect();
    const min = e.classList.contains('plate-main') ? 84 : 64;
    const floor = (e.classList.contains('notch') || e.classList.contains('gap') || e.classList.contains('cell')) ? 0 : (phone ? 60 : 64);
    if (floor && (r.width < floor - 1 || r.height < floor - 1)) out.push(`small target ${name(e)} ${r.width | 0}x${r.height | 0}`);
    if (!phone && e.classList.contains('plate-main') && r.height < 83) out.push(`main plate low ${name(e)} ${r.height | 0}`);
    const scrolls = e.closest('.voices');   // a strip she can slide sideways
    if (!scrolls && (r.left < -2 || r.top < -2 || r.right > W + 2 || r.bottom > H + 2)) out.push(`past the edge ${name(e)} ${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.right)},${Math.round(r.bottom)}`);
  }
  for (const e of document.querySelectorAll('.mx .plate')) {
    if (!visible(e)) continue;
    const label = e.querySelector('.plate-label'); if (!label) continue;
    const box = e.getBoundingClientRect(); const lr = label.getBoundingClientRect(); const cs = getComputedStyle(e);
    const bw = parseFloat(cs.borderLeftWidth) || 0;
    if (lr.left < box.left + bw - 1 || lr.right > box.right - bw + 1 || lr.top < box.top + bw - 2 || lr.bottom > box.bottom - bw + 2) out.push(`label crosses its plate: ${name(e)}`);
    if (parseFloat(getComputedStyle(label).fontSize) < 15) out.push(`label under 15px: ${name(e)}`);
  }
  const holders = '.caption .text, .prompt .ptext, .rule, .clue, .card-i .nm, .pg p, .card p, .cstatus, .whyline, .plaque, .tempo-word, .dval, .hl, .lbl, .nameplate, .token .tn, .rest-pause .text';
  for (const e of document.querySelectorAll(holders)) {
    if (!visible(e)) continue;
    if (e.scrollHeight > e.clientHeight + 2 && getComputedStyle(e).overflowY !== 'visible') out.push(`text clipped (height): ${name(e)}`);
    const r = e.getBoundingClientRect();
    if (r.right > W + 2 || r.left < -2) out.push(`text past the edge: ${name(e)}`);
    const fs = parseFloat(getComputedStyle(e).fontSize);
    if (/caption|prompt|pg|card/.test(e.className + e.parentElement.className) && fs < 15) out.push(`text under 15px: ${name(e)}`);
    if (e.matches('.caption .text, .prompt .ptext') && fs < 24) out.push(`story text under 24px: ${name(e)} ${fs}`);
  }
  // two labels touching: plates in the same row must not overlap
  const plates = [...document.querySelectorAll('.mx .plate')].filter(visible);
  for (let i = 0; i < plates.length; i += 1) for (let j = i + 1; j < plates.length; j += 1) {
    const a = plates[i].getBoundingClientRect(); const b = plates[j].getBoundingClientRect();
    if (a.left < b.right - 6 && b.left < a.right - 6 && a.top < b.bottom - 6 && b.top < a.bottom - 6) out.push(`plates overlap: ${name(plates[i])} / ${name(plates[j])}`);
  }
  return [...new Set(out)];
}
