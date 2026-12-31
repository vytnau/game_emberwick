// The whole game in three browser windows, from the title screen to the party, in both languages.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setup, join_, autoplay, sleep } from './helpers.js';

const CHARS = ['helper', 'juno', 'milo'];
// what a room may cost on the graphics card (spec section 7, low quality)
const LIMIT = { calls: 150, triangles: 200_000 };

for (const lang of ['lt', 'en']) {
  test(`three windows play from the title to the party (${lang})`, { timeout: 1_200_000 }, async t => {
    const env = await setup({ speed: 3 });
    t.after(env.close);
    const players = [];
    for (const char of CHARS) {
      const page = await env.open({ lang, width: char === 'helper' ? 640 : 480, height: char === 'helper' ? 360 : 270 });
      await join_(page, char);
      players.push({ char, page });
    }
    const first = players[0].page, chapters = new Set(), rooms = {};
    let last = '';
    const onLoop = async state => {
      const where = `${state.screen} c${state.chapter} ${state.step}`;
      if (where !== last) { last = where; process.stderr.write(`[${lang}] ${new Date().toISOString().slice(11, 19)} ${where}\n`); }
      if (state.screen !== 'play') return;
      chapters.add(state.chapter);
      const seen = await first.evaluate(() => ({ key: window.__game.world.key, ...window.__game.world.view.stats }));
      if (!seen.key || !seen.calls) return;
      const room = (rooms[seen.key] ||= { calls: 0, triangles: 0 });
      room.calls = Math.max(room.calls, seen.calls);
      room.triangles = Math.max(room.triangles, seen.triangles);
    };
    const done = await autoplay(env, players, s => s.finished === 5, { seconds: 900, onLoop });
    assert.ok(done, `stopped in chapter ${env.server.room.state.chapter}, step ${env.server.room.state.step}`);
    assert.deepEqual([...chapters].sort(), [1, 2, 3, 4, 5]);
    await sleep(3000);
    for (const { page } of players) await page.waitForSelector('.again:visible');
    await onLoop(env.server.room.state);
    // a keeper's spell at the party is a toy: light makes fireworks
    await players[1].page.keyboard.press('1');
    await players[1].page.waitForFunction(() => window.__game.audio.played.some(s => (s.name || s) === 'firework'));
    t.diagnostic(JSON.stringify(rooms));
    for (const [key, room] of Object.entries(rooms)) {
      assert.ok(room.calls <= LIMIT.calls, `${key} draw calls ${room.calls}`);
      assert.ok(room.triangles <= LIMIT.triangles, `${key} triangles ${room.triangles}`);
    }
    assert.deepEqual(env.errors, []);
    assert.deepEqual(env.outside, []);
  });
}
