// Checks on the browser code that need no browser.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { PEAK, DEFAULTS } from '../../client/audio/levels.js';
import en from '../../content/strings.en.json' with { type: 'json' };
import lt from '../../content/strings.lt.json' with { type: 'json' };

const root = new URL('../../', import.meta.url);
const sources = dir => readdirSync(new URL(dir, root), { withFileTypes: true }).flatMap(e => (e.isDirectory() ? sources(`${dir}${e.name}/`) : e.name.endsWith('.js') ? [`${dir}${e.name}`] : []));
const code = file => readFileSync(new URL(file, root), 'utf8').replace(/\/\*[\s\S]*?\*\/|(^|[^:'"`])\/\/.*$/gm, '$1');

test('no words of the game are written in the code', () => {
  const words = new Set([...Object.values(en), ...Object.values(lt)]);
  for (const file of [...sources('client/'), ...sources('shared/')]) {
    const text = code(file);
    for (const word of words) for (const q of ["'", '"', '`']) assert.ok(!text.includes(q + word + q), `${file} contains the text ${word}`);
    assert.ok(!/[ąčęėįšųūžĄČĘĖĮŠŲŪŽ]/.test(text), `${file} contains Lithuanian text`);
  }
});

test('both languages have the same keys', () => {
  assert.deepEqual(Object.keys(lt).sort(), Object.keys(en).sort());
});

test('no sound is more than 12 dB above the music', () => {
  const music = PEAK.music * DEFAULTS.music;
  for (const [name, peak] of Object.entries(PEAK)) {
    if (name === 'music') continue;
    const db = 20 * Math.log10((peak * DEFAULTS.sound) / music);
    assert.ok(db <= 12, `${name} is ${db.toFixed(1)} dB above the music`);
  }
});
