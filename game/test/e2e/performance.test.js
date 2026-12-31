// The browser must not fill up, or keep working when nothing changes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setup, join_ } from './helpers.js';
import { LOW_PIXELS } from '../../client/world/budget.js';

test('rooms give their memory back, a still picture costs no extra work, low quality draws less', { timeout: 900000 }, async t => {
  const env = await setup({ speed: 1 });
  t.after(env.close);
  const page = await env.open({ width: 1920, height: 1080, quality: 'low' });
  await page.evaluate(() => {
    window.__aimed = 0;
    const real = AudioParam.prototype.setTargetAtTime;
    AudioParam.prototype.setTargetAtTime = function (...a) { window.__aimed++; return real.apply(this, a); };
  });
  await join_(page, 'helper');
  const visit = async jump => {
    await page.evaluate(j => window.__game.send({ t: 'test', jump: j }), jump);
    await page.waitForFunction(key => window.__game.world.key === key && window.__game.world.view.stats.calls > 0, jump.split('.')[0]);
    await page.waitForTimeout(2000);
    return page.evaluate(() => ({ ...window.__game.world.view.renderer.info.memory }));
  };

  const rounds = [];
  for (let round = 0; round < 3; round++) {
    const seen = [];
    for (const jump of ['c1.s3', 'c3.s2', 'c4.s4', 'c5.s6']) seen.push(await visit(jump));
    rounds.push(seen);
  }
  t.diagnostic(JSON.stringify(rounds));
  rounds[2].forEach((room, i) => {
    assert.ok(room.geometries <= rounds[1][i].geometries + 5, `room ${i}: shapes pile up, ${rounds[1][i].geometries} then ${room.geometries}`);
    assert.ok(room.textures <= rounds[1][i].textures + 2, `room ${i}: pictures pile up, ${rounds[1][i].textures} then ${room.textures}`);
  });

  await visit('c1.s3'); // the dormitory has a lamp that casts a shadow
  const canvas = await page.evaluate(() => { const c = document.querySelector('canvas'); return c.width * c.height; });
  assert.ok(canvas <= LOW_PIXELS * 1.01, `low quality draws ${canvas} pixels`);
  const shadows = () => page.evaluate(() => { let n = 0; window.__game.world.room.scene.traverse(o => { if (o.isLight && o.castShadow) n++; }); return n; });
  assert.equal(await shadows(), 1, 'one shadow on low quality');

  // nothing changes on screen: the HUD and the sound are left alone
  await page.waitForTimeout(3000);
  const idle = await page.evaluate(async () => {
    let labels = 0;
    const watch = new MutationObserver(list => { labels += list.filter(m => m.attributeName === 'aria-label').length; });
    watch.observe(document.querySelector('.hud'), { subtree: true, attributes: true });
    window.__aimed = 0;
    await new Promise(done => setTimeout(done, 2000));
    watch.disconnect();
    return { labels, aimed: window.__aimed };
  });
  assert.equal(idle.labels, 0, 'labels are written again although nothing changed');
  assert.ok(idle.aimed <= 2, `sound was steered ${idle.aimed} times`);

  // changing the quality in the pause screen, and the size of the window, keep the picture working
  await page.click('.gear');
  await page.click('.pause button:has-text("Beautiful")');
  assert.equal(await shadows(), 2);
  await page.setViewportSize({ width: 800, height: 450 });
  await page.waitForFunction(() => document.querySelector('canvas').width === 800);
  assert.deepEqual(env.errors, []);
});

test('lamp shadows hold only what never moves, going back keeps the quality, and a room left is forgotten', { timeout: 900000 }, async t => {
  const env = await setup({ speed: 1 });
  t.after(env.close);
  const page = await env.open({ quality: 'low' });
  await join_(page, 'helper');
  await page.evaluate(() => window.__game.send({ t: 'test', jump: 'c1.s3' })); // the dormitory has a lamp that casts a shadow
  await page.waitForFunction(() => window.__game.world.key === 'c1' && window.__game.world.view.stats.calls > 0);
  await page.waitForTimeout(2000);

  // count the times a lamp shadow is drawn, and what that moves is in the room then
  await page.evaluate(() => {
    const map = window.__game.world.view.renderer.shadowMap, real = map.render.bind(map);
    window.__drawn = 0;
    window.__moving = 0;
    map.render = (lights, scene, camera) => {
      if (lights.some(l => l.isPointLight && l.shadow.needsUpdate)) {
        window.__drawn++;
        scene.traverseVisible(o => { if (o.userData.dynamic) window.__moving++; });
      }
      real(lights, scene, camera);
    };
  });
  const seen = () => page.evaluate(() => ({ drawn: window.__drawn, moving: window.__moving }));
  // the room was built without the lamp shadow, so it is drawn now, with the players already inside
  await page.evaluate(() => window.__game.world.setQuality('high'));
  await page.waitForTimeout(2000);
  assert.deepEqual(await seen(), { drawn: 1, moving: 0 });
  // an automatic step down keeps the shadow that is there
  await page.evaluate(() => {
    const view = window.__game.world.view;
    window.__game.world.setQuality('auto');
    for (let i = 0; i < 100 && !view.watch(0.05); i++);
  });
  await page.waitForTimeout(2000);
  assert.deepEqual(await seen(), { drawn: 1, moving: 0 });

  const levels = await page.evaluate(() => {
    const view = window.__game.world.view, step = () => { for (let i = 0; i < 100 && !view.watch(0.05); i++); };
    view.setQuality('auto');
    step(); step();
    const found = [view.level];
    for (const chapter of [7, 7, 8]) { view.newChapter(chapter); found.push(view.level); }
    return found;
  });
  assert.deepEqual(levels, [2, 1, 1, 0], 'only another chapter tries a better step');

  await page.click('.gear');
  await page.click('.pause .menu-back');
  await page.waitForFunction(() => window.__game.world.key === null);
  assert.equal(await page.evaluate(() => window.__game.world.view.camera), null, 'the room that was left is still held');
  await page.setViewportSize({ width: 800, height: 450 });
  await join_(page, 'helper');
  await page.waitForFunction(() => window.__game.world.key === 'c1' && document.querySelector('canvas').width > 0);
  assert.deepEqual(env.errors, []);
});
