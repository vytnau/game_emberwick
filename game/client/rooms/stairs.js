// Chapter 2, the great staircase: rings of floor around a deep well, four gaps, pieces hanging on ropes.
import { THREE, setSeed, tube, lathe, limb, blockWall, wainscot, ringFloor, glow, fogPuff, shaft, motes, point, lantern, barrel, ropeCoil, trunk, porthole, shelf } from '../world/lib.js';
import { base, fogBed, wallTop, dynamic, extra, lowLights, signTex, SIGN, C, D, M, rnd, mesh, grp, at, place, box, cyl, sph } from './common.js';
import { friend } from './npc.js';
import { C2, polar } from '../../shared/layout/rooms.js';

const R = 6.55, R0 = 4.25;
const brass = () => M(C.brass, { metal: 0.8, rough: 0.3 });
const WOOD = '#7d6048';

function disc(sign) {
  const top = mesh(new THREE.CircleGeometry(0.8, 40), new THREE.MeshStandardMaterial({ map: signTex(sign), roughness: 0.7 }));
  top.rotation.x = -Math.PI / 2; top.position.y = 0.062; top.userData.keep = true;
  return grp(cyl(0.98, 0.94, 0.16, C.wood, [0, -0.06, 0], undefined, 40), cyl(0.93, 0.93, 0.05, SIGN[sign], [0, 0.03, 0], undefined, 40), top, mesh(new THREE.TorusGeometry(0.96, 0.05, 8, 48), brass(), [0, 0.02, 0], [Math.PI / 2, 0, 0]));
}
// the middle of a gap
const gapSpot = i => polar(5.4, (C2.gaps[i][0] + C2.gaps[i][1]) / 2);

function filler(sign, [a0, a1]) {
  const g = grp(ringFloor({ r0: R0, r1: R, y: 0, a0: a0 * D, a1: a1 * D, color: { circle: '#a9523f', star: '#c79a3e', moon: '#4d7ea6', heart: '#6b8f4a' }[sign] }));
  const top = mesh(new THREE.CircleGeometry(0.75, 40), new THREE.MeshStandardMaterial({ map: signTex(sign), roughness: 0.7 }));
  const at_ = polar(5.4, (a0 + a1) / 2);
  top.rotation.x = -Math.PI / 2; top.position.set(at_.x, 0.02, at_.z); top.userData.keep = true;
  g.add(top);
  return g;
}

