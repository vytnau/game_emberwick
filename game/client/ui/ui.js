// Decides which screen lies on top and keeps the version label on all of them.
import { h } from './dom.js';
import * as screens from './screens.js';
import { createHud } from './hud.js';
import { createBook } from './book.js';
import { rotate } from './icons.js';

/* global __VERSION__, __COMMIT__ */
export function createUi(root, actions) {
  const layer = h('div', { class: 'screens' }), overlay = h('div', { class: 'overlays' });
  const hud = createHud(actions);
  const book = createBook();
  const fog = h('div', { class: 'fog', 'aria-hidden': 'true' });
  const turn = h('div', { class: 'turn', 'aria-hidden': 'true' });
  turn.innerHTML = rotate;
  const version = h('div', { class: 'version' }, `v${__VERSION__} (${__COMMIT__})`);
  root.append(hud.root, book.root, layer, overlay, fog, turn, version);
  let key = '', overKey = '';

  // builds a screen again only when what it shows has changed
  function place(box, old, next, build) {
    if (old === next) return next;
    const focused = box.contains(document.activeElement) ? [...box.querySelectorAll('button,input')].indexOf(document.activeElement) : -1;
    box.replaceChildren(...(build ? [build()] : []));
    const all = box.querySelectorAll('button,input');
    const again = focused >= 0 ? all[focused] : box.querySelector('[data-first]');
    again?.focus({ preventScroll: true });
    return next;
  }

  return {
    hud,
    screens,
    screen(name, stateKey, build) { key = place(layer, key, name + stateKey, build); },
    overlay(name, stateKey, build) { overKey = place(overlay, overKey, name + stateKey, build); },
    playing(on) { hud.root.hidden = !on; if (!on) book.show(false); },
    book: on => book.show(on),
    // the fog rolls over the screen before a change of place and away after it
    fog: on => fog.classList.toggle('on', on),
  };
}
