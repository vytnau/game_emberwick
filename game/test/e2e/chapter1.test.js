// M5: chapter 1 played through in three browser windows, with sound, voice and Puff.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setup, join_, autoplay } from './helpers.js';

test('one helper and two keepers play chapter 1 to the map', { timeout: 600000 }, async () => {
  const env = await setup();
  try {
    const players = [];
    for (const char of ['helper', 'juno', 'milo']) {
      const page = await env.open();
      await join_(page, char);
      players.push({ char, page });
    }
    const puff = new Set();
    await autoplay(env, players, s => s.screen === 'map', { onLoop: s => puff.add(s.puff.vis) });
    for (const { page } of players) await page.waitForSelector('.screen.map');
    assert.ok(puff.has('hidden') && puff.has('out'), 'Puff hid and came out');

    const [helper, keeper] = await Promise.all(players.slice(0, 2).map(({ page }) => page.evaluate(() => ({ running: window.__game.audio.running, played: window.__game.audio.played, said: window.__game.voice.said }))));
    assert.ok(helper.running, 'sound is on');
    for (const sound of ['footprint', 'light', 'pop', 'giggle']) assert.ok(helper.played.includes(sound), `the helper heard ${sound}: ${helper.played}`);
    const lines = w => w.said.map(x => x.id);
    for (const id of ['c1.intro', 'c1.mitten', 'c1.wave', 'c1.puff', 'c1.exit']) assert.ok(lines(helper).includes(id), `line ${id} reached the helper: ${lines(helper)}`);
    assert.ok(lines(keeper).includes('c1.dark') && !lines(helper).includes('c1.dark'), 'keepers get their own line');
    assert.deepEqual(env.errors, []);
    assert.deepEqual(env.outside, [], 'the game talks only to its own server');
  } finally { await env.close(); }
});
