// A painted wooden theater. The old hall was a WebGL scene, the heaviest
// picture on the shelf, and the instruments were lumps. This one is a single
// SVG stage plus eight instrument drawings. Dragging looks around. A tap,
// or a near miss, chooses an instrument. Nothing here starts a frame loop.

import { FINGER, SLOP, hits, trackDrag } from '../../kit/touch.js';
import { INSTRUMENTS } from './instruments.js';
import { hallScenery, instrumentSvg } from './pictures.js';

const WORLD = 1120;

// How far to slide the sheet so a seat's box sits inside the viewport.
// A seat already on stage returns the same pan: tapping must not yank the hall.
export function shiftToFit(pan, viewLeft, viewRight, seatLeft, seatRight, pad = 16) {
  let next = pan;
  if (seatLeft < viewLeft + pad) next += viewLeft + pad - seatLeft;
  else if (seatRight > viewRight - pad) next += viewRight - pad - seatRight;
  return next;
}

const SEAT = {
  piano: { left: 16, top: 74 },
  flute: { left: 30, top: 44 },
  violin: { left: 42, top: 74 },
  clarinet: { left: 52, top: 48 },
  timpani: { left: 62, top: 32 },
  cello: { left: 64, top: 74 },
  horn: { left: 74, top: 40 },
  harp: { left: 84, top: 60 },
};

export function createHall(root, { reduced = false, onSelect, onReady } = {}) {
  if (!root?.append) throw new Error('no hall');
  const viewport = document.createElement('div');
  viewport.className = 'ma-woodhall';
  if (reduced) viewport.dataset.calm = '1';
  viewport.innerHTML = `
    <div class="ma-woodhall-sheet">
      <div class="ma-scenery">${hallScenery('hall-stage')}</div>
    </div>
  `;
  const sheet = viewport.querySelector('.ma-woodhall-sheet');
  const seats = INSTRUMENTS.map((info) => {
    const place = SEAT[info.id] || { left: 50, top: 60 };
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'ma-seat';
    button.dataset.id = info.id;
    button.style.left = `${place.left}%`;
    button.style.top = `${place.top}%`;
    button.style.minWidth = `${FINGER}px`;
    button.style.minHeight = `${FINGER}px`;
    button.setAttribute('aria-label', info.name);
    button.innerHTML = `
      <span class="ma-seat-figure">
        <span class="ma-seat-glow" aria-hidden="true"></span>
        ${instrumentSvg(info.id, { id: `hall-${info.id}`, label: info.name })}
      </span>
      <span class="ma-seat-name"></span>
    `;
    button.querySelector('.ma-seat-name').textContent = info.name;
    button.addEventListener('click', (event) => {
      // A keyboard press has no pointer. A finger is handled on pointerup, with slop.
      if (event.detail !== 0 || dead) return;
      choose(info.id);
    });
    sheet.append(button);
    return { id: info.id, el: button, left: place.left };
  });

  let pan = 0;
  let lastX = null;
  let dead = false;
  let placed = false;
  let dragged = false;
  let selected = '';
  let lastPickAt = 0;

  function worldWidth() {
    // The sheet is at least WORLD wide. Measuring before that minimum applies
    // would report the viewport and leave the stage stuck on the left wing.
    return Math.max(WORLD, sheet.offsetWidth || 0);
  }

  function limits() {
    const view = viewport.clientWidth || 1;
    return { min: Math.min(0, view - worldWidth()), max: 0 };
  }

  function apply() {
    const { min, max } = limits();
    if (pan < min) pan = min;
    if (pan > max) pan = max;
    sheet.style.left = '0px';
    sheet.style.transform = `translate3d(${pan.toFixed(1)}px, 0, 0)`;
  }

  // The stylesheet centers the sheet (left 50%, translateX -50%). Leave that
  // alone until a finger drags. Writing pan 0 before the width exists shows
  // the empty left wing, then a later measurement jumps the stage to center.
  function restOnStylesheet() {
    sheet.style.left = '';
    sheet.style.transform = '';
  }

  function beginPan() {
    const host = viewport.getBoundingClientRect();
    const box = sheet.getBoundingClientRect();
    pan = box.left - host.left;
    if (!Number.isFinite(pan)) {
      const view = viewport.clientWidth || 0;
      pan = (view - worldWidth()) / 2;
    }
  }

  function nudgeIntoView(seat) {
    const host = viewport.getBoundingClientRect();
    const box = seat.el.getBoundingClientRect();
    const pad = 16;
    if (box.left >= host.left + pad && box.right <= host.right - pad) return;
    if (!dragged) beginPan();
    pan = shiftToFit(pan, host.left, host.right, box.left, box.right);
    apply();
  }

  function choose(id) {
    if (!seats.some((seat) => seat.id === id)) return;
    const now = globalThis.performance?.now?.() ?? Date.now();
    if (id === selected && now - lastPickAt < 350) return;
    lastPickAt = now;
    selected = id;
    for (const seat of seats) seat.el.classList.toggle('is-hot', seat.id === id);
    const seat = seats.find((item) => item.id === id);
    if (seat) nudgeIntoView(seat);
    onSelect?.(id);
  }

  function nearest(point) {
    let best = null;
    let bestDist = Infinity;
    for (const seat of seats) {
      const rect = seat.el.getBoundingClientRect();
      if (!hits(rect, point.x, point.y, SLOP)) continue;
      const cx = (rect.left + rect.right) / 2;
      const cy = (rect.top + rect.bottom) / 2;
      const dist = Math.hypot(point.x - cx, point.y - cy);
      if (dist < bestDist) {
        best = seat;
        bestDist = dist;
      }
    }
    return best;
  }

  const unbind = trackDrag(viewport, {
    onStart(point) {
      lastX = point.x;
    },
    onMove(point) {
      if (lastX == null) return;
      const dx = point.x - lastX;
      lastX = point.x;
      if (!dx) return;
      if (!dragged) beginPan();
      dragged = true;
      pan += dx;
      apply();
    },
    onEnd(point, { moved }) {
      lastX = null;
      if (dead || moved) return;
      const seat = nearest(point);
      if (seat) choose(seat.id);
    },
  });

  // Hidden until the first layout can center it. A paint at pan 0 shows an empty wing.
  viewport.style.visibility = 'hidden';
  root.append(viewport);

  function reveal() {
    if (dead) return;
    if (!dragged) restOnStylesheet();
    else apply();
    placed = (viewport.clientWidth || 0) > 0 && (sheet.offsetWidth || 0) > 0;
    if (placed) viewport.style.visibility = '';
  }

  const readyFrame = requestAnimationFrame(() => {
    reveal();
    if (!dead) onReady?.();
  });

  return {
    resize() {
      if (dead) return;
      if (!placed) {
        reveal();
        return;
      }
      if (dragged) apply();
      else restOnStylesheet();
      const seat = seats.find((item) => item.id === selected);
      if (seat && !dragged) nudgeIntoView(seat);
    },
    select(id) {
      if (!dead) choose(id);
    },
    destroy() {
      dead = true;
      cancelAnimationFrame(readyFrame);
      unbind();
      viewport.remove();
    },
  };
}
