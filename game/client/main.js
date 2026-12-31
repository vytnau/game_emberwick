// The browser game: it draws what the server says and sends what the player does.
import { connect } from './net.js';
import { createWorld } from './world/world.js';
import { createFrameLimit } from './world/budget.js';
import { createPredictor, createSmoother } from './predict.js';
import { createInput } from './input.js';
import { createUi } from './ui/ui.js';
import { settings, change, onSetting } from './settings.js';
import { t } from './i18n.js';
import { createAudio } from './audio/audio.js';
import { createVoice } from './voice.js';

const viewBox = document.getElementById('view');
const world = createWorld(viewBox);
const predictor = createPredictor(), smoother = createSmoother();
const audio = createAudio(), voice = createVoice(audio);
// browsers allow sound only after the first touch or key
for (const type of ['pointerdown', 'keydown']) addEventListener(type, () => audio.start(), { capture: true });
const state = {};
let welcome = null, online = false, me = null, last = performance.now(), dir = null;
// what only this screen knows
const local = { stage: 'title', picked: null, name: settings.name, paused: false, ask: false, spell: 'light', nudge: null, nudgeUntil: 0, pressedStart: false };
const listeners = [];

const net = connect({
  onWelcome: w => {
    welcome = w; me = w.id;
    voice.setFiles(w.voice);
    for (const k of Object.keys(state)) delete state[k];
    predictor.reset(); ui.hud.reset();
    // a lost connection brings the same character back
    if (!w.char && local.pressedStart && settings.char) send({ t: 'pick', char: settings.char, name: settings.name });
    if (w.char) { local.stage = 'game'; local.pressedStart = true; }
  },
  onState: s => {
    Object.assign(state, s);
    if (s.players) smoother.push(state.players, performance.now() / 1000);
  },
  onEvent: e => { handle(e); listeners.forEach(f => f(e)); },
  onOpenChange: open => { online = open; },
});
const send = message => net.send(message);
const own = () => state.players?.find(p => p.id === me);

// what each thing that happens sounds like
const SOUND = { footprint: 'footprint', giggle: 'giggle', lantern: 'correct', found: 'pop', light: 'pop', right: 'correct', wrong: 'boing', wrongSpell: 'boing', glide: 'whoosh', bubble: 'tap', yawn: 'yawn', freeze: 'freeze', drum: 'drum', bell: 'bell', wheel: 'move', nell: 'pop', pickup: 'pickup', press: 'tap', candles: 'whoosh', place: 'correct', blow: 'whoosh', dance: 'tap', wave: 'tap', hint: 'puff', chapterDone: 'pop', wake: 'wake', party: 'pop' };
function sound(e) {
  if (e.kind === 'sing') return audio.play(e.note === undefined ? 'puff' : 'hum', e);
  if (e.kind === 'cast') return audio.play(e.target === 'air' && e.spell === 'light' ? 'firework' : e.spell, e);
  if (SOUND[e.kind]) audio.play(SOUND[e.kind], e);
}

function handle(e) {
  sound(e);
  world.event(e, state);
  if (e.kind === 'line' && own() && local.stage === 'game') ui.hud.hear(e, own(), state.players, performance.now() / 1000);
  if (e.kind === 'wrongSpell') { local.spell = e.spell; local.nudge = e.spell; local.nudgeUntil = performance.now() / 1000 + 1; }
  if (e.kind === 'reset') { local.stage = 'title'; local.pressedStart = false; local.picked = null; local.paused = false; ui.hud.reset(); }
  if (e.kind === 'taken') { local.stage = 'choose'; local.pressedStart = false; local.picked = null; }
}

const playing = () => local.stage === 'game' && !local.paused && state.screen === 'play' && !!own();

// ---- what the player can do ----
const items = () => state.objects?.items || [];
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const spells = () => ['light', 'move', 'freeze'].slice(0, state.actors?.spells || 1);

