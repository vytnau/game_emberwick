// Robot players that finish the game by looking at the true state, like a family that knows the answers.
import { createGame, step, items, stepId, standFor, jumpTo } from '../../shared/sim/game.js';
import { canStand, radiusOf, C1, C2, C3, C4, C5, polar } from '../../shared/layout/rooms.js';

export const SETUPS = {
  '1 helper': ['helper'], '1 keeper': ['juno'], '1+1': ['helper', 'juno'], '1+2': ['helper', 'juno', 'milo'], '0+2': ['juno', 'milo'],
};
const d = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

export function newRobots(chars) {
  return chars.map((char, i) => ({ p: i + 1, char, goal: null, wait: 0, n: 0 }));
}

// wrong: give only wrong answers
export function think(s, bot, bots, wrong) {
  const me = s.players.find(p => p.id === bot.p);
  if (!me) return [{ p: bot.p, t: 'pick', char: bot.char, name: '' }];
  if (s.screen === 'map') return [{ p: bot.p, t: 'ui', do: 'go' }];
  if (bot.wait > 0) { bot.wait--; return []; }
  const id = stepId(s), c = s.ch;
  const helper = bots.find(b => b.char === 'helper');
  const isHelper = bot.char === 'helper';
  const doesHelp = isHelper || (!helper && bot === bots[0]);
  const keeperBots = bots.filter(b => b.char !== 'helper');
  const out = [];
  const go = (x, z) => {
    const key = `${id}:${x.toFixed(2)},${z.toFixed(2)}`;
    if (bot.goal !== key || (!me.path.length && d(me, { x, z }) > 0.3 && s.tick % 20 === 0)) { bot.goal = key; out.push({ p: bot.p, t: 'walkTo', x, z }); }
  };
  const press = () => { out.push({ p: bot.p, t: 'act' }); bot.wait = 8; };
  const click = (target, spell = null) => { out.push({ p: bot.p, t: 'cast', target, spell }); bot.wait = 15; };
  const nearThen = (pt, r, fn) => (d(me, pt) <= r ? fn() : go(pt.x, pt.z));
  const item = name => items(s).find(i => i.id === name);

  if (id === 'c1.s2' && doesHelp) nearThen(C1.mitten, 1.7, press);
  if (id === 'c1.s3') {
    if (doesHelp && c.next < 7) { const [x, z] = C1.prints[c.next]; go(x, z); }
    if (!isHelper && bot === keeperBots[0]) {
      const i = C1.lanterns.findIndex((l, k) => l.print === c.next && !c.lit[k]);
      if (i >= 0 && item('lantern' + i)) click('lantern' + i, wrong ? 'move' : 'light');
    }
  }
  if (id === 'c1.s4' && doesHelp) go(C1.trunkSpot.x, C1.trunkSpot.z);
  if (id === 'c1.s5' && doesHelp) isHelper ? press() : click('ears');
  if (id === 'c1.s7' && bot === bots[0]) go(C1.hatch.x, C1.hatch.z);

  if (/^c2\.s[2-5]$/.test(id)) {
    if (c.closed[c.gap]) { if (bot === bots[0]) { const p = polar(5.4, C2.gaps[c.gap][0] - 8); go(p.x, p.z); } }
    else {
      if (isHelper && !c.pressed) press();
      if (!isHelper && bot === keeperBots[0] && c.pieces.every(p => p.st === 'hang')) {
        const piece = c.pieces.find(p => (wrong ? p.sign !== c.right : p.sign === c.right));
        if (piece) click(piece.id, 'move');
      }
    }
  }
  if (id === 'c2.s6' && doesHelp) nearThen(C2.peach, 1.4, () => (isHelper ? press() : click('peach')));
  if (id === 'c2.s7' && bot === bots[0]) go(C2.door.x, C2.door.z);

  if (id === 'c3.s2') {
    if (doesHelp) {
      const left = c.moths.filter(m => !m.caught).map(m => ({ id: m.id, ...polar(C3.mothR, m.ang) }));
      if (left.length) { const m = left.sort((a, b) => d(me, a) - d(me, b))[0]; nearThen(m, 0.85, () => (isHelper ? press() : click(m.id))); }
    }
    if (!isHelper && bot === keeperBots.at(-1) && item('stone') && !(doesHelp && c.moths.some(m => !m.caught))) click('stone', wrong ? 'light' : 'freeze');
    else if (!isHelper && bot === keeperBots.at(-1) && item('stone') && bot.n++ % 40 === 0) click('stone', wrong ? 'light' : 'freeze');
  }
  if (id === 'c3.s3' && bot === bots[0]) nearThen(C3.book, 1.1, () => (isHelper ? press() : click('book')));
  if (id === 'c3.s5' && bot === bots[0]) go(C3.exit.x, C3.exit.z);

  if (/^c4\.s[2-5]$/.test(id)) {
    const slot = keeperBots.indexOf(bot);
    if (!isHelper && slot >= 0 && slot < 2 && me.holding === null && item('wheel' + slot)) click('wheel' + slot);
    if (doesHelp && c.phase === 'listen') {
      const want = wrong ? (c.tune[c.idx] + 1) % 4 : c.tune[c.idx];
      if (isHelper) nearThen(C4.pads[want], 0.3, press); else click('bell' + want);
    }
  }
  if (id === 'c4.s7' && bot === bots[0]) go(C4.doorway.x, C4.doorway.z);

  if (id === 'c5.s1' && bot === bots[0]) go(C5.ivo.x + 1, C5.ivo.z + 0.8);
  if (id === 'c5.s3') {
    if (!isHelper && bot === keeperBots[0]) {
      if (!me.carry) { if (item('basket') && !c.holders.includes('light')) nearThen(C5.basket, 1.1, () => click('basket')); }
      else { const i = c.holders.indexOf('empty'); if (i >= 0) click('holder' + i); bot.wait = 20; }
    }
    if (doesHelp) {
      const i = c.holders.indexOf('light');
      if (i >= 0) { const h = C5.holders[i]; const spot = { x: h.x * 1.45, z: h.z * 1.45 }; d(me, h) <= 1.35 ? (isHelper ? press() : click('holder' + i)) : go(spot.x, spot.z); }
    }
  }
  if (id === 'c5.s4' && !c.pressed.includes(bot.p)) {
    const k = bots.indexOf(bot), spot = { x: -1.2 + k * 0.8, z: 2.5 };
    d(me, { x: 0, z: 0 }) <= 3.1 ? (isHelper ? press() : click('lamp')) : go(spot.x, spot.z);
  }
  return out;
}

