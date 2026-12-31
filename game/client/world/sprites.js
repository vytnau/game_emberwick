// Every glow and fog puff of a room in two draw calls: one for light dots, one for fog.
import { THREE, softDot, fogTex } from './lib.js';

const MAX = 700;
const VERT = `attribute vec3 iPos; attribute vec3 iShape; attribute vec4 iColor; varying vec2 vUv; varying vec4 vColor; varying float vDepth;
void main(){ vUv = uv; vColor = iColor; vec4 mv = viewMatrix * vec4(iPos, 1.0); float c = cos(iShape.z), s = sin(iShape.z);
vec2 p = position.xy * iShape.xy; vDepth = -mv.z; float nearer = max(0.6, 1.0 - min(iShape.x * 0.5, 3.0) / vDepth);
mv.xy += vec2(c*p.x - s*p.y, s*p.x + c*p.y);
// a big glow is depth-tested a little nearer (same place on screen), so the floor doesn't cut a hard edge into it
mv.xyz *= nearer; gl_Position = projectionMatrix * mv; }`;
const FRAG = `uniform sampler2D map; uniform vec3 fogColor; uniform float fogNear, fogFar, additive; varying vec2 vUv; varying vec4 vColor; varying float vDepth;
void main(){ vec4 t = texture2D(map, vUv); float f = smoothstep(fogNear, fogFar, vDepth); vec3 c = vColor.rgb * t.rgb; float a = vColor.a * t.a;
if (additive > 0.5) a *= 1.0 - f; else c = mix(c, fogColor, f); gl_FragColor = vec4(c, a); }`;

function batch(map, blending) {
  const quad = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry();
  g.index = quad.index; g.setAttribute('position', quad.attributes.position); g.setAttribute('uv', quad.attributes.uv);
  const attr = (name, size) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(MAX * size), size); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, a); return a; };
  const pos = attr('iPos', 3), shape = attr('iShape', 3), color = attr('iColor', 4);
  const material = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending, uniforms: { map: { value: map }, fogColor: { value: new THREE.Color() }, fogNear: { value: 1000 }, fogFar: { value: 2000 }, additive: { value: blending === THREE.AdditiveBlending ? 1 : 0 } } });
  const mesh = new THREE.Mesh(g, material);
  mesh.frustumCulled = false; mesh.userData.fx = true; mesh.userData.dynamic = true; mesh.renderOrder = 5;
  return { mesh, pos, shape, color, material, geometry: g, n: 0 };
}

export function spriteLayer(scene) {
  const batches = { fog: batch(fogTex, THREE.NormalBlending), dot: batch(softDot, THREE.AdditiveBlending) };
  batches.fog.mesh.renderOrder = 4;
  scene.add(batches.fog.mesh, batches.dot.mesh);
  const v = new THREE.Vector3(), s = new THREE.Vector3();
  // half: low picture quality shows every other sparkle and fog puff
  function update(time, half = false) {
    for (const b of Object.values(batches)) {
      b.n = 0;
      if (scene.fog) { b.material.uniforms.fogColor.value.copy(scene.fog.color); b.material.uniforms.fogNear.value = scene.fog.near; b.material.uniforms.fogFar.value = scene.fog.far; }
    }
    let count = 0;
    scene.traverseVisible(o => {
      const d = o.userData.sprite;
      if (!d || (half && d.opacity < 0.5 && count++ % 2)) return;
      const b = batches[d.tex];
      if (b.n >= MAX) return;
      v.setFromMatrixPosition(o.matrixWorld);
      s.setFromMatrixScale(o.matrixWorld);
      if (d.drift !== undefined) v.x += Math.sin(time * 0.07 + d.drift) * 0.7;
      // written number by number: this runs for every sparkle on every picture, so no new arrays
      let i = b.n * 3;
      const pos = b.pos.array, shape = b.shape.array, color = b.color.array;
      pos[i] = v.x; pos[i + 1] = v.y; pos[i + 2] = v.z;
      shape[i] = d.sx * s.x; shape[i + 1] = d.sy * s.y; shape[i + 2] = d.rotation || 0;
      i = b.n * 4;
      color[i] = d.color.r; color[i + 1] = d.color.g; color[i + 2] = d.color.b; color[i + 3] = d.opacity;
      b.n++;
    });
    for (const b of Object.values(batches)) {
      b.geometry.instanceCount = b.n;
      for (const a of [b.pos, b.shape, b.color]) {
        // send only the part in use to the graphics card
        a.clearUpdateRanges();
        if (b.n) a.addUpdateRange(0, b.n * a.itemSize);
        a.needsUpdate = b.n > 0;
      }
    }
  }
  return { update };
}