function selectSpell(name) {
  if (!spells().includes(name)) return;
  local.spell = name;
  // at the party a chosen spell goes straight into the air, as a toy
  if (playing() && state.objects?.party && own().char !== 'helper') send({ t: 'cast', spell: name, target: 'air' });
}
function actButton() {
  const p = own();
  if (!playing() || !p) return;
  if (p.char !== 'helper') { // the chosen spell on the nearest thing that wants a spell
    const wanting = items().filter(i => i.spell).sort((a, b) => (a.spell !== local.spell) - (b.spell !== local.spell) || distance(a, p) - distance(b, p));
    if (wanting.length) return send({ t: 'cast', spell: local.spell, target: wanting[0].id });
  }
  send({ t: 'act' });
}
function tap(x, y) {
  if (!playing()) return;
  const p = own();
  let best = null, bestD = Infinity;
  // what this player cannot use is just floor
  const helps = p.char === 'helper' || !state.players.some(o => o.char === 'helper' && o.connected);
  const usable = i => (i.spell ? p.char !== 'helper' : i.who === 'helper' ? helps : i.who === 'keeper' ? p.char !== 'helper' : true);
  for (const item of items().filter(usable)) {
    const at = world.project(item.x, item.y, item.z), edge = world.project(item.x, item.y + item.pick, item.z);
    if (!at) continue;
    const reach = Math.max(36, Math.abs(edge.y - at.y)), d = Math.hypot(at.x - x, at.y - y);
    if (d <= reach && d < bestD) { best = item; bestD = d; }
  }
  if (best) return send({ t: 'cast', spell: p.char === 'helper' ? null : local.spell, target: best.id });
  const floor = world.floorAt(x, y);
  if (!floor) return;
  send({ t: 'walkTo', x: Math.max(-20, Math.min(20, floor.x)), z: Math.max(-20, Math.min(20, floor.z)) });
  predictor.walkTo(floor, state, p.char);
}

function setPaused(on) {
  if (local.paused === on) return;
  input.stop();
  local.paused = on; local.ask = false;
}

function toMenu() {
  send({ t: 'ui', do: 'menu' });
  setPaused(false);
  local.stage = 'title'; local.pressedStart = false; local.picked = null;
  ui.hud.reset();
}

const input = createInput(viewBox, {
  active: playing,
  onWalk: (sx, sy) => {
    dir = sx || sy ? world.direction(sx, sy) : null;
    send({ t: 'move', x: dir ? Math.max(-1, Math.min(1, dir.x)) : 0, z: dir ? Math.max(-1, Math.min(1, dir.z)) : 0 });
  },
  onTap: tap,
  onAct: actButton,
  onSpell: i => selectSpell(['light', 'move', 'freeze'][i]),
  onPause: () => { if (local.stage === 'game' || local.paused) setPaused(!local.paused); },
});

const ui = createUi(document.getElementById('ui'), {
  onAct: actButton,
  onSpell: selectSpell,
  onPause: () => setPaused(true),
  onReplay: id => id && voice.say(id),
  onLine: id => voice.say(id),
  onSkip: () => send({ t: 'ui', do: 'skip' }),
  onAgain: () => send({ t: 'ui', do: 'again' }),
});

function start() {
  const char = local.picked;
  if (!char) return;
  const name = local.name.trim();
  change('char', char); change('name', name);
  local.pressedStart = true; local.stage = 'game';
  send({ t: 'pick', char, name });
}

// Never a hard cut: the fog covers the old place, then clears from the new one (0.8 s together).
let shownPlace = 'loading', fogUntil = 0;
function foggy(time) {
  const now = !(welcome && state.screen) ? 'loading' : local.stage !== 'game' ? local.stage : state.screen === 'map' ? 'map' : 'c' + state.ch;
  if (now === shownPlace || shownPlace === 'loading') {
    if (fogUntil) { fogUntil = 0; ui.fog(false); }
    shownPlace = now;
    return true;
  }
  if (!fogUntil) { fogUntil = time + 0.4; ui.fog(true); }
  if (time < fogUntil) return false;
  shownPlace = now; fogUntil = 0;
  requestAnimationFrame(() => ui.fog(false));
  return true;
}

