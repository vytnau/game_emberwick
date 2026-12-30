// The rules that protect the fun (spec section 3), one test each.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, step, items, stepId, jumpTo } from '../../shared/sim/game.js';
import { view } from '../../shared/sim/view.js';
import { LINES } from '../../shared/sim/lines.js';
import { canStand, radiusOf } from '../../shared/layout/rooms.js';

function family(at, chars = ['helper', 'juno', 'milo']) {
  let s = createGame({ seed: 3 });
  chars.forEach((char, i) => { s = step(s, [{ p: i + 1, t: 'pick', char, name: '' }]); });
  jumpTo(s, at);
  return s;
}
// lets time pass and collects what happened
function wait(s, seconds, events = []) {
  for (let i = 0; i < seconds * 20; i++) { s = step(s, [], 0.05); events.push(...s.events); }
  return s;
}

test('nobody can lose: ten minutes of doing nothing changes nothing for the worse', () => {
  let s = family('c3.s2');
  s = wait(s, 600);
  assert.equal(stepId(s), 'c3.s2');
  assert.equal(s.players.length, 3);
  assert.ok(items(s).length > 0);
});

test('nobody can get stuck: a character somewhere impossible is safe again within a second', () => {
  let s = family('c2.s2');
  Object.assign(s.players[0], { x: 0, z: 0 }); // the middle of the stair well
  s = wait(s, 1);
  const p = s.players[0];
  assert.ok(canStand(2, { closed: s.ch.closed }, p.x, p.z, radiusOf(p.char)));
});

test('a wrong answer is funny and can be tried again', () => {
  let s = family('c2.s2');
  const wrong = s.ch.pieces.find(x => x.sign !== s.ch.right);
  s = step(s, [{ p: s.players[1].id, t: 'cast', spell: 'move', target: wrong.id }]);
  assert.ok(s.events.some(e => e.kind === 'wrong'));
  s = wait(s, 2);
  assert.equal(s.ch.pieces.find(x => x.id === wrong.id).st, 'hang');
  assert.equal(stepId(s), 'c2.s2');
});

test('the child never needs to read: her lines reach every screen, to be read aloud', () => {
  const s = family('c1.s1');
  const t = wait(s, 0.2);
  for (const p of t.players) assert.ok(view(t, p.id).actors.line, `${p.char} gets no line`);
  assert.ok(Object.values(LINES).every(line => line.speaker));
});

test('after 20 s Puff shows the way, after 40 s it glows, and again every 20 s', () => {
  let s = family('c3.s2');
  const events = [];
  s = wait(s, 19, events);
  assert.equal(events.filter(e => e.kind === 'hint').length, 0);
  assert.equal(s.glow, null);
  s = wait(s, 1.5, events);
  assert.equal(events.filter(e => e.kind === 'hint').length, 1);
  assert.ok(s.puff.wave > 0);
  assert.equal(s.glow, null);
  s = wait(s, 20.5, events);
  assert.ok(s.glow, 'no glow after 40 s');
  s = wait(s, 20.5, events);
  assert.equal(events.filter(e => e.kind === 'hint').length, 3);
  const said = events.filter(e => e.kind === 'line' && e.id.startsWith('idle.')).map(e => e.id);
  assert.deepEqual(said.slice(0, 3), ['idle.1', 'idle.2', 'idle.3']);
});

test('cooperation without pushing: a player who waits costs the others nothing', () => {
  let s = family('c4.s2');
  s = step(s, [{ p: s.players[1].id, t: 'act' }]);
  s = wait(s, 120);
  assert.equal(stepId(s), 'c4.s2');
});
