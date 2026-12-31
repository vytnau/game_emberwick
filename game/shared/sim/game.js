// All game rules as a pure function: next = step(state, inputs, dt).
import { canStand, SPAWN, radiusOf, speedOf, RADIUS, C5, C4 } from '../layout/rooms.js';
import { walk, findPath, nearestStandable } from './movement.js';
import { say, tickLines, skipLine, LINES } from './lines.js';
import { dist, present, helperOf, keepers, canHelp, face, emit, progress } from './util.js';
import { shuffle } from './rng.js';
import c1 from './chapters/c1.js';
import c2 from './chapters/c2.js';
import c3 from './chapters/c3.js';
import c4 from './chapters/c4.js';
import c5 from './chapters/c5.js';

export const CHARS = ['helper', 'juno', 'milo', 'ada', 'theo'];
export const CHAPTERS = [null, c1, c2, c3, c4, c5];
export const SPELLS = ['light', 'move', 'freeze'];
export const spellsKnown = ch => (ch >= 3 ? 3 : ch >= 2 ? 2 : 1);
export const stepId = s => `c${s.chapter}.${CHAPTERS[s.chapter].steps[s.step].id}`;
const sub = s => CHAPTERS[s.chapter].steps[s.step].id;

export function createGame({ seed = 1, finished = 0, names = {} } = {}) {
  return {
    seed, rng: seed >>> 0, tick: 0, screen: 'lobby', chapter: Math.min(5, finished + 1), finished, names: { ...names },
    step: 0, stepT: 0, players: [], nextId: 1, lines: { cur: null, queue: [], n: 0 }, events: [],
    lights: Math.min(5, finished), mitten: finished >= 1 && finished < 4, idle: 0, idleMarks: 0, idleLine: 0, glow: null, help: null,
    puff: { x: 0, z: 0, facing: 0, vis: 'hidden', hop: 0, wave: 0 }, ch: {},
  };
}

export const flags = s => (s.chapter === 2 ? { closed: s.ch.closed } : s.chapter === 3 ? { frozen: s.ch.frozen } : s.chapter === 5 ? { party: s.ch.party } : {});
export const standFor = (s, radius) => {
  const f = flags(s);
  return (x, z) => canStand(s.chapter, f, x, z, radius);
};

function spawn(s, p, index) {
  const stand = standFor(s, radiusOf(p.char));
  // a late player appears beside the others, so nobody is left behind
  const friend = present(s).find(o => o !== p && o.char === 'helper') || present(s).find(o => o !== p && o.spawned);
  let spot = SPAWN[s.chapter][index % SPAWN[s.chapter].length];
  if (friend && s.stepT > 6) spot = [friend.x + (index % 2 ? 0.8 : -0.8), friend.z + (index > 2 ? 0.8 : 0.3)];
  Object.assign(p, nearestStandable(spot[0], spot[1], stand), { vx: 0, vz: 0, dir: null, path: [], pending: null, holding: null, carry: false, anim: null, spawned: true, facing: 0 });
}

function enterStep(s, i) {
  s.step = i; s.stepT = 0; s.help = null; s.idle = 0; s.idleMarks = 0; s.glow = null;
  CHAPTERS[s.chapter].steps[i].enter?.(s);
}

export function startChapter(s, n) {
  s.chapter = n; s.screen = 'play'; s.stepT = 0;
  s.lines = { cur: null, queue: [], n: s.lines.n };
  s.puff = { x: 0, z: 0, facing: 0, vis: n === 1 ? 'hidden' : 'out', hop: 0, wave: 0 };
  s.lights = Math.max(s.lights, n - 1);
  if (n >= 2 && n <= 4) s.mitten = true;
  if (n === 1) s.mitten = false;
  CHAPTERS[n].init(s);
  s.players.forEach(p => (p.spawned = false));
  s.players.forEach((p, i) => spawn(s, p, i));
  if (n > 1) Object.assign(s.puff, nearestStandable(SPAWN[n][0][0] + 1.0, SPAWN[n][0][1] - 0.2, standFor(s, RADIUS.fogling)));
  enterStep(s, 0);
}

// used by tests and by a save that was made after the party started
export function jumpTo(s, id) {
  const [ch, name] = id.split('.');
  const n = +ch.slice(1);
  const index = CHAPTERS[n]?.steps.findIndex(x => x.id === name);
  if (index === undefined || index < 0) return;
  startChapter(s, n);
  for (let i = 0; i < index; i++) CHAPTERS[n].steps[i].skip?.(s);
  if (index > 0) {
    s.lines = { cur: null, queue: [], n: s.lines.n };
    if (n === 1 && index >= 2) s.mitten = true;
    if (n === 1 && index >= 6) { s.puff.vis = 'out'; s.lights = 1; }
    enterStep(s, index);
  }
}

export const items = s => (s.screen === 'play' ? CHAPTERS[s.chapter].items(s, sub(s)) : []);
const allowed = (s, p, item) => !item.skip?.(p) && (item.who === 'helper' ? canHelp(s, p) : item.who === 'keeper' ? p.char !== 'helper' : true);

