// Which lines exist, who they are for and how long they stay.
import meta from '../../content/lines.json' with { type: 'json' };
import en from '../../content/strings.en.json' with { type: 'json' };
import lt from '../../content/strings.lt.json' with { type: 'json' };

export const LINES = Object.fromEntries(meta.map(l => [l.id, l]));
export const duration = id => Math.min(9, 1.5 + 0.075 * Math.max(en[id]?.length ?? 0, lt[id]?.length ?? 0));

export function say(s, ...ids) { s.lines.queue.push(...ids); if (!s.lines.cur) nextLine(s); }
export function nextLine(s) {
  const id = s.lines.queue.shift();
  s.lines.cur = id ? { id, t: 0, dur: duration(id), n: ++s.lines.n } : null;
  if (id) s.events.push({ kind: 'line', id, n: s.lines.n });
}
export function tickLines(s, dt) {
  const c = s.lines.cur;
  if (!c) return;
  c.t += dt;
  if (c.t >= c.dur) nextLine(s);
}
export function skipLine(s) { if (s.lines.cur && s.lines.cur.t >= 0.8) nextLine(s); }
export const quiet = s => !s.lines.cur && !s.lines.queue.length;
