// Room numbers from GAME_SPEC.md section 6. Metres, y up. Angle 0 is the back wall and grows to the right.
export const D = Math.PI / 180;
export const polar = (r, a) => ({ x: r * Math.sin(a * D), z: -r * Math.cos(a * D) });
export const angleOf = (x, z) => Math.atan2(x, -z) / D;
export const RADIUS = { helper: 0.28, keeper: 0.34, fogling: 0.4 };
export const SPEED = { helper: 2.6, keeper: 2.9 };
export const radiusOf = char => (char === 'helper' ? RADIUS.helper : RADIUS.keeper);
export const speedOf = char => (char === 'helper' ? SPEED.helper : SPEED.keeper);
export const SIGNS = ['circle', 'star', 'moon', 'heart'];

// box: centre, half sizes, rotation around y (same sense as three.js). circle: centre and radius.
const box = (x, z, w, d, ry = 0) => ({ x, z, hw: w / 2, hd: d / 2, ry });
const circle = (x, z, r) => ({ x, z, r });
const atA = (r, a) => polar(r, a);

export const BEDS = [-66, -33, 31, 67].map(a => ({ a, ...atA(4.68, a) }));
export const TRUNKS = [-66, -33, 31, 67].map(a => ({ a, ...atA(3.05, a) }));
export const C1 = {
  R: 5.5,
  obstacles: [
    ...BEDS.map(b => box(b.x, b.z, 1.5, 2.5, -b.a * D)),
    ...TRUNKS.map(t => box(t.x, t.z, 0.95, 0.65, -t.a * D)),
    circle(-1.0, -5.2, 0.6),
    ...[48.5, -49.5].map(a => { const p = atA(5.35, a); return circle(p.x, p.z, 0.35); }),
    circle(-5.55, 0.1, 0.45), circle(-5.5, 0.97, 0.45),
  ],
  mitten: { x: 2.84, y: 0.97, z: -4.7 },
  prints: [[-0.45, -4.9, 0.1, 1], [-0.3, -4.2, 0.15, -1], [-0.25, -3.45, 0, 1], [-0.45, -2.7, -0.25, -1], [-0.8, -2.05, -0.5, 1], [-1.3, -1.55, -0.85, -1], [-1.95, -1.25, -1.15, 1]],
  lanterns: [{ x: 0.75, z: -3.9, print: 2 }, { x: 0.8, z: -2.3, print: 4 }, { x: -0.6, z: -0.4, print: 6 }],
  trunk: atA(3.05, -33),
  trunkSpot: { x: -2.4, z: -2.0 },
  puffHide: { x: -2.72, z: -2.62 },
  puffOut: { x: -1.7, z: -0.9 },
  hatch: { x: -3.0, z: 1.7 },
  spawn: [[0.1, 1.2], [1.0, 1.2], [-0.8, 1.2], [1.9, 1.2]],
};

export const C2 = {
  r0: 4.25, r1: 6.5,
  gaps: [[69, 99], [15, 45], [-39, -9], [-93, -63]],
  spots: [{ x: -1.55, y: 1.3, z: 0.4 }, { x: 1.35, y: 1.75, z: 1.35 }, { x: 0.1, y: 1.5, z: -1.3 }],
  minA: -118, maxA: 233, // the rope barrier at 235 blocks the short way
  peach: atA(5.6, -110),
  door: atA(5.9, -114),
  spawn: [180, 170, 190, 160].map(a => { const p = atA(5.4, a); return [p.x, p.z]; }),
};

export const C3 = {
  r0: 4.95, r1: 6.3, pool: 4.55,
  island: { x: 0.7, z: -1.6, r: 1.0 },
  stones: [[-1.9, 3.95], [-1.3, 3.1], [-0.7, 2.2], [-0.2, 1.5], [0.2, 0.8], [0.5, 0.1], [0.65, -0.45]],
  stoneR: 0.62, iceY: -0.26,
  step: { x: -2.06, z: 4.29 }, // the shore step down to the first stone
  mothAngles: [-150, -100, -60, -25, 25, 60, 100, 150],
  mothR: 5.9,
  lanternAngles: [-60, -20, 22, 62],
  book: { x: 0.7, z: -1.6 },
  exit: atA(5.8, 0),
  spawn: [-135, -148, 135, 148].map(a => { const p = atA(5.6, a); return [p.x, p.z]; }),
};