function useItem(s, p, item) {
  face(p, item);
  if (item.at) face(p, item.at);
  CHAPTERS[s.chapter].use(s, p, item);
}

// what the big button would do right now: the most useful thing nearby
export function nearest(s, p) {
  return items(s)
    .filter(i => !i.spell && !i.party && allowed(s, p, i) && dist(p, i) <= Math.min(i.reach, 4))
    .sort((a, b) => dist(p, a) - dist(p, b))[0] || (items(s).some(i => i.id === 'ears') && canHelp(s, p) ? items(s).find(i => i.id === 'ears') : null);
}
export function buttonIcon(s, p) {
  if (s.screen !== 'play') return 'hand';
  return nearest(s, p)?.icon || CHAPTERS[s.chapter].idleIcon?.(s, sub(s)) || 'hand';
}

function act(s, p) {
  if (s.lines.cur) skipLine(s);
  const item = nearest(s, p);
  if (item) return useItem(s, p, item);
  if (CHAPTERS[s.chapter].act?.(s, p, sub(s))) return;
  p.anim = { k: 'wave', t: 1.2 };
  emit(s, 'wave', { id: p.id });
}

function cast(s, p, spell, target) {
  const item = items(s).find(i => i.id === target);
  const keeper = p.char !== 'helper';
  if (!item) {
    // at the party a spell anywhere is a toy
    if (keeper && s.chapter === 5 && s.ch.party) { p.anim = { k: 'cast', t: 0.6 }; emit(s, 'cast', { id: p.id, spell, target: 'air' }); }
    return;
  }
  if (item.spell) {
    if (!keeper) return;
    if (spell !== item.spell) return emit(s, 'wrongSpell', { spell: item.spell, only: p.id });
    p.anim = { k: 'cast', t: 0.6 }; face(p, item);
    emit(s, 'cast', { id: p.id, spell, target, x: item.x, y: item.y, z: item.z });
    return CHAPTERS[s.chapter].cast(s, p, item);
  }
  if (!allowed(s, p, item)) return;
  if (item.remote || dist(p, item) <= item.reach) return useItem(s, p, item);
  p.pending = item.id;
  p.path = findPath(p, item, standFor(s, radiusOf(p.char)));
}

function release(p) { p.holding = null; }

function apply(s, input) {
  if (input.t === 'pick') {
    const me = s.players.find(p => p.id === input.p);
    const taken = s.players.find(p => p.char === input.char && p !== me);
    if (!CHARS.includes(input.char)) return;
    if (taken?.connected) return emit(s, 'taken', { char: input.char, only: input.p });
    if (taken) s.players = s.players.filter(p => p !== taken);
    const name = input.name || s.names[input.char] || '';
    if (name) s.names[input.char] = name;
    if (me) { me.char = input.char; me.name = name; return; }
    const p = { id: input.p, char: input.char, name, connected: true };
    s.players.push(p);
    if (s.screen === 'lobby') {
      startChapter(s, s.chapter);
      if (s.finished >= 5) jumpTo(s, 'c5.s6');
    } else if (s.screen === 'play') spawn(s, p, s.players.length - 1);
    return;
  }
  if (input.t === 'ui' && input.do === 'newGame') {
    Object.assign(s, createGame({ seed: input.seed ?? s.seed + 1, names: s.names }), { events: s.events, tick: s.tick });
    return emit(s, 'reset');
  }
  const p = s.players.find(x => x.id === input.p);
  if (!p) return;
  if (input.t === 'leave') { p.connected = false; p.dir = null; p.path = []; p.pending = null; p.vx = p.vz = 0; release(p); return; }
  if (input.t === 'join') { p.connected = true; return; }
  // back to the main menu: the character is free again, the game stays as it is
  if (input.t === 'ui' && input.do === 'menu') { s.players = s.players.filter(x => x !== p); return; }
  if (input.t === 'ui') {
    if (input.do === 'skip') skipLine(s);
    if (input.do === 'go' && s.screen === 'map') startChapter(s, s.finished + 1);
    if (input.do === 'again' && s.screen === 'play' && s.chapter === 5 && s.ch.party) {
      Object.assign(s, createGame({ seed: input.seed ?? s.seed + 1, names: s.names }), { events: s.events, tick: s.tick });
      emit(s, 'reset');
    }
    return;
  }
  if (s.screen !== 'play') return;
  if (input.t === 'move') {
    p.dir = input.x || input.z ? { x: input.x, z: input.z } : null;
    if (p.dir) { p.pending = null; p.path = []; release(p); }
  } else if (input.t === 'walkTo') {
    p.pending = null; p.dir = null; release(p);
    p.path = findPath(p, input, standFor(s, radiusOf(p.char)));
  } else if (input.t === 'act') act(s, p);
  else if (input.t === 'cast') cast(s, p, input.spell, input.target);
}

