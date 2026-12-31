// How much work one picture may cost: how sharp it is, how smooth its edges are and how often it is drawn.

// the most pixels worth drawing: a sharp 1440p picture, and much less on low quality
export const MAX_PIXELS = 2560 * 1440;
export const LOW_PIXELS = 1600 * 900;

// screen pixels drawn for each CSS pixel; level is the quality step (0 = best, 5 = low)
export function pixelRatio(width, height, deviceRatio, level) {
  const area = Math.max(1, width * height), device = deviceRatio || 1;
  if (level >= 5) return Math.min(device, 1, Math.sqrt(LOW_PIXELS / area));
  if (level >= 3) return Math.min(device, 1);
  return Math.min(device, 2, Math.max(1, Math.sqrt(MAX_PIXELS / area)));
}

// edge smoothing: a dense picture needs less of it, and low quality has none
export const edgeSamples = (ratio, level) => (level >= 5 ? 0 : ratio >= 1.5 ? 2 : 4);

// Says which screen refreshes to draw, so a 144 Hz screen doesn't cost more than a 60 Hz one.
export function createFrameLimit(fps = 60) {
  const gap = 1000 / fps;
  let due = 0;
  return now => {
    if (now < due - 2) return false; // 2 ms: screen refreshes don't arrive exactly on time
    due = Math.max(due + gap, now);
    return true;
  };
}
