// Chapter 4: the humming door (music room).
import { C4, SIGNS } from '../../layout/rooms.js';
import { say, quiet } from '../lines.js';
import { present, keepers, anyNear, canHelp, emit, progress, setLights, face } from '../util.js';
import { shuffle, randInt } from '../rng.js';

const rounds = ['s3', 's4', 's5'];
const held = c => c.holders.every(h => h !== null);
const noteGap = c => Math.min(1.3, 0.7 + 0.2 * c.mistakes);

function newRound(s, n) {
  const c = s.ch;
  c.tune = n === 2 ? shuffle(s, [0, 1, 2, 3]).slice(0, 2) : Array.from({ length: n }, () => randInt(s, 4));
  c.phase = 'wait'; c.t = 0; c.idx = 0; c.mistakes = 0; c.passed = false; c.note = null;
}

function ring(s, i) {
  const c = s.ch;
  emit(s, 'bell', { i });
  if (c.phase !== 'listen') return;
  if (c.tune[c.idx] === i) {
    c.idx++; progress(s);
    if (c.idx >= c.tune.length) {
      c.passed = true; c.phase = 'done'; c.door++;
      emit(s, 'right', { door: c.door }); say(s, 'c4.good');
    }
  } else {
    c.mistakes++; c.phase = 'wait'; c.idx = 0;
    emit(s, 'wrong', { bell: i }); say(s, 'c4.again');
  }
}

export default {
  init(s) { s.ch = { holders: [null, null], tune: [], phase: 'idle', t: 0, idx: 0, mistakes: 0, passed: false, note: null, door: 0, nell: 'hidden' }; },
  steps: [
    { id: 's1', enter: s => say(s, 'c4.intro'), update: s => s.stepT >= 4 },
    { id: 's2', enter: s => say(s, 'c4.keeper'), update: s => held(s.ch) },
    ...[2, 3, 4].map((n, r) => ({
      id: rounds[r],
      enter(s) { newRound(s, n); if (r === 0) say(s, 'c4.child'); },
      update: s => s.ch.passed,
      skip: s => { s.ch.door = r + 1; },
    })),
    {
      id: 's6',
      enter(s) { s.ch.door = 3; s.ch.nell = 'out'; s.ch.phase = 'idle'; s.mitten = false; emit(s, 'nell'); say(s, 'c4.nell', 'c4.light'); },
      update: s => s.stepT >= 4 && quiet(s),
      skip: s => { s.ch.nell = 'out'; s.ch.door = 3; },
    },
    {
      id: 's7',
      enter(s) { setLights(s, 4); s.ch.nell = 'follow'; },
      update: s => s.stepT >= 15 || (s.stepT >= 2 && anyNear(s, C4.doorway, 1.2)),
    },
  ],
  tick(s, dt, step) {
    const c = s.ch;
    // keepers let go when they walk away or lose the connection
    c.holders = c.holders.map(h => (typeof h === 'number' && present(s).some(p => p.id === h && p.holding != null) ? h : h === 'puff' ? h : null));
    // Puff takes the free places
    let auto = Math.max(0, 2 - keepers(s).length);
    for (const i of [1, 0]) {
      if (typeof c.holders[i] === 'number') continue;
      c.holders[i] = auto > 0 ? 'puff' : null;
      auto--;
    }
    if (!rounds.includes(step) || c.phase === 'done') return;
    c.note = null;
    if (c.phase === 'wait') {
      if (held(c) && quiet(s)) { c.phase = 'sing'; c.t = 0; c.sung = 0; }
    } else if (!held(c)) c.phase = 'wait';
    else if (c.phase === 'sing') {
      const gap = noteGap(c);
      c.t += dt;
      const i = Math.floor((c.t - 0.6) / gap);
      if (i >= 0 && i < c.tune.length) {
        c.note = c.tune[i];
        if (i >= c.sung) { c.sung = i + 1; emit(s, 'sing', { i, note: c.tune[i] }); }
      } else if (i >= c.tune.length) { c.phase = 'listen'; c.idx = 0; }
    }
  },
  items(s, step) {
    const c = s.ch, list = [];
    if (['s2', ...rounds].includes(step)) C4.wheels.forEach((w, i) => {
      if (typeof c.holders[i] !== 'number') list.push({ id: 'wheel' + i, x: w.stand.x, y: 1.3, z: w.stand.z, at: w, who: 'keeper', reach: 1.3, pick: 0.8, icon: 'hand' });
    });
    C4.pads.forEach((pad, i) => list.push({ id: 'bell' + i, x: pad.x, y: 1.3, z: pad.z, who: 'helper', reach: 0.9, pick: 0.45, icon: 'bell', remote: true }));
    list.push({ id: 'drum', x: C4.drum.x, y: 0.7, z: C4.drum.z, who: 'any', reach: 1.4, pick: 0.7, icon: 'note' });
    return list;
  },
  use(s, p, item) {
    const c = s.ch;
    if (item.id === 'drum') return emit(s, 'drum');
    if (item.id.startsWith('wheel')) {
      const i = +item.id.slice(5), w = C4.wheels[i];
      if (p.holding != null) c.holders[p.holding] = null;
      c.holders[i] = p.id; p.holding = i; p.x = w.stand.x; p.z = w.stand.z; p.vx = p.vz = 0; p.path = [];
      face(p, w); progress(s); emit(s, 'wheel', { i });
      return;
    }
    ring(s, +item.id.slice(4));
  },
  cast() {},
  need: () => null,
  hint(s, step) {
    const c = s.ch;
    if (step === 's2' || (rounds.includes(step) && !held(c))) {
      const i = c.holders.findIndex(h => h === null);
      return i < 0 ? null : C4.wheels[i].stand;
    }
    if (rounds.includes(step)) return { x: 0, z: 0.7 };
    if (step === 's7') return C4.doorway;
    return null;
  },
  view(s, sees) {
    const c = s.ch;
    return {
      holders: c.holders.map(h => (h === 'puff' ? 'puff' : h !== null)), door: c.door, phase: c.phase, nell: c.nell,
      singing: c.phase === 'sing' && c.note !== null, note: sees ? c.note : null,
      pad: sees && c.phase === 'listen' && c.mistakes >= 2 ? c.tune[c.idx] : null,
      round: c.tune.length,
    };
  },
};
