// Chapter 1, the dormitory: reference scenes.js "dorm" with the moving parts kept apart.
import { THREE, C, setSeed, tube, inst, blockWall, wainscot, plankFloor, glow, shaft, motes, point, shelf, barrel, ropeCoil, trunk, porthole, rug } from '../world/lib.js';
import { base, fogBed, drum, wallTop, dynamic, extra, lowLights, mitten, ring, D, M, rnd, vary, mesh, grp, at, place, box, cyl, sph, limb, lantern } from './common.js';
import { C1, polar } from '../../shared/layout/rooms.js';

function bed(quilt, c2) {
  const g = grp(), w = C.wood, L = 2.3, W = 1.25, brass = M(C.brass, { metal: 0.7, rough: 0.35 });
  g.add(box(W + 0.1, 0.34, L, w, [0, 0.32, 0]), box(W + 0.22, 1.15, 0.12, w, [0, 0.58, -L / 2]), box(W + 0.22, 0.66, 0.12, w, [0, 0.4, L / 2]));
  [-1, 1].forEach(x => g.add(cyl(0.065, 0.075, 1.35, C.woodD, [x * (W / 2 + 0.1), 0.68, -L / 2], undefined, 12), sph(0.095, brass, [x * (W / 2 + 0.1), 1.4, -L / 2], 1, 12), cyl(0.065, 0.075, 0.8, C.woodD, [x * (W / 2 + 0.1), 0.4, L / 2], undefined, 12), sph(0.085, brass, [x * (W / 2 + 0.1), 0.84, L / 2], 1, 12)));
  g.add(box(W - 0.04, 0.22, L - 0.16, '#d8d2bd', [0, 0.57, 0], undefined, 0.1), box(W + 0.06, 0.2, L * 0.62, quilt, [0, 0.64, 0.36], undefined, 0.1), box(W + 0.08, 0.12, 0.26, '#e7dfc8', [0, 0.72, -0.36], undefined, 0.06));
  const it = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) it.push({ p: [-0.44 + i * 0.29, 0.737, -0.02 + j * 0.3], s: [0.28, 0.02, 0.29], c: vary(c2, 0.03) });
  g.add(inst(new THREE.BoxGeometry(1, 1, 1), M('#fff'), it), box(0.86, 0.2, 0.46, '#efe9d6', [0, 0.76, -0.8], [0.12, 0, 0], 0.1));
  return g;
}
function stove() {
  const i = M(C.iron, { metal: 0.5, rough: 0.5 });
  const g = grp(cyl(0.42, 0.48, 0.95, i, [0, 0.62, 0], undefined, 24), cyl(0.5, 0.5, 0.08, i, [0, 1.12, 0]), cyl(0.52, 0.52, 0.08, i, [0, 0.16, 0]), cyl(0.13, 0.13, 3.4, i, [0, 2.8, 0], undefined, 10), box(0.4, 0.34, 0.06, M('#1d0f08', { em: '#ff7a22', ei: 2.6 }), [0, 0.6, 0.46]), ...[-0.12, 0, 0.12].map(x => box(0.035, 0.34, 0.05, i, [x, 0.6, 0.5])));
  [0, 1, 2].forEach(k => g.add(cyl(0.05, 0.04, 0.16, i, [Math.cos(k * 2.1) * 0.36, 0.08, Math.sin(k * 2.1) * 0.36], undefined, 8)));
  const ket = grp(sph(0.17, M('#a8492e', { rough: 0.35 }), [0, 0.14, 0], [1, 0.85, 1], 16), sph(0.03, C.brass, [0, 0.3, 0], 1, 8), limb([0.12, 0.14, 0], [0.27, 0.24, 0], 0.028, '#a8492e'));
  ket.position.set(0.12, 1.16, 0); g.add(ket);
  return g;
}
function print(material) {
  const m = grp(sph(1, material, [0, 0, 0.05], [0.085, 0.01, 0.12], 12), sph(1, material, [0, 0, -0.14], [0.06, 0.01, 0.065], 12));
  m.traverse(o => { o.castShadow = o.receiveShadow = false; o.userData.fx = o.userData.keep = true; });
  return m;
}

