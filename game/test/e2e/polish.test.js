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
