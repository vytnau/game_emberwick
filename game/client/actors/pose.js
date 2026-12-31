// How the jointed students stand, walk, wave and dance.
import { THREE } from '../world/lib.js';
import { armPose } from '../world/people.js';

const q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), e = new THREE.Euler();
const poses = new Map();
const arm = (name, side) => {
  const key = name + side;
  if (!poses.has(key)) poses.set(key, armPose(name, side));
  return poses.get(key);
};
const spin = (x = 0, y = 0, z = 0) => q.setFromEuler(e.set(x, y, z));
const smooth = (bone, x, y, z, k) => bone.quaternion.slerp(spin(x, y, z), k);

// the party tune plays 112 beats a minute; dances move in that time
const BEAT = (Math.PI * 112) / 60;

// state: { walking, stride (0..1), phase, anim, animT, holding, carry, t, reach }
export function pose(figure, state, dt) {
  const b = figure.bones, k = 1 - Math.exp(-dt * 12), { walking, phase, anim, animT, t } = state;
  let right = figure.hasWick ? 'up' : 'rest', left = 'rest', lean = 0, turn = 0, lift = 0, face = 'open', swing = walking ? 1 : 0;
  let waveZ = 0;
  if (anim === 'wave') { right = 'wave'; waveZ = Math.sin(animT * 14) * 0.35; face = 'happy'; swing = 0; }
  if (anim === 'cast') { right = 'fwd'; lean = 0.08; }
  if (anim === 'blow') { lean = 0.21; left = right = 'back'; }
  if (anim === 'press') { right = 'fwd'; lean = 0.15; }
  if (anim === 'dance0') { left = right = 'cheer'; lift = Math.abs(Math.sin(t * BEAT)) * 0.12; face = 'happy'; }
  if (anim === 'dance1') { left = right = 'up'; turn = animT * BEAT; face = 'happy'; }
  if (anim === 'dance2') { left = right = 'cheer'; lean = Math.sin((t * BEAT) / 2) * 0.12; face = 'happy'; }
  if (anim === 'cheer') { left = right = 'cheer'; face = 'happy'; }
  if (anim === 'hug') { left = right = 'hug'; face = 'closed'; lean = 0.12; }
  if (anim === 'sit') { left = right = 'knees'; }
  if (state.holding) { left = right = 'hold'; lean = -0.14; }
  if (state.carry) { left = right = 'carry'; }
  // one blink every few seconds
  if (face === 'open' && (t + state.seed) % (3 + (state.seed % 3)) < 0.12) face = 'closed';
  figure.setFace(face);

  const step = Math.sin(phase);
  for (const [name, side, s] of [[right, 1, 'R'], [left, -1, 'L']]) {
    const p = arm(name, side);
    const free = name === 'rest' || (s === 'R' && figure.hasWick && name === 'up');
    const swingX = swing && free ? step * side * (s === 'R' && figure.hasWick ? 0.12 : 0.35) : 0;
    q2.copy(spin(swingX, 0, s === 'R' ? waveZ * 0.3 : 0)).multiply(p.upper);
    b['arm' + s].quaternion.slerp(q2, k);
    q2.copy(p.fore);
    if (s === 'R' && waveZ) q2.premultiply(spin(0, 0, waveZ));
    b['fore' + s].quaternion.slerp(q2, k);
    const thigh = walking ? -step * side * 0.49 : anim === 'sit' ? -1.5 : 0;
    const knee = walking ? Math.max(0, Math.cos(phase) * side) * 0.6 : anim === 'sit' ? 1.5 : 0;
    smooth(b['thigh' + s], thigh, 0, 0, anim === 'sit' ? k : walking ? 0.8 : k);
    smooth(b['shin' + s], knee, 0, 0, walking ? 0.8 : k);
  }
  if (figure.hasWick) { // the wick stays upright whatever the arm does
    q2.copy(b.chest.quaternion).multiply(b.armR.quaternion).multiply(b.foreR.quaternion).invert();
    b.wick.quaternion.copy(q2).multiply(spin(anim === 'cast' ? 0.7 : 0.12, 0, anim === 'wave' ? waveZ : -0.08));
  }
  smooth(b.chest, lean, 0, walking ? step * 0.03 : 0, k);
  b.chest.scale.y = 1 + Math.sin(t * 2.1 + state.seed) * 0.012;
  smooth(b.head, -lean * 0.5 + (anim === 'sit' ? 0.2 : 0), walking ? 0 : Math.sin(t * 0.5 + state.seed) * 0.12, 0, k * 0.5);
  // coat and hair follow a moment later
  smooth(b.skirt, walking ? 0.09 : 0, 0, walking ? Math.sin(phase - 0.7) * 0.06 : 0, 1 - Math.exp(-dt * 8));
  smooth(b.hairEnd, walking ? 0.14 : 0, 0, walking ? Math.sin(phase - 1.1) * 0.09 : Math.sin(t * 1.3 + state.seed) * 0.02, 1 - Math.exp(-dt * 6));
  const sit = anim === 'sit' ? -0.34 : 0;
  b.hips.position.y += ((0.8 + sit) - b.hips.position.y) * k;
  b.thighR.position.y = b.thighL.position.y = b.hips.position.y - 0.12;
  figure.body.position.y = lift + (walking ? Math.abs(Math.cos(phase)) * 0.03 : 0);
  figure.body.rotation.y = anim === 'dance1' ? turn : 0;
}
