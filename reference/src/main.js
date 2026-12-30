import { THREE, Q, STYLE } from './lib.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { scenes as rooms } from './scenes.js';
import { family } from './family.js';
const scenes = { ...rooms, ...family };

const W = +(Q.get('w') || 1920), H = +(Q.get('h') || 1080), alpha = Q.get('alpha');
const px = STYLE === 'c' ? 4 : 1, rw = W / px, rh = H / px;
const R = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, alpha: !!alpha });
R.setSize(rw, rh, false); R.setPixelRatio(1); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
R.toneMapping = THREE.ACESFilmicToneMapping; document.body.appendChild(R.domElement);
R.domElement.style.cssText = `width:${W}px;height:${H}px;display:block;image-rendering:${px > 1 ? 'pixelated' : 'auto'}`;
document.body.style.margin = 0;

const s = scenes[Q.get('scene') || 'dorm']();
R.toneMappingExposure = s.exposure || 1;
const cam = new THREE.PerspectiveCamera(s.fov || 28, W / H, .5, 400);
cam.position.set(...s.eye); cam.lookAt(...s.look);
if (s.shift) cam.setViewOffset(W, H, s.shift[0] * W, s.shift[1] * H, W, H);
cam.updateMatrixWorld();
const hideFx = (hide) => s.scene.traverse(o => { if (o.userData.fx) { if (hide) { o.userData.v = o.visible; o.visible = false; } else o.visible = o.userData.v; } });

if (alpha) { R.setClearColor(0, 0); R.render(s.scene, cam); }
else {
  const rt = new THREE.WebGLRenderTarget(rw, rh, { type: THREE.HalfFloatType, samples: px > 1 ? 0 : 4 });
  const comp = new EffectComposer(R, rt); comp.addPass(new RenderPass(s.scene, cam));
  if (STYLE !== 'b') {
    const ao = new GTAOPass(s.scene, cam, rw, rh); ao.updateGtaoMaterial({ radius: s.ao || .4, distanceExponent: 1.4, thickness: 1.2, scale: 1.25, samples: 16 });
    ao.blendIntensity = 1; const o = ao._overrideVisibility.bind(ao), r = ao._restoreVisibility.bind(ao);
    ao._overrideVisibility = () => { o(); hideFx(true); }; ao._restoreVisibility = () => { r(); hideFx(false); };
    comp.addPass(ao);
  }
  if (STYLE === 'b' || STYLE === 'c') { // ink lines from depth + normals
    const nrt = new THREE.WebGLRenderTarget(rw, rh, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); nrt.depthTexture = new THREE.DepthTexture(rw, rh, THREE.UnsignedIntType);
    const bg = s.scene.background, fg = s.scene.fog; hideFx(true); s.scene.background = null; s.scene.fog = null; s.scene.overrideMaterial = new THREE.MeshNormalMaterial(); R.setRenderTarget(nrt); R.setClearColor(0x8080ff, 1); R.clear(); R.render(s.scene, cam); R.setRenderTarget(null); s.scene.overrideMaterial = null; hideFx(false); s.scene.background = bg; s.scene.fog = fg;
    const p = new ShaderPass({
      uniforms: { tDiffuse: { value: null }, tN: { value: null }, tD: { value: null }, t: { value: new THREE.Vector2(1 / rw, 1 / rh) }, nf: { value: new THREE.Vector2(cam.near, cam.far) }, k: { value: STYLE === 'b' ? 1.6 : 1 }, pix: { value: px > 1 ? 1 : 0 } },
      vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 vUv;uniform sampler2D tDiffuse,tN,tD;uniform vec2 t,nf;uniform float k,pix;
      float d(vec2 o){float z=texture2D(tD,vUv+o*t*k).x*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x));}
      vec3 n(vec2 o){return texture2D(tN,vUv+o*t*k).xyz;}
      void main(){vec4 c=texture2D(tDiffuse,vUv);vec2 X=vec2(1,0),Y=vec2(0,1);float c0=d(vec2(0));
      float dd=abs(d(X)+d(-X)-2.*c0)+abs(d(Y)+d(-Y)-2.*c0);float nn=length(n(X)-n(-X))+length(n(Y)-n(-Y));
      float e=max(smoothstep(.07,.2,dd),smoothstep(.55,1.1,nn)*.75);
      if(pix>.5){c.rgb*=1.-.45*e;}else{float l=dot(c.rgb,vec3(.3,.6,.1));c.rgb=mix(c.rgb,vec3(.012,.022,.028),e*(l>2.?0.:.93));}
      gl_FragColor=c;}`
    }); p.uniforms.tN.value = nrt.texture; p.uniforms.tD.value = nrt.depthTexture; comp.addPass(p);
  }
  comp.addPass(new UnrealBloomPass(new THREE.Vector2(rw, rh), s.bloom ?? .32, .55, 1.0));
  comp.addPass(new OutputPass());
  comp.addPass(new ShaderPass({
    uniforms: { tDiffuse: { value: null }, pix: { value: px > 1 ? 1 : 0 }, res: { value: new THREE.Vector2(rw, rh) } }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 vUv;uniform sampler2D tDiffuse;uniform float pix;uniform vec2 res;
    float b(vec2 p){p=mod(floor(p),4.);float i=p.x+p.y*4.;float v[16];v[0]=0.;v[1]=8.;v[2]=2.;v[3]=10.;v[4]=12.;v[5]=4.;v[6]=14.;v[7]=6.;v[8]=3.;v[9]=11.;v[10]=1.;v[11]=9.;v[12]=15.;v[13]=7.;v[14]=13.;v[15]=5.;for(int k=0;k<16;k++){if(float(k)==i)return v[k]/16.-.5;}return 0.;}
    void main(){vec4 c=texture2D(tDiffuse,vUv);float v=smoothstep(1.05,.35,length((vUv-.5)*vec2(1.15,1.)));c.rgb*=mix(.62,1.,v);
    float l=dot(c.rgb,vec3(.3,.6,.1));c.rgb=mix(vec3(l),c.rgb,1.12);c.rgb+=(1.-smoothstep(0.,.35,l))*vec3(-.004,.01,.014);
    if(pix>.5){c.rgb=floor(c.rgb*14.+.5+b(vUv*res)*.6)/14.;}
    gl_FragColor=c;}`
  }));
  comp.render();
}
// project named anchors so the screen design can sit on the right spots
window.anchors = Object.fromEntries(Object.entries(s.anchors || {}).map(([k, p]) => { const v = new THREE.Vector3(...p).project(cam); return [k, [Math.round((v.x + 1) / 2 * W), Math.round((1 - v.y) / 2 * H)]]; }));
window.done = true;
