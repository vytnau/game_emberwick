// How much work one picture may cost.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pixelRatio, edgeSamples, createFrameLimit, MAX_PIXELS, LOW_PIXELS } from '../../client/world/budget.js';

test('a dense or huge screen does not draw more pixels than the budget', () => {
  assert.equal(pixelRatio(844, 390, 3, 0), 2, 'a phone keeps a sharp picture');
  assert.equal(pixelRatio(1920, 1080, 1, 0), 1);
  const laptop = pixelRatio(1440, 900, 2, 0);
  assert.ok(laptop > 1 && 1440 * 900 * laptop * laptop <= MAX_PIXELS + 1, `laptop ratio ${laptop}`);
  assert.equal(pixelRatio(3840, 2160, 2, 0), 1, 'never blurrier than the screen at high quality');
  assert.equal(pixelRatio(1440, 900, 2, 3), 1);
  assert.equal(pixelRatio(1920, 1080, 0.8, 3), 0.8, 'a lower step never draws more than a better one');
  const low = pixelRatio(1920, 1080, 2, 5);
  assert.ok(Math.abs(1920 * 1080 * low * low - LOW_PIXELS) < 1, `low ratio ${low}`);
  assert.equal(pixelRatio(640, 360, 1, 5), 1);
});

test('edges are smoothed less on a dense picture and not at all on low quality', () => {
  assert.equal(edgeSamples(1, 0), 4);
  assert.equal(edgeSamples(2, 0), 2);
  assert.equal(edgeSamples(1, 5), 0);
});

// one second of a screen that refreshes hz times, with a little unevenness
function drawn(hz) {
  const due = createFrameLimit(60);
  let count = 0;
  for (let i = 0; i < hz * 10; i++) if (due(1000 + (i * 1000) / hz + (i % 3) * 0.4)) count++;
  return count / 10;
}

test('a fast screen is drawn 60 times a second, a slower one every time', () => {
  assert.equal(drawn(30), 30);
  assert.equal(drawn(60), 60);
  for (const hz of [75, 90, 120, 144, 240]) assert.ok(Math.abs(drawn(hz) - 60) <= 1, `${hz} Hz: ${drawn(hz)}`);
});
