// Family version: the same rooms, gentle story, a five-year-old helper and the foglings.
import { THREE, C, D, M, rnd, setSeed, vary, mesh, grp, at, place, box, cyl, sph, lathe, fx, tube, limb, canvasTex, blockWall, wainscot, plankFloor, ringFloor, glow, fogPuff, shaft, motes, point, lantern, barrel, trunk, porthole, rug, disk } from './lib.js';
import { scenes, who, base, fogBed, drum, wallTop } from './scenes.js';
import { student, fogling, cloth } from './people.js';

export const ula = (o = {}) => student({ house: 'sun', skin: '#f1c9aa', hair: '#8a5a34', style: 'tails', iris: '#5a7fa0', kid: 1, coat: 'hood', bag: false, boots: '#a8452f', size: 1.0, wick: 'wave', ...o });
export const nell = (o = {}) => student({ house: 'mint', skin: '#eac5a8', hair: '#2f2622', style: 'braid', iris: '#6d8a34', freckles: true, bag: false, mitten: true, coat: 'long', size: 1.12, wick: 'wave', ...o });
export const ivo = (o = {}) => student({ house: 'sea', skin: '#e2c0a6', hair: '#2a2422', style: 'spike', iris: '#4f7f86', lash: 0, bag: false, coat: 'long', size: 1.36, wick: 'none', ...o });
const br = M(C.brass, { metal: .8, rough: .3 });
const put = (s, o, x, y, z, ry, ring) => { s.add(at(o, x, y, z, ry)); if (ring) { const d = disk(.5, ring, .03); d.position.set(x, y + .03, z); s.add(d); } return o; };
const BLUE = '#7fc0e6', GREEN = '#b9d27a', SUN = '#ffd76a', PUFF = '#d6f5ea';

// four signs, each with its own color AND shape: red circle, yellow star, blue moon, green heart
export const SIGN = { circle: '#d2553b', star: '#efb93a', moon: '#4a90c4', heart: '#6fa54a' };
export function signTex(k, bg = SIGN[k], fg = '#fff4d8') { return canvasTex(256, 256, x => { x.fillStyle = bg; x.fillRect(0, 0, 256, 256); x.fillStyle = fg; x.beginPath(); if (k === 'circle') x.arc(128, 128, 62, 0, 7); if (k === 'star') for (let i = 0; i < 10; i++) { const r = i % 2 ? 36 : 84, a = i * Math.PI / 5 - Math.PI / 2; x.lineTo(128 + Math.cos(a) * r, 134 + Math.sin(a) * r); } if (k === 'moon') { x.arc(120, 128, 72, .75, 5.53); x.quadraticCurveTo(100, 128, 120 + 72 * Math.cos(.75), 128 + 72 * Math.sin(.75)); } if (k === 'heart') { x.moveTo(128, 202); x.bezierCurveTo(30, 130, 48, 62, 92, 62); x.bezierCurveTo(114, 62, 126, 78, 128, 92); x.bezierCurveTo(130, 78, 142, 62, 164, 62); x.bezierCurveTo(208, 62, 226, 130, 128, 202); } x.fill(); }); }
const signDisc = (k, r) => { const m = mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshStandardMaterial({ map: signTex(k), roughness: .7 })); return m; };
const star = (s, p, k = 1, c = '#ffe08a') => { s.add(at(glow(c, .7 * k, .6), ...p), at(glow('#ffffff', .2 * k, 1), ...p)); };

