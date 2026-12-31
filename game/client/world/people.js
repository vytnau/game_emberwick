// The students of reference/src/people.js, rebuilt as figures with joints.
// Everything that shares a material is one skinned mesh, so a whole person is about four draw calls.
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { THREE, C, mesh, grp, box, cyl, sph, lathe, flame, canvasTex, rnd, setSeed, vary, limb } from './lib.js';
import { V, lerp, smooth, shade, sweep, shell, faceTex, headMesh, hair } from './people_shapes.js';

const LOOK = { tide: ['#3a566b', '#2a3d4b'], ember: ['#8a4637', '#5f2f27'], moss: ['#606b43', '#434c31'], gale: ['#ad8a4c', '#7b6036'], sun: ['#d3a23a', '#a5762a'], sea: ['#4d6b74', '#36505a'], mint: ['#7ba394', '#567b6e'] };
const CAST = {
  tide: { hair: '#231d20', style: 'spike', skin: '#b98058', iris: '#3f7d96', lash: 0, coat: 'short' },
  ember: { hair: '#a4552c', style: 'tails', skin: '#f0cbb0', iris: '#4f8a6a', freckles: true, coat: 'hood' },
  moss: { hair: '#49301f', style: 'braid', skin: '#e9bf9d', iris: '#6d8a34', coat: 'long' },
  gale: { hair: '#2c1e19', style: 'curl', skin: '#8a5638', iris: '#9a6a26', lash: 0, coat: 'hood' },
};
export const CHARACTERS = {
  helper: { house: 'sun', skin: '#f1c9aa', hair: '#8a5a34', style: 'tails', iris: '#5a7fa0', kid: 1, coat: 'hood', bag: false, boots: '#a8452f', size: 1.0, wick: false, label: '#ffd76a', ring: '#ffd76a' },
  juno: { house: 'moss', ...CAST.moss, label: '#93b850', ring: '#b9d27a' },
  milo: { house: 'tide', ...CAST.tide, label: '#4f9ad0', ring: '#7fc0e6' },
  ada: { house: 'ember', ...CAST.ember, label: '#e8673f', ring: '#ff9d74' },
  theo: { house: 'gale', ...CAST.gale, label: '#d8b26a', ring: '#f5d67e' },
  nell: { house: 'mint', skin: '#eac5a8', hair: '#2f2622', style: 'braid', iris: '#6d8a34', freckles: true, bag: false, coat: 'long', size: 1.12, wick: false, label: '#a9dcd0' },
  ivo: { house: 'sea', skin: '#e2c0a6', hair: '#2a2422', style: 'spike', iris: '#4f7f86', lash: 0, bag: false, coat: 'long', size: 1.36, wick: false, label: '#a9dcd0' },
};

export const BONES = ['root', 'hips', 'skirt', 'chest', 'head', 'hairEnd', 'armR', 'foreR', 'wick', 'armL', 'foreL', 'thighR', 'shinR', 'thighL', 'shinL'];
const PARENT = { hips: 'root', skirt: 'hips', chest: 'hips', head: 'chest', hairEnd: 'head', armR: 'chest', foreR: 'armR', wick: 'foreR', armL: 'chest', foreL: 'armL', thighR: 'root', shinR: 'thighR', thighL: 'root', shinL: 'thighL' };
const SHOULDER = [0.148, 1.108, 0], UPPER = 0.225, FORE = 0.235;
const PIVOT = {
  root: [0, 0, 0], hips: [0, 0.8, 0], skirt: [0, 0.82, 0], chest: [0, 0.87, 0], head: [0, 1.2, 0.01], hairEnd: [0, 1.36, -0.06],
  armR: SHOULDER, foreR: [SHOULDER[0], SHOULDER[1] - UPPER, 0], wick: [SHOULDER[0], SHOULDER[1] - UPPER - FORE, 0],
  armL: [-SHOULDER[0], SHOULDER[1], 0], foreL: [-SHOULDER[0], SHOULDER[1] - UPPER, 0],
  thighR: [0.078, 0.68, 0], shinR: [0.084, 0.4, 0.012], thighL: [-0.078, 0.68, 0], shinL: [-0.084, 0.4, 0.012],
};

