import test from 'node:test';
import assert from 'node:assert/strict';
import { play, onFloor, SETUPS } from './robot.js';

const SEEDS = 50;

for (const [name, chars] of Object.entries(SETUPS)) {
  test(`${name}: robots finish the whole game with ${SEEDS} seeds and never leave the floor`, () => {
    for (let seed = 1; seed <= SEEDS; seed++) {
      let problem = null, where = '';
      const r = play({ chars, seed, check: s => { problem ||= onFloor(s); where = s.chapter + ':' + s.step; } });
      assert.equal(problem, null, `seed ${seed}: ${problem}`);
      assert.ok(r.party, `seed ${seed}: stuck in chapter ${where} after ${Math.round(r.time)} s`);
      assert.equal(r.s.lights, 5);
      assert.equal(r.s.finished, 5);
    }
  });
}

for (const [name, chars] of Object.entries(SETUPS)) {
  test(`${name}: two minutes of wrong answers, then the right ones, still finishes`, () => {
    for (let seed = 1; seed <= 5; seed++) {
      let problem = null;
      const r = play({ chars, seed, wrongFor: 120, check: s => (problem ||= onFloor(s)) });
      assert.equal(problem, null);
      assert.ok(r.party, `seed ${seed}: stuck in chapter ${r.s.chapter} step ${r.s.step}`);
    }
  });
}

test('the wrong-answer robot really does give wrong answers', () => {
  const r = play({ chars: SETUPS['1+2'], seed: 3, wrongFor: 600, maxSeconds: 600 });
  assert.ok(r.kinds.wrongSpell > 0, 'wrong spells');
  assert.ok(!r.party);
});

for (const [step, kind] of [['c2.s2', 'wrong'], ['c4.s3', 'wrong'], ['c3.s2', 'wrongSpell'], ['c1.s3', 'wrongSpell']]) {
  test(`two minutes of wrong answers in the puzzle at ${step}, then the right ones, still finishes`, () => {
    for (const name of ['1+1', '1+2', '0+2']) {
      let wrong = 0;
      const r = play({ chars: SETUPS[name], seed: 7, wrongFor: 120, start: { step }, check: s => (wrong += s.events.filter(e => e.kind === kind).length) });
      assert.ok(wrong >= 5, `${name}: only ${wrong} wrong answers`);
      assert.ok(r.party, `${name}: stuck in chapter ${r.s.chapter} step ${r.s.step}`);
    }
  });
}
