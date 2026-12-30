// Starts the real server and real browsers for the end-to-end tests.
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { start } from '../../server/index.js';
import { newRobots, think } from '../unit/robot.js';
import { floorY } from '../../shared/layout/rooms.js';

export const sleep = ms => new Promise(r => setTimeout(r, ms));
const ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'];

export async function setup({ speed = 3, seed = 5, voiceDir } = {}) {
  const server = await start({ port: 0, dataDir: mkdtempSync(join(tmpdir(), 'emberwick-')), voiceDir, test: true, speed, seed });
  const browser = await chromium.launch({ args: ARGS });
  const url = `http://127.0.0.1:${server.port}/`;
  const errors = [], outside = [], pages = [];
  async function open({ lang = 'en', width = 640, height = 360, touch = false, quality = 'low' } = {}) {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch });
    await context.addInitScript(([l, q]) => { if (!localStorage.getItem('emberwick.settings')) localStorage.setItem('emberwick.settings', JSON.stringify({ lang: l, quality: q })); }, [lang, quality]);
    const page = await context.newPage();
    page.setDefaultTimeout(90000);
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('request', r => { if (!r.url().startsWith(url) && !r.url().startsWith('data:')) outside.push(r.url()); });
    await page.goto(url);
    await page.waitForSelector('.screen.title');
    pages.push(page);
    return page;
  }
  const close = async () => { await browser.close(); await server.close(); };
  return { server, browser, url, open, close, errors, outside, pages };
}

export async function join_(page, char) {
  await page.click('.title .play');
  await page.click(`.spot.${char}`);
  await page.click('.start');
  await page.waitForSelector('.hud:not([hidden])');
}

// clicks a point of the room, as a player would; false when something of the interface covers it
async function clickRoom(page, x, y, z) {
  const at = await page.evaluate(([x, y, z]) => {
    const p = window.__game.world.project(x, y, z);
    if (!p) return null;
    const el = document.elementFromPoint(p.x, p.y);
    return el?.tagName === 'CANVAS' ? p : null;
  }, [x, y, z]);
  if (!at) return false;
  await page.mouse.click(at.x, at.y);
  return true;
}

// Plays with real clicks and keys until done(state) is true. The robot only decides what to do.
export async function autoplay(env, players, done, { seconds = 600, every = 350, onLoop } = {}) {
  const bots = newRobots(players.map(p => p.char));
  const until = Date.now() + seconds * 1000;
  let step = '';
  while (Date.now() < until) {
    const s = env.server.room.state;
    if (done(s)) return true;
    if (s.step !== undefined && s.screen === 'play') step = `c${s.chapter} step ${s.step}`;
    for (const [i, bot] of bots.entries()) {
      const state = env.server.room.state, { page } = players[i];
      bot.p = state.players.find(p => p.char === bot.char)?.id ?? bot.p;
      for (const input of think(state, bot, bots)) {
        if (input.t === 'ui') await page.click('.go').catch(() => {});
        else if (input.t === 'act') { await page.evaluate(() => document.activeElement?.blur()); await page.keyboard.press('Space'); }
        else if (input.t === 'walkTo') {
          if (!(await clickRoom(page, input.x, floorY(state.chapter, input.x, input.z), input.z))) await page.evaluate(m => window.__game.send(m), { t: 'walkTo', x: input.x, z: input.z });
        } else if (input.t === 'cast') {
          if (input.spell) await page.keyboard.press(String(['light', 'move', 'freeze'].indexOf(input.spell) + 1));
          const item = await page.evaluate(id => window.__game.state.objects?.items.find(x => x.id === id), input.target);
          if (item && !(await clickRoom(page, item.x, item.y, item.z))) await page.evaluate(m => window.__game.send(m), { t: 'cast', spell: input.spell ?? null, target: input.target });
        }
      }
    }
    await onLoop?.(env.server.room.state);
    await sleep(every);
  }
  throw new Error(`robot players did not finish in ${seconds} s; last at ${step}`);
}
