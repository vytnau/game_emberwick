import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export { THREE };
export const Q = new URLSearchParams(location.search);
export const STYLE = Q.get('style') || 'a';
let seed = 7;
export const setSeed = s => (seed = s);
export const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * ((seed - 1) / 2147483646); };
export const pick = a => a[Math.floor(rnd(0, a.length - 1e-6))];
export const D = Math.PI / 180;

export const C = {
  salt: '#d9d8c8', stone: '#b9bcae', green: '#3f6f66', greenD: '#2b4f4b', wood: '#7f6144', woodD: '#4b3a2c', woodL: '#a5805a',
  brass: '#c8963e', iron: '#30373a', rope: '#b79b6c', rust: '#a8492e', paper: '#e9dfc3', flame: '#ffb454',
  tide: '#2f6f9f', ember: '#c8502c', moss: '#6c8a34', gale: '#e2b13c',
};
const grad = (() => { const t = new THREE.DataTexture(new Uint8Array([70, 135, 200, 255]), 4, 1, THREE.RedFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const cache = new Map();
export function M(color, o = {}) {
  const key = color + JSON.stringify(o); if (!o.map && cache.has(key)) return cache.get(key);
  const { rough = .85, metal = 0, em, ei = 1, side, opacity, cc, map } = o;
  let m;
  const base = { color, side: side ?? THREE.FrontSide };
  if (map) base.map = map;
  if (em) { base.emissive = em; base.emissiveIntensity = ei; }
  if (opacity != null) { base.transparent = true; base.opacity = opacity; }
  if (STYLE === 'b') m = new THREE.MeshToonMaterial({ ...base, gradientMap: grad });
  else if (cc) m = new THREE.MeshPhysicalMaterial({ ...base, roughness: rough, metalness: metal, clearcoat: cc, clearcoatRoughness: .35 });
  else m = new THREE.MeshStandardMaterial({ ...base, roughness: rough, metalness: metal });
  if (!map) cache.set(key, m); return m;
}
export function mesh(g, m, p = [0, 0, 0], r = [0, 0, 0], s = 1) {
  const o = new THREE.Mesh(g, typeof m === 'string' ? M(m) : m);
  o.position.set(...p); o.rotation.set(...r); Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s);
  o.castShadow = o.receiveShadow = true; return o;
}
export const grp = (...k) => { const g = new THREE.Group(); k.flat().forEach(x => x && g.add(x)); return g; };
export const at = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };
// angle a: 0 = back wall, grows to the right; object faces the room centre
export const place = (o, r, a, y = 0) => at(o, r * Math.sin(a), y, -r * Math.cos(a), -a);
export const box = (w, h, d, c, p, r, b = .03) => mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(b, w / 2.1, h / 2.1, d / 2.1)), c, p, r);
export const cyl = (r1, r2, h, c, p, r, n = 20, open = false) => mesh(new THREE.CylinderGeometry(r1, r2, h, n, 1, open), c, p, r);
export const sph = (r, c, p, s = 1, n = 24) => mesh(new THREE.SphereGeometry(r, n, n * .75 | 0), c, p, [0, 0, 0], s);
export const lathe = (pts, c, n = 28) => mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n), c);
export const fx = o => { o.traverse(k => { k.userData.fx = true; k.castShadow = k.receiveShadow = false; }); return o; };
export const tube = (pts, r, c, n = 40) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), n, r, 8), c);
export function limb(a, b, r, c) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B);
  const o = mesh(new THREE.CapsuleGeometry(r, L, 6, 12), c); o.position.copy(A).lerp(B, .5);
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); return o;
}
const col = new THREE.Color();
export const vary = (c, l = .06, h = .01) => { col.set(c); col.offsetHSL(rnd(-h, h), rnd(-l, l) * .6, rnd(-l, l)); return col.clone(); };