function movePlayers(s, dt) {
  for (const p of present(s)) {
    const stand = standFor(s, radiusOf(p.char));
    // nobody can get stuck: somewhere impossible means back to the nearest safe spot at once
    if (!stand(p.x, p.z)) { Object.assign(p, nearestStandable(p.x, p.z, stand)); p.vx = p.vz = 0; p.path = []; }
    walk(p, speedOf(p.char), dt, stand);
    if (p.pending) {
      const item = items(s).find(i => i.id === p.pending);
      if (!item || !allowed(s, p, item)) p.pending = null;
      else if (dist(p, item) <= item.reach) { p.pending = null; p.path = []; useItem(s, p, item); }
      else if (!p.path.length) p.pending = null;
    }
    if (p.anim && (p.anim.t -= dt) <= 0) p.anim = null;
  }
}

function movePuff(s, dt) {
  const puff = s.puff;
  if (puff.wave > 0) puff.wave -= dt;
  if (puff.vis !== 'out' || (s.chapter === 1 && sub(s) === 's6')) return;
  const stand = standFor(s, RADIUS.fogling);
  let goal = null, keep = 0.15;
  const holding = s.chapter === 4 ? s.ch.holders.indexOf('puff') : -1;
  if (s.help?.going) goal = items(s).find(i => i.id === s.help.id) || null;
  else if (s.idle >= 20) goal = CHAPTERS[s.chapter].hint(s, sub(s));
  if (!goal && holding >= 0) goal = C4.wheels[holding].stand;
  if (!goal) {
    goal = helperOf(s) || keepers(s)[0] || null;
    keep = 1.15;
    if (s.chapter === 3 && goal && s.idle < 20) keep = 1.0;
  } else keep = 0.6;
  if (!goal || dist(puff, goal) <= keep) return;
  const k = (dist(puff, goal) - keep) / dist(puff, goal);
  const aim = nearestStandable(puff.x + (goal.x - puff.x) * k, puff.z + (goal.z - puff.z) * k, stand);
  const d = dist(puff, aim);
  if (d < 0.05) return;
  const step = Math.min(d, Math.max(2.4, d * 2) * dt);
  const nx = puff.x + ((aim.x - puff.x) / d) * step, nz = puff.z + ((aim.z - puff.z) / d) * step;
  puff.facing = Math.atan2(aim.x - puff.x, aim.z - puff.z);
  // over a gap or around a wall he simply hops across
  if (stand(nx, nz)) { puff.x = nx; puff.z = nz; } else { puff.x = aim.x; puff.z = aim.z; }
  puff.hop += dt;
}

// with no keeper, Puff does the keepers' work two seconds after the helper's part
function puffHelps(s, dt) {
  const chapter = CHAPTERS[s.chapter];
  const id = keepers(s).length ? null : chapter.need(s, sub(s));
  if (!id) { s.help = null; return; }
  if (s.help?.id !== id) s.help = { id, t: 2, going: false };
  s.help.t -= dt;
  if (s.help.t > 0) return;
  if (!s.help.going) { s.help.going = true; s.help.t = 0.8; return; }
  const item = items(s).find(i => i.id === id) || { id };
  emit(s, 'cast', { id: 'puff', spell: item.spell || 'move', target: id, x: item.x, y: item.y, z: item.z });
  s.help = null;
  chapter.cast(s, null, item);
}

// always show what to do next
function hints(s, dt) {
  s.idle += dt;
  const marks = Math.floor(s.idle / 20);
  const target = CHAPTERS[s.chapter].hint(s, sub(s));
  if (s.idle >= 40 && target) s.glow = { x: target.x, z: target.z };
  else s.glow = null;
  if (marks > s.idleMarks && target) {
    s.idleMarks = marks;
    s.puff.wave = 2;
    emit(s, 'hint', { x: target.x, z: target.z });
    if (!s.lines.cur) say(s, 'idle.' + (1 + (s.idleLine++ % 3)));
  }
}

export function step(prev, inputs = [], dt = 0.05) {
  const s = structuredClone(prev);
  s.events = [];
  for (const input of inputs) apply(s, input);
  if (s.screen !== 'play' || !present(s).length) return s;
  s.tick++;
  s.stepT += dt;
  const chapter = CHAPTERS[s.chapter];
  movePlayers(s, dt);
  chapter.tick(s, dt, sub(s));
  tickLines(s, dt);
  if (!(s.chapter === 5 && s.ch.party)) hints(s, dt);
  else s.glow = null;
  puffHelps(s, dt);
  movePuff(s, dt);
  if (chapter.steps[s.step].update(s, dt)) {
    if (s.step + 1 < chapter.steps.length) enterStep(s, s.step + 1);
    else {
      s.finished = s.chapter; s.screen = 'map'; s.lines = { cur: null, queue: [], n: s.lines.n };
      emit(s, 'chapterDone', { n: s.chapter });
    }
  }
  return s;
}

// the tower for the map: the Lamp room stays on top, the other four swap places every night
export function towerOrder(seed, chapter) {
  return [5, ...shuffle({ rng: (seed + chapter) >>> 0 }, [1, 2, 3, 4])];
}
