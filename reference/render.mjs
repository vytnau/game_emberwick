// Renders reference pictures:  node render.mjs            (all family scenes)
//                              node render.mjs f_dorm     (one scene)
// Needs a Chromium for Playwright:  npx playwright install chromium
// Set CHROMIUM_PATH to use a browser that is already installed.
import { build } from 'esbuild';
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), out = join(here, 'out');
mkdirSync(out, { recursive: true });
await build({ entryPoints: [join(here, 'src/main.js')], bundle: true, format: 'iife', outfile: join(out, 'main.js'), logLevel: 'error' });
writeFileSync(join(out, 'index.html'), '<!doctype html><body><script src="main.js"></script>');
const names = process.argv.slice(2).length ? process.argv.slice(2) : ['f_title', 'f_choose', 'f_dorm', 'f_stairs', 'f_library', 'f_music', 'f_lamp', 'f_cast'];
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const name of names) {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', e => { console.error(name, e.message); process.exitCode = 1; });
  await page.goto(pathToFileURL(join(out, 'index.html')).href + '?scene=' + name, { timeout: 300000 });
  await page.waitForFunction('window.done', null, { timeout: 300000 });
  await page.screenshot({ path: join(out, name + '.png'), timeout: 300000 });
  console.log(name, 'ok', JSON.stringify(await page.evaluate('window.anchors')));
  await page.close();
}
await browser.close();