export function inst(geo, mat, items) { // items: {p,r,s,c}
  const m = new THREE.InstancedMesh(geo, mat, items.length), d = new THREE.Object3D();
  items.forEach((it, i) => {
    d.position.set(...it.p); d.rotation.set(...(it.r || [0, 0, 0]));
    Array.isArray(it.s) ? d.scale.set(...it.s) : d.scale.setScalar(it.s ?? 1);
    d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, it.c instanceof THREE.Color ? it.c : col.set(it.c || '#fff'));
  });
  m.castShadow = m.receiveShadow = true; return m;
}
const unitBox = () => new RoundedBoxGeometry(1, 1, 1, 2, .07);

// round lighthouse wall, built of whitewashed blocks. top(a) gives wall height at angle a
export function blockWall({ r = 7, y0 = 0, h = .42, top, a0 = -112 * D, a1 = 112 * D, w = .86, color = C.salt, holes = [], depth = .5 }) {
  const items = [], n = Math.round(((a1 - a0) * r) / w), st = (a1 - a0) / n; let row = 0;
  const maxTop = 20;
  for (let y = y0; y < y0 + maxTop; y += h, row++) {
    let any = false;
    for (let i = 0; i < n; i++) {
      const a = a0 + (i + (row % 2 ? .5 : 0) + .25) * st; if (y - y0 > top(a) + rnd(-.15, .15)) continue; any = true;
      if (holes.some(q => Math.hypot((a - q.a) * r, y + h / 2 - q.y) < q.r + .22)) continue;
      const R = r + depth / 2 + rnd(-.035, .035);
      const bare = rnd() < .1;
      items.push({ p: [R * Math.sin(a), y + h / 2, -R * Math.cos(a)], r: [0, -a, 0], s: [st * r * 1.07, h * .97, depth], c: vary(bare ? '#8f938a' : color, .045) });
    }
    if (!any) break;
  }
  return inst(unitBox(), M('#fff', { rough: .95 }), items);
}
// painted boards on the lower part of the wall
export function wainscot({ r = 7, y0 = 0, h = 1.15, a0, a1, color = C.green, skip = [] }) {
  const n = Math.round(((a1 - a0) * r) / .26), st = (a1 - a0) / n, it = [], rail = [];
  for (let i = 0; i < n; i++) {
    const a = a0 + (i + .5) * st; if (skip.some(s => Math.abs(a - s[0]) < s[1])) continue;
    it.push({ p: [(r - .03) * Math.sin(a), y0 + h / 2, -(r - .03) * Math.cos(a)], r: [0, -a, 0], s: [st * r * .97, h, .08], c: vary(color, .035) });
    rail.push({ p: [(r - .05) * Math.sin(a), y0 + h + .04, -(r - .05) * Math.cos(a)], r: [0, -a, 0], s: [st * r * 1.06, .1, .2], c: vary(C.woodD, .02) });
  }
  return grp(inst(unitBox(), M('#fff', { rough: .6 }), it), inst(unitBox(), M('#fff', { rough: .6 }), rail));
}
export function plankFloor({ r = 7, y = 0, color = C.wood, w = .46, ang = 0 }) {
  const it = [];
  for (let x = -r + w / 2; x < r; x += w) {
    const half = Math.sqrt(Math.max(0, r * r - x * x)); let z = -half;
    while (z < half - .05) {
      const L = Math.min(rnd(1.6, 3.6), half - z);
      it.push({ p: [x, y - .06 + rnd(-.008, .008), z + L / 2], s: [w * .965, .12, L * .992], c: vary(color, .05, .008) }); z += L;
    }
  }
  const g = grp(inst(unitBox(), M('#fff', { rough: .7 }), it)); g.rotation.y = ang; return g;
}
export function ringFloor({ r0, r1, y = 0, a0 = -180 * D, a1 = 180 * D, step = 5.2 * D, color = C.wood, th = .14 }) {
  const g = grp(), n = Math.max(1, Math.round((a1 - a0) / step)), st = (a1 - a0) / n;
  const s = new THREE.Shape(), e = .006;
  s.absarc(0, 0, r1, Math.PI / 2 - st / 2 + e, Math.PI / 2 + st / 2 - e, false); s.absarc(0, 0, r0, Math.PI / 2 + st / 2 - e * 2, Math.PI / 2 - st / 2 + e * 2, true); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 1, curveSegments: 4 });
  geo.rotateX(-Math.PI / 2); // shape +y -> -z, so angle 0 = back
  const it = []; for (let i = 0; i < n; i++) it.push({ p: [0, y - th, 0], r: [0, -(a0 + (i + .5) * st), 0], c: vary(color, .045, .008) });
  g.add(inst(geo, M('#fff', { rough: .7 }), it)); return g;
}
// ---------- textures ----------
export function canvasTex(w, h, f, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export const softDot = canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });
export const fogTex = canvasTex(512, 512, (x, w) => { for (let i = 0; i < 90; i++) { const a = rnd(0, 6.3), q = Math.sqrt(rnd()) * 150, px = 256 + Math.cos(a) * q, py = 256 + Math.sin(a) * q * .8, r = rnd(40, 105); const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(255,255,255,.075)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); } });
export function glow(color, size, op = 1) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot, color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.setScalar(size); return fx(s); }
export function fogPuff(color, size, op, p, sq = .5) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: fogTex, color, transparent: true, opacity: op, depthWrite: false, rotation: rnd(-.4, .4) })); s.scale.set(size, size * sq, 1); s.position.set(...p); return fx(s); }
// light shaft
export function shaft(len, r0, r1, color, op) {
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(color) }, o: { value: op } },
    vertexShader: 'varying float h;varying vec3 n;varying vec3 v;void main(){h=uv.y;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader: 'uniform vec3 c;uniform float o;varying float h;varying vec3 n;varying vec3 v;void main(){float f=pow(abs(dot(n,v)),1.6);gl_FragColor=vec4(c*f*pow(h,1.5)*o,1.);}'
  });
  const g = new THREE.CylinderGeometry(r0, r1, len, 48, 1, true); g.translate(0, -len / 2, 0); // starts at origin, goes -y
  return fx(new THREE.Mesh(g, m));
}
export function motes(n, vol, color, size = .05) {
  const g = grp(); for (let i = 0; i < n; i++) { const s = glow(color, size * rnd(.5, 1.6), rnd(.2, .9)); s.position.set(rnd(-vol[0], vol[0]), rnd(vol[1], vol[2]), rnd(-vol[3], vol[3])); g.add(s); } return g;
}
export function point(color, i, dist, p, shadow = false, size = 1024) {
  const l = new THREE.PointLight(color, i, dist, 1.7); l.position.set(...p); if (shadow) { l.castShadow = true; l.shadow.mapSize.set(size, size); l.shadow.bias = -.003; l.shadow.normalBias = .03; l.shadow.radius = 5; l.shadow.camera.near = .1; } return l;
}
// ---------- props ----------
export const flame = (s = 1) => { const f = lathe([[0, 0], [.05, .03], [.065, .08], [.045, .15], [.015, .22], [0, .26]], new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffc870').multiplyScalar(3.2) }), 12); f.scale.setScalar(s); f.castShadow = false; const g = glow('#ff9a3c', 1.1 * s, .55); g.position.y = .1 * s; return grp(f, g); };
export function lantern(lit = true, s = 1) {
  const b = M(C.brass, { metal: .75, rough: .35 }), g = grp(cyl(.15, .17, .06, b, [0, .03, 0]), cyl(.06, .15, .1, b, [0, .43, 0]), cyl(.03, .05, .06, b, [0, .5, 0]));
  for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; g.add(cyl(.01, .01, .34, b, [.135 * Math.cos(a), .22, .135 * Math.sin(a)], undefined, 6)); }
  const ring = mesh(new THREE.TorusGeometry(.09, .012, 8, 24), b, [0, .61, 0]); g.add(ring);
  if (lit) { const f = flame(.9); f.position.y = .08; g.add(f); } g.traverse(o => { if (o.isMesh) o.castShadow = false; }); g.scale.setScalar(s); return g;
}
export function bookRow(len, h = .34, d = .24, upright = .93) {
  const it = []; let x = 0; const cols = ['#7d2f26', '#2d5257', '#8a6a2f', '#46592f', '#3a3f5c', '#a4552f', '#cabd98', '#5b3a4a', '#1f3b40'];
  while (x < len - .06) { const w = rnd(.045, .1), H = h * rnd(.68, 1); if (rnd() > upright) { x += rnd(.08, .2); continue; } it.push({ p: [x + w / 2, H / 2, rnd(-.02, .02)], r: [0, 0, rnd() < .06 ? rnd(-.18, .18) : 0], s: [w * .94, H, d], c: vary(pick(cols), .05) }); x += w; }
  const m = inst(unitBox(), M('#fff', { rough: .75 }), it); m.position.x = -len / 2; return grp(m);
}
export function shelf(w, h, rows, d = .42, wood = C.woodD, dens = .93) {
  const g = grp(box(.09, h, d, wood, [-w / 2, h / 2, 0]), box(.09, h, d, wood, [w / 2, h / 2, 0]), box(w + .22, .12, d + .1, wood, [0, h + .02, 0]), box(w, h, .05, C.greenD, [0, h / 2, -d / 2 + .03])), rh = h / rows;
  for (let i = 0; i < rows; i++) { g.add(box(w, .06, d, wood, [0, i * rh + .05, 0])); const b = bookRow(w - .16, rh * .8, d * .62, dens); b.position.set(0, i * rh + .08, .03); g.add(b); }
  return g;
}
export function barrel(s = 1) { const g = grp(lathe([[0, 0], [.3, 0], [.37, .22], [.39, .42], [.37, .62], [.3, .84], [.27, .84], [.27, .78], [0, .78]], C.wood, 18), ...[.12, .32, .54, .74].map(y => cyl(.36 + (y > .2 && y < .6 ? .025 : -.01), .36 + (y > .2 && y < .6 ? .025 : -.01), .05, M(C.iron, { metal: .6, rough: .5 }), [0, y, 0], undefined, 18, true))); g.scale.setScalar(s); return g; }
export function ropeCoil(r = .3) { const g = grp(); for (let i = 0; i < 4; i++) g.add(mesh(new THREE.TorusGeometry(r - (i % 2) * .03, .045, 8, 26), C.rope, [rnd(-.02, .02), .05 + i * .075, rnd(-.02, .02)], [Math.PI / 2, 0, 0])); return g; }
export function trunk(c = C.woodD, w = .95) { return grp(box(w, .42, .55, c, [0, .21, 0]), mesh(new THREE.CylinderGeometry(.275, .275, w, 20, 1, false, 0, Math.PI), c, [0, .42, 0], [0, 0, Math.PI / 2].map((v, i) => i === 2 ? Math.PI / 2 : 0)), ...[-.32, .32].map(x => box(.07, .44, .58, M(C.brass, { metal: .7, rough: .4 }), [x * w, .22, 0])), box(.12, .14, .04, M(C.brass, { metal: .7, rough: .4 }), [0, .4, .29])); }
export function porthole(r = .8, glass = '#9fd0cf', ei = 1.1) {
  const b = M(C.brass, { metal: .75, rough: .38 }), g = grp(mesh(new THREE.TorusGeometry(r, .1, 14, 48), b), mesh(new THREE.CircleGeometry(r, 40), M('#1d3a40', { em: glass, ei }), [0, 0, -.05]), box(.05, r * 2, .05, b), box(r * 2, .05, .05, b));
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + .39; g.add(sph(.035, b, [Math.cos(a) * r, Math.sin(a) * r, .1])); } return g;
}
export function rug(r, c1, c2, c3) { return grp(cyl(r, r, .03, c1, [0, .015, 0], undefined, 64), cyl(r * .86, r * .86, .034, c2, [0, .017, 0], undefined, 64), cyl(r * .76, r * .76, .038, c1, [0, .019, 0], undefined, 64), cyl(r * .3, r * .3, .042, c3, [0, .021, 0], undefined, 8)); }
export function pageMoth(s = 1) { const m = M(C.paper, { side: THREE.DoubleSide, em: '#8a744a', ei: .35 }), a = rnd(.35, .9); const w = (d) => { const p = mesh(new THREE.PlaneGeometry(.26, .32), m, [d * .13 * Math.cos(a), .13 * Math.sin(a), 0], [-Math.PI / 2, 0, 0]); const q = grp(p); p.position.set(d * .13, 0, 0); q.rotation.z = d * a; return q; }; const g = grp(w(1), w(-1), limb([0, 0, -.1], [0, 0, .1], .018, C.woodD)); g.scale.setScalar(s); g.rotation.set(rnd(-.4, .4), rnd(0, 6.3), rnd(-.3, .3)); return g; }