// hand and elbow lift of the right arm in the reference poses; the left arm is mirrored
export const POSES = {
  rest: [[0.235, 0.665, 0.06], [0.055, 0.02, -0.045]],
  up: [[0.3, 1.115, 0.235], [0.075, -0.12, -0.03]],
  fwd: [[0.2, 1.06, 0.4], [0.07, -0.1, -0.02]],
  wave: [[0.335, 1.3, 0.12], [0.1, -0.13, 0]],
  carry: [[0.11, 0.97, 0.3], [0.09, -0.04, -0.03]],
  hold: [[0.15, 1.02, 0.34], [0.09, -0.05, -0.02]],
  cheer: [[0.34, 1.45, 0.05], [0.12, 0.0, 0]],
  hug: [[0.02, 1.0, 0.36], [0.2, -0.02, 0]],
  knees: [[0.14, 0.7, 0.26], [0.07, 0.0, -0.02]],
  back: [[0.25, 0.7, -0.1], [0.05, 0.02, -0.04]],
};
const down = V(0, -1, 0);
export function armPose(name, side) {
  const [hand, lift] = POSES[name];
  const S = V(SHOULDER[0] * side, SHOULDER[1], 0), H = V(hand[0] * side, hand[1], hand[2]);
  const E = S.clone().lerp(H, 0.5).add(V(lift[0] * side, lift[1], lift[2]));
  const upper = new THREE.Quaternion().setFromUnitVectors(down, E.clone().sub(S).normalize());
  const fore = upper.clone().invert().multiply(new THREE.Quaternion().setFromUnitVectors(down, H.clone().sub(E).normalize()));
  return { upper, fore };
}

let _weave, _knit, _mats;
const mats = () => (_mats ||= {
  matte: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.7, sheen: 0.3, sheenRoughness: 0.55, sheenColor: new THREE.Color('#9a8474'), side: THREE.DoubleSide }),
  brass: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.8 }),
  flame: new THREE.MeshBasicMaterial({ vertexColors: true }),
});

const cache = new Map();
const tmpColor = new THREE.Color();

// turns a group of meshes made in character space into one geometry for one bone
function bake(group, bone, buckets) {
  group.updateMatrixWorld(true);
  group.traverse(o => {
    if (!o.isMesh) return;
    let g = o.geometry.clone();
    g.applyMatrix4(o.matrixWorld);
    const n = g.attributes.position.count, old = g.attributes.color, col = new Float32Array(n * 3);
    tmpColor.copy(o.material.color);
    for (let i = 0; i < n; i++) col.set([tmpColor.r * (old ? old.getX(i) : 1), tmpColor.g * (old ? old.getY(i) : 1), tmpColor.b * (old ? old.getZ(i) : 1)], i * 3);
    for (const key of Object.keys(g.attributes)) if (key !== 'position' && key !== 'normal') g.deleteAttribute(key);
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    if (!g.index) g.setIndex([...Array(n).keys()]);
    const index = new Uint16Array(n * 4), weight = new Float32Array(n * 4), pos = g.attributes.position;
    for (let i = 0; i < n; i++) {
      let other = bone, w = 0;
      if (bone === 'chest' || bone === 'hips') { // the lower coat follows the legs a little late
        const y = pos.getY(i);
        if (y < 0.86) { other = 'skirt'; w = 1 - smooth(0.62, 0.86, y); }
      }
      if (bone === 'head' && pos.getY(i) < 1.36 && pos.getZ(i) < 0.1) { other = 'hairEnd'; w = smooth(1.36, 1.18, pos.getY(i)); }
      index.set([BONES.indexOf(bone), BONES.indexOf(other), 0, 0], i * 4);
      weight.set([1 - w, w, 0, 0], i * 4);
    }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(index, 4));
    g.setAttribute('skinWeight', new THREE.BufferAttribute(weight, 4));
    const kind = o.material.isMeshBasicMaterial ? 'flame' : o.material.metalness > 0.5 ? 'brass' : 'matte';
    buckets[kind].push(g);
  });
}