export function buildStairs() {
  setSeed(23);
  const s = base('#0a1d22', '#7fb0b8', '#1c2a2a', 0.62), r = 7, r0 = 3.9;
  s.fog = new THREE.Fog('#0f2b31', 24, 41);
  const lev = [0, -4, -8, -12];
  lev.forEach((y, l) => {
    s.add(blockWall({ r, y0: l ? y : 0, h: 0.42, top: l ? () => 3.9 : wallTop(4.4, 0.3), a0: (l ? -100 : -118) * D, a1: (l ? 100 : 118) * D, color: l ? '#a9aa9c' : C.salt }));
    s.add(wainscot({ r, y0: y, a0: (l ? -98 : -104) * D, a1: (l ? 98 : 104) * D, color: [C.green, '#7a3b2c', '#5d6b34', '#2f4d66'][l], h: 1.15 }));
  });
  // the floor that never moves: everything between the four gaps
  const solid = [[-180, -93], [-63, -39], [-9, 15], [45, 69], [99, 180]];
  solid.forEach(([a0, a1]) => s.add(ringFloor({ r0: R0 - 0.1, r1: R, y: 0, a0: a0 * D, a1: a1 * D, color: WOOD, step: 4 * D })));
  [1, 2, 3].forEach(l => s.add(ringFloor({ r0, r1: r + 0.05, y: lev[l], a0: -180 * D, a1: 180 * D, color: ['', '#6b5644', '#5b4d40', '#4a443c'][l] })));
  const rail = (y, a0, a1, radius) => {
    const pts = [];
    for (let a = a0; a <= a1 + 0.01; a += (a1 - a0) / Math.max(1, Math.round((a1 - a0) / 8))) {
      const x = radius * Math.sin(a * D), z = -radius * Math.cos(a * D);
      s.add(cyl(0.035, 0.045, 0.6, C.woodD, [x, y + 0.3, z], undefined, 6), sph(0.055, brass(), [x, y + 0.63, z], 1, 8));
      pts.push([x, y + 0.55, z]);
    }
    s.add(tube(pts, 0.025, C.rope, pts.length * 3));
  };
  solid.forEach(([a0, a1]) => rail(0, a0 + 1.5, a1 - 1.5, R0));
  rail(lev[1], -90, 90, r0 + 0.12); rail(lev[2], -90, 90, r0 + 0.12);
  // the short way is closed by a rope
  const end = polar(R0 + 0.1, -124), end2 = polar(R - 0.2, -124);
  s.add(cyl(0.06, 0.07, 1, C.woodD, [end.x, 0.5, end.z]), cyl(0.06, 0.07, 1, C.woodD, [end2.x, 0.5, end2.z]), tube([[end.x, 0.92, end.z], [(end.x + end2.x) / 2, 0.6, (end.z + end2.z) / 2], [end2.x, 0.92, end2.z]], 0.05, C.rope, 24));
  // spiral stair down the well
  const N = 20;
  for (let f = 0; f < 3; f++) {
    const pts = [];
    for (let i = 0; i < N; i++) {
      const a = -72 + i * 7.6 + f * 22, y = lev[f] - ((i + 1) * 4) / (N + 1);
      s.add(ringFloor({ r0: r0 - 1.35, r1: r0 + 0.06, y, a0: (a - 4) * D, a1: (a + 4) * D, step: 8 * D, color: '#a07a52', th: 0.12 }));
      const q = r0 - 1.28, x = q * Math.sin(a * D), z = -q * Math.cos(a * D);
      if (i % 2 === 0) s.add(cyl(0.025, 0.03, 0.8, C.woodD, [x, y + 0.4, z], undefined, 6));
      pts.push([x, y + 0.8, z]);
    }
    s.add(tube(pts, 0.035, C.woodD, 60));
  }
  // clockwork weight and hanging lanterns
  s.add(limb([0, 9, 0], [0, -1.6, 0], 0.035, M(C.iron, { metal: 0.6, rough: 0.4 })));
  s.add(at(grp(lathe([[0, 0], [0.2, 0.05], [0.42, 0.35], [0.46, 0.5], [0.46, 1.7], [0.4, 1.85], [0.16, 1.98], [0.1, 2.2], [0, 2.2]], brass(), 24), ...[0.5, 0.8, 1.1, 1.4, 1.7].map(y => mesh(new THREE.TorusGeometry(0.465, 0.03, 6, 28), M(C.woodD), [0, y, 0], [Math.PI / 2, 0, 0]))), 0, -3.8, 0));
  [[-1.5, 0.2, 0.8, 1.5], [1.45, -0.9, 0.5, 1.3], [-0.9, -5.2, 0.4, 1.4], [1.1, -7.2, 0, 1.4]].forEach(([x, y, z, k], i) => {
    s.add(limb([x, y + 0.6 * k, z], [x, 9, z], 0.012, C.rope));
    const l = lantern(true, k); l.position.set(x, y, z);
    const light = point('#ffb469', i < 2 ? 13 : 26, 9, [x, y + 0.1, z]);
    s.add(l, i === 1 || i === 3 ? light : extra(light));
  });
  const door = (c, open) => grp(box(1.35, 2.25, 0.16, C.woodD, [0, 1.12, 0]), box(1.12, 2.05, 0.2, c, [0, 1.03, 0.03]), ...[-0.28, 0, 0.28].map(x => box(0.02, 1.95, 0.02, C.woodD, [x, 1.02, 0.14])), sph(0.07, brass(), [0.42, 1, 0.18], 1, 8), mesh(new THREE.CircleGeometry(0.2, 24), M('#f4d692', { em: '#ffb95a', ei: open ? 2.4 : 1.4 }), [0, 1.35, 0.155]), mesh(new THREE.TorusGeometry(0.21, 0.035, 8, 24), brass(), [0, 1.35, 0.15]));
  [[-58, C.tide], [-22, C.ember], [16, C.moss], [52, C.gale]].forEach(([a, c]) => s.add(place(door(c), r - 0.1, a * D, 0)));
  [[-48, '#d3cba9'], [-8, '#7a3b2c'], [30, '#d3cba9'], [64, '#44566a']].forEach(([a, c]) => s.add(place(door(c), r - 0.1, a * D, lev[1])));
  [-3, -40, 34].forEach(a => s.add(place(porthole(0.5, '#a9dcd8', 1.3), r - 0.1, a * D, 3.05)));
  s.add(place(barrel(0.9), r - 0.3, 108 * D), place(ropeCoil(0.32), r - 0.3, 116 * D), place(trunk('#6b3e2a', 0.9), r - 0.3, -40 * D), place(shelf(1.1, 1.5, 3), r - 0.32, -2 * D));
  // the way up
  const exit = dynamic(place(grp(door('#3f6f66', true)), 6.75, -112 * D, 0));
  const exitGlow = dynamic(at(glow('#ffd98a', 3.2, 0.7), C2.door.x, 1.2, C2.door.z));
  s.add(exit, exitGlow);
  s.add(point('#ffb36b', 11, 8, [-1.3, 3.2, 6.1], true, 512), extra(point('#ffb36b', 7, 7, [3.7, 2.9, -3.7])), point('#ffd98a', 6, 7, [6, 4.4, 4.2]));
  const key = new THREE.DirectionalLight('#8fc0d6', 0.95);
  key.position.set(-7, 13, 5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -11, right: 11, top: 11, bottom: -14, far: 50 }); key.shadow.normalBias = 0.05; key.shadow.radius = 6; s.add(key);
  const sh = shaft(20, 0.9, 3, '#ffdf9e', 0.16); sh.position.set(0, 7, 0); s.add(sh);
  s.add(motes(70, [4, -6, 4, 4], '#ffe0a8', 0.06));
  for (let i = 0; i < 7; i++) s.add(fogPuff('#4f8a8c', 8, 0.5, [rnd(-2.5, 2.5), -12 + rnd(0, 2), rnd(-3, 2)], 0.5));
  fogBed(s, '#5f9596', -3, 10.5, 20, 0.5, 11);

  // the moving pieces: one hanging disc for each sign, and a floor part for each gap and sign
  const hung = {};
  for (const sign of Object.keys(SIGN)) {
    const g = dynamic(grp(disc(sign), ...[[-0.7, -0.5], [0.7, -0.5], [0, 0.8]].map(([a, b]) => limb([a, 0, b], [a * 0.4, 9, b * 0.4], 0.02, C.rope))));
    g.visible = false; s.add(g); hung[sign] = g;
  }
  const floors = C2.gaps.map(gap => Object.fromEntries(Object.keys(SIGN).map(sign => { const g = dynamic(filler(sign, gap)); g.visible = false; s.add(g); return [sign, g]; })));
  const filled = ['circle', 'star', 'moon', 'heart']; // what fills a gap that was closed before this screen joined
  let peach = null, low = false;
  const setLow = lowLights(s);

  return {
    scene: s, occluders: Object.values(hung), eye: [2.6, 17.6, 17.6], look: [0.1, -1.75, 0.6], fov: 30, exposure: 1.35,
    setLow(value) { low = value; setLow(value); },
    update({ objects, t, dt }) {
      if (!objects) return;
      Object.values(hung).forEach(g => { g.visible = false; });
      for (const p of objects.pieces) {
        if (p.st === 'done') { filled[objects.gap] = p.sign; continue; }
        const g = hung[p.sign], from = C2.spots[p.spot], to = gapSpot(objects.gap);
        g.visible = true;
        if (p.st === 'fly') { // glides into the gap
          const k = Math.min(1, Math.max(0, 1 - p.t / 1.6)), e = k * k * (3 - 2 * k);
          g.position.set(from.x + (to.x - from.x) * e, from.y * (1 - e) + 0.05 + Math.sin(e * Math.PI) * 0.7, from.z + (to.z - from.z) * e);
        } else {
          const boing = p.st === 'wrong' ? Math.sin(p.t * 22) * p.t * 0.35 : 0;
          g.position.set(from.x + boing, from.y + Math.sin(t * 1.3 + p.spot * 2) * 0.07, from.z);
        }
        g.rotation.z = p.st === 'wrong' ? Math.sin(p.t * 18) * 0.25 * p.t : 0;
      }
      floors.forEach((set, i) => Object.entries(set).forEach(([sign, g]) => { g.visible = !!objects.closed[i] && filled[i] === sign; }));
      peach ||= friend(s, 'peach', 0.85, 3, low);
      peach.update({ x: C2.peach.x, z: C2.peach.z, sleep: objects.peach !== 'awake', facing: 1.6 }, { t, dt });
      exit.visible = exitGlow.visible = objects.door;
    },
  };
}
