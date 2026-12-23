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
    const s = Math.max(bw / W, bh / H);
    world.el.style.transform = `translate(${(bw - W * s) / 2}px,${(bh - H * s) / 2}px) scale(${s})`;
    world.scale = s;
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
  state.resize = (orientChanged) => { if (orientChanged) build(); else fit(); };
  state.rebuild = build;
  state.destroy = () => { world?.destroy?.(); };
  return state;
}
