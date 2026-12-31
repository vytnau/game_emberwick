// The full screens: loading, title, choosing a character, the tower map and the pause screen.
import { h } from './dom.js';
import { icon, flame } from './icons.js';
import { t } from '../i18n.js';
import { settings, change } from '../settings.js';
import { CHAPTERS } from './chapters.js';

const KEEPERS = ['juno', 'milo', 'ada', 'theo'];
// where each character stands in the picture of the choosing screen
const SPOTS = { helper: [300, 290, 300, 580], juno: [770, 290, 230, 560], milo: [1025, 280, 230, 570], ada: [1280, 290, 230, 560], theo: [1530, 260, 230, 590] };

// a 1920 x 1080 page that always fits the window whole
function page(name, picture, ...children) {
  return h('section', { class: 'screen ' + name },
    picture && h('img', { class: 'backdrop', src: picture, alt: '' }),
    h('div', { class: 'stage' }, picture && h('img', { class: 'art', src: picture, alt: '' }), ...children));
}
const languages = () => ['lt', 'en'].map(l => h('button', { type: 'button', class: 'lang', 'aria-pressed': String(settings.lang === l), lang: l, onclick: () => change('lang', l) }, l.toUpperCase()));

export const loading = () => h('section', { class: 'screen loading' }, h('div', { class: 'grow', html: flame(true) }));

export function title({ saved, onPlay, onSettings }) {
  return page('title', 'assets/title.jpg',
    h('div', { class: 'heading' }, h('h1', {}, t('ui.title')), h('p', {}, t('ui.tagline'))),
    h('div', { class: 'menu' },
      h('button', { type: 'button', class: 'play gold', 'data-first': true, onclick: onPlay, html: icon('play') }, h('span', {}, t(saved ? 'ui.continue' : 'ui.play'))),
      h('div', { class: 'row' }, ...languages(), h('button', { type: 'button', class: 'plate settings', onclick: onSettings }, t('ui.settings')))));
}

export function choose({ selected, name, taken, onSelect, onName, onStart }) {
  const free = c => !taken.includes(c);
  const keeper = selected && selected !== 'helper' ? selected : KEEPERS.find(free);
  const label = c => `${t('name.' + c)}${free(c) ? '' : ', ' + t('ui.taken')}`;
  const card = (cls, char, key) => h('button', { type: 'button', class: `card ${cls}`, 'aria-pressed': String(!!selected && (cls === 'helper' ? selected === 'helper' : selected !== 'helper')), disabled: !char || !free(char), onclick: () => onSelect(char) },
    h('strong', {}, t(key)), h('span', {}, t(!char || !free(char) ? 'ui.taken' : key + '.desc')));
  const spots = Object.entries(SPOTS).map(([c, [x, y, w, ht]]) => h('button', { type: 'button', class: `spot ${c}${selected === c ? ' on' : ''}${free(c) ? '' : ' gone'}`, style: `left:${x / 19.2}%;top:${y / 10.8}%;width:${w / 19.2}%;height:${ht / 10.8}%`, 'aria-label': label(c), 'aria-pressed': String(selected === c), disabled: !free(c), onclick: () => onSelect(c) },
    h('span', { class: 'tag' }, free(c) ? t('name.' + c) : t('ui.taken'))));
  const input = h('input', { id: 'name', type: 'text', maxlength: '12', autocomplete: 'off', value: name, placeholder: selected ? t('name.' + selected) : '', oninput: e => onName(e.target.value), onkeydown: e => { if (e.key === 'Enter') onStart(); } });
  return page('choose', 'assets/choose.jpg',
    h('h1', {}, t('ui.choose')), ...spots,
    card('helper', 'helper', 'ui.helper'), card('keeper', keeper, 'ui.keeper'),
    h('div', { class: 'name' }, h('label', { for: 'name' }, t('ui.name')), input),
    h('button', { type: 'button', class: 'start', disabled: !selected || !free(selected), onclick: onStart }, t('ui.start')));
}

export function map({ finished, tower, onGo }) {
  const next = Math.min(5, finished + 1), order = tower;
  const floors = order.map((n, i) => {
    const c = CHAPTERS[n], done = n <= finished;
    return h('div', { class: `floor${i === 0 ? ' top' : ''}${n === next ? ' next' : ''}${done || n === next ? '' : ' later'}`, style: `top:${(110 + i * 180) / 10.8}%` },
      h('img', { src: c.art, alt: t(`ch${n}.title`), style: `object-position:${c.crop}` }),
      done && h('span', { class: 'won', html: flame(true) }));
  });
  return page('map', null,
    h('h1', {}, t('ui.map')), h('div', { class: 'tower' }, ...floors),
    h('img', { class: 'preview', src: CHAPTERS[next].art, alt: '' }),
    h('h2', {}, t(`ch${next}.title`)), h('p', {}, t('ui.stop')),
    h('button', { type: 'button', class: 'go gold', 'data-first': true, onclick: onGo }, t('ui.go')));
}

export function pause({ ask, canRestart, onResume, onAsk, onNewGame, onMenu }) {
  const slider = (key, label) => h('label', { class: 'set' }, h('span', {}, t(label)), h('input', { type: 'range', min: '0', max: '1', step: '0.05', value: String(settings[key]), oninput: e => change(key, +e.target.value) }));
  const choice = (key, value, label) => h('button', { type: 'button', class: 'pick', 'aria-pressed': String(settings[key] === value), onclick: () => change(key, value) }, label);
  const body = ask
    ? [h('p', { class: 'ask' }, t('ui.newgame.ask')), h('div', { class: 'row' }, h('button', { type: 'button', class: 'gold wide', onclick: onNewGame }, t('ui.yes')), h('button', { type: 'button', class: 'plate wide', 'data-first': true, onclick: () => onAsk(false) }, t('ui.no')))]
    : [h('button', { type: 'button', class: 'gold wide', 'data-first': true, onclick: onResume }, t('ui.resume')),
      h('div', { class: 'set' }, h('span', {}, t('ui.language')), h('div', { class: 'row' }, ...languages())),
      slider('sound', 'ui.sound'), slider('music', 'ui.music'),
      h('div', { class: 'set' }, h('span', {}, t('ui.voice')), h('div', { class: 'row' }, choice('voice', true, t('ui.yes')), choice('voice', false, t('ui.no')))),
      h('div', { class: 'set' }, h('span', {}, t('ui.graphics')), h('div', { class: 'row' }, ...['auto', 'high', 'low'].map(q => choice('quality', q, t('ui.graphics.' + q))))),
      onMenu && h('button', { type: 'button', class: 'plate wide menu-back', onclick: onMenu }, t('ui.menu')),
      canRestart && h('button', { type: 'button', class: 'plate wide', onclick: () => onAsk(true) }, t('ui.newgame'))];
  return h('section', { class: 'screen pause', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('ui.pause') }, h('div', { class: 'panel' }, h('h1', {}, t('ui.pause')), ...body));
}
