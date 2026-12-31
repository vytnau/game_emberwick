// The players and Puff, placed where the server says.
import { THREE, glow } from '../world/lib.js';
import { makeStudent, CHARACTERS } from '../world/people.js';
import { makeFogling } from '../world/fogling.js';
import { ring } from '../rooms/common.js';
import { pose } from './pose.js';
import { floorY } from '../../shared/layout/rooms.js';
import { release } from '../world/merge.js';

const turnTo = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

export function createActors() {
  const group = new THREE.Group();
  group.userData.dynamic = true;
  const people = new Map();
  let puff = null, puffLow = null;

  function person(p) {
    let a = people.get(p.id);
    if (a && a.char === p.char) return a;
    if (a) remove(p.id);
    const figure = makeStudent(p.char);
    const halo = ring(CHARACTERS[p.char].ring, p.char === 'helper' ? 0.5 : 0.55);
    group.add(figure.group, halo);
    const carried = glow('#ffd98a', 0.9, 0.9);
    carried.position.set(0, 0.98, 0.34);
    figure.body.add(carried);
    a = { char: p.char, figure, halo, carried, x: p.x, z: p.z, facing: p.facing, phase: 0, anim: null, animT: 0, seed: (p.id * 1.7) % 7, walking: false };
    people.set(p.id, a);
    return a;
  }
  function remove(id) {
    const a = people.get(id);
    if (!a) return;
    group.remove(a.figure.group, a.halo);
    a.figure.body.remove(a.carried);
    release(a.figure.group);
    people.delete(id);
  }

  // where(p) gives the position to draw: the own player is predicted, the others are smoothed
  function update({ players, puffState, chapter, objects, peek, where, onStep, t, dt, low }) {
    const seen = new Set();
    for (const p of players) {
      if (!p.char || !p.connected) continue;
      seen.add(p.id);
      const a = person(p), at = where(p);
      const speed = Math.hypot(at.x - a.x, at.z - a.z) / Math.max(dt, 0.001);
      a.x = at.x; a.z = at.z;
      a.moving = (a.moving || 0) * 0.7 + Math.min(speed, 5) * 0.3;
      a.walking = a.moving > 0.25;
      a.facing = turnTo(a.facing, at.facing, 1 - Math.exp(-dt * 14));
      if (a.walking) {
        const before = Math.floor(a.phase / Math.PI);
        a.phase += dt * Math.PI * (p.char === 'helper' ? 2.9 : 2.1);
        if (Math.floor(a.phase / Math.PI) !== before) onStep?.(p, chapter ? floorY(chapter, a.x, a.z) : 0);
      }
      if (p.anim !== a.anim) { a.anim = p.anim; a.animT = 0; }
      a.animT += dt;
      const y = chapter ? floorY(chapter, a.x, a.z) : 0;
      a.figure.group.position.set(a.x, y, a.z);
      a.figure.group.rotation.y = a.facing;
      a.halo.position.set(a.x, y + 0.055, a.z);
      a.carried.visible = !!p.carry;
      pose(a.figure, { walking: a.walking, phase: a.phase, anim: a.anim, animT: a.animT, holding: p.holding, carry: p.carry, t, seed: a.seed }, dt);
    }
    for (const id of people.keys()) if (!seen.has(id)) remove(id);
    updatePuff(puffState, chapter, peek, t, dt, low);
  }

  function updatePuff(state, chapter, peek, t, dt, low) {
    if (!state) { if (puff) puff.group.visible = false; return; }
    if (!puff || puffLow !== low) {
      if (puff) { group.remove(puff.group); release(puff.group); }
      puffLow = low;
      puff = makeFogling('mint', { tufts: low ? 600 : 1800, size: 0.95 });
      puff.x = state.x; puff.z = state.z; puff.facing = state.facing;
      group.add(puff.group);
    }
    puff.group.visible = state.vis !== 'hidden';
    const ears = state.vis === 'ears' && peek;
    const to = ears ? peek : state;
    const speed = Math.hypot(to.x - puff.x, to.z - puff.z);
    const k = 1 - Math.exp(-dt * 12);
    if (speed > 2.5) { puff.x = to.x; puff.z = to.z; } else { puff.x += (to.x - puff.x) * k; puff.z += (to.z - puff.z) * k; }
    puff.facing = turnTo(puff.facing, ears ? peek.facing : state.facing, k);
    // hop while moving or waving; breathe when still
    puff.busy = speed > 0.04 || state.wave ? 0.45 : Math.max(0, (puff.busy || 0) - dt);
    const hop = puff.busy > 0 ? (t * 2.4) % 1 : 0;
    const up = puff.busy > 0 ? Math.sin(hop * Math.PI) : 0;
    const squash = puff.busy > 0 ? (hop < 0.12 || hop > 0.88 ? 0.82 : 1 + up * 0.12) : 1 + Math.sin(t * 2.4) * 0.02;
    const y = (chapter ? floorY(chapter, puff.x, puff.z) : 0) + (ears ? peek.y + Math.max(0, Math.sin(t * 3)) * 0.05 : 0.06 + up * 0.35);
    puff.group.position.set(puff.x, y, puff.z);
    puff.group.rotation.y = puff.facing;
    puff.figure.scale.set(2 - squash, squash, 2 - squash);
    puff.ears.rotation.z = Math.sin(t * 5) * 0.04 * (puff.busy > 0 ? 2 : 1);
    puff.setEyes((t + 1.3) % 4.2 > 0.13);
  }

  return {
    group,
    update,
    at: id => people.get(id),
    get puff() { return puff; },
  };
}
