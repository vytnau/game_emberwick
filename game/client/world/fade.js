// Things that can stand between the camera and a player fade to a quarter while they hide someone.
import { THREE } from './lib.js';

const box = new THREE.Box3(), size = new THREE.Box3(), c = new THREE.Vector3(), q = new THREE.Vector3(), p = new THREE.Vector3();

// the screen rectangle of an object, seen by the camera
function rect(object, camera) {
  box.makeEmpty();
  object.traverseVisible(o => { if (o.isMesh) { o.geometry.boundingBox || o.geometry.computeBoundingBox(); box.union(size.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld)); } });
  if (box.isEmpty()) return null;
  const r = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity, depth: box.getCenter(c).distanceTo(camera.position) };
  for (let i = 0; i < 8; i++) {
    q.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(camera);
    r.x0 = Math.min(r.x0, q.x); r.x1 = Math.max(r.x1, q.x); r.y0 = Math.min(r.y0, q.y); r.y1 = Math.max(r.y1, q.y);
  }
  return r;
}

function setOpacity(object, k) {
  object.traverse(o => {
    if (!o.isMesh) return;
    if (!o.userData.solid) {
      o.userData.solid = o.material;
      o.userData.faded = o.material.clone();
      o.userData.faded.transparent = true;
      o.userData.faded.depthWrite = false;
    }
    if (k > 0.99) { o.material = o.userData.solid; return; }
    o.userData.faded.opacity = (o.userData.solid.transparent ? o.userData.solid.opacity : 1) * k;
    o.material = o.userData.faded;
  });
}

// objects: the room's occluders; players: [{x, y, z}]
export function fadeOccluders(objects, players, camera, dt) {
  for (const object of objects) {
    let hides = false;
    if (object.visible) {
      const r = rect(object, camera);
      hides = !!r && players.some(at => {
        p.set(at.x, at.y + 0.7, at.z);
        if (p.distanceTo(camera.position) <= r.depth) return false;
        p.project(camera);
        return p.x > r.x0 && p.x < r.x1 && p.y > r.y0 && p.y < r.y1;
      });
    }
    const now = object.userData.opacity ?? 1, next = now + ((hides ? 0.25 : 1) - now) * Math.min(1, dt * 8);
    if (Math.abs(next - now) < 0.001) continue;
    object.userData.opacity = next;
    setOpacity(object, next);
  }
}
