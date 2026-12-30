// Which 3D room is on screen, the camera that gently follows, and the actors inside it.
import { THREE } from './lib.js';
import { createRenderer } from './renderer.js';
import { spriteLayer } from './sprites.js';
import { mergeStatic, disposeRoom } from './merge.js';
import { createActors } from '../actors/actors.js';
import { ROOMS } from '../rooms/index.js';

const v = new THREE.Vector3(), target = new THREE.Vector3(), ray = new THREE.Raycaster(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

export function createWorld(container) {
  const view = createRenderer(container);
  const actors = createActors();
  let room = null, key = null, sprites = null;
  const follow = new THREE.Vector3();
  let size = [innerWidth, innerHeight];
  view.resize(...size);

  function show(name) {
    if (name === key) return;
    key = name;
    if (room) { room.scene.remove(actors.group); disposeRoom(room.scene); }
    room = null;
    if (!name) return;
    room = ROOMS[name]();
    mergeStatic(room.scene);
    sprites = spriteLayer(room.scene);
    follow.set(...room.look);
    view.setRoom(room);
    // room shadows are drawn once before anyone walks in
    room.scene.traverse(o => { if (o.isPointLight && o.castShadow) { o.shadow.autoUpdate = false; o.shadow.needsUpdate = true; } });
    view.render(0);
    room.scene.add(actors.group);
  }

  return {
    view,
    actors,
    show,
    get key() { return key; },
    get room() { return room; },
    get size() { return size; },
    resize(w, h) { size = [w, h]; view.resize(w, h); },
    // state: what the room should look like; me: {x, z} of the own player for the camera
    frame(state, me, dt, t) {
      if (!room) return;
      actors.update({ ...state, peek: room.peek, t, dt, low: view.low });
      room.update?.({ ...state, t, dt, actors });
      const camera = view.camera;
      // the camera leans a little towards the player, never more than 1.6 m
      target.set(...room.look);
      if (me) {
        v.set(me.x - room.look[0], 0, me.z - room.look[2]).multiplyScalar(0.35);
        if (v.length() > 1.6) v.setLength(1.6);
        target.add(v);
      }
      follow.lerp(target, 1 - Math.exp(-dt / 0.4));
      camera.position.set(...room.eye).add(v.copy(follow).sub(target.set(...room.look)));
      camera.lookAt(follow);
      camera.updateMatrixWorld();
      room.scene.updateMatrixWorld();
      sprites.update(t, view.half);
      view.render(dt);
    },
    // screen position (CSS pixels) of a point in the room
    project(x, y, z) {
      if (!view.camera) return null;
      v.set(x, y, z).project(view.camera);
      return { x: ((v.x + 1) / 2) * size[0], y: ((1 - v.y) / 2) * size[1], front: v.z < 1 };
    },
    floorAt(sx, sy, height = 0) {
      if (!view.camera) return null;
      ray.setFromCamera({ x: (sx / size[0]) * 2 - 1, y: 1 - (sy / size[1]) * 2 }, view.camera);
      ground.constant = -height;
      return ray.ray.intersectPlane(ground, v) ? { x: v.x, z: v.z } : null;
    },
    // the walking direction on the floor for a direction on the screen
    direction(sx, sy) {
      const e = view.camera?.matrixWorld.elements;
      if (!e) return { x: sx, z: -sy };
      const rx = e[0], rz = e[2], l = Math.hypot(rx, rz) || 1;
      const x = (rx / l) * sx + (rz / l) * sy, z = (rz / l) * sx - (rx / l) * sy;
      return { x: Math.round(x * 1000) / 1000, z: Math.round(z * 1000) / 1000 };
    },
  };
}
