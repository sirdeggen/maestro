// A screen's picture: one world scaled to fill its box. Rebuilds when the orientation turns, because
// each place has a composition for each (not a stretched one).
import { createWorld, SIZES } from './world.js';

export function stageBox(app, opts) {
  const box = document.createElement('div');
  box.className = 'world-box';
  let world = null;
  const state = { box, get world() { return world; }, opts };
  function fit() {
    if (!world) return;
    const [W, H] = SIZES[app.o];
    const bw = box.clientWidth || app.vw; const bh = box.clientHeight || app.vh;
    // a phone shows the whole picture across its width, from the top: the bottom of the drawing is the
    // dark pit, and the controls sit on a sheet over it. Larger screens fill the box and crop the edges.
    const phone = Boolean(opts.sheet) && app.vw < 520 && app.o === 'p';
    const s = phone ? bw / W : Math.max(bw / W, bh / H);
    world.el.style.transform = phone ? `translate(0px,0px) scale(${s})` : `translate(${(bw - W * s) / 2}px,${(bh - H * s) / 2}px) scale(${s})`;
    world.scale = s; world.phone = phone;
  }
  function build() {
    world?.destroy?.(); world?.el.remove();
    world = createWorld({ ...state.opts, sceneOpts: { lamp: app.s.choices.lamp || null, ...(state.opts.sceneOpts || {}) }, o: app.o, reduced: app.reduced });
    // what the story has shown so far survives a turn of the screen
    const { setCast, drawSeats, setBack } = world;
    world.setCast = (list) => { state.opts.cast = list; setCast(list); };
    world.drawSeats = (list, arriving, poses) => { state.opts.seats = list; drawSeats(list, arriving, poses); };
    world.setBack = (p) => { state.opts.audreyBack = p; setBack(p); };
    box.appendChild(world.el);
    fit();
  }
  build();
  /** Design units to screen pixels (inside the box). */
  state.toScreen = (x, y) => {
    const s = world?.scale || 1; const [W, H] = SIZES[app.o];
    const bw = box.clientWidth || app.vw; const bh = box.clientHeight || app.vh;
    if (world?.phone) return { x: x * s, y: y * s, s };
    return { x: (bw - W * s) / 2 + x * s, y: (bh - H * s) / 2 + y * s, s };
  };
  state.resize = (orientChanged) => { if (orientChanged) build(); else fit(); };
  state.rebuild = build;
  state.destroy = () => { world?.destroy?.(); };
  return state;
}
