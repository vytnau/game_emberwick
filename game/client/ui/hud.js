// What lies over the room while playing: chapter name, little lights, name labels, speech bar, button and spells.
import { h, set, toggle } from './dom.js';
import { icon, flame, mitten, spell, portrait, sign } from './icons.js';
import { SIGN } from '../rooms/common.js';
import { t } from '../i18n.js';
import { LINES } from '../../shared/sim/lines.js';
import { CHARACTERS } from '../world/people.js';

const SPELLS = ['light', 'move', 'freeze'];
const LINE_SHOWN = 8, LABEL_IDLE = 8;

export function createHud({ onAct, onSpell, onPause, onReplay, onLine, onSkip, onAgain }) {
  const chapter = h('h1', { class: 'chapter' });
  const flames = [0, 1, 2, 3, 4].map(() => h('span', { class: 'slot', html: flame(false) }));
  const glove = h('span', { class: 'mitten', html: mitten() });
  const lights = h('div', { class: 'lights', role: 'img' }, ...flames);
  const gear = h('button', { type: 'button', class: 'gear', onclick: onPause, html: icon('gear') });
  const labels = h('div', { class: 'labels' });
  const face = h('span', { class: 'who' });
  const words = h('p', {});
  const replay = h('button', { type: 'button', class: 'speaker', onclick: () => onReplay(shown), html: icon('speaker') });
  const bar = h('div', { class: 'speech off', onclick: e => { if (!e.target.closest('button')) onSkip(); } }, face, words, replay);
  const aloud = h('div', { class: 'aloud off' }, h('span', { html: icon('speaker') }), h('b', {}));
  const button = h('button', { type: 'button', class: 'big', onclick: onAct, html: icon('hand') });
  const spells = SPELLS.map((name, i) => h('button', { type: 'button', class: 'spell', onclick: () => onSpell(name) }, h('span', { class: 'ring' }), h('span', { class: 'name' }, h('kbd', {}, String(i + 1)), h('b', {}))));
  const wheel = h('div', { class: 'spells' }, ...spells);
  const again = h('button', { type: 'button', class: 'again gold off', onclick: onAgain });
  const away = h('div', { class: 'note away off', role: 'status' });
  const hint = h('div', { class: 'note hint off' });
  const bubble = h('div', { class: 'bubble off', role: 'img' });
  let bubbleSign = '';
  const root = h('div', { class: 'hud' }, labels, bubble, chapter, lights, glove, gear, away, hint, aloud, bar, button, wheel, again);

  let shown = null, shownAt = 0, newest = 0, chapterNow = 0, chapterAt = 0, lit = -1, iconNow = 'hand', spellKey = '';
  const tags = new Map(), still = new Map();

  // Lines come with the state and as events; each is taken once. Returns its key if it is for this player.
  function hear(line, me, players, time) {
    const info = LINES[line.id];
    if (!info || (info.shownTo === 'keeper' && me.char === 'helper' && players.length > 1)) return '';
    const key = `${line.id}#${line.n}`;
    if (line.n > newest) {
      newest = line.n; shown = line.id; shownAt = time;
      face.innerHTML = portrait(info.speaker);
      onLine(line.id);
    }
    return key;
  }

  function update(m) {
    const { view, me, time, lang } = m;
    const helper = me.char === 'helper';
    root.dataset.role = helper ? 'helper' : 'keeper';

    if (chapterNow !== view.ch) { chapterNow = view.ch; chapterAt = time; }
    set(chapter, t(`ch${view.ch}.title`));
    toggle(chapter, 'faded', time - chapterAt > 6);

    if (lit !== view.lights.n) {
      flames.forEach((f, i) => {
        f.innerHTML = flame(i < view.lights.n);
        toggle(f, 'arrive', lit >= 0 && i >= lit && i < view.lights.n);
      });
      lit = view.lights.n;
    }
    lights.setAttribute('aria-label', `${view.lights.n}/5`);
    toggle(glove, 'off', !view.lights.mitten);
    gear.setAttribute('aria-label', t('ui.settings'));

    // the line for this player
    const line = view.actors.line;
    const key = line ? hear(line, me, view.players, time) : '';
    const hasHelper = view.players.some(p => p.char === 'helper' && p.connected);
    const talking = shown && (key ? true : time - shownAt < LINE_SHOWN);
    toggle(bar, 'off', !talking);
    if (talking) set(words, t(shown));
    replay.setAttribute('aria-label', t('ui.voice'));
    // a line for the little helper: the grown-up is asked to read it aloud
    const readAloud = talking && !helper && hasHelper && LINES[shown].shownTo === 'helper';
    toggle(aloud, 'off', !readAloud);
    set(aloud.lastChild, t('ui.voice'));

    button.hidden = !helper;
    wheel.hidden = helper;
    if (helper) {
      if (iconNow !== view.actors.icon) { iconNow = view.actors.icon; button.innerHTML = icon(iconNow) ?? icon('hand'); }
      button.setAttribute('aria-label', t('hint.button'));
    } else {
      const k = `${view.actors.spells}|${m.spell}|${lang}`;
      if (k !== spellKey) {
        spellKey = k;
        spells.forEach((b, i) => {
          const name = SPELLS[i], learned = i < view.actors.spells, on = learned && m.spell === name;
          b.firstChild.innerHTML = spell(name, learned, on);
          b.className = `spell${on ? ' on' : ''}${learned ? '' : ' unlearned'}`;
          b.disabled = !learned;
          b.setAttribute('aria-pressed', String(on));
          b.setAttribute('aria-label', t('spell.' + name));
          set(b.lastChild.lastChild, t('spell.' + name));
        });
      }
    }
    spells.forEach((b, i) => toggle(b, 'jump', m.nudge === SPELLS[i]));

    toggle(again, 'off', !view.objects?.party);
    set(again, t('ui.again'));
    const gone = view.players.filter(p => !p.connected && p.char);
    toggle(away, 'off', !gone.length);
    if (gone.length) set(away, t('ui.away', { name: gone.map(p => p.name || t('name.' + p.char)).join(', ') }));
    const teach = view.step === 'c1.s1' || view.step === 'c1.s2';
    toggle(hint, 'off', !teach);
    if (teach) set(hint, `${t('hint.move')} · ${t(helper ? 'hint.button' : 'hint.spell')}`);
    drawLabels(m);
    // the picture Puff shows: only the little helper gets it
    toggle(bubble, 'off', !m.bubble);
    if (m.bubble) {
      if (bubbleSign !== m.bubble.sign) { bubbleSign = m.bubble.sign; bubble.innerHTML = sign(bubbleSign, SIGN[bubbleSign]); }
      bubble.setAttribute('aria-label', t('sign.' + bubbleSign));
      const p = m.project(m.bubble.x, 1.7, m.bubble.z);
      if (p) bubble.style.transform = `translate(${Math.round(p.x)}px, ${Math.round(p.y)}px) translate(-50%, -100%)`;
    }
  }

  // names above the heads; they hide when somebody has stood still for a while
  function drawLabels({ tags: list, project, time }) {
    const seen = new Set();
    for (const item of list) {
      seen.add(item.id);
      let tag = tags.get(item.id);
      if (!tag) { tag = h('span', { class: 'tag' }); labels.append(tag); tags.set(item.id, tag); still.set(item.id, { x: item.x, z: item.z, at: time }); }
      const s = still.get(item.id);
      if (Math.hypot(item.x - s.x, item.z - s.z) > 0.05) { s.x = item.x; s.z = item.z; s.at = time; }
      set(tag, item.name);
      tag.style.borderColor = item.color;
      const p = project(item.x, item.y, item.z);
      if (p) tag.style.transform = `translate(${Math.round(p.x)}px, ${Math.round(p.y)}px) translate(-50%, -100%)`;
      toggle(tag, 'off', !p || time - s.at > LABEL_IDLE);
    }
    for (const [id, tag] of tags) if (!seen.has(id)) { tag.remove(); tags.delete(id); still.delete(id); }
  }

  return {
    root,
    update,
    hear,
    color: char => CHARACTERS[char].label,
    reset() { shown = null; newest = 0; chapterNow = 0; lit = -1; spellKey = ''; },
    get line() { return shown; },
  };
}
