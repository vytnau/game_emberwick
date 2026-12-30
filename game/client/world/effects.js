// Short lived sparkles: spells, footprints, caught moths, fireworks and snow.
import { THREE, glow } from './lib.js';

export const MAGIC = { light: '#ffd98a', move: '#ffd98a', freeze: '#a8f0ff' };
const rand = (a, b) => a + Math.random() * (b - a);

export function createEffects() {
  const group = new THREE.Group();
  group.userData.dynamic = true;
  let live = [];

  function spark(color, size, from, velocity, life, { gravity = 0, delay = 0 } = {}) {
    if (live.length > 240) return;
    const o = glow(color, size, 0);
    o.position.set(from.x, from.y, from.z);
    group.add(o);
    live.push({ o, v: velocity, life, age: -delay, gravity, size });
  }
  const around = (at, k) => ({ x: at.x + rand(-k, k), y: at.y + rand(-k, k), z: at.z + rand(-k, k) });

  return {
    group,
    // a stream of light from the wand to the target
    stream(from, to, color) {
      for (let i = 0; i < 26; i++) {
        const k = i / 26, at = { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k + Math.sin(k * Math.PI) * 0.5, z: from.z + (to.z - from.z) * k };
        spark(color, rand(0.15, 0.35), around(at, 0.08), { x: 0, y: rand(0, 0.3), z: 0 }, rand(0.5, 0.9), { delay: k * 0.35 });
      }
      for (let i = 0; i < 14; i++) spark(color, rand(0.2, 0.4), to, { x: rand(-1, 1), y: rand(-0.5, 1.2), z: rand(-1, 1) }, 0.9, { delay: 0.35, gravity: 1 });
    },
    burst(at, color, count = 16) {
      for (let i = 0; i < count; i++) spark(color, rand(0.2, 0.45), at, { x: rand(-1.1, 1.1), y: rand(0.2, 1.6), z: rand(-1.1, 1.1) }, rand(0.6, 1.1), { gravity: 1.6 });
    },
    firework() {
      const at = { x: rand(-6, 6), y: rand(4, 6), z: rand(-8, -6) }, color = ['#ffd98a', '#ff9d74', '#a8f0ff', '#b9d27a'][Math.floor(rand(0, 4))];
      for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.283, q = i % 2 ? 2.2 : 1.3; spark(color, 0.4, at, { x: Math.cos(a) * q, y: Math.sin(a) * q, z: rand(-0.3, 0.3) }, 1.4, { gravity: 0.7, delay: 0.4 }); }
    },
    snow() {
      for (let i = 0; i < 60; i++) spark('#e8fbff', rand(0.1, 0.22), { x: rand(-5, 5), y: rand(3, 5), z: rand(-5, 5) }, { x: rand(-0.2, 0.2), y: rand(-0.9, -0.5), z: rand(-0.2, 0.2) }, 4, { delay: rand(0, 1) });
    },
    update(dt) {
      live = live.filter(p => {
        p.age += dt;
        if (p.age < 0) return true;
        if (p.age > p.life) { group.remove(p.o); return false; }
        p.v.y -= p.gravity * dt;
        p.o.position.x += p.v.x * dt; p.o.position.y += p.v.y * dt; p.o.position.z += p.v.z * dt;
        p.o.userData.sprite.opacity = 0.9 * Math.min(1, (p.life - p.age) * 2, p.age * 8 + 0.2);
        return true;
      });
    },
    clear() { live.forEach(p => group.remove(p.o)); live = []; },
  };
}
