// The big book opens: two pictures of Nell's story, drawn with the game's own figures.
import { THREE } from '../world/lib.js';
import { makeStudent } from '../world/people.js';
import { makeFogling } from '../world/fogling.js';
import { mitten } from '../rooms/common.js';
import { pose } from '../actors/pose.js';
import { t } from '../i18n.js';
import { h } from './dom.js';

function picture(renderer, build) {
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight('#ffffff', '#8a6a48', 1.5));
  const sun = new THREE.DirectionalLight('#fff2d8', 1.6);
  sun.position.set(2, 4, 5);
  scene.add(sun);
  build(scene);
  const camera = new THREE.PerspectiveCamera(30, 7 / 8, 0.1, 40);
  camera.position.set(0, 1.5, 5.4);
  camera.lookAt(0, 0.9, 0);
  scene.updateMatrixWorld();
  renderer.render(scene, camera);
  return renderer.domElement.toDataURL();
}

function draw() {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(560, 640);
  const nell = (scene, x, turn, anim) => {
    const f = makeStudent('nell');
    for (let i = 0; i < 20; i++) pose(f, { walking: anim === 'walk', phase: 1.3, anim: anim === 'walk' ? null : anim, animT: 1, t: 1, seed: 0 }, 0.1);
    f.group.position.x = x; f.group.rotation.y = turn;
    scene.add(f.group);
  };
  // Nell walks after a small fogling into the fog; Nell with only one green mitten
  const pages = [
    picture(renderer, scene => { nell(scene, -0.65, 1.1, 'walk'); const f = makeFogling('rose', { size: 0.6, tufts: 600 }); f.group.position.set(0.85, 0.1, -0.4); f.group.rotation.y = 0.9; scene.add(f.group); }),
    picture(renderer, scene => { nell(scene, -0.15, -0.2, 'wave'); const m = mitten(2.6); m.position.set(0.85, 1.05, 0.3); scene.add(m); }),
  ];
  renderer.dispose();
  renderer.forceContextLoss();
  return pages;
}

export function createBook() {
  const root = h('div', { class: 'book', hidden: true, role: 'img' });
  let drawn = false;
  return {
    root,
    show(on) {
      if (on && !drawn) { drawn = true; root.append(...draw().map(src => h('figure', {}, h('img', { src, alt: '' })))); }
      if (root.hidden === on) { root.hidden = !on; root.setAttribute('aria-label', t('ch3.title')); }
    },
  };
}