export const family = {
  f_dorm() {
    const R = scenes.dorm(), s = R.scene; setSeed(101);
    // glowing footprints only the child sees: window, past the beds, to the trunk where Puff hides
    const pts = [[-.45, -4.9, .1, 1], [-.3, -4.2, .15, -1], [-.25, -3.45, 0, 1], [-.45, -2.7, -.25, -1], [-.8, -2.05, -.5, 1], [-1.3, -1.55, -.85, -1], [-1.95, -1.25, -1.15, 1]];
    pts.forEach(([x, z, r, d], i) => { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd977').multiplyScalar(1.5), transparent: true, opacity: .92 }), cx = x + d * .12 * Math.cos(r), cz = z - d * .12 * Math.sin(r), q = grp(sph(1, m, [0, 0, .05], [.085, .01, .12], 16), sph(1, m, [0, 0, -.14], [.06, .01, .065], 16)); q.position.set(cx, .03, cz); q.rotation.y = r; s.add(fx(q), at(glow('#ffc860', .75, .5), cx, .1, cz)); });
    put(s, ula({ wick: 'wave', look: -.2 }), -.95, 0, -.35, -.5, SUN); put(s, who('moss', { look: .1 }), 1.75, 0, -.75, -.55, GREEN); put(s, who('tide', { wick: 'fwd' }), 3.1, 0, 1.25, -.95, BLUE);
    put(s, fogling({ size: .95 }), -2.72, .06, -2.62, .65); s.add(at(glow('#bfeadb', 2.2, .3), -2.7, .6, -2.5));
    s.add(point('#ffb36b', 7, 6, [2.4, 2.8, .4]), point('#ffd98a', 5, 5, [-1.2, 2.4, .6]), point('#ffd070', 3, 3.5, [-.6, .6, -2.6]));
    R.anchors = { ...R.anchors, ula: [-.95, 1.95, -.35], juno: [1.75, 2.4, -.75], milo: [3.1, 2.4, 1.25], puff: [-2.72, 1.3, -2.62] }; return R;
  },
  f_stairs() {
    const R = scenes.stairs(), s = R.scene, r0 = 3.9, r = 7; setSeed(103);
    const hang = (g, x, y, z) => { [[-.7, -.5], [.7, -.5], [0, .8]].forEach(([a, b]) => s.add(limb([x + a, y, z + b], [x + a * .4, y + 9, z + b * .4], .02, C.rope))); s.add(at(g, x, y, z)); };
    const plat = k => grp(cyl(.98, .94, .16, C.wood, [0, -.06, 0], undefined, 40), cyl(.93, .93, .05, SIGN[k], [0, .03, 0], undefined, 40), at((() => { const d = signDisc(k, .8); d.rotation.x = -Math.PI / 2; return grp(d); })(), 0, .062, 0), mesh(new THREE.TorusGeometry(.96, .05, 8, 48), br, [0, .02, 0], [Math.PI / 2, 0, 0]));
    hang(plat('circle'), -1.55, 1.3, .4); hang(plat('moon'), 1.35, 1.75, 1.35);
    // the yellow star piece glides into the gap
    const mv = grp(ringFloor({ r0, r1: r + .05, y: 0, a0: 66 * D, a1: 100 * D, color: '#c79a3e' })); const a = 83 * D, sd = signDisc('star', .95); sd.rotation.x = -Math.PI / 2; mv.add(at(grp(sd), 5.45 * Math.sin(a), .03, -5.45 * Math.cos(a))); [68, 98].forEach(q => [r0 + .4, r - .5].forEach(e => { const x = e * Math.sin(q * D), z = -e * Math.cos(q * D); mv.add(limb([x, 0, z], [x * .985, 8, z * .985], .022, C.rope)); })); mv.position.set(.1, .75, 0); s.add(mv);
    const rim = []; for (let q = r0; q <= r; q += .3) rim.push([q * Math.sin(66 * D) + .1, .76, -q * Math.cos(66 * D)]); s.add(fx(tube(rim, .03, new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd070').multiplyScalar(1.8) }), 30)));
    put(s, who('tide', { wick: 'fwd', step: .5 }), 2.75, 0, -4.85, 1.75, BLUE); put(s, who('moss', { look: -.2 }), -4.6, 0, 3.0, .9, GREEN);
    put(s, ula({ wick: 'wave' }), -.55, 0, 5.35, .35, SUN); put(s, fogling({ size: 1.0 }), .85, 0, 5.05, .1, null); put(s, fogling({ color: 'peach', size: .85, sleepy: true, happy: .6 }), 5.0, 0, 3.6, -.7);
    const A = [3.3, 1.35, -4.5], B = [4.6, 1.2, -2.3]; for (let i = 0; i <= 16; i++) { const t = i / 16; s.add(at(glow('#ffd98a', .16 + .16 * Math.sin(t * 3.1), .9), A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t + Math.sin(t * 3.14) * .5, A[2] + (B[2] - A[2]) * t)); }
    s.add(point('#ffd98a', 9, 7, [.4, 3.2, 6.9]), point('#ffb36b', 7, 6, [-3.8, 3.0, 4.3]), point('#ffc860', 7, 6, [5.2, 3.2, .8]));
    R.eye = [2.6, 17.6, 17.6]; R.look = [.1, -1.75, .6]; R.anchors = { ula: [-.55, 1.95, 5.35], puff: [.85, 1.35, 5.05], milo: [2.75, 2.4, -4.85], juno: [-4.6, 2.4, 3.0], circle: [-1.55, 1.5, .4], moon: [1.35, 1.95, 1.35], star: [5.4, .9, -.6] }; return R;
  },
  f_library() {
    const R = scenes.library(), s = R.scene; setSeed(107);
    put(s, who('tide', { wick: 'fwd', light: false, step: .3 }), -.45, -.26, 1.85, 2.72, BLUE); const tip = [-.27, 1.28, .72]; s.add(at(glow('#a8f0ff', 1.2, .6), ...tip), at(glow('#ffffff', .45, 1), ...tip)); for (let i = 0; i < 46; i++) { const t = rnd(), q = t * .55; s.add(at(glow('#dffcff', rnd(.05, .13), .9), tip[0] + t * .85 + rnd(-q, q) * .6, tip[1] - t * 1.1 + rnd(-q, q) * .6, tip[2] - t * 1.6)); }
    put(s, ula({ wick: 'wave', look: .25 }), -4.55, 0, 2.55, .75, SUN); put(s, fogling({ size: .95 }), -5.75, 0, .45, 1.0); put(s, who('moss'), 5.0, 0, 2.6, -.95, GREEN); put(s, fogling({ color: 'butter', size: .75 }), 4.6, 0, -3.0, -.7);
    [[-3.55, 1.95, 2.75], [-3.7, 2.7, 1.7]].forEach(p => star(s, p, 1.5, '#fff0b8')); s.add(point('#ffd98a', 8, 6, [-3.4, 3.0, 4.2]), point('#ffb36b', 6, 6, [4.3, 3.0, 4.0]));
    R.anchors = { ula: [-4.55, 1.95, 2.55], puff: [-5.75, 1.3, .45], milo: [-.45, 2.1, 1.85], juno: [5.0, 2.4, 2.6], book: [.7, 1.4, -1.6], moth: [-3.55, 1.95, 2.75] }; return R;
  },
  f_music() {
    setSeed(71); const s = base('#0d2226', '#8db7bb', '#3a2c20', .6), r = 6.3; s.fog = new THREE.Fog('#0d2226', 26, 48);
    s.add(drum(r, 0, 5), plankFloor({ r: r + .05, color: '#7a5c45', ang: -.08 }), blockWall({ r, top: wallTop(4.6, .3), a0: -118 * D, a1: 118 * D, holes: [{ a: -62 * D, y: 3.1, r: .5 }, { a: 62 * D, y: 3.1, r: .5 }] }), wainscot({ r, a0: -104 * D, a1: 104 * D, h: 1.2, color: '#8a4636', skip: [[0, 16 * D]] }));
    [-62, 62].forEach(a => s.add(place(porthole(.5, '#a9dcd8', 1.3), r - .05, a * D, 3.1)));
    // the humming door, a little open
    const gold = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd58a').multiplyScalar(1.6) }), dr = grp(box(3.0, 3.5, .3, C.woodD, [0, 1.75, -.05]), mesh(new THREE.PlaneGeometry(2.5, 3.1), gold, [0, 1.58, .12]));
    const leaf = d => { const g = grp(box(1.22, 3.06, .12, '#3f6f66', [d * .61, 1.55, 0]), ...[.35, .85].map(x => box(.025, 2.9, .02, C.greenD, [d * x, 1.55, .07])), ...[.5, 2.6].map(y => box(1.12, .1, .03, br, [d * .61, y, .075])), mesh(new THREE.TorusGeometry(.24, .04, 10, 36), br, [d * .61, 1.95, .08]), mesh(new THREE.CircleGeometry(.23, 32), gold, [d * .61, 1.95, .075]), sph(.07, br, [d * 1.08, 1.25, .12])); return g; };
    const L = leaf(1), Rr = leaf(-1); L.position.set(-1.25, 0, .16); L.rotation.y = -.62; Rr.position.set(1.25, 0, .16); Rr.rotation.y = .62; dr.add(L, Rr); s.add(place(dr, r - .12, 0)); s.add(point('#ffcf80', 26, 9, [0, 1.8, -4.9], true, 1024)); const sh = shaft(6, .7, 2.2, '#ffd890', .5); sh.position.set(0, 1.6, -5.9); sh.rotation.x = -1.35; s.add(sh); put(s, fogling({ color: 'rose', size: .8 }), .12, 0, -5.45, 0);
    // organ pipes
    [[-1, 26, 50], [1, 26, 50]].forEach(([d, a0, a1]) => { for (let i = 0; i < 9; i++) { const t = i / 8, a = d * (a0 + (a1 - a0) * t) * D, h = 3.7 - t * 1.6; s.add(place(grp(cyl(.13, .13, h, br, [0, 1.25 + h / 2 - .4, 0], undefined, 18), cyl(.05, .13, .3, br, [0, .72, 0], undefined, 18), box(.13, .08, .05, C.iron, [0, 1.35, .12])), r - .35, a)); } s.add(place(box(2.55, .9, .55, C.woodD, [0, .45, 0]), r - .5, d * 38 * D)); });
    // two rope wheels the keepers hold
    [-1, 1].forEach(d => { const w = grp(box(.7, .18, .7, C.woodD, [0, .09, 0]), box(.16, 1.3, .16, C.wood, [0, .7, 0]), mesh(new THREE.TorusGeometry(.52, .055, 10, 40), br, [0, 1.3, .16]), ...[0, 1, 2, 3].map(i => cyl(.025, .025, 1.0, br, [0, 1.3, .16], [0, 0, i * Math.PI / 4], 8)), sph(.1, br, [0, 1.3, .18])); s.add(at(w, d * 3.35, 0, -2.45, -d * .75)); s.add(tube([[d * 3.2, 1.8, -2.5], [d * 2.6, 3.4, -4.4], [d * 1.2, 3.6, -5.7]], .025, C.rope)); });
    // four bells
    const F = grp(box(4.9, .16, .2, C.wood, [0, 1.95, 0]), ...[-2.35, 2.35].flatMap(x => [box(.16, 2.0, .16, C.wood, [x, 1, 0]), box(.2, .12, .9, C.woodD, [x, .06, 0])])); ['circle', 'star', 'moon', 'heart'].forEach((k, i) => { const x = -1.65 + i * 1.1, b = grp(lathe([[.4, 0], [.42, .03], [.33, .2], [.27, .42], [.2, .56], [0, .6]], M(SIGN[k], { metal: .25, rough: .35, cc: .7, side: THREE.DoubleSide }), 36), mesh(new THREE.TorusGeometry(.4, .03, 8, 40), br, [0, .02, 0], [Math.PI / 2, 0, 0]), sph(.07, br, [0, -.04, 0]), cyl(.02, .02, .36, C.iron, [0, .72, 0])); b.position.set(x, 1.05, 0); F.add(b); const pd = grp(cyl(.42, .44, .08, br, [0, .04, 0], undefined, 40), (() => { const q = signDisc(k, .37); q.rotation.x = -Math.PI / 2; q.position.y = .085; return q; })()); pd.position.set(x, 0, .95); F.add(pd); if (k === 'star') { b.rotation.z = .22; F.add(at(glow('#ffe08a', 2.0, .5), x, 1.3, .1)); } }); s.add(at(F, 0, 0, .2));
    s.add(at(rug(1.35, '#2f5a5a', '#e0c890', '#8d3f2b'), 0, 0, 3.6)); const dm = grp(cyl(.55, .5, .7, '#8d3f2b', [0, .36, 0], undefined, 32), cyl(.56, .56, .05, '#e9dfc3', [0, .73, 0], undefined, 32), mesh(new THREE.TorusGeometry(.55, .03, 8, 40), br, [0, .7, 0], [Math.PI / 2, 0, 0])); s.add(at(dm, -4.3, 0, 1.6), place(barrel(.85), r - .6, 96 * D), at(trunk('#6b3e2a', .95), 4.4, 0, 1.5, -1.1), at(lantern(true, 1), 4.4, .56, 1.5));
    put(s, ula({ wick: 'fwd', light: false }), -.5, 0, 2.15, Math.PI - .15, SUN); put(s, fogling({ size: 1 }), 1.35, 0, 2.35, 2.75); put(s, who('moss', { wick: 'fwd', light: false }), -3.0, 0, -1.62, 3.0, GREEN); put(s, who('tide', { wick: 'fwd', light: false }), 3.0, 0, -1.62, -3.0, BLUE); put(s, fogling({ color: 'peach', size: .8 }), -3.5, 0, 2.7, 1.9); put(s, fogling({ color: 'sky', size: .75 }), 3.3, 0, 3.0, -2.2);
    ['#ffe08a', '#ffe08a', '#ffe08a'].forEach((c, i) => star(s, [-.3 + i * .35, 2.3 + i * .35, .5 - i * .3], 1.1, c));
    s.add(point('#ffb469', 12, 9, [0, 4.6, 2.6], true, 1024), point('#ffb36b', 6, 6, [-3.6, 3, .2]), point('#ffb36b', 6, 6, [3.6, 3, .2]), point('#ffb36b', 5, 5, [4.2, 1.3, 1.8])); const key = new THREE.DirectionalLight('#9cc6d2', 1.0); key.position.set(-7, 12, 6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 }); key.shadow.normalBias = .04; key.shadow.radius = 6; s.add(key);
    s.add(motes(50, [4.5, .4, 3.6, 4], '#ffd9a0', .06)); fogBed(s, '#6fa5a4', -3, 9.5, 22, .55, 11);
    return { scene: s, eye: [2.4, 14.4, 17.2], look: [0, .75, -.95], fov: 25.5, exposure: 1.15, anchors: { ula: [-.5, 1.95, 2.15], puff: [1.35, 1.35, 2.35], juno: [-3.0, 2.4, -1.62], milo: [3.0, 2.4, -1.62], door: [0, 3.6, -6] } };
  },
  f_lamp() {
    const R = scenes.lamp(), s = R.scene; setSeed(109);
    put(s, ivo({ wick: 'none', look: .15 }), -4.1, 0, -1.35, .95); put(s, nell({ look: -.1 }), -3.15, 0, -.6, .75); put(s, ula({ wick: 'wave' }), .5, 0, 4.2, .05, SUN); put(s, who('moss', { light: true }), 2.35, 0, 3.6, -.45, GREEN); put(s, who('tide', {}), 3.8, 0, 2.3, -.75, BLUE);
    [['mint', 1.5, 4.75, 1, -.1], ['peach', -4.75, 1.3, .85, .9], ['butter', 4.9, .35, .85, -.9], ['sky', -1.7, -3.9, .75, .3], ['rose', 1.5, -4.2, .8, -.2], ['mint', -4.9, 2.9, .7, .8]].forEach(([c, x, z, k, ry]) => put(s, fogling({ color: c, size: k }), x, 0, z, ry));
    // party table
    const tb = grp(cyl(.95, .95, .08, C.wood, [0, .82, 0], undefined, 40), cyl(.98, .92, .3, '#e9dfc3', [0, .7, 0], undefined, 40), cyl(.1, .16, .7, C.woodD, [0, .35, 0]), cyl(.4, .42, .28, '#f3e6cd', [0, 1.0, 0], undefined, 36), cyl(.42, .41, .07, '#d2705c', [0, 1.13, 0], undefined, 36), cyl(.25, .26, .22, '#f3e6cd', [0, 1.27, 0], undefined, 30), cyl(.27, .26, .06, '#d2705c', [0, 1.38, 0], undefined, 30)); [0, 1, 2, 3, 4].forEach(i => { const a = i * 1.257; tb.add(cyl(.016, .016, .15, ['#4a90c4', '#efb93a', '#6fa54a', '#d2553b', '#f4efe0'][i], [Math.cos(a) * .15, 1.48, Math.sin(a) * .15], undefined, 8), at(glow('#ffc060', .3, .95), Math.cos(a) * .15, 1.6, Math.sin(a) * .15)); }); s.add(at(tb, 4.55, 0, -1.0)); s.children.at(-1).position.set(3.95, 0, -1.75);
    // paper lights and flags
    { const pts = []; for (let k = 0; k <= 30; k++) { const a = (-81 + k * 5.4) * D, y = 4.55 - Math.abs(Math.sin(k / 30 * Math.PI * 3)) * .55; pts.push([6.35 * Math.sin(a), y, -6.35 * Math.cos(a)]); if (k > 0 && k < 30) { const sh = new THREE.Shape(); sh.moveTo(-.24, 0); sh.lineTo(.24, 0); sh.lineTo(0, -.55); s.add(place(mesh(new THREE.ShapeGeometry(sh), M([C.tide, '#e9dfc3', C.ember, C.gale, C.moss][k % 5], { side: THREE.DoubleSide })), 6.32, a, y)); } } s.add(tube(pts, .02, C.rope, 160)); }
    for (let i = 0; i < 90; i++) { const a = rnd(0, 6.28), q = rnd(1.5, 6), m = mesh(new THREE.PlaneGeometry(.13, .08), M(['#d2553b', '#efb93a', '#4a90c4', '#6fa54a', '#f4efe0'][i % 5], { side: THREE.DoubleSide }), [Math.sin(a) * q, i < 34 ? .02 : rnd(.4, 4.6), Math.cos(a) * q], i < 34 ? [-Math.PI / 2, 0, rnd(0, 6)] : [rnd(0, 6), rnd(0, 6), rnd(0, 6)]); m.castShadow = false; s.add(m); }
    s.add(point('#ffd098', 8, 8, [1.4, 3.6, 6.2]), point('#ffb36b', 6, 6, [-2.4, 3.4, .8]));
    R.look = [0, .1, .75]; R.anchors = { ula: [.5, 1.95, 4.2], juno: [2.35, 2.4, 3.6], milo: [3.8, 2.4, 2.3], nell: [-3.15, 2.15, -.6], ivo: [-4.1, 2.55, -1.35], puff: [1.5, 1.35, 4.75] }; return R;
  },
  f_title() {
    const R = scenes.title(), s = R.scene; setSeed(113); [[-29, 1.2, -14, 5.2, 'mint', .5, false], [-41, .8, -22, 3.9, 'peach', .55, true], [-22, .2, -9, 2.5, 'butter', .5, false]].forEach(([x, y, z, k, c, ry, sl]) => { s.add(at(fogling({ size: k, color: c, sleepy: sl, lift: .34 }), x, y, z, ry), point('#cfe9df', 60 * k / 4, 16, [x + 1, y + k * 2.4, z + k + 3])); for (let i = 0; i < 3; i++) s.add(fogPuff('#a3cbc9', k * 2.6, .55, [x + rnd(-2, 2), y + .1, z + k * .5 + 1], .3)); });
    const b = s.userData.boat; [[who('moss', { hat: true, size: 1.0 }), -.22, -.75, .1], [who('tide', { size: 1.0 }), .2, -.15, -.1], [ula({ size: .82, hat: true }), 0, .62, 0]].forEach(([o, x, z, ry]) => b.add(at(o, x, .2, z, ry))); return R;
  },
  f_choose() {
    const R = scenes.creator(), s = R.scene; setSeed(127); const A = {}; const add = (k, o, x, z, ry) => { put(s, o, x, 0, z, ry); A[k] = [x, 1.85, z]; s.add(point('#ffb36b', 1.1, 3, [x + .45, 1.8, z + .7])); };
    add('ula', ula({ size: 1.12 }), -1.62, .4, .2); put(s, fogling({ size: .82 }), -2.42, 0, .5, .35); const d = disk(.42, '#ffe08a', .02); d.position.set(-1.62, .02, .4); s.add(d); [['moss', -.28], ['tide', .56], ['ember', 1.4], ['gale', 2.24]].forEach(([h, x], i) => add(h, who(h, { size: 1.06, wick: h === 'ember' ? 'fwd' : 'up' }), x, 0, [0, -.1, -.2, -.35][i])); R.anchors = A; return R;
  },
  f_cast() {
    setSeed(131); const s = base('#17383f', '#a9cfd2', '#4a3c2c', .75); s.fog = new THREE.Fog('#24525a', 9, 20); s.add(at(plankFloor({ r: 7, color: '#6d5642' }), 0, 0, -1.5)); const X = { ula: -1.75, puff: -.92, nell: .02, ivo: .98, pals: 1.9 };
    put(s, ula({ size: 1.12, look: .1 }), X.ula, 0, 0, .35); put(s, fogling({ size: .95 }), X.puff, 0, .15, .15); put(s, nell({ size: 1.1 }), X.nell, 0, 0, -.05); put(s, ivo({ size: 1.16, look: -.15 }), X.ivo, 0, -.15, -.2); put(s, fogling({ color: 'peach', size: .72, sleepy: true, happy: .6 }), 1.72, 0, .3, -.2); put(s, fogling({ color: 'butter', size: .6 }), 2.2, 0, -.15, -.4); put(s, fogling({ color: 'sky', size: .5 }), 2.12, 0, .62, -.5);
    [X.ula, X.nell, X.ivo].forEach(x => s.add(point('#ffb36b', 1.2, 2.8, [x + .42, 1.95, .9]))); s.add(point('#ffd98a', 1.4, 3, [-.6, 1.4, 1.2]), point('#ffd98a', 1.4, 3, [2.0, 1.4, 1.3]));
    const key = new THREE.DirectionalLight('#e2efec', 1.9); key.position.set(-3, 5, 7); key.castShadow = true; key.shadow.mapSize.set(4096, 4096); Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -2 }); key.shadow.normalBias = .012; key.shadow.radius = 6; s.add(key); for (let i = 0; i < 24; i++) s.add(fogPuff('#8dbab9', rnd(4, 8), .5, [rnd(-8, 8), rnd(-1, 3), rnd(-9, -3)], .5));
    return { scene: s, eye: [.18, 1.75, 7.2], look: [.18, .72, 0], ao: .06, fov: 22.5, exposure: 1.02, anchors: { ula: [X.ula, 1, 0], puff: [X.puff, 1, 0], nell: [X.nell, 1, 0], ivo: [X.ivo, 1, 0], pals: [2.0, 1, 0] } };
  },
};
