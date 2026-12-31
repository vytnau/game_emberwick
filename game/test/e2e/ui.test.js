// M4: the interface. Version label, languages, keyboard alone, touch alone, settings.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { setup, join_ } from './helpers.js';
import en from '../../content/strings.en.json' with { type: 'json' };
import lt from '../../content/strings.lt.json' with { type: 'json' };

const version = JSON.parse(readFileSync(new URL('../../dist/version.json', import.meta.url), 'utf8'));
const label = `v${version.version} (${version.commit})`;
let env;
before(async () => { env = await setup({ speed: 1 }); });
after(async () => { await env.close(); });

test('every screen shows the version and commit, in Lithuanian and English', { timeout: 180000 }, async () => {
  const page = await env.open({ lang: 'en' });
  assert.equal(await page.textContent('.version'), label);
  assert.equal(await page.textContent('.title h1'), en['ui.title']);
  await page.click('.title .lang[lang=lt]');
  await page.waitForFunction(text => document.querySelector('.title p')?.textContent === text, lt['ui.tagline']);
  assert.equal(await page.getAttribute('html', 'lang'), 'lt');
  assert.equal(await page.textContent('.version'), label);
  await page.reload();
  await page.waitForSelector('.screen.title');
  assert.equal(await page.textContent('.title p'), lt['ui.tagline'], 'the choice is remembered on this device');
  await page.click('.title .play');
  assert.equal(await page.textContent('.choose h1'), lt['ui.choose']);
  assert.equal(await page.textContent('.version'), label);
  await page.context().close();
});

test('the keyboard alone can choose, walk and pause', { timeout: 180000 }, async () => {
  const page = await env.open();
  await page.keyboard.press('Enter'); // Play has the focus
  await page.waitForSelector('.screen.choose');
  await page.focus('.spot.helper');
  await page.keyboard.press('Enter');
  await page.focus('.start:enabled'); // waits until the chosen character is shown
  await page.keyboard.press('Enter');
  await page.waitForSelector('.hud:not([hidden])');
  const at = () => env.server.room.state.players.find(p => p.char === 'helper');
  const x = at().x;
  await page.keyboard.down('ArrowRight');
  await page.waitForTimeout(1500);
  await page.keyboard.up('ArrowRight');
  assert.ok(at().x > x + 0.5, `walked from ${x} to ${at().x}`);
  await page.keyboard.press('Escape');
  await page.waitForSelector('.screen.pause');
  assert.equal(await page.textContent('.pause h1'), en['ui.pause']);
  await page.keyboard.press('Escape');
  await page.waitForSelector('.screen.pause', { state: 'detached' });
  assert.equal(await page.textContent('.version'), label);
  await page.context().close();
});

test('touch alone can choose, walk and pause, and buttons are big enough', { timeout: 180000 }, async () => {
  const page = await env.open({ width: 844, height: 390, touch: true });
  const small = () => page.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.offsetParent && getComputedStyle(b).visibility === 'visible')
    .map(b => [b.className, Math.round(b.getBoundingClientRect().width), Math.round(b.getBoundingClientRect().height)]).filter(([, w, h]) => w < 64 || h < 64));
  assert.deepEqual(await small(), []);
  await page.tap('.title .play');
  await page.tap('.spot.juno');
  assert.deepEqual(await small(), []);
  await page.tap('.start');
  await page.waitForSelector('.hud:not([hidden])');
  await page.waitForTimeout(1500);
  assert.deepEqual(await small(), []);
  const at = () => env.server.room.state.players.find(p => p.char === 'juno');
  const from = { x: at().x, z: at().z };
  const spot = await page.evaluate(() => window.__game.world.project(2.5, 0, 1.5));
  await page.touchscreen.tap(spot.x, spot.y);
  await page.waitForTimeout(2500);
  assert.ok(Math.hypot(at().x - from.x, at().z - from.z) > 0.5, 'walked to the touched spot');
  await page.tap('.gear');
  await page.waitForSelector('.screen.pause');
  await page.tap('.pause .gold.wide');
  await page.waitForSelector('.screen.pause', { state: 'detached' });
  await page.context().close();
});

test('the pause screen leads back to the main menu and the game can be continued', { timeout: 180000 }, async () => {
  const page = await env.open();
  await join_(page, 'ada');
  const has = () => env.server.room.state.players.some(p => p.char === 'ada');
  await page.click('.gear');
  await page.click('.pause .menu-back');
  await page.waitForSelector('.screen.title');
  await page.waitForSelector('.screen.pause', { state: 'detached' });
  assert.equal(await page.textContent('.title .play span'), en['ui.continue']);
  assert.equal(await page.textContent('.version'), label);
  await page.waitForTimeout(500);
  assert.equal(has(), false);
  await page.click('.title .settings');
  assert.equal(await page.$('.pause .menu-back'), null, 'no way to the menu from the menu');
  await page.click('.pause .gold.wide');
  await join_(page, 'ada');
  assert.equal(has(), true);
  await page.context().close();
});

test('nothing is asked from any other address', () => {
  assert.deepEqual(env.outside, []);
  assert.deepEqual(env.errors, []);
});
