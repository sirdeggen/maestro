// The stage seen from the podium, shared by the Hall, the resting scenes, the concerts and the choice screens.
import { stageBox } from '../art/stagebox.js';
import { SIZES } from '../art/world.js';

export function hallBase(app, { sceneOpts = {}, back = 'idle', seats = app.seats(), place = 'hall' } = {}) {
  const box = stageBox(app, { place, seats, sceneOpts: { mode: 'hall', lit: app.s.solved.length, ...sceneOpts }, audreyBack: back });
  /** Design units to screen pixels (inside the box). */
  box.toScreen = (x, y) => {
    const s = box.world?.scale || 1; const [W, H] = SIZES[app.o];
    const bw = box.box.clientWidth || app.vw; const bh = box.box.clientHeight || app.vh;
    return { x: (bw - W * s) / 2 + x * s, y: (bh - H * s) / 2 + y * s, s };
  };
  return box;
}
