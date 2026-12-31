// The picture: ambient shadows, bloom, soft vignette, and the automatic quality steps.
import { THREE } from './lib.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

// steps, best first: each one turns one more thing off
export const STEPS = ['high', 'noAmbientShadows', 'halfSparkles', 'lessPixels', 'noBloom', 'low'];

const GRADE = {
  uniforms: { tDiffuse: { value: null } },
  vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec2 vUv;uniform sampler2D tDiffuse;
  void main(){vec4 c=texture2D(tDiffuse,vUv);float v=smoothstep(1.05,.35,length((vUv-.5)*vec2(1.15,1.)));c.rgb*=mix(.62,1.,v);
  float l=dot(c.rgb,vec3(.3,.6,.1));c.rgb=mix(vec3(l),c.rgb,1.12);c.rgb+=(1.-smoothstep(0.,.35,l))*vec3(-.004,.01,.014);gl_FragColor=c;}`,
};

export function createRenderer(container) {
  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  container.appendChild(renderer.domElement);
  const stats = { calls: 0, triangles: 0 };
  let room = null, camera = null, composer = null, level = 0, auto = true, width = 1, height = 1, slow = 0;

  function build() {
    composer?.dispose();
    composer?.passes.forEach(p => p.dispose?.());
    composer = null;
    if (!room) return;
    const ratio = level >= 3 ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height);
    const low = level >= 5;
    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: low ? 0 : 4 });
    composer = new EffectComposer(renderer, target);
    composer.setPixelRatio(ratio);
    composer.setSize(width, height);
    const main = new RenderPass(room.scene, camera);
    const draw = main.render.bind(main);
    main.render = (...args) => { draw(...args); stats.calls = renderer.info.render.calls; stats.triangles = renderer.info.render.triangles; };
    composer.addPass(main);
    if (level < 1) {
      const ao = new GTAOPass(room.scene, camera, width, height);
      ao.updateGtaoMaterial({ radius: room.ao || 0.4, distanceExponent: 1.4, thickness: 1.2, scale: 1.25, samples: 16 });
      // sparkles, fog and light beams take no ambient shadow
      const hide = ao._overrideVisibility.bind(ao), show = ao._restoreVisibility.bind(ao), hidden = [];
      ao._overrideVisibility = () => { hide(); room.scene.traverse(o => { if (o.userData.fx && o.visible) { o.visible = false; hidden.push(o); } }); };
      ao._restoreVisibility = () => { show(); hidden.splice(0).forEach(o => { o.visible = true; }); };
      composer.addPass(ao);
    }
    if (level < 4) composer.addPass(new UnrealBloomPass(new THREE.Vector2(width, height), room.bloom ?? 0.32, 0.55, 1.0));
    composer.addPass(new OutputPass());
    composer.addPass(new ShaderPass(GRADE));
  }

  function fit() {
    if (!camera) return;
    const aspect = width / height;
    camera.aspect = aspect;
    // narrower than 4:3 would cut too much of the room, so step back instead
    const base = room.fov;
    camera.fov = aspect >= 4 / 3 ? base : (2 * Math.atan(Math.tan((base * Math.PI) / 360) * (4 / 3) / aspect) * 180) / Math.PI;
    camera.updateProjectionMatrix();
  }

  return {
    renderer,
    stats,
    get level() { return level; },
    get low() { return level >= 5; },
    get half() { return level >= 2; },
    get camera() { return camera; },
    setRoom(next) {
      room = next;
      camera = new THREE.PerspectiveCamera(room.fov, width / height, 0.5, 400);
      camera.position.set(...room.eye);
      camera.lookAt(...room.look);
      renderer.toneMappingExposure = room.exposure || 1;
      renderer.shadowMap.needsUpdate = true;
      slow = 0;
      room.setLow?.(level >= 5);
      fit();
      build();
    },
    resize(w, h) {
      width = Math.max(1, w); height = Math.max(1, h);
      renderer.setSize(width, height);
      fit();
      build();
    },
    // 'auto', 'high' or 'low'
    setQuality(choice) {
      auto = choice === 'auto';
      level = choice === 'low' ? STEPS.length - 1 : 0;
      room?.setLow?.(level >= 5);
      build();
    },
    // in automatic mode: below 40 frames a second for 4 s goes one step down, and never up in the same chapter
    watch(dt) {
      if (!auto || level >= STEPS.length - 1 || dt > 1) return false;
      slow = dt > 1 / 40 ? slow + dt : Math.max(0, slow - dt * 2);
      if (slow < 4) return false;
      slow = 0;
      level++;
      room?.setLow?.(level >= 5);
      build();
      return true;
    },
    newChapter() { if (auto) { level = 0; slow = 0; } },
    render(dt) { composer?.render(dt); },
  };
}
