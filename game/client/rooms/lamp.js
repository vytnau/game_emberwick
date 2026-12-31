// Chapter 5, the lamp room: the great sleeping lens, five little holders, Ivo and Nell, and the party.
import { THREE, setSeed, tube, lathe, blockWall, ringFloor, glow, fogPuff, shaft, motes, point, flame, lantern, barrel, trunk } from '../world/lib.js';
import { base, fogBed, drum, dynamic, extra, lowLights, C, D, M, rnd, mesh, grp, at, place, box, cyl, sph } from './common.js';
import { friend, person } from './npc.js';
import { C5 } from '../../shared/layout/rooms.js';

export function buildLamp() {
  setSeed(41);
  const s = base('#16343b', '#8fb8bd', '#2a2a22', 0.62), r = 6.3;
  s.fog = new THREE.Fog('#1b3f46', 24, 52);
  const br = M(C.brass, { metal: 0.85, rough: 0.28 }), ir = M(C.iron, { metal: 0.5, rough: 0.5 });
  s.add(drum(r + 1.6, -0.1, 6), ringFloor({ r0: r + 0.2, r1: r + 1.9, y: -0.05, color: '#59625e' }), ringFloor({ r0: 1.4, r1: r + 0.1, y: 0, color: '#7a6149', step: 6 * D }), cyl(1.5, 1.5, 0.1, br, [0, -0.02, 0], undefined, 48));
  s.add(blockWall({ r, h: 0.4, top: a => (Math.abs(a) < 100 * D ? 0.95 : 0.1), a0: -112 * D, a1: 112 * D, depth: 0.35 }));
  const pane = new THREE.MeshStandardMaterial({ color: '#bfe5e0', transparent: true, opacity: 0.1, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false });
  for (let a = -99; a <= 99; a += 18) {
    const x = (r + 0.15) * Math.sin(a * D), z = -(r + 0.15) * Math.cos(a * D), h = Math.abs(a) > 84 ? 2.2 : 4.6;
    s.add(cyl(0.06, 0.07, h, br, [x, 0.9 + h / 2, z], undefined, 8));
    if (a < 99 && Math.abs(a + 9) < 85) {
      const glass = mesh(new THREE.PlaneGeometry(1.95, 3.7), pane, [0, 1.9, 0]); glass.userData.fx = true;
      const p = grp(glass, box(1.98, 0.06, 0.06, br, [0, 1.75, 0]), box(1.98, 0.08, 0.1, br, [0, 3.72, 0]));
      s.add(place(p, r + 0.15, (a + 9) * D, 1.2));
      glass.castShadow = false;
    }
  }
  {
    const pts = [];
    for (let a = -125; a <= 125; a += 6) { const x = (r + 1.75) * Math.sin(a * D), z = -(r + 1.75) * Math.cos(a * D); s.add(cyl(0.03, 0.03, 1, ir, [x, 0.45, z], undefined, 6)); pts.push([x, 0.95, z]); }
    s.add(tube(pts, 0.045, ir, 100));
  }
  // the great lens: it grows when it wakes
  const lens = new THREE.MeshPhysicalMaterial({ color: '#e9f6e6', roughness: 0.06, metalness: 0.1, clearcoat: 1, emissive: '#ffc765', emissiveIntensity: 0.02, transparent: true, opacity: 0.7 });
  const lamp = dynamic(grp(lathe([[0, 0], [1.25, 0], [1.3, 0.12], [1, 0.3], [0.55, 0.5], [0.5, 1], [0.9, 1.25], [1.25, 1.35], [1.25, 1.5], [0, 1.5]], br, 40)));
  for (let i = 0; i < 15; i++) { const t = (i - 7) / 7, R = 1.18 * Math.sqrt(1 - t * t * 0.62); lamp.add(mesh(new THREE.TorusGeometry(R, 0.085, 6, 40), lens, [0, 3.05 + t * 1.45, 0], [Math.PI / 2, 0, 0], [1, 1, 1.05])); }
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 + 0.2, pts = []; for (let j = 0; j < 15; j++) { const t = (j - 7) / 7, R = 1.29 * Math.sqrt(1 - t * t * 0.62); pts.push([R * Math.cos(a), 3.05 + t * 1.45, R * Math.sin(a)]); } lamp.add(tube(pts, 0.035, br, 24)); }
  lamp.add(cyl(0.8, 0.86, 0.16, br, [0, 4.58, 0]), lathe([[0.75, 4.65], [0.5, 4.95], [0.12, 5.15], [0.1, 5.45], [0, 5.5]], br, 24));
  const heart = dynamic(flame(4.2)); heart.position.y = 2.35; lamp.add(heart);
  for (let i = 0; i < 3; i++) lamp.add(mesh(new THREE.TorusGeometry(0.34 + i * 0.08, 0.05, 8, 24), br, [1.15 - i * 0.5, 0.62 + i * 0.1, 1.15 - i * 0.1], [0, 0.3, 0]));
  lamp.traverse(o => { o.castShadow = false; });
  const halo = dynamic(at(glow('#ffb84f', 6.5, 0.3), 0, 3, 0));
  lamp.add(halo);
  s.add(lamp);
  // no shadow from the lamp itself: its cube map left a hard edge across the floor
  const inner = point('#ffc06a', 8, 22, [0, 2.9, 0]);
  s.add(inner);
  const beams = dynamic(grp(...[[1.32, 1], [1.32 + Math.PI, 0.8]].map(([a, o]) => { const b = shaft(26, 1, 3.2, '#ffdb93', 0.6 * o); b.position.set(0, 3.05, 0); b.rotation.set(0, 0, Math.PI / 2); const w = grp(b); w.rotation.y = a; return w; })));
  s.add(beams);
  // moonlight keeps everything visible while the lamp sleeps
  const moon = new THREE.DirectionalLight('#9cc8dc', 1.3);
  moon.position.set(4, 12, 11); moon.castShadow = true; moon.shadow.mapSize.set(2048, 2048); Object.assign(moon.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, far: 45 }); moon.shadow.normalBias = 0.04; s.add(moon);
  s.add(point('#ffb36b', 7, 6, [2, 3.3, 5]), extra(point('#ffd098', 7, 8, [1.4, 3.6, 6.2])), extra(point('#ffb36b', 6, 6, [-2.4, 3.4, 0.8])));
  s.add(place(barrel(0.8), r - 0.7, 78 * D), place(barrel(0.9), r - 0.75, 70 * D), place(trunk('#59603a', 0.9), r - 0.8, -72 * D));
  for (let i = 0; i < 26; i++) { const a = rnd(-1.9, 1.9), R = rnd(9.5, 17); s.add(fogPuff('#9cc8c6', rnd(8, 14), 0.5, [Math.sin(a) * R, rnd(-3, 1.6), -Math.cos(a) * R], 0.45)); }
  fogBed(s, '#7fb0b0', -4, 11, 20, 0.6, 12);
  s.add(motes(40, [5, 0.4, 4, 4], '#ffe0a8', 0.06));

  // the five holders around the lamp
  const holders = C5.holders.map(h => {
    s.add(at(grp(cyl(0.2, 0.26, 0.08, br, [0, 0.04, 0]), cyl(0.05, 0.07, 0.62, br, [0, 0.4, 0], undefined, 10), lathe([[0.04, 0], [0.22, 0.08], [0.26, 0.2], [0.22, 0.2], [0, 0.12]], br, 20)), h.x, 0, h.z));
    s.children.at(-1).children[2].position.y = 0.66;
    const orb = dynamic(grp(sph(0.12, new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd98a').multiplyScalar(1.2) }), [0, 0, 0], 1, 10), glow('#ffd98a', 0.8, 0.5)));
    const lit = dynamic(grp(flame(1.6), glow('#ffb84f', 2, 0.7)));
    orb.position.set(h.x, 0.98, h.z); lit.position.set(h.x, 0.9, h.z);
    const want = dynamic(at(glow('#a8f0ff', 0.9, 0.5), h.x, 0.95, h.z));
    s.add(orb, lit, want);
    return { orb, lit, want };
  });
  // the basket of little lights
  s.add(at(grp(lathe([[0, 0], [0.42, 0.02], [0.52, 0.42], [0.47, 0.42], [0.4, 0.1], [0, 0.08]], M('#a07a4a', { side: THREE.DoubleSide }), 24), mesh(new THREE.TorusGeometry(0.5, 0.045, 8, 32), M(C.woodD), [0, 0.42, 0], [Math.PI / 2, 0, 0])), C5.basket.x, 0, C5.basket.z));
  const stock = Array.from({ length: 5 }, (_, i) => { const o = dynamic(at(glow('#ffd98a', 0.55, 0.95), C5.basket.x + Math.cos(i * 1.26) * 0.22, 0.34 + (i % 2) * 0.08, C5.basket.z + Math.sin(i * 1.26) * 0.22)); s.add(o); return o; });

  // the party: table with cake, flags and paper bits
  const candles = [0, 1, 2, 3, 4].map(i => { const a = i * 1.257, c = dynamic(at(glow('#ffc060', 0.35, 0.95), Math.cos(a) * 0.15, 1.6, Math.sin(a) * 0.15)); return c; });
  const table = dynamic(grp(cyl(0.95, 0.95, 0.08, C.wood, [0, 0.82, 0], undefined, 32), cyl(0.98, 0.92, 0.3, '#e9dfc3', [0, 0.7, 0], undefined, 32), cyl(0.1, 0.16, 0.7, C.woodD, [0, 0.35, 0]), cyl(0.4, 0.42, 0.28, '#f3e6cd', [0, 1, 0], undefined, 28), cyl(0.42, 0.41, 0.07, '#d2705c', [0, 1.13, 0], undefined, 28), cyl(0.25, 0.26, 0.22, '#f3e6cd', [0, 1.27, 0], undefined, 24), cyl(0.27, 0.26, 0.06, '#d2705c', [0, 1.38, 0], undefined, 24),
    ...[0, 1, 2, 3, 4].map(i => cyl(0.016, 0.016, 0.15, ['#4a90c4', '#efb93a', '#6fa54a', '#d2553b', '#f4efe0'][i], [Math.cos(i * 1.257) * 0.15, 1.48, Math.sin(i * 1.257) * 0.15], undefined, 6)), ...candles));
  table.position.set(C5.cake.x, 0, C5.cake.z); s.add(table);
  const flags = dynamic(grp());
  {
    const pts = [];
    for (let k = 0; k <= 30; k++) {
      const a = (-81 + k * 5.4) * D, y = 4.55 - Math.abs(Math.sin((k / 30) * Math.PI * 3)) * 0.55;
      pts.push([6.35 * Math.sin(a), y, -6.35 * Math.cos(a)]);
      if (k > 0 && k < 30) { const sh = new THREE.Shape(); sh.moveTo(-0.24, 0); sh.lineTo(0.24, 0); sh.lineTo(0, -0.55); flags.add(place(mesh(new THREE.ShapeGeometry(sh), M([C.tide, '#e9dfc3', C.ember, C.gale, C.moss][k % 5], { side: THREE.DoubleSide })), 6.32, a, y)); }
    }
    flags.add(tube(pts, 0.02, C.rope, 90));
  }
  s.add(flags);
  // paper confetti: one instanced mesh that keeps falling
  const COUNT = 90, confetti = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.13, 0.08), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.8 }), COUNT);
  confetti.userData.dynamic = confetti.userData.keep = true; confetti.frustumCulled = false;
  const bits = Array.from({ length: COUNT }, (_, i) => ({ a: rnd(0, 6.28), q: rnd(1.6, 5.8), y: i < 30 ? 0 : rnd(0, 5), spin: rnd(1, 4) }));
  const dummy = new THREE.Object3D();
  bits.forEach((b, i) => confetti.setColorAt(i, new THREE.Color(['#d2553b', '#efb93a', '#4a90c4', '#6fa54a', '#f4efe0'][i % 5])));
  s.add(confetti);
  // fog lights that wake far away
  const far = dynamic(grp(...Array.from({ length: 22 }, () => { const a = rnd(-2, 2), R = rnd(9, 13); return at(glow('#ffe8b0', rnd(0.6, 1.3), 0.7), Math.sin(a) * R, rnd(-1.5, 2.5), -Math.cos(a) * R); })));
  s.add(far);

  let ivo = null, nell = null, foglings = null, homeward = null, awake = 0, partyT = 0, swing = 0, low = false;
  const setLow = lowLights(s);
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  return {
    scene: s, occluders: [lamp],
    eye: [2.2, 15, 19.5], look: [0, 0.1, 0.75], fov: 29, exposure: 1.05, bloom: 0.4,
    setLow(value) { low = value; setLow(value); },
    giggle(id) { foglings?.[+id.slice(3)]?.giggle(); },
    update({ objects, step, stepT, t, dt, players }) {
      if (!objects) return;
      ivo ||= person(s, 'ivo', 1);
      nell ||= person(s, 'nell', 2);
      const party = objects.party, spot = C5.ivo;
      const dance = party ? 'dance' + Math.floor((t / 4) % 3) : null;
      ivo.update({ x: spot.x, z: spot.z, facing: 0.95, anim: objects.ivo === 'sit' ? 'sit' : objects.ivo === 'hug' ? 'hug' : dance }, { t, dt });
      if (objects.nell === 'run' && !nell.group.visible) nell.startAt(C5.entrance.x, C5.entrance.z);
      nell.update(objects.nell === 'away' ? null : objects.nell === 'run' ? { x: spot.x + 0.7, z: spot.z + 0.5, facing: -2.1 }
        : objects.nell === 'hug' ? { x: spot.x + 0.55, z: spot.z + 0.4, anim: 'hug', facing: -2.1 } : { x: spot.x + 1.3, z: spot.z + 0.55, facing: 0.75, anim: dance }, { t, dt });

      const lit = objects.holders.filter(h => h === 'lit').length;
      holders.forEach((h, i) => {
        h.orb.visible = objects.holders[i] === 'light';
        h.lit.visible = objects.holders[i] === 'lit';
        h.want.visible = step === 'c5.s3' && objects.holders[i] === 'empty' && players.some(p => p.carry);
        h.orb.position.y = 0.98 + Math.sin(t * 2 + i) * 0.04;
      });
      stock.forEach((o, i) => { o.visible = i < objects.basket; });
      // the lamp: asleep, a little brighter with every light, and awake after the big moment
      const moment = step === 'c5.s5' ? Math.max(0, Math.min(1, (stepT - 1) / 3)) : party ? 1 : 0;
      awake += (moment - awake) * Math.min(1, dt * 4);
      const breath = 0.5 + 0.5 * Math.sin(t * 0.9);
      const level = Math.max(awake, lit * 0.12 + 0.15 * (0.6 + 0.4 * breath));
      lens.emissiveIntensity = 0.02 + level * 0.12;
      halo.userData.sprite.opacity = 0.05 + level * 0.07;
      inner.intensity = 5 + level * 18;
      heart.scale.setScalar(4.2 * (0.25 + 0.75 * level));
      lamp.scale.setScalar(1 + Math.sin(Math.PI * Math.min(1, awake)) * 0.06);
      beams.visible = far.visible = awake > 0.3;
      if (!still.matches) beams.rotation.y += dt * 0.25;
      moon.intensity = 1.3 - awake * 0.4;
      // the party
      partyT = party ? partyT + dt : 0;
      table.visible = flags.visible = confetti.visible = party;
      table.scale.setScalar(Math.min(1, 0.2 + partyT * 1.6));
      candles.forEach(c => { c.visible = objects.candles <= 0; });
      swing = Math.max(0, swing - dt);
      flags.rotation.y = still.matches ? 0 : Math.sin(t * 8) * 0.02 * swing;
      bits.forEach((b, i) => {
        const y = i < 30 ? 0.02 : 4.8 - ((t * 0.5 + b.y) % 4.8);
        dummy.position.set(Math.sin(b.a) * b.q, y, Math.cos(b.a) * b.q);
        dummy.rotation.set(i < 30 ? -Math.PI / 2 : still.matches ? 0.6 : t * b.spin, b.a, i < 30 ? 0 : b.spin);
        dummy.updateMatrix();
        confetti.setMatrixAt(i, dummy.matrix);
      });
      confetti.instanceMatrix.needsUpdate = true;
      // the lost foglings outside float home through the fog
      const floating = step === 'c5.s5' && stepT > 3;
      if (floating) homeward ||= ['mint', 'peach', 'sky', 'butter'].map((color, i) => friend(s, color, 0.7, i + 7, low));
      homeward?.forEach((f, i) => {
        const k = Math.max(0, stepT - 3), a = (i - 1.5) * 0.75;
        f.update(floating ? { x: Math.sin(a) * (8.6 + k * 0.5), z: -Math.cos(a) * (8.6 + k * 0.5), y: 3.4 - k * 0.55 + Math.sin(t * 2 + i) * 0.2, facing: a + Math.PI } : null, { t, dt });
      });
      foglings ||= C5.foglings.map(([color, x, z], i) => Object.assign(friend(s, color, 0.75, i, low), { home: { x, z } }));
      foglings.forEach((f, i) => {
        if (!party) { f.group.visible = false; return; }
        if (!f.group.visible) f.startAt(C5.entrance.x, C5.entrance.z);
        f.update(partyT > i * 0.4 ? { ...f.home, facing: Math.atan2(-f.home.x, -f.home.z), hop: partyT < 6 } : { x: C5.entrance.x, z: C5.entrance.z }, { t, dt });
      });
    },
    swingFlags() { swing = 3; },
    labels: name => [ivo?.label('ivo', name('ivo')), nell?.label('nell', name('nell'))].filter(Boolean),
  };
}