function build(name) {
  const o = { skin: '#e2b48f', iris: '#5b7a3a', freckles: false, lash: 1, bag: true, coat: 'hood', size: 1.3, kid: 0, boots: null, wick: true, ...CHARACTERS[name] };
  setSeed(101 + Object.keys(CHARACTERS).indexOf(name) * 7);
  const { house, skin, hair: hc, style, coat } = o;
  const [c1, c2] = LOOK[house];
  const M = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, ...extra });
  const cl = M(c1), cd = M(c2), wool = M('#ddd3ba'), leather = M('#5b3d28'), bootM = M(o.boots || '#5b3d28'), leatherD = M('#33251c'), brass = M(C.brass, { metalness: 0.8 });
  const pants = M({ tide: '#4b4a45', ember: '#3c4448', moss: '#5a4634', gale: '#39454a' }[house] || '#444444'), sk = M(skin);
  const buckets = { matte: [], brass: [], flame: [] };
  const part = (bone, ...children) => bake(grp(...children), bone, buckets);

  // legs and boots
  for (const [d, side] of [[1, 'R'], [-1, 'L']]) {
    const x = d * 0.078;
    part('thigh' + side, sweep([V(x * 0.9, 0.7, 0), V(x, 0.54, 0.012), V(x * 1.08, 0.38, 0.015)], t => lerp(0.082, 0.064, t), pants, { n: 6, k: 8 }));
    const foot = V(x * 1.12, 0.1, 0);
    const boot = grp(sweep([V(0, 0.22, -0.012), V(0, 0.13, -0.008), V(0, 0.035, 0)], t => lerp(0.066, 0.055, t), bootM, { n: 4, k: 8 }), mesh(new THREE.TorusGeometry(0.066, 0.016, 5, 14), leatherD, [0, 0.215, -0.012], [Math.PI / 2, 0, 0], [1, 1, 1.7]), sph(1, bootM, [0, 0, 0.045], [0.06, 0.052, 0.108], 14), sph(1, leatherD, [0, -0.035, 0.04], [0.067, 0.024, 0.12], 14), ...[0, 1, 2].map(i => box(0.052, 0.009, 0.012, M('#cbbd98'), [0, 0.055 + i * 0.038, 0.056 - i * 0.003], [-0.3, 0, 0], 0.004)));
    boot.position.copy(foot).add(V(0, -0.045, 0)); boot.rotation.set(0, d * 0.16, 0);
    part('shin' + side, sweep([V(x * 1.08, 0.44, 0.014), V(x * 1.1, 0.3, 0.006), foot.clone().add(V(0, 0.1, -0.004))], t => lerp(0.066, 0.056, t), pants, { n: 6, k: 8 }), boot);
  }

  // coat
  const len = { hood: 0.37, short: 0.5, long: 0.3 }[coat], openF = y => (y > 0.83 ? 0 : lerp(0, 0.34, smooth(0.83, len, y)));
  const T = shell([[1.2, 0.062, 0.062], [1.172, 0.1, 0.082], [1.13, 0.158, 0.1], [1.06, 0.176, 0.115], [0.96, 0.166, 0.12], [0.86, 0.146, 0.112], [0.8, 0.155, 0.12], [0.68, 0.196, 0.158], [lerp(0.68, len, 0.55), 0.226, 0.19], [len, 0.246, 0.21]], cl, { fold: 0.021, nf: 8, open: openF, foldFrom: 0.84, ph: 0.6 });
  const { pt, last } = T.userData;
  const edge = u => Array.from({ length: 13 }, (_, i) => pt(lerp(6, last, i / 12), u));
  part('chest', T, sweep(edge(0), () => 0.0085, cd, { n: 12, k: 5 }), sweep(edge(1), () => 0.0085, cd, { n: 12, k: 5 }), sweep(Array.from({ length: 31 }, (_, i) => pt(last, i / 30)), () => 0.0095, cd, { n: 40, k: 5 }));
  const belt = Array.from({ length: 29 }, (_, i) => { const a = (i / 28) * 6.283; return V(Math.sin(a) * 0.156, 0.835, Math.cos(a) * 0.121); });
  const buttons = house === 'gale' ? [0.92, 0.99, 1.06].flatMap(y => { const z = y > 1.03 ? 0.121 : 0.124; return [sweep([V(-0.04, y, z), V(0, y + 0.003, z + 0.008), V(0.04, y, z)], () => 0.005, M(C.rope), { n: 6, k: 5 }), limb([-0.017, y, z + 0.013], [0.017, y, z + 0.013], 0.0085, M(C.woodL))]; })
    : [0.905, 0.975, 1.045].flatMap(y => [-0.034, 0.034].map(x => cyl(0.0125, 0.0125, 0.009, brass, [x, y, (y > 1.03 ? 0.119 : 0.123) - 0.002], [Math.PI / 2, 0, 0], 8)));
  part('chest', sweep(belt, () => 0.021, leather, { flat: 0.34, n: 30, k: 6, out: P => V(P.x, 0, P.z).normalize() }), box(0.052, 0.052, 0.014, brass, [0, 0.835, 0.124], undefined, 0.006), box(0.028, 0.028, 0.018, leatherD, [0, 0.835, 0.126], undefined, 0.004), ...buttons,
    ...[-1, 1].map(d => { const a = d * 0.95; return box(0.088, 0.034, 0.014, cd, [Math.sin(a) * 0.199, 0.68, Math.cos(a) * 0.165], [-0.28, a, 0], 0.008); }));
  // collar and hood
  const hood = Array.from({ length: 15 }, (_, i) => { const a = lerp(-2.62, 2.62, i / 14) + Math.PI; return V(Math.sin(a) * 0.122, 1.158 + (Math.cos(a) > 0 ? -0.035 : 0.012), Math.cos(a) * 0.108 - 0.008); });
  part('chest', cyl(0.05, 0.056, 0.13, sk, [0, 1.2, 0], undefined, 10), ...[0, 1, 2].map(i => mesh(new THREE.TorusGeometry(0.068 - i * 0.004, 0.021, 6, 18), wool, [0, 1.186 + i * 0.025, 0.004], [Math.PI / 2 - 0.08, 0, 0])),
    sweep(hood, t => 0.02 + 0.036 * Math.pow(Math.sin(t * Math.PI), 1.5), cl, { n: 20, k: 8, flat: 0.85 }),
    ...(coat === 'short' ? [] : [sweep([V(0, 1.17, -0.115), V(0, 1.1, -0.17), V(0, 1.0, -0.165), V(0, 0.93, -0.14)], t => 0.085 * (1 - t * t) + 0.004, cl, { flat: 0.5, n: 8, k: 10, out: () => V(0, 0.2, -1) })]),
    ...[-1, 1].map(d => sweep([V(d * 0.045, 1.165, 0.098), V(d * 0.066, 1.115, 0.121), V(d * 0.05, 1.075, 0.127)], t => 0.028 * (1 - t * 0.75), cd, { flat: 0.25, n: 5, k: 6, out: () => V(0, 0.2, 1) })));

  // one personal detail each
  if (o.bag) {
    const b = grp(box(0.18, 0.15, 0.07, M('#7b5636'), [0, 0, 0], undefined, 0.02), box(0.186, 0.088, 0.078, M('#8d6440'), [0, 0.036, 0.002], undefined, 0.016), box(0.022, 0.044, 0.01, leatherD, [0, -0.012, 0.043], undefined, 0.003), box(0.02, 0.016, 0.014, brass, [0, -0.024, 0.044], undefined, 0.003));
    b.position.set(-0.235, 0.64, -0.045); b.rotation.set(0, -1.15, 0.06);
    part('chest', sweep([V(0.1, 1.168, -0.03), V(0.095, 1.12, 0.112), V(0, 0.98, 0.132), V(-0.13, 0.82, 0.118), V(-0.2, 0.72, 0.06)], () => 0.0135, leather, { flat: 0.35, n: 14, k: 5, out: P => V(P.x, 0, P.z + 0.02).normalize() }), sweep([V(0.1, 1.168, -0.03), V(0.05, 1.05, -0.135), V(-0.1, 0.85, -0.14), V(-0.205, 0.72, -0.02)], () => 0.0135, leather, { flat: 0.35, n: 10, k: 5, out: P => V(P.x, 0, P.z).normalize() }), b);
  }
  if (house === 'gale') {
    const sc = M('#d9c9a4'), red = M('#8a4637'), loop = Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * 6.6; return V(Math.sin(a) * 0.098, 1.205 + Math.sin(a * 1.5) * 0.012, Math.cos(a) * 0.092); });
    const w = [V(-0.06, 1.2, -0.09), V(-0.1, 1.12, -0.2), V(-0.13, 1.03, -0.27), V(-0.2, 0.95, -0.36), V(-0.24, 0.84, -0.4)], c = new THREE.CatmullRomCurve3(w);
    part('chest', sweep(loop, () => 0.034, sc, { n: 30, k: 8, flat: 0.8 }), sweep(w, () => 0.052, sc, { n: 14, k: 8, flat: 0.22, out: () => V(0.1, 0.4, -1) }), ...[0.62, 0.76, 0.9].map(t => sweep([c.getPoint(t), c.getPoint(t + 0.05)], () => 0.0545, red, { n: 2, k: 8, flat: 0.24, out: () => V(0.1, 0.4, -1) })));
  }
  if (house === 'ember') {
    const k = M('#e0d2ae'), loop = Array.from({ length: 15 }, (_, i) => { const a = (i / 14) * 6.283; return V(Math.sin(a) * 0.1, 1.187 - 0.022 * Math.cos(a), Math.cos(a) * 0.094); });
    part('chest', sweep(loop, () => 0.021, k, { n: 24, k: 6 }), sph(0.021, k, [0, 1.162, 0.108], 1, 8), sweep([V(0, 1.16, 0.108), V(-0.03, 1.12, 0.134), V(-0.05, 1.07, 0.135)], t => 0.012 + 0.02 * t * (1 - t * 0.7), k, { flat: 0.25, n: 5, k: 6, out: () => V(0, 0.2, 1) }), sweep([V(0, 1.16, 0.108), V(0.028, 1.13, 0.134), V(0.034, 1.085, 0.137)], t => 0.012 + 0.018 * t * (1 - t * 0.7), k, { flat: 0.25, n: 5, k: 6, out: () => V(0, 0.2, 1) }));
  }
  if (house === 'moss') part('chest', ...[[0, 0], [0.022, 0.5], [-0.02, -0.5], [0.012, 0.2], [-0.01, -0.25]].map(([dx, rz], i) => mesh(new THREE.SphereGeometry(1, 8, 6), M(i % 2 ? '#8fae4c' : '#6f9440'), [-0.088 + dx, 1.065 + (i > 2 ? 0.03 : 0) + (i ? 0 : 0.034), 0.128], [0, 0, -rz * 1.4], [0.0115, 0.026, 0.005])));
  if (house === 'tide' && o.bag) part('chest', ...[0, 1, 2].map(i => mesh(new THREE.TorusGeometry(0.066 - i * 0.005, 0.011, 5, 18), M(C.rope), [0.17 + i * 0.012, 0.735 - i * 0.004, 0.1 - i * 0.006], [0.1 * i, 0.95, 0.15 * i], [1, 1.25, 1])));

  // arms, built hanging straight down; poses turn the joints
  const fist = (P, grip) => {
    const h = grp(sph(1, sk, [0, 0, 0], [0.03, 0.038, 0.036], 10),
      ...[0, 1, 2, 3].map(i => sweep(grip ? [V(0.02, 0.022 - i * 0.0155, 0.018), V(0.012, 0.022 - i * 0.0155, 0.044), V(-0.018, 0.021 - i * 0.0155, 0.04)] : [V(-0.012 + i * 0.001, -0.02, 0.024 - i * 0.0145), V(-0.014, -0.05, 0.026 - i * 0.0145), V(-0.005, -0.074 + Math.abs(i - 1.4) * 0.005, 0.024 - i * 0.0135)], () => 0.0098, sk, { n: 3, k: 5 })),
      sweep(grip ? [V(-0.018, 0.012, 0.012), V(-0.022, 0.026, 0.032), V(-0.004, 0.034, 0.044)] : [V(0.006, -0.002, 0.03), V(0.01, -0.026, 0.046), V(0.006, -0.046, 0.046)], () => 0.0108, sk, { n: 3, k: 5 }));
    h.position.copy(P); h.scale.setScalar(1.12);
    return h;
  };
  for (const [d, side] of [[1, 'R'], [-1, 'L']]) {
    const S = V(d * SHOULDER[0], SHOULDER[1], 0), E = V(S.x, S.y - UPPER, 0), H = V(S.x, E.y - FORE, 0);
    part('arm' + side, sweep([S.clone().add(V(-d * 0.028, 0.02, 0)), S.clone().add(V(d * 0.008, -0.04, 0)), E.clone().add(V(0, -0.02, 0))], t => lerp(0.064, 0.055, t), cl, { n: 8, k: 10, wob: 0.04 }));
    const W = H.clone().add(V(0, FORE * 0.15, 0));
    part('fore' + side, sweep([E.clone().add(V(0, 0.03, 0)), E.clone().lerp(H, 0.5), W], t => lerp(0.056, 0.047, t), cl, { n: 8, k: 10, wob: 0.04 }),
      sweep([W.clone().add(V(0, 0.04, 0)), W.clone().add(V(0, -0.012, 0))], () => 0.0545, cd, { n: 2, k: 10 }), sweep([W, W.clone().add(V(0, -0.034, 0))], () => 0.041, wool, { n: 2, k: 10 }),
      fist(H, side === 'R' && o.wick));
  }
  if (o.wick) {
    const H = V(...PIVOT.wick);
    const f = flame(0.72); f.position.set(0, 0.36, 0.026);
    const glowSprite = f.children[1]; glowSprite.userData.sprite.opacity = 0.32;
    const w = grp(cyl(0.0095, 0.012, 0.46, brass, [0, 0.09, 0.026], undefined, 8), sph(0.019, brass, [0, -0.145, 0.026], 1, 8), lathe([[0.01, 0], [0.016, 0.03], [0.034, 0.055], [0.036, 0.066], [0.018, 0.068], [0, 0.066]], brass, 10), mesh(new THREE.TorusGeometry(0.02, 0.005, 5, 12), brass, [0, 0.24, 0.026], [Math.PI / 2, 0, 0]), mesh(new THREE.TorusGeometry(0.015, 0.005, 5, 12), brass, [0, 0.2, 0.026], [Math.PI / 2, 0, 0]), f.children[0]);
    w.children[2].position.set(0, 0.3, 0.026);
    f.children[0].position.set(0, 0.36, 0.026); f.children[0].scale.setScalar(0.72);
    w.position.copy(H);
    part('wick', w);
  }

  // head: ears and hair move with the head, the painted face is its own mesh so it can change
  const H = grp(hair(style, hc), ...[-1, 1].map(d => sph(1, sk, [d * 0.174, -0.022, -0.012], [0.02, 0.038, 0.028], 8)));
  H.position.set(0, 1.42, 0.012);
  part('head', H);

  const geometry = {};
  for (const [kind, list] of Object.entries(buckets)) if (list.length) geometry[kind] = mergeGeometries(list);
  const face = {};
  const freshFace = mood => faceTex({ skin, brow: shade(hc, -0.03), iris: o.iris, freckles: o.freckles, lash: o.lash, smile: 1, pale: 0 }, mood);
  for (const mood of ['open', 'closed', 'happy']) { setSeed(55); face[mood] = freshFace(mood); }
  const head = headMesh(face.open);
  return { o, geometry, face, headGeometry: head.geometry, headMaterial: head.material };
}

