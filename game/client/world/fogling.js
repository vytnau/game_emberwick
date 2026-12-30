// Foglings: shy, fluffy creatures made of fog (reference/src/people.js), with fewer fur tufts.
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { THREE, M, mesh, grp, sph, rnd, setSeed, glow, inst } from './lib.js';
import { V, smooth, sweep } from './people_shapes.js';

export const FOG = { mint: ['#e9f7ee', '#a8dcc6'], peach: ['#ffe6d2', '#f0b48e'], butter: ['#fff3c9', '#ecc968'], sky: ['#e2f0fb', '#94c0e2'], rose: ['#fde2e3', '#ea9fa8'] };
const R = 0.34;
const cache = new Map();
let cone;

function merged(meshes) {
  const buckets = new Map();
  for (const m of meshes) {
    m.updateMatrixWorld(true);
    const g = m.geometry.clone().applyMatrix4(m.matrixWorld);
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]);
    if (!buckets.has(m.material)) buckets.set(m.material, []);
    buckets.get(m.material).push(g);
  }
  return grp([...buckets].map(([mat, list]) => { const o = new THREE.Mesh(mergeGeometries(list), mat); o.castShadow = !mat.transparent; o.receiveShadow = true; return o; }));
}

export function makeFogling(color = 'mint', { tufts = 1800, size = 1, sleepy = false, lift = 0.13 } = {}) {
  const key = color + tufts + lift;
  const [a, b] = FOG[color];
  cone ||= new THREE.ConeGeometry(1, 1, 4, 1, true).translate(0, 0.5, 0);
  if (!cache.has(key)) {
    setSeed(7);
    const body = new THREE.MeshPhysicalMaterial({ color: '#fff', roughness: 0.95, sheen: 1, sheenRoughness: 0.5, sheenColor: new THREE.Color(a), side: THREE.DoubleSide, emissive: new THREE.Color(b), emissiveIntensity: lift });
    const thick = Math.sqrt(4600 / tufts), ca = new THREE.Color(a), cb = new THREE.Color(b), white = new THREE.Color('#ffffff');
    const fur = (items, cx, cy, cz, rx, ry, rz, count, len, w, tint = 0) => {
      const n = Math.round((count * tufts) / 4600);
      for (let i = 0; i < n; i++) {
        const y = 1 - (2 * (i + 0.5)) / n, q = Math.sqrt(1 - y * y), t = i * 2.39996 + rnd(-0.3, 0.3), v = V(Math.cos(t) * q, y, Math.sin(t) * q);
        const face = !tint && v.z > 0.68 && v.y > -0.36 && v.y < 0.46;
        const dir = v.clone().multiplyScalar(face ? 0.35 : 1).add(V(rnd(-0.35, 0.35), -0.75 + rnd(-0.25, 0.25), rnd(-0.35, 0.35) + (face ? 0.3 : 0))).normalize();
        const L = len * (face ? 0.45 : rnd(0.75, 1.25));
        const quat = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir), e = new THREE.Euler().setFromQuaternion(quat);
        const ww = w * thick * rnd(0.8, 1.2);
        items.push({ p: [cx + v.x * rx, cy + v.y * ry, cz + v.z * rz], r: [e.x, e.y, e.z], s: [ww, L, ww], c: cb.clone().lerp(ca, smooth(-0.8, 0.35, v.y + rnd(-0.3, 0.3))).lerp(white, rnd(0, 0.16)) });
      }
    };
    const bodyFur = [], earFur = [];
    fur(bodyFur, 0, 0.36, 0, R, R * 0.88, R * 0.92, 4600, 0.1, 0.0105);
    for (const e of [-1, 1]) {
      fur(earFur, e * 0.215, 0.655, -0.02, 0.082, 0.1, 0.05, 420, 0.055, 0.0085, 1);
      fur(bodyFur, e * 0.34, 0.3, 0.1, 0.045, 0.075, 0.05, 160, 0.05, 0.008, 1);
      fur(bodyFur, e * 0.13, 0.06, 0.1, 0.07, 0.045, 0.095, 200, 0.045, 0.008, 1);
    }
    const under = M(a, { rough: 1, em: b, ei: lift }), inner = M('#f2b8a6', { rough: 1 });
    const trunk = merged([sph(1, under, [0, 0.36, 0], [R, R * 0.88, R * 0.92], 20), ...[-1, 1].flatMap(e => [sph(1, under, [e * 0.13, 0.06, 0.1], [0.07, 0.045, 0.095], 10), sph(1, under, [e * 0.34, 0.3, 0.1], [0.045, 0.075, 0.05], 10)])]);
    const ears = merged([-1, 1].flatMap(e => [sph(1, under, [e * 0.215, 0.655, -0.02], [0.082, 0.1, 0.05], 10), sph(1, inner, [e * 0.215, 0.65, 0.022], [0.045, 0.062, 0.02], 10)]));
    const eye = M('#1d1a22', { rough: 0.08 }), wh = new THREE.MeshBasicMaterial({ color: '#fff' }), blush = M('#f0917c', { opacity: 0.55 }), lash = M('#2b2430');
    const mouth = M('#4a2f33');
    const mouthShape = happy => sweep([V(-0.034, 0.35, 0.355), V(-0.015, 0.35 - 0.022 * happy, 0.362), V(0, 0.35 - 0.006 * happy, 0.364), V(0.015, 0.35 - 0.022 * happy, 0.362), V(0.034, 0.35, 0.355)], () => 0.0065, mouth, { n: 8, k: 4 });
    const open = merged([-1, 1].flatMap(s => [sph(1, eye, [s * 0.122, 0.415, 0.315], [0.056, 0.07, 0.036], 14), sph(1, wh, [s * 0.122 - 0.017, 0.443, 0.3455], [0.0165, 0.019, 0.009], 8), sph(1, wh, [s * 0.122 + 0.017, 0.392, 0.348], [0.008, 0.009, 0.006], 6)]).concat(mouthShape(1)));
    const closed = merged([-1, 1].map(s => sweep([V(s * 0.125 - 0.05, 0.41, 0.345), V(s * 0.125, 0.385, 0.36), V(s * 0.125 + 0.05, 0.41, 0.345)], () => 0.0085, lash, { n: 6, k: 4 })).concat(mouthShape(0.6)));
    const cheeks = merged([-1, 1].map(s => sph(1, blush, [s * 0.2, 0.335, 0.318], [0.042, 0.025, 0.018], 8)));
    const stem = merged([sweep([V(0, 0.68, 0), V(0.012, 0.76, 0.01), V(0.03, 0.81, 0)], () => 0.008, M(b, { rough: 0.9 }), { n: 4, k: 4 })]);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe3a0').multiplyScalar(1.7) }));
    bulb.position.set(0.034, 0.84, 0);
    const bodyInst = inst(cone, body, bodyFur), earInst = inst(cone, body, earFur);
    cache.set(key, { bodyInst, earInst, trunk, ears, open, closed, cheeks, stem, bulb });
  }
  const d = cache.get(key);
  const copy = o => o.clone(true);
  const bodyFur = copy(d.bodyInst), earFur = copy(d.earInst), ears = grp(earFur, copy(d.ears));
  const open = copy(d.open), closed = copy(d.closed), bulb = copy(d.bulb);
  const spark = glow('#ffd27a', 0.34, 0.55); spark.position.copy(bulb.position);
  closed.visible = false;
  const figure = grp(bodyFur, ears, copy(d.trunk), open, closed, copy(d.cheeks), copy(d.stem), bulb, spark);
  const group = grp(figure);
  group.scale.setScalar(size * 1.25);
  if (sleepy) { open.visible = false; closed.visible = true; }
  return { group, figure, ears, setEyes: isOpen => { open.visible = isOpen; closed.visible = !isOpen; } };
}
