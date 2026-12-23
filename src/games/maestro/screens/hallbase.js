// The stage seen from the podium, shared by the Hall, the resting scenes, the concerts and the choice screens.
import { stageBox } from '../art/stagebox.js';

export function hallBase(app, { sceneOpts = {}, back = 'idle', seats = app.seats(), place = 'hall', cast = [], floorLine = null } = {}) {
  const box = stageBox(app, { place, seats, floorLine, sceneOpts: { mode: 'hall', lit: app.s.solved.length, ...sceneOpts }, audreyBack: back, cast, sheet: true });
  return box;
}
