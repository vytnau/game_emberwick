// Chapter 4, the music room: the humming door, two rope wheels, four bells and their pads, and a drum.
import { THREE, setSeed, tube, lathe, blockWall, wainscot, plankFloor, glow, shaft, motes, point, lantern, barrel, trunk, porthole, rug } from '../world/lib.js';
import { base, fogBed, drum, wallTop, dynamic, extra, lowLights, signTex, SIGN, ring, C, D, M, rnd, mesh, grp, at, place, box, cyl, sph } from './common.js';
import { friend, person } from './npc.js';
import { C4, SIGNS } from '../../shared/layout/rooms.js';

export function buildMusic() {
  setSeed(71);
  const s = base('#0d2226', '#8db7bb', '#3a2c20', 0.68), r = 6.3;
  s.fog = new THREE.Fog('#0d2226', 26, 48);
  const br = M(C.brass, { metal: 0.8, rough: 0.3 });
  s.add(drum(r, 0, 5), plankFloor({ r: r + 0.05, color: '#7a5c45', ang: -0.08 }), blockWall({ r, top: wallTop(4.6, 0.3), a0: -118 * D, a1: 118 * D, holes: [{ a: -62 * D, y: 3.1, r: 0.5 }, { a: 62 * D, y: 3.1, r: 0.5 }] }), wainscot({ r, a0: -104 * D, a1: 104 * D, h: 1.2, color: '#8a4636', skip: [[0, 16 * D]] }));
  [-62, 62].forEach(a => s.add(place(porthole(0.5, '#a9dcd8', 1.3), r - 0.05, a * D, 3.1)));
  // the humming door
  const gold = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd58a').multiplyScalar(1.6) });
  const doorway = grp(box(3, 3.5, 0.3, C.woodD, [0, 1.75, -0.05]), mesh(new THREE.PlaneGeometry(2.5, 3.1), gold, [0, 1.58, 0.12]));
  const leaf = d => {
    const g = dynamic(grp(box(1.22, 3.06, 0.12, '#3f6f66', [d * 0.61, 1.55, 0]), ...[0.35, 0.85].map(x => box(0.025, 2.9, 0.02, C.greenD, [d * x, 1.55, 0.07])), ...[0.5, 2.6].map(y => box(1.12, 0.1, 0.03, br, [d * 0.61, y, 0.075])), mesh(new THREE.TorusGeometry(0.24, 0.04, 8, 28), br, [d * 0.61, 1.95, 0.08]), mesh(new THREE.CircleGeometry(0.23, 24), gold, [d * 0.61, 1.95, 0.075]), sph(0.07, br, [d * 1.08, 1.25, 0.12], 1, 8)));
    g.position.set(-d * 1.25, 0, 0.16);
    return g;
  };
  const leaves = [leaf(1), leaf(-1)];
  doorway.add(...leaves);
  s.add(place(doorway, r - 0.12, 0));
  s.add(point('#ffcf80', 22, 9, [0, 1.8, -4.9], true, 1024));
  const sh = shaft(6, 0.7, 2.2, '#ffd890', 0.4); sh.position.set(0, 1.6, -5.9); sh.rotation.x = -1.35; s.add(sh);
  // organ pipes
  for (const d of [-1, 1]) {
    for (let i = 0; i < 9; i++) { const t = i / 8, a = d * (26 + 24 * t) * D, h = 3.7 - t * 1.6; s.add(place(grp(cyl(0.13, 0.13, h, br, [0, 1.25 + h / 2 - 0.4, 0], undefined, 12), cyl(0.05, 0.13, 0.3, br, [0, 0.72, 0], undefined, 12), box(0.13, 0.08, 0.05, C.iron, [0, 1.35, 0.12])), r - 0.35, a)); }
    s.add(place(box(2.55, 0.9, 0.55, C.woodD, [0, 0.45, 0]), r - 0.5, d * 38 * D));
  }
  // the two wheels
  const wheels = [-1, 1].map(d => {
    const spokes = dynamic(grp(mesh(new THREE.TorusGeometry(0.52, 0.055, 8, 32), br), ...[0, 1, 2, 3].map(i => cyl(0.025, 0.025, 1, br, [0, 0, 0], [0, 0, (i * Math.PI) / 4], 6)), sph(0.1, br, [0, 0, 0.02], 1, 10)));
    spokes.position.set(0, 1.3, 0.16);
    s.add(at(grp(box(0.7, 0.18, 0.7, C.woodD, [0, 0.09, 0]), box(0.16, 1.3, 0.16, C.wood, [0, 0.7, 0]), spokes), d * 3.35, 0, -2.45, -d * 0.75));
    s.add(tube([[d * 3.2, 1.8, -2.5], [d * 2.6, 3.4, -4.4], [d * 1.2, 3.6, -5.7]], 0.025, C.rope));
    return spokes;
  });
  // four bells on a frame, each with its pad
  s.add(at(grp(box(4.9, 0.16, 0.2, C.wood, [0, 1.95, 0]), ...[-2.35, 2.35].flatMap(x => [box(0.16, 2, 0.16, C.wood, [x, 1, 0]), box(0.2, 0.12, 0.9, C.woodD, [x, 0.06, 0])])), 0, 0, 0.2));
  const bells = SIGNS.map((k, i) => {
    const b = dynamic(grp(lathe([[0.4, 0], [0.42, 0.03], [0.33, 0.2], [0.27, 0.42], [0.2, 0.56], [0, 0.6]], M(SIGN[k], { metal: 0.25, rough: 0.35, side: THREE.DoubleSide }), 28), mesh(new THREE.TorusGeometry(0.4, 0.03, 8, 32), br, [0, 0.02, 0], [Math.PI / 2, 0, 0]), sph(0.07, br, [0, -0.04, 0], 1, 8), cyl(0.02, 0.02, 0.36, C.iron, [0, 0.72, 0], undefined, 6)));
    b.children.forEach(c => c.position.y -= 0.9); // swing from the beam
    b.position.set(C4.bells[i].x, 1.95, C4.bells[i].z);
    const pad = C4.pads[i];
    const top = mesh(new THREE.CircleGeometry(0.37, 32), new THREE.MeshStandardMaterial({ map: signTex(k), roughness: 0.7 }), [0, 0.085, 0], [-Math.PI / 2, 0, 0]); top.userData.keep = true;
    s.add(b, at(grp(cyl(0.42, 0.44, 0.08, br, [0, 0.04, 0], undefined, 32), top), pad.x, 0, pad.z));
    const sing = dynamic(at(glow('#ffe08a', 2, 0.75), C4.bells[i].x, 1.35, C4.bells[i].z + 0.1));
    const here = ring('#fff3c0', 0.55, 0.9); here.position.set(pad.x, 0.12, pad.z); here.userData.dynamic = true;
    sing.visible = here.visible = false;
    s.add(sing, here);
    return { b, sing, here, swing: 0 };
  });
  s.add(at(rug(1.35, '#2f5a5a', '#e0c890', '#8d3f2b'), 0, 0, 3.6));
  s.add(at(grp(cyl(0.55, 0.5, 0.7, '#8d3f2b', [0, 0.36, 0], undefined, 28), cyl(0.56, 0.56, 0.05, '#e9dfc3', [0, 0.73, 0], undefined, 28), mesh(new THREE.TorusGeometry(0.55, 0.03, 8, 32), br, [0, 0.7, 0], [Math.PI / 2, 0, 0])), C4.drum.x, 0, C4.drum.z));
  s.add(place(barrel(0.85), r - 0.6, 96 * D), at(trunk('#6b3e2a', 0.95), C4.trunk.x, 0, C4.trunk.z, -1.1), at(lantern(true, 1), C4.trunk.x, 0.56, C4.trunk.z));
  s.add(point('#ffb469', 12, 9, [0, 4.6, 2.6]), point('#ffb36b', 7, 6, [-3.6, 3, 0.2]), point('#ffb36b', 7, 6, [3.6, 3, 0.2]), extra(point('#ffb36b', 5, 5, [4.2, 1.3, 1.8])));
  const key = new THREE.DirectionalLight('#9cc6d2', 1);
  key.position.set(-7, 12, 6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 }); key.shadow.normalBias = 0.04; key.shadow.radius = 6; s.add(key);
  s.add(motes(50, [4.5, 0.4, 3.6, 4], '#ffd9a0', 0.06));
  fogBed(s, '#6fa5a4', -3, 9.5, 22, 0.55, 11);

  let friends = null, holders = null, nell = null, low = false;
  const setLow = lowLights(s);

  return {
    scene: s, eye: [2.4, 14.4, 17.2], look: [0, 0.75, -0.95], fov: 25.5, exposure: 1.15,
    setLow(value) { low = value; setLow(value); },
    ringBell(i) { bells[i].swing = 1; },
    update({ objects, step, t, dt, players }) {
      friends ||= [friend(s, 'peach', 0.7, 1, low), friend(s, 'sky', 0.65, 2, low)];
      friends[0].update({ x: -4.4, z: 3, facing: 1.9 }, { t, dt });
      friends[1].update({ x: 4.2, z: 3.1, facing: -2 }, { t, dt });
      if (!objects) return;
      const open = [0.06, 0.24, 0.42, 0.95][objects.door];
      leaves.forEach((g, i) => { g.rotation.y += ((i ? 1 : -1) * open - g.rotation.y) * Math.min(1, dt * 3); });
      // Puff holds one free wheel; a second fogling takes the other
      holders ||= friend(s, 'butter', 0.75, 4, low);
      const both = objects.holders[0] === 'puff' && objects.holders[1] === 'puff';
      holders.update(both ? { x: C4.wheels[1].stand.x, z: C4.wheels[1].stand.z, facing: Math.PI - 0.4 } : null, { t, dt });
      wheels.forEach((w, i) => { if (objects.holders[i]) w.rotation.z += dt * 0.8 * (i ? -1 : 1); });
      bells.forEach((bell, i) => {
        bell.swing = Math.max(0, bell.swing - dt * 1.4);
        bell.b.rotation.z = Math.sin(bell.swing * 16) * bell.swing * 0.3;
        bell.sing.visible = objects.note === i;
        bell.here.visible = objects.pad === i && Math.sin(t * 5) > -0.3;
      });
      // Nell behind the door, then out, then following the helper
      nell ||= person(s, 'nell', 3);
      const lead = players.find(p => p.char === 'helper') || players[0];
      const want = objects.nell === 'out' ? { x: 0, z: -4.6, anim: step === 'c4.s6' ? 'wave' : null }
        : objects.nell === 'follow' && lead ? { x: lead.x - 0.9, z: lead.z - 0.3 } : null;
      nell.update(want, { t, dt });
    },
    labels: name => [nell?.label('nell', name('nell'))].filter(Boolean),
  };
}