export const C4 = {
  R: 5.6,
  wheels: [{ x: -3.35, z: -2.45, stand: { x: -3.0, z: -1.62 } }, { x: 3.35, z: -2.45, stand: { x: 3.0, z: -1.62 } }],
  frame: box(0, 0.2, 5.0, 0.3),
  pads: [-1.65, -0.55, 0.55, 1.65].map(x => ({ x, z: 1.15 })),
  bells: [-1.65, -0.55, 0.55, 1.65].map(x => ({ x, z: 0.2 })),
  drum: { x: -4.3, z: 1.6 },
  trunk: { x: 4.4, z: 1.5 },
  door: { x: 0, z: -6.2 },
  doorway: { x: 0, z: -5.3 },
  spawn: [[-0.5, 3.3], [-1.9, 2.9], [1.9, 2.9], [0.7, 3.4]],
};

export const C5 = {
  r0: 1.95, r1: 5.8,
  holders: [180, 252, 324, 36, 108].map(a => atA(1.75, a)),
  basket: { x: 0, z: 4.8 },
  ivo: { x: -4.1, z: -1.35 },
  entrance: { x: 0, z: 5.5 },
  cake: { x: 3.95, z: -1.75 },
  foglings: [['mint', 1.5, 4.75], ['peach', -4.75, 1.3], ['butter', 4.9, 0.35], ['sky', -1.7, -3.9], ['rose', 1.5, -4.2], ['mint', -4.9, 2.9]],
  spawn: [[0.6, 3.6], [2.0, 3.2], [-1.0, 3.4], [3.2, 2.4]],
};

export const SPAWN = [null, C1.spawn, C2.spawn, C3.spawn, C4.spawn, C5.spawn];

const inBox = (o, x, z, pad) => {
  const c = Math.cos(o.ry), s = Math.sin(o.ry), dx = x - o.x, dz = z - o.z;
  const lx = c * dx - s * dz, lz = s * dx + c * dz;
  const ex = Math.max(Math.abs(lx) - o.hw, 0), ez = Math.max(Math.abs(lz) - o.hd, 0);
  return ex * ex + ez * ez < pad * pad;
};
const hits = (o, x, z, pad) => (o.r !== undefined ? Math.hypot(x - o.x, z - o.z) < o.r + pad : inBox(o, x, z, pad));
const free = (list, x, z, rad) => !list.some(o => hits(o, x, z, rad));

const C4_OBS = [...C4.wheels.map(w => circle(w.x, w.z, 0.55)), C4.frame, circle(C4.drum.x, C4.drum.z, 0.6), circle(C4.trunk.x, C4.trunk.z, 0.6)];
const C5_OBS = [circle(C5.ivo.x, C5.ivo.z, 0.55), circle(C5.basket.x, C5.basket.z, 0.35)];
const CAKE = circle(C5.cake.x, C5.cake.z, 1.0);

export function inGap(a, i) { const [lo, hi] = C2.gaps[i]; return a > lo && a < hi; }
export const ringAngle = (x, z) => { const a = angleOf(x, z); return a < -120 ? a + 360 : a; };

// flags: { closed: [bool x4], frozen: number of ice stones, party: bool }
export function canStand(ch, flags, x, z, rad) {
  const r = Math.hypot(x, z);
  if (ch === 1) return r <= C1.R && free(C1.obstacles, x, z, rad);
  if (ch === 2) {
    if (r < C2.r0 || r > C2.r1) return false;
    const a = ringAngle(x, z);
    if (a < C2.minA || a > C2.maxA) return false;
    return !C2.gaps.some((_, i) => !flags.closed?.[i] && inGap(a, i));
  }
  if (ch === 3) {
    if (r >= C3.r0 && r <= C3.r1) return true;
    if (r > C3.r1) return false;
    if (Math.hypot(x - C3.island.x, z - C3.island.z) <= C3.island.r) return true;
    const n = flags.frozen ?? 1;
    if (Math.hypot(x - C3.step.x, z - C3.step.z) <= C3.stoneR) return true;
    return C3.stones.slice(0, n).some(([sx, sz]) => Math.hypot(x - sx, z - sz) <= C3.stoneR);
  }
  if (ch === 4) return r <= C4.R && free(C4_OBS, x, z, rad);
  if (ch === 5) return r >= C5.r0 && r <= C5.r1 && free(C5_OBS, x, z, rad) && (!flags.party || free([CAKE], x, z, rad));
  return false;
}
// height of the floor: only the ice in the library is lower
export function floorY(ch, x, z) {
  if (ch !== 3 || Math.hypot(x, z) >= C3.r0 - 0.1) return 0;
  return Math.hypot(x - C3.island.x, z - C3.island.z) <= C3.island.r ? 0.1 : C3.iceY;
}
