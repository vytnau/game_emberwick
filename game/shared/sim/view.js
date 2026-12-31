// What one player is allowed to know. Secrets go only to the helper, or to everyone when there is no helper.
import { CHAPTERS, stepId, items, buttonIcon, towerOrder, spellsKnown } from './game.js';
import { present, helperOf } from './util.js';
import { LINES } from './lines.js';

const round = v => Math.round(v * 1000) / 1000;
export const seesSecrets = (s, pid) => !helperOf(s) || s.players.find(p => p.id === pid)?.char === 'helper';
const SECRET_ITEMS = /^moth/;

export function view(s, pid) {
  const sees = seesSecrets(s, pid);
  const me = s.players.find(p => p.id === pid);
  const playing = s.screen === 'play';
  const chapter = CHAPTERS[s.chapter];
  return {
    tick: s.tick,
    ch: s.chapter,
    screen: s.screen,
    step: playing ? stepId(s) : null,
    stepT: round(s.stepT),
    finished: s.finished,
    tower: towerOrder(s.seed, s.finished + 1),
    lights: { n: s.lights, mitten: s.mitten },
    players: s.players.map(p => ({
      id: p.id, char: p.char, name: p.name, connected: p.connected, x: round(p.x ?? 0), z: round(p.z ?? 0),
      facing: round(p.facing ?? 0), anim: p.anim?.k ?? null, holding: p.holding != null, carry: !!p.carry,
    })),
    actors: {
      puff: { x: round(s.puff.x), z: round(s.puff.z), facing: round(s.puff.facing), vis: s.puff.vis, wave: s.puff.wave > 0, help: s.help?.going ? s.help.id : null },
      glow: s.glow,
      line: s.lines.cur ? { id: s.lines.cur.id, n: s.lines.cur.n } : null,
      icon: me && playing ? buttonIcon(s, me) : 'hand',
      spells: spellsKnown(s.chapter),
    },
    objects: playing
      ? {
        ...chapter.view(s, sees),
        items: items(s).filter(i => sees || !SECRET_ITEMS.test(i.id)).map(i => ({ id: i.id, x: round(i.x), y: round(i.y ?? 0), z: round(i.z), spell: i.spell || null, who: i.who || 'keeper', pick: i.pick })),
      }
      : null,
  };
}

// events that carry a secret are changed for players who must not see it
export function eventsFor(s, pid) {
  const sees = seesSecrets(s, pid);
  return s.events
    .filter(e => e.only === undefined || e.only === pid)
    .map(e => {
      if (e.kind === 'sing' && !sees) return { kind: 'sing', i: e.i };
      return e;
    });
}
