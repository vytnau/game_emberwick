// Which 3D room is on screen, the camera that gently follows, and the actors inside it.
import { THREE } from './lib.js';
import { createRenderer } from './renderer.js';
import { spriteLayer } from './sprites.js';
import { mergeStatic, disposeRoom } from './merge.js';
import { createActors } from '../actors/actors.js';
import { createEffects, MAGIC } from './effects.js';
import { fadeOccluders } from './fade.js';
import { glow, detail } from './lib.js';
import { ROOMS } from '../rooms/index.js';
import { floorY } from '../../shared/layout/rooms.js';

const v = new THREE.Vector3(), target = new THREE.Vector3(), ray = new THREE.Raycaster(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

export function createWorld(container) {
  const view = createRenderer(container);
  const actors = createActors();
  const effects = createEffects();
  // the thing to touch next glows when somebody has not known what to do for a while
  const help = glow('#fff0b0', 2.4, 0.8);
  let room = null, key = null, sprites = null;
  const follow = new THREE.Vector3();
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let size = [innerWidth, innerHeight];
  view.resize(...size);

  function show(name) {
    if (name === key) return;
    key = name;
    if (room) { room.scene.remove(actors.group, effects.group, help); effects.clear(); disposeRoom(room.scene); }
    room = null;
    if (!name) return view.clearRoom();
    detail.low = view.low;
    room = ROOMS[name]();
    mergeStatic(room.scene);
    sprites = spriteLayer(room.scene);
    follow.set(...room.look);
    view.setRoom(room);
    // frame() updates positions once; without this every render pass would do it again
    room.scene.matrixWorldAutoUpdate = false;
    room.scene.updateMatrixWorld();
    // room shadows are drawn once before anyone walks in
    view.render(0);
    room.scene.add(actors.group, effects.group, help);
  }
  // A lamp shadow still missing is drawn once and then kept, so everything that moves steps out for it.
  function drawStill() {
    const hidden = [];
    room.scene.traverse(o => { if (o.userData.dynamic && o.visible) { o.visible = false; hidden.push(o); } });
    view.render(0);
    hidden.forEach(o => { o.visible = true; });
  }

  return {
    view,
    actors,
    show,
    get key() { return key; },
    get room() { return room; },
    get size() { return size; },
    resize(w, h) { size = [w, h]; view.resize(w, h); },
    setQuality(choice) {
      view.setQuality(choice);
      if (room) drawStill();
    },
    // state: what the room should look like; me: {x, z} of the own player for the camera
    frame(state, me, dt, t) {
      if (!room) return;
      actors.update({ ...state, peek: room.peek, t, dt, low: view.low });
      room.update?.({ ...state, t, dt, actors });
      effects.update(dt);
      // after 40 s without progress the next thing glows: at its own height if it is something to touch
      help.visible = !!state.glow;
      if (state.glow) {
        const { x, z } = state.glow, thing = state.objects?.items.find(i => Math.hypot(i.x - x, i.z - z) < 0.6);
        help.position.set(x, (thing?.y ?? floorY(state.chapter, x, z)) + 0.4, z);
        help.userData.sprite.opacity = 0.55 + 0.3 * Math.sin(t * 4);
      }
      const camera = view.camera;
      // the camera leans a little towards the player, never more than 1.6 m
      target.set(...room.look);
      if (me && !still.matches) {
        v.set(me.x - room.look[0], 0, me.z - room.look[2]).multiplyScalar(0.35);
        if (v.length() > 1.6) v.setLength(1.6);
        target.add(v);
      }
      follow.lerp(target, 1 - Math.exp(-dt / 0.4));
      camera.position.set(...room.eye).add(v.copy(follow).sub(target.set(...room.look)));
      camera.lookAt(follow);
      camera.updateMatrixWorld();
      room.scene.updateMatrixWorld();
      if (room.occluders) fadeOccluders(room.occluders, state.players.flatMap(p => { const a = actors.at(p.id); return a ? [a.figure.group.position] : []; }), camera, dt);
      sprites.update(t, view.half);
      view.render(dt);
    },
    // what happens in the game shows as light and movement in the room
    event(e, state) {
      if (!room) return;
      const player = id => state.players?.find(p => p.id === id);
      if (e.kind === 'cast') {
        const from = player(e.id);
        if (e.target === 'air') {
          if (e.spell === 'light') effects.firework();
          else if (e.spell === 'freeze') effects.snow();
          else room.swingFlags?.();
        } else if (from) effects.stream({ x: from.x, y: 1.5, z: from.z }, e, MAGIC[e.spell]);
      }
      if (e.kind === 'footprint') effects.burst({ x: e.x, y: 0.1, z: e.z }, '#ffd977', 10);
      if (e.kind === 'found' && e.what === 'moth') effects.burst({ x: e.x, y: e.h + 0.6, z: e.z }, '#fff0c0', 24);
      if (e.kind === 'place' || e.kind === 'blow') { const h = state.objects?.items.find(i => i.id === 'holder' + e.i); if (h) effects.burst(h, '#ffd98a'); }
      if (e.kind === 'bell') room.ringBell?.(e.i);
      if (e.kind === 'giggle' && e.id) room.giggle?.(e.id);
      if (e.kind === 'candles') effects.burst({ x: 3.95, y: 1.6, z: -1.75 }, '#ffffff', 10);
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
