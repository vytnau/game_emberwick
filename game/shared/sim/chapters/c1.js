// Chapter 1: the green mitten (dormitory).
import { C1, polar } from '../../layout/rooms.js';
import { say, quiet } from '../lines.js';
import { dist, present, canHelp, anyNear, emit, progress, setLights } from '../util.js';

const sleeping = (c, i) => C1.lanterns.some((l, k) => l.print === i && !c.lit[k]);
const printAt = i => ({ x: C1.prints[i][0], z: C1.prints[i][1] });
const has = s => s.ch;

export default {
  init(s) {
    s.ch = { taken: false, next: 0, lit: [false, false, false], hatch: false, waved: false };
    s.puff = { ...s.puff, ...C1.puffHide, vis: 'hidden' };
  },
  steps: [
    { id: 's1', enter: s => say(s, 'c1.intro'), update: s => s.stepT >= 4 },
    { id: 's2', enter: s => say(s, 'c1.mitten'), update: s => has(s).taken, skip: s => { s.ch.taken = true; s.mitten = true; } },
    { id: 's3', enter: s => say(s, 'c1.prints', 'c1.dark'), update: s => s.ch.next >= C1.prints.length, skip: s => { s.ch.next = 7; s.ch.lit = [true, true, true]; } },
    { id: 's4', enter(s) { say(s, 'c1.giggle'); emit(s, 'giggle', C1.trunk); }, update: s => present(s).some(p => canHelp(s, p) && dist(p, C1.trunkSpot) <= 1.6) },
    { id: 's5', enter(s) { s.puff.vis = 'ears'; say(s, 'c1.wave'); }, update: s => s.ch.waved },
    {
      id: 's6',
      enter(s) { s.puff.vis = 'out'; s.puff.script = 0; say(s, 'c1.puff'); progress(s); },
      update: s => s.stepT >= 4 && quiet(s),
      skip: s => { s.puff.vis = 'out'; Object.assign(s.puff, C1.puffOut); },
    },
    {
      id: 's7',
      enter(s) { setLights(s, 1); s.ch.hatch = true; say(s, 'c1.light', 'c1.exit'); },
      update: s => quiet(s) && (s.stepT >= 15 || (s.stepT >= 3 && anyNear(s, C1.hatch, 0.9))),
    },
  ],
  tick(s, dt, step) {
    const c = s.ch;
    if (step === 's3' && c.next < C1.prints.length && !sleeping(c, c.next)) {
      if (present(s).some(p => canHelp(s, p) && dist(p, printAt(c.next)) <= 0.55)) {
        emit(s, 'footprint', { i: c.next, ...printAt(c.next) });
        c.next++; progress(s);
      }
    }
    if (step === 's4' && s.stepT % 3 < dt) emit(s, 'giggle', C1.trunk);
    // Puff hops out, looks around, and hops once around the helper
    if (step === 's6') {
      const who = present(s).find(p => canHelp(s, p)) || present(s)[0];
      const t = s.stepT, puff = s.puff;
      if (t < 1) { puff.x = C1.puffHide.x + (C1.puffOut.x - C1.puffHide.x) * t; puff.z = C1.puffHide.z + (C1.puffOut.z - C1.puffHide.z) * t; puff.hop += dt; }
      else if (t > 2.5 && t < 5 && who) {
        const a = ((t - 2.5) / 2.5) * 360, o = polar(1.0, a);
        puff.x = who.x + o.x; puff.z = who.z + o.z; puff.hop += dt; puff.facing = Math.atan2(who.x - puff.x, who.z - puff.z);
      }
    }
  },
  items(s, step) {
    const c = s.ch, list = [];
    if (step === 's2' && !c.taken) list.push({ id: 'mitten', ...C1.mitten, who: 'any', reach: 1.8, pick: 0.6, icon: 'hand' });
    if (step === 's3') C1.lanterns.forEach((l, i) => { if (!c.lit[i]) list.push({ id: 'lantern' + i, x: l.x, y: 0.35, z: l.z, spell: 'light', pick: 0.55 }); });
    if (step === 's5') list.push({ id: 'ears', x: C1.puffHide.x, y: 0.7, z: C1.puffHide.z, who: 'helper', reach: 99, pick: 0.9, icon: 'hand', remote: true });
    return list;
  },
  use(s, p, item) {
    if (item.id === 'mitten') { s.ch.taken = true; s.mitten = true; emit(s, 'found', { what: 'mitten' }); progress(s); }
    if (item.id === 'ears') s.ch.waved = true;
  },
  cast(s, p, item) {
    const i = +item.id.slice(7);
    s.ch.lit[i] = true; emit(s, 'lantern', { i }); progress(s);
  },
  act(s, p, step) { if (step === 's5' && canHelp(s, p)) s.ch.waved = true; return false; },
  need(s, step) {
    const i = C1.lanterns.findIndex((l, k) => l.print === s.ch.next && !s.ch.lit[k]);
    return step === 's3' && i >= 0 ? 'lantern' + i : null;
  },
  hint(s, step) {
    if (step === 's2') return { x: C1.mitten.x, z: C1.mitten.z };
    if (step === 's3' && s.ch.next < C1.prints.length) {
      const i = C1.lanterns.findIndex((l, k) => l.print === s.ch.next && !s.ch.lit[k]);
      return i >= 0 ? { x: C1.lanterns[i].x, z: C1.lanterns[i].z } : printAt(s.ch.next);
    }
    if (step === 's4' || step === 's5') return C1.trunkSpot;
    if (step === 's7') return C1.hatch;
    return null;
  },
  view(s, sees) {
    const c = s.ch, prints = [];
    C1.prints.forEach(([x, z, r, side], i) => {
      const done = i < c.next, dark = !done && sleeping(c, i);
      if (sees) prints.push({ i, x, z, r, side, done, dark });
      else if (dark) prints.push({ i, x, z, r, side, dark });
    });
    return { taken: c.taken, lit: c.lit, hatch: c.hatch, prints };
  },
};
