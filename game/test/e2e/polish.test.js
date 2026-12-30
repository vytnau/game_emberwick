// Comfort: the fog between places, reduced motion and the turn-your-phone picture.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setup, join_ } from './helpers.js';

test('fog between places, reduced motion and a phone held upright', { timeout: 300000 }, async t => {
  const env = await setup();
  t.after(env.close);
  const page = await env.open({ width: 390, height: 844, touch: true });
  assert.ok(await page.isVisible('.turn'), 'upright phone is not asked to turn');
  await page.setViewportSize({ width: 844, height: 390 });
  assert.ok(!(await page.isVisible('.turn')));

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(() => {
    window.__fogs = 0;
    new MutationObserver(() => { if (document.querySelector('.fog.on')) window.__fogs++; }).observe(document.querySelector('.fog'), { attributes: true });
  });
  await join_(page, 'helper');
  assert.ok((await page.evaluate(() => window.__fogs)) >= 2, 'no fog from title to choosing to the room');
  await page.waitForFunction(() => !document.querySelector('.fog.on'));
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.fog')).transform), 'none');
  assert.deepEqual(env.errors, []);
});

// what a room may cost on the graphics card at high quality (spec section 7)
test('every room stays within the high quality limits, and automatic quality steps down on a slow machine', { timeout: 600000 }, async t => {
  const env = await setup({ speed: 1 });
  t.after(env.close);
  const page = await env.open({ quality: 'high' });
  await join_(page, 'helper');
  const view = () => page.evaluate(() => ({ key: window.__game.world.key, level: window.__game.world.view.level, ...window.__game.world.view.stats }));
  for (const jump of ['c1.s3', 'c2.s3', 'c3.s2', 'c4.s4', 'c5.s6']) {
    await page.evaluate(j => window.__game.send({ t: 'test', jump: j }), jump);
    await page.waitForFunction(key => window.__game.world.key === key && window.__game.world.view.stats.calls > 0, jump.split('.')[0]);
    await page.waitForTimeout(3000);
    const room = await view();
    t.diagnostic(JSON.stringify(room));
    assert.ok(room.calls <= 250 && room.triangles <= 450_000, `${jump}: ${room.calls} calls, ${room.triangles} triangles`);
  }
  // this test machine draws without a graphics card, so 'auto' must give up detail
  await page.context().close(); // one machine, one window drawing at a time
  const slow = await env.open({ quality: 'auto', width: 960, height: 540 });
  await join_(slow, 'juno');
  await slow.waitForFunction(() => window.__game.world.view.level > 0, null, { timeout: 120000 });
  assert.deepEqual(env.errors, []);
});
