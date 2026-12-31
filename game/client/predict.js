// The own character moves at once on this screen; the server's word wins if they disagree.
import { walk, findPath } from '../shared/sim/movement.js';
import { canStand, radiusOf, speedOf } from '../shared/layout/rooms.js';

const flagsOf = (ch, o) => (ch === 2 ? { closed: o.closed } : ch === 3 ? { frozen: o.frozen } : ch === 5 ? { party: o.party } : {});

export function createPredictor() {
  let body = null, off = 0;
  const stand = (state, char) => (x, z) => canStand(state.ch, flagsOf(state.ch, state.objects || {}), x, z, radiusOf(char));
  return {
    reset() { body = null; },
    walkTo(point, state, char) { if (body) body.path = findPath(body, point, stand(state, char)); },
    stop() { if (body) body.path = []; },
    step(server, state, dir, dt) {
      if (!body || body.ch !== state.ch || Math.hypot(server.x - body.x, server.z - body.z) > 2) body = { ch: state.ch, x: server.x, z: server.z, vx: 0, vz: 0, facing: server.facing, dir: null, path: [] };
      body.dir = dir;
      walk(body, speedOf(server.char), Math.min(dt, 0.05), stand(state, server.char));
      const gap = Math.hypot(server.x - body.x, server.z - body.z);
      const idle = !dir && !body.path.length;
      off = gap > 0.5 ? off + dt : 0;
      // standing still we drift onto the server's spot; a lasting difference is corrected at once
      const k = off > 0.2 ? 0.3 : idle ? 1 - Math.exp(-dt * 4) : gap > 0.25 ? 1 - Math.exp(-dt * 1.5) : 0;
      body.x += (server.x - body.x) * k; body.z += (server.z - body.z) * k;
      if (idle && !body.vx && !body.vz) body.facing = server.facing;
      return body;
    },
  };
}

// others are drawn a tenth of a second behind, so their steps are even
export function createSmoother(delay = 0.1) {
  const tracks = new Map();
  return {
    push(players, time) {
      for (const p of players) {
        const t = tracks.get(p.id) || [];
        t.push({ time, x: p.x, z: p.z, facing: p.facing });
        while (t.length > 8) t.shift();
        tracks.set(p.id, t);
      }
    },
    at(p, now) {
      const t = tracks.get(p.id), when = now - delay;
      if (!t?.length) return p;
      let i = t.length - 1;
      while (i > 0 && t[i].time > when) i--;
      const a = t[i], b = t[i + 1] || a;
      const k = b === a ? 0 : Math.min(1, Math.max(0, (when - a.time) / (b.time - a.time)));
      if (Math.hypot(b.x - a.x, b.z - a.z) > 2) return b;
      return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, facing: b.facing };
    },
  };
}
