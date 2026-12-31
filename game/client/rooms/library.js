// Chapter 3, the library under water: shelves, the sea, ice stones and shy paper moths.
import { THREE, setSeed, tube, limb, blockWall, ringFloor, plankFloor, glow, fogPuff, shaft, motes, point, lantern, barrel, shelf, pageMoth } from '../world/lib.js';
import { base, fogBed, drum, wallTop, dynamic, extra, lowLights, C, D, M, rnd, mesh, grp, at, place, box, cyl, sph } from './common.js';
import { friend } from './npc.js';
import { C3 } from '../../shared/layout/rooms.js';

export function buildLibrary() {
  setSeed(31);
  const s = base('#0c1d24', '#7fa9b8', '#1a2422', 0.62), r = 7;
  s.fog = new THREE.Fog('#0c1d24', 26, 48);
  const brass = M(C.brass, { metal: 0.8, rough: 0.3 });
  s.add(drum(r, -1.2, 5), blockWall({ r, y0: -1.1, top: wallTop(7, 1.3), a0: -118 * D, a1: 118 * D }));
  s.add(ringFloor({ r0: 4.7, r1: r + 0.05, y: 0, a0: -180 * D, a1: 180 * D, color: '#74583f', th: 0.3 }), ringFloor({ r0: 4.5, r1: 4.74, y: 0.06, a0: -180 * D, a1: 180 * D, color: C.woodD, th: 1.1 }), plankFloor({ r: 6.9, y: -1.15, color: '#3c4c48', ang: 0.5 }));
  let secret = null; // the shelf at the back slides aside at the end of the chapter
  for (let a = -92; a <= 92; a += 18.4) {
    const lower = place(shelf(2.05, 2.55, 5, 0.42, C.woodD, 0.95), r - 0.24, a * D, 0);
    if (Math.abs(a) < 1) secret = dynamic(lower);
    s.add(lower);
    if (Math.abs(a) < 80) s.add(place(shelf(2.05, 2.1, 4, 0.42, '#6b452c', 0.9), r - 0.24, a * D, 3));
  }
  s.add(ringFloor({ r0: 6, r1: r + 0.05, y: 2.92, a0: -86 * D, a1: 86 * D, color: '#8a6644', th: 0.12 }));
  {
    const pts = [];
    for (let a = -86; a <= 86.1; a += 8.6) { const x = 6.08 * Math.sin(a * D), z = -6.08 * Math.cos(a * D); s.add(cyl(0.03, 0.035, 0.7, C.woodD, [x, 3.27, z], undefined, 6), sph(0.05, brass, [x, 3.65, z], 1, 8)); pts.push([x, 3.6, z]); }
    s.add(tube(pts, 0.035, brass, 80));
  }
  s.add(place(grp(limb([-0.28, 0, 0], [-0.28, 3.6, -0.8], 0.035, C.woodL), limb([0.28, 0, 0], [0.28, 3.6, -0.8], 0.035, C.woodL), ...Array.from({ length: 9 }, (_, i) => limb([-0.28, 0.35 + i * 0.38, -0.08 - i * 0.084], [0.28, 0.35 + i * 0.38, -0.08 - i * 0.084], 0.025, C.woodL))), r - 1.2, 40 * D));
  // sea water
  const water = new THREE.MeshPhysicalMaterial({ color: '#17484f', roughness: 0.42, metalness: 0.05, transparent: true, opacity: 0.88 });
  const wg = new THREE.CircleGeometry(4.55, 64); wg.rotateX(-Math.PI / 2);
  const sea = mesh(wg, water, [0, -0.42, 0]); sea.castShadow = false; sea.userData.keep = true; s.add(sea);
  const ripples = [[-2.6, -1.9, 0.5], [-2.6, -1.9, 0.85], [2.9, 1.5, 0.4], [2.9, 1.5, 0.7], [-1.2, 2.6, 0.5], [-1.2, 2.6, 0.9], [-1.2, 2.6, 1.3]];
  const rippleMat = new THREE.MeshBasicMaterial({ color: '#9fdcd6', transparent: true, opacity: 0.3, depthWrite: false });
  ripples.forEach(([x, z, q]) => { const m = mesh(new THREE.RingGeometry(q, q + 0.025, 48), rippleMat, [x, -0.405, z], [-Math.PI / 2, 0, 0]); m.userData.fx = true; m.castShadow = false; s.add(m); });
  // drowned furniture
  const table = grp(box(1.7, 0.1, 0.9, C.wood, [0, 0.5, 0]), ...[[-0.7, -0.35], [0.7, -0.35], [-0.7, 0.35], [0.7, 0.35]].map(([x, z]) => box(0.1, 1, 0.1, C.woodD, [x, 0, z])));
  s.add(at(table, -2.6, -0.72, -1.9, 0.5)); table.rotation.z = 0.12;
  [[-1.3, -2.9, '#7d2f26', 0.4], [-3.4, 0.4, '#8a6a2f', 1.2], [3.2, -0.4, '#46592f', 2.2], [1.9, 2.9, '#a4552f', 0.2], [-0.2, 3.4, '#2d5257', 1.8], [3, 2, '#7d2f26', 0.9]].forEach(([x, z, c, ry]) => s.add(at(grp(box(0.42, 0.1, 0.3, c, [0, 0, 0], undefined, 0.015), box(0.38, 0.07, 0.29, C.paper, [0.015, 0, 0.012])), x, -0.38, z, ry)));
  const keg = barrel(0.8); s.add(at(keg, 2.9, -0.75, 1.5)); keg.rotation.z = 1.3;
  // island with the big book
  const island = grp(cyl(0.95, 1.1, 1.3, '#8d9488', [0, -0.6, 0], undefined, 10), cyl(1, 1, 0.1, '#a4a99a', [0, 0.08, 0], undefined, 10), cyl(0.12, 0.2, 0.85, C.woodD, [0, 0.5, 0]), box(0.9, 0.07, 0.65, C.wood, [0, 0.98, 0.02], [0.42, 0, 0]));
  const bk = grp(box(0.36, 0.07, 0.5, C.paper, [-0.19, 0, 0], [0, 0, 0.1]), box(0.36, 0.07, 0.5, C.paper, [0.19, 0, 0], [0, 0, -0.1]), box(0.8, 0.04, 0.56, '#7d2f26', [0, -0.045, 0]));
  bk.position.set(0, 1.06, 0.02); bk.rotation.x = 0.42; island.add(bk);
  s.add(at(island, C3.island.x, 0, C3.island.z, 0.15));
  const bookGlow = dynamic(at(glow('#ffe0a0', 2, 0.55), C3.book.x, 1.2, C3.book.z + 0.05));
  s.add(bookGlow);
  // the step down from the shore
  s.add(at(grp(box(0.9, 0.16, 0.9, C.wood, [0, -0.16, 0]), box(0.12, 0.5, 0.12, C.woodD, [-0.35, -0.45, 0.3]), box(0.12, 0.5, 0.12, C.woodD, [0.35, -0.45, -0.3])), C3.step.x, 0, C3.step.z, 0.55));
  // hanging lamps and loose pages
  const loose = [], hanging = [];
  [[-1.7, 4.6, -1.4, 2], [2.6, 4, 0.4, 1.7]].forEach(([x, y, z, k]) => {
    const l = dynamic(lantern(true, k)); l.position.set(x, y, z);
    s.add(limb([x, y + 0.6 * k, z], [x, 11, z], 0.014, C.rope));
    hanging.push(l);
    s.add(l, point('#ffb469', 30, 12, [x, y + 0.1, z]));
    for (let i = 0; i < 6; i++) { const a = rnd(0, 6.28), q = rnd(0.5, 1.5); const m = dynamic(pageMoth(rnd(0.7, 1.15))); m.position.set(x + Math.cos(a) * q, y + rnd(-0.5, 1), z + Math.sin(a) * q); s.add(m); loose.push(m); }
  });
  s.add(point('#ffb36b', 9, 7, [-2.3, 3.2, 5.3]), extra(point('#9feaff', 3.2, 5, [0.6, 1.2, 0.9])), point('#ffe0a0', 6, 4, [0.7, 1.9, -1.2]));
  [-60, -20, 22, 62].forEach(a => s.add(place(grp(lantern(true, 0.9)), 6.35, a * D, 2.1)));
  s.add(extra(point('#ffb469', 14, 8, [-4.5, 2.4, -3])), extra(point('#ffb469', 14, 8, [4.5, 2.4, -3])));
  const key = new THREE.DirectionalLight('#8fbcd6', 0.9);
  key.position.set(-7, 13, 6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, far: 45 }); key.shadow.normalBias = 0.05; key.shadow.radius = 6; s.add(key);
  s.add(motes(50, [5, 0.2, 5, 4], '#ffe0a8', 0.06));
  fogBed(s, '#5b8c95', -4, 10.5, 22, 0.5, 11);

  // ice stones, one for each step across the water
  const ice = new THREE.MeshPhysicalMaterial({ color: '#9fd3df', roughness: 0.16, clearcoat: 1, emissive: '#5fb7c9', emissiveIntensity: 0.06, transparent: true, opacity: 0.95 });
  const stones = C3.stones.map(([x, z], i) => {
    const k = 6 + (i % 2), shape = new THREE.Shape();
    for (let j = 0; j < k; j++) { const a = (j / k) * 6.283 + rnd(-0.18, 0.18), q = rnd(0.52, 0.68) * (i > 5 ? 0.7 : 1); if (j) shape.lineTo(Math.cos(a) * q, Math.sin(a) * q); else shape.moveTo(Math.cos(a) * q, Math.sin(a) * q); }
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.16, bevelSize: 0.04, bevelThickness: 0.03, bevelSegments: 1 });
    g.rotateX(-Math.PI / 2);
    const group = dynamic(grp(mesh(g, ice, [0, -0.45, 0]), ...Array.from({ length: 4 }, () => { const a = rnd(0, 6.28), q = rnd(0.6, 0.85); return mesh(new THREE.ConeGeometry(rnd(0.05, 0.1), rnd(0.2, 0.5), 5), ice, [Math.cos(a) * q, -0.3, Math.sin(a) * q], [rnd(-0.5, 0.5), 0, rnd(-0.5, 0.5)]); })));
    group.position.set(x, 0, z); s.add(group);
    return group;
  });
  // where the next stone can be made
  const next = dynamic(at(glow('#a8f0ff', 1.8, 0.6), 0, -0.25, 0)); s.add(next);
  // the shy moths
  const moths = new Map();
  for (let i = 0; i < 6; i++) {
    const body = pageMoth(1.25), shine = glow('#fff0c0', 1, 0.5);
    const g = dynamic(grp(body, shine)); g.visible = false; s.add(g);
    moths.set('moth' + i, { g, body, shine, wings: body.children });
  }
  // the secret way behind the shelves
  const way = dynamic(at(grp(at(mesh(new THREE.PlaneGeometry(1.7, 2.6), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd58a').multiplyScalar(1.4) })), 0, 1.3, 0), at(glow('#ffd98a', 4, 0.6), 0, 1.3, 0.4)), 0, 0, -6.86));
  s.add(way);
  let friends = null, low = false;
  const setLow = lowLights(s);

  return {
    scene: s, occluders: hanging, eye: [2.6, 16.5, 18.4], look: [0.1, 0.75, -0.35], fov: 28, exposure: 1.15,
    setLow(value) { low = value; setLow(value); },
    update({ objects, step, t, dt }) {
      loose.forEach((m, i) => { m.position.y += Math.sin(t * 1.4 + i) * dt * 0.12; m.rotation.y += dt * 0.4 * (i % 2 ? 1 : -1); });
      rippleMat.opacity = 0.22 + Math.sin(t * 1.2) * 0.08;
      friends ||= [friend(s, 'mint', 0.8, 1, low), friend(s, 'butter', 0.75, 2, low)];
      friends[0].update({ x: -5.7, z: 1.2, facing: 1.2 }, { t, dt });
      friends[1].update({ x: 5.4, z: -1.9, facing: -1.2, sleep: true }, { t, dt });
      if (!objects) return;
      stones.forEach((g, i) => {
        const growing = objects.growing > 0 && i === objects.frozen;
        g.visible = i < objects.frozen || growing;
        g.scale.setScalar(growing ? Math.max(0.05, 1 - objects.growing / 1.2) : 1);
      });
      const want = step === 'c3.s2' && objects.items.find(x => x.id === 'stone');
      next.visible = !!want;
      if (want) next.position.set(want.x, -0.2, want.z);
      bookGlow.visible = step === 'c3.s3' || step === 'c3.s2';
      const seen = new Map(objects.moths.map(m => [m.id, m]));
      let n = 0;
      for (const [id, m] of moths) {
        const at_ = seen.get(id);
        m.g.visible = !!at_;
        n++;
        if (!at_) continue;
        const peek = (t + n * 0.83) % 5 < 1; // peeks out for one second in every five
        m.g.position.set(at_.x * (peek ? 0.95 : 1), at_.h + 0.6 + Math.sin(t * 2.2 + n) * 0.06, at_.z * (peek ? 0.95 : 1));
        m.g.rotation.y = Math.atan2(-at_.x, -at_.z);
        m.g.scale.setScalar(peek ? 1.25 : 0.7);
        m.shine.visible = peek;
        const flap = Math.sin(t * (peek ? 18 : 6) + n) * 0.45;
        m.wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * flap; });
      }
      way.visible = objects.shelf;
      secret.position.x += ((objects.shelf ? 1.7 : 0) - secret.position.x) * Math.min(1, dt * 2);
      secret.position.z = -(r - 0.24) + (secret.position.x > 0.05 ? 0.3 : 0); // passes in front of its neighbour
    },
  };
}
