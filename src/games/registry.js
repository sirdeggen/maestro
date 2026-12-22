import { meta } from './maestro/meta.js';

export const games = [
  { ...meta, load: () => import('./maestro/game.js') },
];
