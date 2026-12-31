import { buildDorm } from './dorm.js';
import { buildStairs } from './stairs.js';
import { buildLibrary } from './library.js';
import { buildMusic } from './music.js';
import { buildLamp } from './lamp.js';

export const ROOMS = { c1: buildDorm, c2: buildStairs, c3: buildLibrary, c4: buildMusic, c5: buildLamp };
