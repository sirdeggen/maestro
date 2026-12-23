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
    let s = phone ? bw / W : Math.max(bw / W, bh / H);
    let tx = phone ? 0 : (bw - W * s) / 2; let ty = phone ? 0 : (bh - H * s) / 2;
    // a resting scene in a chapter's own place: the floor line lands just above the plates, so no player is
    // covered, and on a phone the picture grows to fill the height the sheet leaves
    const line = opts.floorLine?.(); const fl = world.scene?.floorY;
    if (line && fl) { s = Math.max(bw / W, line / (fl + 26)); tx = (bw - W * s) / 2; ty = line - (fl + 26) * s; }
    world.el.style.transform = `translate(${tx}px,${ty}px) scale(${s})`;
    world.scale = s; world.phone = phone && !(line && fl); world.tx = tx; world.ty = ty;
  }
  function build() {
    world?.destroy?.(); world?.el.remove();
    world = createWorld({ ...state.opts, sceneOpts: { lamp: app.s.choices.lamp || null, ...(state.opts.sceneOpts || {}) }, o: app.o, reduced: app.reduced, phone: app.vw < 520 });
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
    if (world?.tx != null) return { x: world.tx + x * s, y: world.ty + y * s, s };
    return { x: (bw - W * s) / 2 + x * s, y: (bh - H * s) / 2 + y * s, s };
  };
  state.resize = (orientChanged) => { if (orientChanged) build(); else fit(); };
  state.rebuild = build;
  state.destroy = () => { world?.destroy?.(); };
  return state;
}