// ---- which screen is shown ----
function screens(now) {
  const s = ui.screens, lang = settings.lang;
  const ready = welcome && state.screen;
  if (!ready) { ui.screen('loading', '', s.loading); ui.playing(false); return; }

  if (local.stage === 'title') {
    const saved = welcome.hasSave || state.screen !== 'lobby'; // a game under way can be continued too
    ui.screen('title', lang + saved, () => s.title({ saved, onPlay: () => { local.stage = 'choose'; }, onSettings: () => setPaused(true) }));
  } else if (local.stage === 'choose') {
    const taken = state.players.filter(p => p.connected && p.char && p.id !== me).map(p => p.char);
    if (local.picked && taken.includes(local.picked)) local.picked = null;
    ui.screen('choose', [lang, taken, local.picked].join('|'), () => s.choose({
      selected: local.picked, name: local.name, taken,
      onSelect: c => { local.picked = c; },
      onName: v => { local.name = v; },
      onStart: start,
    }));
  } else if (state.screen === 'map') {
    ui.screen('map', [lang, state.finished, state.tower].join('|'), () => s.map({ finished: state.finished, tower: state.tower, onGo: () => send({ t: 'ui', do: 'go' }) }));
  } else if (state.screen === 'play' && own()) {
    ui.screen('none', '', null);
  } else ui.screen('loading', '', s.loading);

  ui.playing(local.stage === 'game' && state.screen === 'play' && !!own());

  if (local.paused) {
    ui.overlay('pause', [lang, local.stage, local.ask, settings.voice, settings.quality].join('|'), () => s.pause({
      ask: local.ask, canRestart: welcome.hasSave || state.screen !== 'lobby',
      onMenu: local.stage === 'game' && toMenu,
      onResume: () => setPaused(false),
      onAsk: ask => { local.ask = ask; },
      onNewGame: () => { send({ t: 'ui', do: 'newGame' }); setPaused(false); welcome.hasSave = false; },
    }));
  } else if (!online) {
    ui.overlay('lost', lang, () => {
      const el = document.createElement('section');
      el.className = 'screen lost'; el.setAttribute('role', 'status'); el.textContent = t('ui.reconnecting');
      return el;
    });
  } else ui.overlay('none', '', null);
}

function tags(body) {
  const others = world.room?.labels?.(who => t('name.' + who)) || [];
  return others.concat(state.players.filter(p => p.char && p.connected).map(p => {
    const figure = world.actors.at(p.id), at = p.id === me && body ? body : figure || p;
    return { id: p.id, name: p.name || t('name.' + p.char), color: ui.hud.color(p.char), x: at.x, z: at.z, y: figure?.figure.height ?? 2 };
  }));
}

const due = createFrameLimit(60);
function frame(now) {
  requestAnimationFrame(frame);
  if (!due(now)) return;
  const dt = Math.min(0.1, (now - last) / 1000), time = now / 1000;
  last = now;
  if (!foggy(time)) return;
  screens(time);
  const inRoom = local.stage === 'game' && state.screen === 'play' && !!own();
  if (inRoom && world.key !== 'c' + state.ch) { world.view.newChapter(state.ch); predictor.reset(); }
  world.show(inRoom ? 'c' + state.ch : null);
  viewBox.hidden = !inRoom;
  if (!inRoom) {
    audio.setMusic(0, false); audio.humming(false); audio.moth(0, 0);
    ui.book(false);
    return;
  }
  const mine = own(), body = predictor.step(mine, state, local.paused ? null : dir, dt);
  world.frame({ players: state.players, puffState: state.actors.puff, chapter: state.ch, objects: state.objects, step: state.step, glow: state.actors.glow, stepT: state.stepT, onStep: (p, height) => audio.play('step', { surface: state.ch === 5 ? 'stone' : height < 0 ? 'ice' : 'wood', volume: p.id === me ? 1 : 0.4 }), where: p => (p.id === me ? body : smoother.at(p, time)) }, body, dt, time);
  if (local.nudge && time > local.nudgeUntil) local.nudge = null;
  if (!spells().includes(local.spell)) local.spell = 'light';
  ui.hud.update({ view: state, me: mine, time, lang: settings.lang, spell: local.spell, nudge: local.nudge, tags: tags(body), project: world.project,
    bubble: state.objects?.bubble && world.actors.puff ? { sign: state.objects.bubble, x: world.actors.puff.x, z: world.actors.puff.z } : null });
  ui.book(state.ch === 3 && !!state.objects?.open);
  ambience(body);
  world.view.watch(dt);
}

// music, the humming behind the door and the rustle of the nearest paper moth
function ambience(body) {
  const o = state.objects || {};
  // the Lamp wakes into one second of quiet
  audio.setMusic(state.step === 'c5.s5' && state.stepT < 1 ? 0 : state.ch, !!o.party);
  audio.humming(state.ch === 4 && o.nell === 'hidden');
  const near = (o.moths || []).map(m => ({ m, d: distance(m, body) })).sort((a, b) => a.d - b.d)[0];
  if (!near || local.paused) return audio.moth(0, 0);
  const at = world.project(near.m.x, 1, near.m.z);
  audio.moth(Math.max(0, 1 - near.d / 7), at ? (at.x / world.size[0]) * 2 - 1 : 0);
}
requestAnimationFrame(frame);
addEventListener('resize', () => world.resize(innerWidth, innerHeight));
onSetting((key, value) => { if (key === 'quality') world.setQuality(value); });
if (settings.quality !== 'auto') world.setQuality(settings.quality);

globalThis.__emberwickTest?.({ state, send, world, local, audio, voice, me: () => me, onEvent: f => listeners.push(f) });
