// Joins the meshes of a room that never move, so a whole wall or floor is one draw call.
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { THREE } from './lib.js';

const shared = new Map();
const white = new THREE.Color('#ffffff'), color = new THREE.Color(), tint = new THREE.Color();

function bucketOf(m) {
  const plain = !m.map && !m.transparent && !m.alphaMap && m.opacity === 1;
  if (plain && m.isMeshStandardMaterial) {
    const key = ['s', m.side, m.roughness.toFixed(1), m.metalness.toFixed(1), m.emissive.getHexString(), m.emissiveIntensity.toFixed(1), m.flatShading].join('|');
    if (!shared.has(key)) {
      const s = new THREE.MeshStandardMaterial({ vertexColors: true, side: m.side, roughness: m.roughness, metalness: m.metalness, emissive: m.emissive.clone(), emissiveIntensity: m.emissiveIntensity, flatShading: m.flatShading });
      shared.set(key, s);
    }
    return { key, material: shared.get(key), bake: true };
  }
  if (plain && m.isMeshBasicMaterial) {
    const key = 'b|' + m.side;
    if (!shared.has(key)) shared.set(key, new THREE.MeshBasicMaterial({ vertexColors: true, side: m.side }));
    return { key, material: shared.get(key), bake: true };
  }
  return { key: m.uuid, material: m, bake: false };
}

function piece(geometry, matrix, base, bake) {
  const g = geometry.clone().applyMatrix4(matrix);
  const n = g.attributes.position.count;
  for (const name of Object.keys(g.attributes)) if (!['position', 'normal', bake ? '' : 'uv'].includes(name)) g.deleteAttribute(name);
  if (bake) {
    const col = new Float32Array(n * 3), old = geometry.attributes.color;
    for (let i = 0; i < n; i++) col.set([base.r * (old ? old.getX(i) : 1), base.g * (old ? old.getY(i) : 1), base.b * (old ? old.getZ(i) : 1)], i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  } else if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
  if (!g.index) g.setIndex([...Array(n).keys()]);
  g.morphAttributes = {};
  g.clearGroups();
  return g;
}

// Merges everything under root except branches marked userData.dynamic (those are merged on their own).
export function mergeStatic(root) {
  root.updateMatrixWorld(true);
  const inverse = root.matrixWorld.clone().invert(), buckets = new Map(), done = [], dynamic = [];
  const walk = o => {
    if (o !== root && o.userData.dynamic) { dynamic.push(o); return; }
    if (o.isMesh && !o.isSkinnedMesh && !Array.isArray(o.material) && !o.material.isShaderMaterial && !o.userData.keep) {
      const { key, material, bake } = bucketOf(o.material);
      const full = key + '|' + +o.castShadow + +o.receiveShadow + +!!o.userData.fx;
      if (!buckets.has(full)) buckets.set(full, { material, cast: o.castShadow, receive: o.receiveShadow, fx: o.userData.fx, list: [] });
      const list = buckets.get(full).list, matrix = inverse.clone().multiply(o.matrixWorld);
      if (o.isInstancedMesh) {
        const one = new THREE.Matrix4();
        for (let i = 0; i < o.count; i++) {
          o.getMatrixAt(i, one);
          if (o.instanceColor) o.getColorAt(i, tint); else tint.copy(white);
          color.copy(o.material.color).multiply(tint);
          list.push(piece(o.geometry, matrix.clone().multiply(one), color, bake));
        }
      } else list.push(piece(o.geometry, matrix, o.material.color || white, bake));
      done.push(o);
    }
    o.children.forEach(walk);
  };
  walk(root);
  for (const o of done) {
    // keep the node if something hangs on it (a sprite, a light, a moving part)
    if (o.children.length) { const holder = new THREE.Group(); holder.position.copy(o.position); holder.quaternion.copy(o.quaternion); holder.scale.copy(o.scale); holder.userData = o.userData; holder.add(...o.children); o.parent.add(holder); }
    o.parent.remove(o);
  }
  for (const b of buckets.values()) {
    const geometry = mergeGeometries(b.list);
    if (!geometry) throw new Error('could not merge room geometry');
    const mesh = new THREE.Mesh(geometry, b.material);
    mesh.castShadow = b.cast; mesh.receiveShadow = b.receive; mesh.userData.fx = b.fx; mesh.userData.merged = true;
    root.add(mesh);
    b.list.forEach(g => g.dispose());
  }
  dynamic.forEach(mergeStatic);
  return root;
}

// frees what belongs to this one copy of a figure or prop: its joints or its list of instances
export function release(root) {
  root.traverse(o => {
    o.skeleton?.dispose();
    if (o.isInstancedMesh) o.dispose();
  });
}

// Frees the graphics memory of a room that is left behind. Shapes and pictures that other rooms
// share are freed too: three.js simply sends them to the graphics card again when next drawn.
export function disposeRoom(scene) {
  release(scene);
  scene.traverse(o => {
    o.geometry?.dispose();
    o.material?.map?.dispose();
    if (o.isLight && o.shadow?.map) { o.shadow.map.dispose(); o.shadow.map = null; }
  });
}
