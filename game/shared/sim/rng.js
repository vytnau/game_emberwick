// A small seeded generator that keeps its state inside the game state.
export function random(state) {
  state.rng = (state.rng + 0x6d2b79f5) >>> 0;
  let t = state.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const randInt = (state, n) => Math.floor(random(state) * n);
export function shuffle(state, list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = randInt(state, i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