// A new figure with its own joints. The shapes and textures are made once and shared.
export function makeStudent(name) {
  if (!cache.has(name)) cache.set(name, build(name));
  const data = cache.get(name), { o } = data;
  const bones = {}, list = [];
  for (const id of BONES) {
    const b = new THREE.Bone(); b.name = id; bones[id] = b; list.push(b);
    const p = PIVOT[id], parent = PARENT[id];
    if (parent) { const q = PIVOT[parent]; b.position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); bones[parent].add(b); }
  }
  const body = new THREE.Group();
  body.add(bones.root);
  body.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(list);
  for (const [kind, geometry] of Object.entries(data.geometry)) {
    const m = new THREE.SkinnedMesh(geometry, mats()[kind]);
    m.castShadow = m.receiveShadow = kind !== 'flame';
    m.frustumCulled = false;
    body.add(m);
    m.bind(skeleton, new THREE.Matrix4());
  }
  const headMat = data.headMaterial.clone();
  const headPart = new THREE.Mesh(data.headGeometry, headMat);
  headPart.castShadow = true;
  headPart.position.set(0, 1.42 - PIVOT.head[1], 0.012 - PIVOT.head[2]);
  bones.head.add(headPart);
  const size = o.size ?? 1.3;
  if (o.kid) { // a big head on a small body
    body.scale.set(size * 1.1, size * 0.88, size * 1.1);
    bones.head.scale.set(1.24 / 1.1, 1.24 / 0.88, 1.24 / 1.1);
    bones.head.position.y += 0.015;
  } else body.scale.setScalar(size);
  const group = grp(body);
  if (o.wick) { // the little flame glows
    const spark = new THREE.Object3D(); spark.userData.sprite = { tex: 'dot', color: new THREE.Color('#ff9a3c'), sx: 0.8, sy: 0.8, opacity: 0.32 };
    spark.position.set(0, 0.43, 0.026); bones.wick.add(spark);
  }
  let mood = 'open';
  const setFace = m => { if (m !== mood) { mood = m; headMat.map = data.face[m]; } };
  return { name, group, body, bones, setFace, hasWick: !!o.wick, kid: !!o.kid, height: (o.kid ? 1.66 : 1.72) * size };
}
