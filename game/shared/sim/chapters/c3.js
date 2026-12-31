// Chapter 3: the shy paper moths (library).
import { C3, polar } from '../../layout/rooms.js';
import { say, quiet } from '../lines.js';
import { dist, present, anyNear, emit, progress, setLights } from '../util.js';
import { shuffle, random } from '../rng.js';

const mothPos = m => polar(C3.mothR, m.ang);
const starsFree = c => c.stars - (c.frozen - 1) - (c.growing > 0 ? 1 : 0);
const allDone = c => c.moths.every(m => m.caught) && c.frozen === C3.stones.length;

export default {
  init(s) {
    const moths = shuffle(s, C3.mothAngles).slice(0, 6).map((ang, i) => ({ id: 'moth' + i, ang, h: 0.5 + random(s) * 0.8, caught: false }));
    s.ch = { moths, stars: 0, frozen: 1, growing: 0, bookUsed: false, open: false, shelf: false };
  },
  steps: [
    { id: 's1', enter: s => say(s, 'c3.intro'), update: s => s.stepT >= 4 },
    {
      id: 's2', enter: s => say(s, 'c3.child', 'c3.keeper'), update: s => allDone(s.ch),
      skip: s => { s.ch.moths.forEach(m => (m.caught = true)); s.ch.stars = 6; s.ch.frozen = 7; },
    },
    { id: 's3', update: s => s.ch.bookUsed, skip: s => { s.ch.bookUsed = true; } },
    { id: 's4', enter(s) { s.ch.open = true; say(s, 'c3.book', 'c3.book2'); }, update: s => s.stepT >= 2 && quiet(s) },
    {
      id: 's5',
      enter(s) { s.ch.open = false; s.ch.shelf = true; setLights(s, 3); say(s, 'c3.light'); },
      update: s => quiet(s) && (s.stepT >= 15 || (s.stepT >= 3 && anyNear(s, C3.exit, 1.2))),
    },
  ],
  tick(s, dt) {
    const c = s.ch;
    if (c.growing > 0) {
      c.growing -= dt;
      if (c.growing <= 0) { c.growing = 0; c.frozen++; progress(s); }
    }
  },
  items(s, step) {
    const c = s.ch, list = [];
    if (step === 's2') {
      for (const m of c.moths) if (!m.caught) list.push({ id: m.id, ...mothPos(m), y: m.h, who: 'helper', reach: 0.9, pick: 0.55, icon: 'hand' });
      if (starsFree(c) > 0 && !c.growing && c.frozen < C3.stones.length) {
        const [x, z] = C3.stones[c.frozen];
        list.push({ id: 'stone', x, y: -0.3, z, spell: 'freeze', pick: 0.8 });
      }
    }
    if (step === 's3') list.push({ id: 'book', x: C3.book.x, y: 1.1, z: C3.book.z, who: 'any', reach: 1.2, pick: 0.8, icon: 'hand' });
    return list;
  },
  use(s, p, item) {
    const c = s.ch;
    if (item.id === 'book') { c.bookUsed = true; progress(s); emit(s, 'found', { what: 'book' }); return; }
    const m = c.moths.find(x => x.id === item.id);
    if (!m || m.caught) return;
    m.caught = true; c.stars++; progress(s);
    emit(s, 'found', { what: 'moth', ...mothPos(m), h: m.h, ang: m.ang });
    say(s, 'c3.moth');
  },
  cast(s, p, item) {
    const c = s.ch;
    if (item.id !== 'stone' || c.growing || starsFree(c) <= 0) return;
    c.growing = 1.2; emit(s, 'freeze', { i: c.frozen }); progress(s);
  },
  need: (s, step) => (step === 's2' && starsFree(s.ch) > 0 && !s.ch.growing && s.ch.frozen < C3.stones.length ? 'stone' : null),
  hint(s, step) {
    const c = s.ch;
    if (step === 's2') {
      const left = c.moths.filter(m => !m.caught).map(mothPos);
      const from = present(s).find(p => p.char === 'helper') || present(s)[0] || { x: 0, z: 0 };
      if ((starsFree(c) > 0 && c.frozen < 7) || !left.length) { const [x, z] = C3.stones[Math.min(c.frozen, 6)]; return { x, z }; }
      return left.sort((a, b) => dist(a, from) - dist(b, from))[0];
    }
    if (step === 's3') return C3.book;
    if (step === 's5') return C3.exit;
    return null;
  },
  view(s, sees) {
    const c = s.ch;
    return {
      moths: sees ? c.moths.filter(m => !m.caught).map(m => ({ id: m.id, ...mothPos(m), h: m.h })) : [],
      stars: c.stars, frozen: c.frozen, growing: c.growing, open: c.open, shelf: c.shelf,
      book: c.bookUsed,
    };
  },
};