// Plays until the party. Returns what happened; `check` runs after every tick.
export function play({ chars, seed, wrongFor = 0, dt = 0.1, maxSeconds = 1500, check, start }) {
  let s = createGame({ seed });
  const bots = newRobots(chars), lines = new Set(), kinds = {};
  let time = 0;
  while (time < maxSeconds && !(s.screen === 'play' && s.chapter === 5 && s.ch.party)) {
    const inputs = bots.flatMap(b => think(s, b, bots, time < wrongFor));
    s = step(s, inputs, dt);
    if (start && s.screen === 'play' && !start.done) { jumpTo(s, start.step); start = { ...start, done: true }; }
    for (const e of s.events) { kinds[e.kind] = (kinds[e.kind] || 0) + 1; if (e.kind === 'line') lines.add(e.id); }
    if (check && s.screen === 'play') check(s, time);
    time += dt;
  }
  return { s, time, lines, kinds, party: s.chapter === 5 && !!s.ch.party };
}

export const onFloor = s => {
  for (const p of s.players) {
    if (!p.connected) continue;
    if (!standFor(s, radiusOf(p.char))(p.x, p.z)) return `${p.char} left the floor at ${p.x.toFixed(2)},${p.z.toFixed(2)} in ${stepId(s)}`;
  }
  return null;
};
