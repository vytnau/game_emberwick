// What all rooms share.
import { THREE, C, D, M, rnd, vary, mesh, grp, at, place, box, cyl, sph, limb, canvasTex, fogPuff, lantern } from '../world/lib.js';

export function base(bg, hemiTop, hemiBot, i) {
  const s = new THREE.Scene();
  s.background = new THREE.Color(bg);
  s.add(new THREE.HemisphereLight(hemiTop, hemiBot, i));
  return s;
}
export function fogBed(s, color, y, R, n, op = 0.5, size = 12) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + rnd(-0.2, 0.2), r = R * rnd(0.85, 1.25);
    s.add(fogPuff(color, size * rnd(0.8, 1.4), op * rnd(0.6, 1), [Math.sin(a) * r, y + rnd(-0.8, 0.8), Math.cos(a) * r], 0.45));
  }
}
export const drum = (r, y, h) => grp(cyl(r + 0.55, r + 0.55, 0.35, vary('#7d8279', 0.02).getStyle(), [0, y - 0.32, 0], undefined, 56), cyl(r + 0.35, r - 0.3, h, '#4d5552', [0, y - 0.5 - h / 2, 0], undefined, 56));
export const wallTop = (full, lo = 0.5) => a => { const d = Math.abs(a) / D; return d < 78 ? full : Math.max(lo, full - ((d - 78) / 30) * full); };

export const dynamic = o => { o.userData.dynamic = true; return o; };
export const extra = light => { light.userData.extra = true; return light; }; // switched off on low quality
export const lowLights = scene => low => scene.traverse(o => {
  if (!o.isLight) return;
  // low quality keeps one shadow, from the main light, and draws it half as fine
  if (o.isPointLight && (o.castShadow || o.userData.shadow)) {
    o.userData.shadow = true;
    o.castShadow = !low;
    // the room's own shadows are drawn once: a change of quality keeps the ones already drawn
    o.shadow.autoUpdate = false;
    if (!o.shadow.map) o.shadow.needsUpdate = true;
  }
  if (o.isDirectionalLight && o.castShadow) {
    const size = low ? 1024 : 2048;
    if (o.shadow.mapSize.x !== size) {
      o.shadow.mapSize.set(size, size);
      o.shadow.map?.dispose();
      o.shadow.map = null;
    }
  }
  if (o.userData.extra) o.visible = !low;
  if (o.isHemisphereLight) { o.userData.base ??= o.intensity; o.intensity = o.userData.base * (low ? 1.6 : 1); }
});

export const SIGN = { circle: '#d2553b', star: '#efb93a', moon: '#4a90c4', heart: '#6fa54a' };
export function signTex(k, bg = SIGN[k], fg = '#fff4d8') {
  return canvasTex(256, 256, x => {
    x.fillStyle = bg; x.fillRect(0, 0, 256, 256); x.fillStyle = fg; x.beginPath();
    if (k === 'circle') x.arc(128, 128, 62, 0, 7);
    if (k === 'star') for (let i = 0; i < 10; i++) { const r = i % 2 ? 36 : 84, a = (i * Math.PI) / 5 - Math.PI / 2; x.lineTo(128 + Math.cos(a) * r, 134 + Math.sin(a) * r); }
    if (k === 'moon') { x.arc(120, 128, 72, 0.75, 5.53); x.quadraticCurveTo(100, 128, 120 + 72 * Math.cos(0.75), 128 + 72 * Math.sin(0.75)); }
    if (k === 'heart') { x.moveTo(128, 202); x.bezierCurveTo(30, 130, 48, 62, 92, 62); x.bezierCurveTo(114, 62, 126, 78, 128, 92); x.bezierCurveTo(130, 78, 142, 62, 164, 62); x.bezierCurveTo(208, 62, 226, 130, 128, 202); }
    x.fill();
  });
}

let knit;
export function mitten(k = 1) {
  const S = new THREE.Shape();
  S.moveTo(-0.075, 0); S.bezierCurveTo(-0.1, 0.08, -0.1, 0.17, -0.078, 0.225); S.bezierCurveTo(-0.05, 0.285, 0.045, 0.285, 0.072, 0.225); S.bezierCurveTo(0.082, 0.2, 0.085, 0.165, 0.086, 0.14); S.bezierCurveTo(0.115, 0.165, 0.13, 0.2, 0.158, 0.192); S.bezierCurveTo(0.195, 0.178, 0.175, 0.125, 0.15, 0.095); S.bezierCurveTo(0.12, 0.055, 0.09, 0.04, 0.075, 0); S.closePath();
  const g = new THREE.ExtrudeGeometry(S, { depth: 0.025, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.026, bevelSegments: 4, curveSegments: 12 });
  knit ||= [M('#4f8a3c', { rough: 0.95 }), M('#3a6a2d', { rough: 0.95 })];
  const o = grp(mesh(g, knit[0]), ...[-0.02, -0.05, -0.08].map(y => box(0.19, 0.034, 0.08, knit[1], [0, y, 0.012], undefined, 0.016)), box(0.196, 0.03, 0.086, '#e6dcc0', [0, -0.112, 0.012], undefined, 0.014));
  o.rotation.set(-0.62, 0, -0.28);
  const q = grp(o);
  q.scale.setScalar(k);
  return q;
}

// a soft ring of light on the floor
let ringGeo;
export function ring(color, r = 0.5, opacity = 0.75) {
  ringGeo ||= new THREE.RingGeometry(0.9, 1, 40).rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }));
  m.scale.setScalar(r);
  m.userData.fx = m.userData.keep = true;
  return m;
}
export { THREE, C, D, M, rnd, vary, mesh, grp, at, place, box, cyl, sph, limb, lantern };