// ---------- students: oilskin coats, big boots, a brass "wick" that carries fire ----------
export function student({ house = 'tide', skin = '#e2b48f', hair = '#3b2a20', style = 'bob', hat = false, wick = 'up', light = true, step = 0, look = 0, bag = true } = {}) {
  const coat = M(C[house], { rough: .42, cc: .6, side: THREE.DoubleSide }), dark = M(vary(C[house], 0).offsetHSL(0, 0, -.1).getStyle(), { rough: .5, cc: .4, side: THREE.DoubleSide }), brass = M(C.brass, { metal: .75, rough: .35 }), boot = M('#2c2a28', { rough: .4, cc: .5 }), sk = M(skin, { rough: .7 });
  const g = grp();
  [[-.13, step], [.13, -step]].forEach(([x, s]) => g.add(limb([x, .36, 0], [x, .12, s * .16], .085, boot), sph(.115, boot, [x, .08, s * .16 + .05], [1, .72, 1.45])));
  g.add(lathe([[.0, .5], [.27, .45], [.35, .24], [.37, .25], [.3, .48], [.245, .7], [.2, .88], [.13, .97], [0, .98]], coat));
  const hem = mesh(new THREE.TorusGeometry(.362, .018, 8, 32), dark, [0, .25, 0], [Math.PI / 2, 0, 0]); g.add(hem);
  g.add(lathe([[.17, .94], [.29, .77], [.31, .77], [.3, .8], [.2, .97], [.12, 1.03]], dark)); // capelet
  [.68, .55, .42].forEach((y, i) => g.add(sph(.026, brass, [0, y, .262 + i * .045], [1, 1, .6], 12)));
  // head
  const H = grp(); H.position.y = 1.28; H.rotation.y = look; g.add(H);
  H.add(sph(.31, sk, [0, 0, 0], [1, .95, .97], 32), sph(.05, sk, [0, -.045, .3], [1, .9, 1]), sph(.06, sk, [-.3, -.02, 0], [.6, 1, .8]), sph(.06, sk, [.3, -.02, 0], [.6, 1, .8]));
  const eye = M('#1a1714', { rough: .15 }), wh = new THREE.MeshBasicMaterial({ color: '#fff' });
  [-1, 1].forEach(d => H.add(sph(.04, eye, [d * .115, .015, .272], [.85, 1.3, .55], 16), sph(.012, wh, [d * .115 + .012, .04, .297], 1, 8), sph(.045, M('#d9785a', { opacity: .35 }), [d * .185, -.075, .235], [1, .6, .4], 12)));
  H.add(tube([[-.05, -.125, .272], [0, -.14, .278], [.05, -.125, .272]], .01, '#6b3428', 10));
  const hm = M(hair, { rough: .75 });
  const cap = (s, y = .035, z = -.035) => mesh(new THREE.SphereGeometry(.335, 32, 20, 0, 7, 0, 1.75), hm, [0, y, z], [-.42, 0, 0], s);
  H.add(cap([1.02, 1, 1.02]));
  for (let i = -2; i <= 2; i++) H.add(sph(.085, hm, [i * .095, .195 - Math.abs(i) * .02, .235 - Math.abs(i) * .035], [1.05, .8, .6], 14));
  if (style === 'bob') H.add(sph(.3, hm, [0, -.1, -.1], [1.12, .95, .86]));
  if (style === 'tails') [-1, 1].forEach(d => { H.add(sph(.12, hm, [d * .34, .02, -.08]), sph(.1, hm, [d * .4, -.14, -.06]), sph(.07, hm, [d * .42, -.27, -.04]), mesh(new THREE.TorusGeometry(.07, .025, 8, 16), dark, [d * .33, .03, -.07], [0, Math.PI / 2, 0])); });
  if (style === 'curl') for (let i = 0; i < 46; i++) { const a = rnd(0, 6.28), e = rnd(-.1, 1.45), R = .33; const p = [Math.cos(a) * Math.cos(e) * R, Math.sin(e) * R + .03, Math.sin(a) * Math.cos(e) * R - .05]; if (p[2] > .14 && p[1] < .17) continue; H.add(sph(rnd(.07, .11), hm, p, 1, 10)); }
  if (style === 'spike') for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; H.add(mesh(new THREE.ConeGeometry(.08, .2, 8), hm, [Math.cos(a) * .18, .3 + rnd(-.03, .03), Math.sin(a) * .18 - .03], [Math.sin(a) * .7, 0, -Math.cos(a) * .7])); }
  if (style === 'braid') { [0, 1, 2, 3, 4].forEach(i => H.add(sph(.1 - i * .011, hm, [-.27 - Math.min(i, 2) * .025, -.07 - i * .115, -.05 + i * .055], [1, .85, 1], 14))); }
  if (style === 'wet') { H.add(sph(.29, hm, [0, -.06, -.12], [1.1, 1, .8])); for (let i = -3; i <= 3; i++) H.add(limb([i * .07, .27, .1], [i * .095, .06 - (i % 2 ? .07 : 0), .27 - Math.abs(i) * .035], .028, hm)); }
  if (hat) { const h = grp(lathe([[.33, -.02], [.465, -.075], [.47, -.06], [.345, 0], [.32, .06], [.25, .2], [.14, .285], [0, .3]], coat)); h.position.set(0, .1, -.03); h.rotation.x = -.2; H.add(h); }
  // arms
  const hand = wick === 'up' ? [.4, 1.02, .28] : wick === 'fwd' ? [.32, .86, .52] : [.42, .5, .06];
  g.add(limb([.22, .86, 0], [(.22 + hand[0]) / 2 + .06, (.86 + hand[1]) / 2 - .07, hand[2] / 2], .075, coat), limb([(.22 + hand[0]) / 2 + .06, (.86 + hand[1]) / 2 - .07, hand[2] / 2], hand, .07, coat), sph(.075, sk, hand));
  g.add(limb([-.22, .86, 0], [-.38, .62, .04], .075, coat), limb([-.38, .62, .04], [-.36, .5, .14], .07, coat), sph(.072, sk, [-.36, .45, .16]));
  if (wick !== 'none') {
    const W = grp(cyl(.017, .022, .62, brass, [0, .16, 0]), sph(.035, brass, [0, -.15, 0]), cyl(.05, .025, .07, brass, [0, .49, 0]), mesh(new THREE.TorusGeometry(.06, .01, 6, 20), brass, [0, .42, 0], [Math.PI / 2, 0, 0]));
    if (light) { const f = flame(1); f.position.y = .52; W.add(f); }
    W.position.set(...hand); W.rotation.x = wick === 'fwd' ? 1.05 : .12; W.rotation.z = -.12; g.add(W); g.userData.tip = W;
  }
  if (bag) g.add(box(.3, .25, .13, C.woodL, [-.33, .42, -.12], [0, .9, 0], .05), tube([[-.3, .52, -.14], [-.14, .98, -.12], [.12, 1.0, .0], [.2, .84, .2]], .018, C.woodD, 20));
  return g;
}
export function disk(r, c, y) { const m = mesh(new THREE.RingGeometry(r * .9, r, 48), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .75, depthWrite: false }), [0, y, 0], [-Math.PI / 2, 0, 0]); return fx(m); }
