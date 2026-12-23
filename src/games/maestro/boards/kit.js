// The two hands (DESIGN.md 3.1), shared by every board: drag a piece, or tap it and then tap its place.
// Pieces are absolutely placed tiles on the table. The board decides what a drop means; the kit only
// moves things, glows the nearest place, and sends a piece home when it is let go anywhere else.

const DRAG_START = 8;
const NEAR = 120;
const SLOP = 28;

export function createKit(table, { onSelect } = {}) {
  const tiles = new Map();
  let selected = null;
  let rings = [];
  let drag = null;
  const kit = { table, tiles };

  const rectOf = (t) => ({ x: t.x, y: t.y, w: t.w, h: t.h });
  const center = (r) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
  const tablePoint = (e) => { const b = table.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };

  /** Create a tile. handlers: { targets(id) -> [{key, x, y, w, h, tap?}], drop(id, key) , tap?(id), press?(id) } */
  kit.add = (id, html, { w, h, cls = '', handlers = {}, drag: draggable = true } = {}) => {
    const el = document.createElement('div');
    el.className = `tile ${cls}`;
    el.dataset.id = id;
    el.style.width = `${w}px`; el.style.height = `${h}px`;
    el.innerHTML = html;
    table.appendChild(el);
    const t = { id, el, w, h, x: 0, y: 0, z: 0, handlers, draggable };
    tiles.set(id, t);
    bind(t);
    return t;
  };
  kit.remove = (id) => { const t = tiles.get(id); if (t) { t.el.remove(); tiles.delete(id); } if (selected === id) kit.deselect(); };
  kit.clear = () => { for (const t of tiles.values()) t.el.remove(); tiles.clear(); kit.deselect(); };
  kit.get = (id) => tiles.get(id);
  kit.place = (id, x, y, { z = 0, scale = 1, anim = true } = {}) => {
    const t = tiles.get(id); if (!t) return;
    t.x = x; t.y = y; t.z = z;
    if (drag?.id === id) return;
    t.el.style.zIndex = String(z);
    t.el.style.transition = anim ? '' : 'none';
    t.el.style.transform = `translate(${x}px,${y}px) scale(${scale})`;
    if (!anim) { void t.el.offsetWidth; t.el.style.transition = ''; }
  };
  kit.resize = (id, w, h) => { const t = tiles.get(id); if (!t) return; t.w = w; t.h = h; t.el.style.width = `${w}px`; t.el.style.height = `${h}px`; };

  // ---- selection (tap, then tap) ---------------------------------------------------------
  kit.selected = () => selected;
  kit.deselect = () => {
    if (selected && tiles.get(selected)) tiles.get(selected).el.classList.remove('selected');
    selected = null;
    for (const r of rings) r.remove();
    rings = [];
  };
  kit.select = (id) => {
    kit.deselect();
    const t = tiles.get(id); if (!t) return;
    selected = id; t.el.classList.add('selected');
    for (const tg of t.handlers.targets?.(id) || []) {
      if (tg.noRing) continue;
      const r = document.createElement('div'); r.className = 'ring';
      r.style.cssText = `left:${tg.x - 4}px;top:${tg.y - 4}px;width:${tg.w + 8}px;height:${tg.h + 8}px;`;
      table.appendChild(r); rings.push(r);
    }
    onSelect?.(id);
  };
  // a tap on empty table, or on a place while a piece is selected
  table.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.tile')) return;
    const p = tablePoint(e);
    if (selected) {
      const t = tiles.get(selected);
      const hit = (t?.handlers.targets?.(selected) || []).find((tg) => p.x >= tg.x - SLOP && p.x <= tg.x + tg.w + SLOP && p.y >= tg.y - SLOP && p.y <= tg.y + tg.h + SLOP);
      const id = selected;
      kit.deselect();
      if (hit) t.handlers.drop?.(id, hit.key, { from: 'tap' });
      return;
    }
  });

  // ---- drag ---------------------------------------------------------------------------------
  function bind(t) {
    const el = t.el;
    el.addEventListener('pointerdown', (e) => {
      if (drag) return;
      e.preventDefault();
      try { el.setPointerCapture(e.pointerId); } catch { /* mouse */ }
      const p = tablePoint(e);
      drag = { id: t.id, start: p, startClient: { x: e.clientX, y: e.clientY }, moved: false, pid: e.pointerId, touch: e.pointerType === 'touch', ox: p.x - t.x, oy: p.y - t.y, lastX: p.x, v: 0 };
      t.handlers.press?.(t.id);
    });
    el.addEventListener('pointermove', (e) => {
      if (!drag || drag.pid !== e.pointerId || drag.id !== t.id) return;
      const p = tablePoint(e);
      if (!drag.moved) {
        if (Math.hypot(e.clientX - drag.startClient.x, e.clientY - drag.startClient.y) < DRAG_START || !t.draggable) return;
        drag.moved = true; kit.deselect();
        el.classList.add('dragging');
        el.style.transition = 'none';
      }
      drag.v = p.x - drag.lastX; drag.lastX = p.x;
      const lift = drag.touch ? -24 : 0;
      const nx = p.x - drag.ox; const ny = p.y - drag.oy + lift;
      const tilt = Math.max(-2, Math.min(2, drag.v * 0.25));
      el.style.transform = `translate(${nx}px,${ny}px) scale(1.08) rotate(${tilt}deg)`;
      drag.pos = { x: nx, y: ny };
      // glow the nearest place
      const near = nearest(t, { x: nx, y: ny });
      for (const o of table.querySelectorAll('.glow-target')) o.classList.remove('glow-target');
      if (near?.el) near.el.classList.add('glow-target');
      drag.near = near;
    });
    const finish = (e, cancel) => {
      if (!drag || drag.pid !== e.pointerId || drag.id !== t.id) return;
      const d = drag; drag = null;
      try { el.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
      for (const o of table.querySelectorAll('.glow-target')) o.classList.remove('glow-target');
      el.classList.remove('dragging');
      if (!d.moved) {
        if (cancel) return;
        // a tap
        el.style.transition = '';
        if (t.handlers.tap) { const handled = t.handlers.tap(t.id); if (handled !== false && handled !== 'select') return; }
        if (!t.draggable) return;
        if (selected === t.id) kit.deselect(); else kit.select(t.id);
        return;
      }
      el.classList.add('settle');
      setTimeout(() => el.classList.remove('settle'), 200);
      el.style.transition = '';
      const near = cancel ? null : d.near;
      // return home first; the board re-places it if the drop is accepted
      el.style.transform = `translate(${t.x}px,${t.y}px) scale(1)`;
      if (near) t.handlers.drop?.(t.id, near.key, { from: 'drag', pos: d.pos });
      else t.handlers.drop?.(t.id, null, { from: 'drag', pos: d.pos });
    };
    el.addEventListener('pointerup', (e) => finish(e, false));
    el.addEventListener('pointercancel', (e) => finish(e, true));
    el.addEventListener('dblclick', () => t.handlers.dbl?.(t.id));
  }

  function nearest(t, pos) {
    const targets = t.handlers.targets?.(t.id) || [];
    const c = { x: pos.x + t.w / 2, y: pos.y + t.h / 2 };
    let best = null; let bestD = Infinity;
    for (const tg of targets) {
      const tc = center(tg);
      const inside = c.x >= tg.x - SLOP && c.x <= tg.x + tg.w + SLOP && c.y >= tg.y - SLOP && c.y <= tg.y + tg.h + SLOP;
      const d = Math.hypot(c.x - tc.x, c.y - tc.y);
      const within = inside || d <= NEAR;
      if (within && d < bestD) { best = tg; bestD = d; }
    }
    if (best) best = { ...best, el: best.glowEl || null };
    return best;
  }
  kit.destroy = () => { kit.clear(); };
  return kit;
}
