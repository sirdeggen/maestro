import { dusk } from './dusk.js';
import { hall } from './hall.js';
import { darkHall } from './dark.js';
import { lamplit } from './lamplit.js';
import { storm } from './storm.js';
import { foyer } from './foyer.js';

export const SCENES = {
  'dark-hall': darkHall,
  'dusk-stage': dusk,
  'lamplit-stage': lamplit,
  'storm-dome': storm,
  'moon-foyer': foyer,
  'gala-hall': (W, H, o, opts = {}) => hall(W, H, o, { ...opts, gala: true, mode: 'gala' }),
  hall,
};