export function buildDorm() {
  setSeed(11);
  const s = base('#0d2226', '#86b4ba', '#2a2622', 0.62), r = 6.1;
  s.fog = new THREE.Fog('#0d2226', 26, 48);
  s.add(drum(r, 0, 5), plankFloor({ r: r + 0.05, color: '#7d6048', ang: 0.12 }));
  const win = { a: -4 * D, y: 2.75, r: 0.82 };
  s.add(blockWall({ r, h: 0.42, top: wallTop(4.5, 0.3), a0: -118 * D, a1: 118 * D, holes: [win] }), wainscot({ r, a0: -104 * D, a1: 104 * D, h: 1.2 }));
  s.add(place(porthole(0.84, '#a9dcd8', 1.5), r - 0.02, win.a, win.y));
  [[-66, C.tide, '#8fb7cc'], [-33, C.ember, '#e3a37e'], [31, C.moss, '#b6c47c'], [67, C.gale, '#f3dda0']].forEach(([a, q, q2]) => s.add(place(bed(q, q2), r - 1.42, a * D)));
  const trunks = [-66, -33, 31, 67].map((a, i) => place(trunk(['#4b5f63', '#6b3e2a', '#59603a', '#7a5a2a'][i], 0.85), r - 3.05, a * D));
  const puffTrunk = dynamic(trunks[1]);
  s.add(...trunks);
  s.add(at(stove(), -1.0, 0, -5.2, 0.1), at(rug(1.75, '#8d3f2b', '#e0c890', '#2f5a5a'), 0.1, 0, 0.9));
  s.add(place(shelf(1.3, 2.3, 4), r - 0.3, 92 * D), place(barrel(0.95), r - 0.55, -91 * D), place(barrel(0.8), r - 0.5, -100 * D), place(ropeCoil(0.34), r - 1.3, -96 * D));
  const table = a => { const g = grp(cyl(0.3, 0.3, 0.07, C.wood, [0, 0.66, 0]), cyl(0.05, 0.07, 0.64, C.woodD, [0, 0.33, 0], undefined, 10), cyl(0.2, 0.24, 0.06, C.woodD, [0, 0.03, 0])); const l = lantern(true, 0.85); l.position.y = 0.7; g.add(l); return place(g, r - 0.75, a * D); };
  s.add(table(48.5), table(-49.5));
  { // string of signal flags
    const pts = [];
    for (let k = 0; k <= 14; k++) {
      const a = (-72 + k * 4.4) * D, y = 3.75 - Math.sin((k / 14) * Math.PI) * 0.5;
      pts.push([(r - 0.12) * Math.sin(a), y, -(r - 0.12) * Math.cos(a)]);
      if (k > 0 && k < 14) {
        const sh = new THREE.Shape(); sh.moveTo(-0.2, 0); sh.lineTo(0.2, 0); sh.lineTo(0, -0.5);
        s.add(place(mesh(new THREE.ShapeGeometry(sh), M([C.tide, '#e9dfc3', C.ember, C.gale, '#e9dfc3', C.moss][k % 6], { side: THREE.DoubleSide })), r - 0.16, a, y));
      }
    }
    s.add(tube(pts, 0.018, C.rope));
  }
  s.add(at(grp(box(0.75, 0.5, 0.32, '#8a6a48', [0, 0.25, 0], undefined, 0.06), box(0.2, 0.06, 0.06, C.woodD, [0, 0.54, 0]), ...[-0.22, 0.22].map(x => box(0.05, 0.52, 0.34, C.woodD, [x, 0.25, 0]))), 2.3, 0, -0.55, 0.5));
  s.add(at(grp(...[0, 1, 2, 3].map(i => box(0.32, 0.05, 0.42, ['#7d2f26', '#2d5257', '#8a6a2f', '#46592f'][i], [rnd(-0.05, 0.05), 0.03 + i * 0.055, 0], [0, rnd(-0.4, 0.4), 0], 0.01))), -0.9, 0.02, 1.5, 0.4), at(grp(cyl(0.34, 0.3, 0.1, C.brass, [0, 0.06, 0]), cyl(0.28, 0.28, 0.04, '#e9dfc3', [0, 0.11, 0])), 0.75, 0.03, 1.55));

  // the trapdoor: a lid on a hinge over a dark hole with light coming up
  const lid = dynamic(grp());
  lid.add(at(grp(box(1.4, 0.07, 1.4, C.woodD, [0, 0, 0]), ...[0, 1, 2, 3].map(i => box(1.3, 0.05, 0.24, vary(C.woodL, 0.02).getStyle(), [0, 0.05, -0.5 + i * 0.33])), mesh(new THREE.TorusGeometry(0.09, 0.02, 8, 20), C.brass, [0, 0.09, 0.55], [Math.PI / 2, 0, 0])), 0, 0, 0.7));
  lid.position.set(0, 0.06, -0.7);
  const hole = dynamic(grp(box(1.3, 0.02, 1.3, new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffcf7a').multiplyScalar(1.6) }), [0, 0.045, 0]), at(glow('#ffd98a', 2.4, 0.5), 0, 0.5, 0)));
  s.add(at(grp(box(1.7, 0.08, 1.7, C.woodD, [0, 0, 0]), box(1.45, 0.1, 1.45, '#081012', [0, 0.005, 0]), hole, lid), C1.hatch.x, 0.02, C1.hatch.z, 0.5));
  s.add(at(lantern(true, 1), -1.85, 0, 2.6));

  s.add(point('#ffb36b', 15, 9, [2.0, 2.7, -0.75], true), point('#ffc88a', 13, 9, [-0.3, 3.0, 2.9]), point('#ff8a38', 9, 5, [-1.0, 0.7, -4.0]));
  s.add(extra(point('#ffbd7a', 5, 4.5, [3.7, 1.35, -3.3])), extra(point('#ffbd7a', 5, 4.5, [-3.75, 1.35, -3.2])));
  const moon = extra(new THREE.SpotLight('#a6d8e8', 520, 30, 0.5, 0.7, 1.7));
  moon.position.set(-4.5, 9, -13); moon.target.position.set(1.8, 0, 0.6); s.add(moon, moon.target);
  const key = new THREE.DirectionalLight('#8fc0d6', 1.05);
  key.position.set(-7, 11, 5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 }); key.shadow.normalBias = 0.04; key.shadow.radius = 6; s.add(key);
  const sh = shaft(6.5, 0.75, 1.9, '#9fe0dd', 0.34); sh.position.set(-0.4, 2.8, -6.5); sh.rotation.set(-1.05, 0, 0.22, 'ZYX'); s.add(sh);
  s.add(motes(50, [4.5, 0.4, 3.6, 4], '#ffd9a0', 0.06));
  fogBed(s, '#6fa5a4', -3, 9.5, 22, 0.55, 11);

  // moving parts
  const theMitten = dynamic(at(mitten(1.2), C1.mitten.x, C1.mitten.y, C1.mitten.z, -0.05));
  theMitten.add(at(glow('#c8f08a', 0.9, 0.6), 0, 0.03, 0));
  s.add(theMitten);
  const gold = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd977').multiplyScalar(1.5), transparent: true, opacity: 0.92 });
  const dark = new THREE.MeshBasicMaterial({ color: '#3f6470', transparent: true, opacity: 0.75 });
  const faded = new THREE.MeshBasicMaterial({ color: '#ffd977', transparent: true, opacity: 0.22 });
  const prints = C1.prints.map(([x, z, rot, side]) => {
    const g = dynamic(grp()), cx = x + side * 0.12 * Math.cos(rot), cz = z - side * 0.12 * Math.sin(rot);
    const kinds = { gold: print(gold), dark: print(dark), faded: print(faded) };
    const shine = at(glow('#ffc860', 0.75, 0.5), 0, 0.1, 0);
    g.add(...Object.values(kinds), shine);
    g.position.set(cx, 0.03, cz); g.rotation.y = rot; g.visible = false;
    s.add(g);
    return { g, kinds, shine };
  });
  const lamps = C1.lanterns.map(l => {
    const off = dynamic(at(lantern(false, 0.9), l.x, 0, l.z)), on = dynamic(at(lantern(true, 0.9), l.x, 0, l.z));
    on.add(at(glow('#ffcf80', 1.9, 0.45), 0, 0.3, 0));
    const pool = ring('#ffd98a', 0.75, 0.35); pool.position.set(l.x, 0.02, l.z); pool.userData.dynamic = true;
    s.add(off, on, pool);
    return { off, on, pool };
  });

  return {
    scene: s, eye: [2.8, 14.0, 17.4], look: [0, 0.8, -1.0], fov: 25, exposure: 1.15, setLow: lowLights(s),
    // where Puff peeks out while only the ears show
    peek: { x: C1.trunk.x - 0.12, z: C1.trunk.z - 0.5, y: -0.05, facing: 0.4 },
    update({ objects, step, t }) {
      theMitten.visible = !!objects && !objects.taken;
      theMitten.position.y = C1.mitten.y + Math.sin(t * 2) * 0.015;
      const seen = new Map((objects?.prints || []).map(p => [p.i, p]));
      prints.forEach(({ g, kinds, shine }, i) => {
        const p = seen.get(i), showing = step === 'c1.s3' || step === 'c1.s4';
        g.visible = !!p && showing;
        if (!p) return;
        const kind = p.done ? 'faded' : p.dark ? 'dark' : 'gold';
        for (const [k, m] of Object.entries(kinds)) m.visible = k === kind;
        shine.visible = kind === 'gold';
        g.scale.setScalar(kind === 'gold' ? 1 + 0.08 * Math.sin(t * 4 - i) : 1);
      });
      lamps.forEach((l, i) => {
        const lit = !!objects?.lit?.[i], wanted = step === 'c1.s3' && !lit;
        l.on.visible = lit; l.off.visible = !lit; l.pool.visible = lit || wanted;
        l.pool.material.opacity = lit ? 0.3 : 0.25 + 0.2 * Math.sin(t * 3 + i);
      });
      const shake = step === 'c1.s4' && t % 3 < 0.6;
      puffTrunk.rotation.z = shake ? Math.sin(t * 40) * 0.05 : 0;
      const open = !!objects?.hatch;
      hole.visible = open;
      lid.rotation.x += ((open ? -1.9 : 0) - lid.rotation.x) * 0.08;
    },
  };
}
