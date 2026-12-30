// The other people and foglings of a room: Nell, Ivo and Puff's friends.
import { THREE } from '../world/lib.js';
import { makeStudent, CHARACTERS } from '../world/people.js';
import { makeFogling } from '../world/fogling.js';
import { pose } from '../actors/pose.js';
import { glow } from '../world/lib.js';

export function person(scene, name, seed) {
  const figure = makeStudent(name);
  const group = figure.group;
  group.userData.dynamic = true;
  group.visible = false;
  scene.add(group);
  let phase = 0, anim = null, animT = 0, placed = false;
  return {
    group, figure,
    // moves towards the wanted place at walking pace; anim: null, 'wave', 'sit', 'hug', 'cheer', 'dance0'..
    startAt(x, z) { group.position.set(x, 0, z); placed = true; },
    update(want, { t, dt }) {
      group.visible = !!want;
      if (!want) { placed = false; return; }
      const jump = !placed;
      placed = true;
      const p = group.position, dx = want.x - p.x, dz = want.z - p.z, d = Math.hypot(dx, dz);
      const walking = !jump && d > 0.08 && d < 8;
      if (walking) {
        const k = Math.min(1, (2.4 * dt) / d);
        p.x += dx * k; p.z += dz * k; phase += dt * Math.PI * 2.1;
      } else { p.x = want.x; p.z = want.z; }
      const facing = walking ? Math.atan2(dx, dz) : want.facing || 0;
      group.rotation.y += Math.atan2(Math.sin(facing - group.rotation.y), Math.cos(facing - group.rotation.y)) * Math.min(1, dt * 8);
      if (want.anim !== anim) { anim = want.anim; animT = 0; }
      animT += dt;
      pose(figure, { walking, phase, anim: walking ? null : anim, animT, t, seed }, dt);
    },
    label: (id, name_) => (group.visible ? { id, name: name_, color: CHARACTERS[name].label, x: group.position.x, z: group.position.z, y: figure.height } : null),
  };
}

// a fogling that rests, hops, sleeps or giggles where the room puts it
export function friend(scene, color, size, seed, low, extra = {}) {
  const f = makeFogling(color, { size, tufts: low ? 600 : 1800, ...extra });
  f.group.userData.dynamic = true;
  scene.add(f.group);
  let giggle = 0, placed = false;
  const shine = glow('#bfeadb', 1.6, 0.12); shine.position.y = 0.4; f.group.add(shine);
  return {
    group: f.group,
    giggle() { giggle = 1.2; },
    // start a walk from here; without it a fogling is simply where the room wants it when it appears
    startAt(x, z) { f.group.position.set(x, 0, z); placed = true; },
    update(want, { t, dt }) {
      f.group.visible = !!want;
      if (!want) { placed = false; return; }
      const p = f.group.position;
      if (!placed) { p.set(want.x, 0, want.z); placed = true; }
      const dx = want.x - p.x, dz = want.z - p.z, d = Math.hypot(dx, dz);
      const moving = d > 0.06;
      const k = Math.min(1, (2.2 * dt) / Math.max(d, 0.001));
      p.x += dx * k; p.z += dz * k;
      giggle = Math.max(0, giggle - dt);
      const hop = moving || want.hop || giggle > 0 ? Math.abs(Math.sin(t * 7 + seed)) : 0;
      p.y = (want.y || 0) + 0.06 + hop * 0.3;
      f.group.rotation.y = moving ? Math.atan2(dx, dz) : want.facing || 0;
      const breath = want.sleep ? Math.sin(t * 1.6 + seed) * 0.05 : Math.sin(t * 2.4 + seed) * 0.02;
      const squash = hop ? 0.85 + hop * 0.27 : 1 + breath;
      f.figure.scale.set(2 - squash, squash, 2 - squash);
      f.figure.rotation.z = giggle > 0 ? Math.sin(t * 30) * 0.12 : 0;
      f.ears.rotation.z = Math.sin(t * 4 + seed) * 0.05;
      f.setEyes(want.sleep ? false : (t + seed) % 4.4 > 0.13);
    },
  };
}
export { THREE };
