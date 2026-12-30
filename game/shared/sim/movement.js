// Walking, sliding along walls and click-to-walk paths. Used by the server and by the client's prediction.
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export function nearestStandable(x, z, stand) {
  if (stand(x, z)) return { x, z };
  for (let r = 0.05; r <= 14; r += 0.05) {
    const n = Math.max(12, Math.ceil(r * 24));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r;
      if (stand(px, pz)) return { x: px, z: pz };
    }
  }
  return { x, z };
}

export function segmentClear(a, b, stand) {
  const n = Math.max(1, Math.ceil(dist(a, b) / 0.1));
  for (let i = 1; i <= n; i++) if (!stand(a.x + ((b.x - a.x) * i) / n, a.z + ((b.z - a.z) * i) / n)) return false;
  return true;
}

const CELL = 0.25, HALF = 28, W = HALF * 2 + 1; // grid from -7 to 7 m
export function findPath(from, to, stand) {
  const goal = nearestStandable(to.x, to.z, stand);
  if (segmentClear(from, goal, stand)) return [goal];
  const cell = p => [Math.round(p.x / CELL) + HALF, Math.round(p.z / CELL) + HALF];
  const pos = id => ({ x: (id % W - HALF) * CELL, z: (Math.floor(id / W) - HALF) * CELL });
  const open = new Map(), g = new Float64Array(W * W).fill(Infinity), prev = new Int32Array(W * W).fill(-1), seen = new Uint8Array(W * W);
  const [sx, sz] = cell(from), [gx, gz] = cell(goal), start = sz * W + sx;
  g[start] = 0; open.set(start, dist(from, goal));
  let best = start, bestH = dist(from, goal);
  while (open.size) {
    let cur = -1, low = Infinity;
    for (const [id, f] of open) if (f < low) { low = f; cur = id; }
    open.delete(cur); seen[cur] = 1;
    const cp = pos(cur), h = dist(cp, goal);
    if (h < bestH) { bestH = h; best = cur; }
    if (cur === gz * W + gx || h < CELL * 0.75) { best = cur; break; }
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
      const nx = (cur % W) + dx, nz = Math.floor(cur / W) + dz;
      if ((!dx && !dz) || nx < 0 || nz < 0 || nx >= W || nz >= W) continue;
      const id = nz * W + nx;
      if (seen[id]) continue;
      const np = pos(id), cost = g[cur] + Math.hypot(dx, dz) * CELL;
      if (cost >= g[id] || !stand(np.x, np.z) || !segmentClear(cur === start ? from : cp, np, stand)) continue;
      g[id] = cost; prev[id] = cur; open.set(id, cost + dist(np, goal));
    }
  }
  const cells = [];
  for (let id = best; id !== start && id !== -1; id = prev[id]) cells.unshift(pos(id));
  if (segmentClear(cells.at(-1) ?? from, goal, stand)) cells.push(goal);
  // keep only the corners
  const path = [];
  let at = from;
  for (let i = 0; i < cells.length; i++) {
    let j = cells.length - 1;
    while (j > i && !segmentClear(at, cells[j], stand)) j--;
    path.push(cells[j]); at = cells[j]; i = j;
  }
  return path;
}

// body: { x, z, vx, vz, facing, dir: {x, z}, path: [] }. Returns nothing; changes body.
export function walk(body, speed, dt, stand) {
  let tx = 0, tz = 0;
  if (body.dir && (body.dir.x || body.dir.z)) {
    const l = Math.max(1, Math.hypot(body.dir.x, body.dir.z));
    tx = (body.dir.x / l) * speed; tz = (body.dir.z / l) * speed; body.path = [];
  } else if (body.path?.length) {
    const p = body.path[0], d = dist(body, p);
    if (d < speed * dt * 1.2 || d < 0.08) {
      body.path.shift();
      if (!body.path.length) { if (stand(p.x, p.z)) { body.x = p.x; body.z = p.z; } body.vx = body.vz = 0; return; }
      return walk(body, speed, dt, stand);
    }
    tx = ((p.x - body.x) / d) * speed; tz = ((p.z - body.z) / d) * speed;
  }
  const max = (speed * dt) / 0.12, dvx = tx - body.vx, dvz = tz - body.vz, dv = Math.hypot(dvx, dvz);
  if (dv <= max) { body.vx = tx; body.vz = tz; } else { body.vx += (dvx / dv) * max; body.vz += (dvz / dv) * max; }
  const sx = body.vx * dt, sz = body.vz * dt;
  if (Math.hypot(sx, sz) < 1e-5) return;
  body.facing = Math.atan2(body.vx, body.vz);
  for (const turn of [0, 0.5, -0.5, 1, -1, 1.45, -1.45]) { // slide along walls
    const c = Math.cos(turn), s = Math.sin(turn), k = turn ? Math.cos(turn) * 0.9 + 0.1 : 1;
    const x = body.x + (sx * c - sz * s) * k, z = body.z + (sx * s + sz * c) * k;
    if (stand(x, z)) { body.x = x; body.z = z; return; }
  }
  body.vx = body.vz = 0;
  if (body.path?.length) body.path = [];
}
