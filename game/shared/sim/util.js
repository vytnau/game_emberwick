// Small helpers shared by the chapter rules.
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const present = s => s.players.filter(p => p.connected);
export const helperOf = s => present(s).find(p => p.char === 'helper') || null;
export const keepers = s => present(s).filter(p => p.char !== 'helper');
export const canHelp = (s, p) => !p || p.char === 'helper' || !helperOf(s);
export const anyNear = (s, point, r) => present(s).some(p => dist(p, point) <= r);
export const face = (body, to) => { body.facing = Math.atan2(to.x - body.x, to.z - body.z); };
export function progress(s) { s.idle = 0; s.idleMarks = 0; s.glow = null; }
export const emit = (s, kind, data = {}) => s.events.push({ kind, ...data });
export function setLights(s, n) { if (n > s.lights) { s.lights = n; emit(s, 'light', { n }); } }
