// Chapter 2: the colour bridge (great staircase).
import { C2, SIGNS, ringAngle, polar } from '../../layout/rooms.js';
import { say, quiet } from '../lines.js';
import { dist, present, anyNear, canHelp, emit, progress, setLights } from '../util.js';
import { shuffle, randInt } from '../rng.js';

function newPuzzle(s, g) {
  const c = s.ch;
  const choices = SIGNS.filter(k => k !== c.right);
  c.right = choices[randInt(s, choices.length)];
  const n = g === 0 ? 2 : 3;
  const signs = shuffle(s, [c.right, ...shuffle(s, SIGNS.filter(k => k !== c.right)).slice(0, n - 1)]);
  const spots = shuffle(s, [0, 1, 2]);
  c.gap = g; c.pressed = false;
  c.pieces = signs.map((sign, i) => ({ id: `piece${g}_${i}`, sign, spot: spots[i], st: 'hang', t: 0 }));
}
const past = (s, g) => present(s).some(p => ringAngle(p.x, p.z) < C2.gaps[g][0] - 2);
const solving = step => ['s2', 's3', 's4', 's5'].includes(step);

export default {
  init(s) { s.ch = { gap: 0, closed: [false, false, false, false], pieces: [], right: null, pressed: false, peach: 'sleep', door: false }; },
  steps: [
    { id: 's1', enter: s => say(s, 'c2.intro'), update: s => s.stepT >= 4 },
    ...[0, 1, 2, 3].map(g => ({
      id: 's' + (g + 2),
      enter(s) { newPuzzle(s, g); if (g === 0) say(s, 'c2.child', 'c2.keeper'); },
      update: s => s.ch.closed[g] && past(s, g),
      skip: s => { s.ch.closed[g] = true; },
    })),
    { id: 's6', enter(s) { s.ch.pieces = []; say(s, 'c2.sleeper'); }, update: s => s.ch.peach !== 'sleep', skip: s => { s.ch.peach = 'awake'; } },
    {
      id: 's7',
      enter(s) { s.ch.peach = 'wake'; emit(s, 'yawn', C2.peach); },
      update: s => s.ch.peach === 'awake' && quiet(s) && (s.stepT >= 17 || (s.stepT >= 5 && anyNear(s, C2.door, 1.3))),
    },
  ],
  tick(s, dt, step) {
    const c = s.ch;
    for (const piece of c.pieces) {
      if (piece.st !== 'fly' && piece.st !== 'wrong') continue;
      piece.t -= dt;
      if (piece.t > 0) continue;
      if (piece.st === 'fly') {
        piece.st = 'done'; c.closed[c.gap] = true; progress(s);
        emit(s, 'right', { gap: c.gap, sign: piece.sign }); say(s, 'c2.yes');
      } else piece.st = 'hang';
    }
    if (step === 's7' && c.peach === 'wake' && s.stepT >= 2) {
      c.peach = 'awake'; c.door = true; setLights(s, 2); say(s, 'c2.peach', 'c2.exit'); progress(s);
    }
  },
  items(s, step) {
    const c = s.ch, list = [];
    if (solving(step) && !c.closed[c.gap]) for (const p of c.pieces) if (p.st === 'hang') list.push({ id: p.id, ...C2.spots[p.spot], spell: 'move', pick: 1.0 });
    if (step === 's6') list.push({ id: 'peach', x: C2.peach.x, y: 0.4, z: C2.peach.z, who: 'helper', reach: 1.5, pick: 0.8, icon: 'hand' });
    return list;
  },
  use(s, p, item) { if (item.id === 'peach') { s.ch.peach = 'wake'; progress(s); } },
  cast(s, p, item) {
    const c = s.ch, piece = c.pieces.find(x => x.id === item.id);
    if (!piece || c.pieces.some(x => x.st === 'fly')) return;
    if (piece.sign === c.right) { piece.st = 'fly'; piece.t = 1.6; progress(s); emit(s, 'glide', { id: piece.id, gap: c.gap }); }
    else { piece.st = 'wrong'; piece.t = 1; emit(s, 'wrong', { id: piece.id }); say(s, 'c2.no'); }
  },
  act(s, p, step) {
    if (!solving(step) || s.ch.closed[s.ch.gap] || !canHelp(s, p)) return false;
    s.ch.pressed = true; emit(s, 'bubble'); return true;
  },
  idleIcon: (s, step) => (solving(step) && !s.ch.closed[s.ch.gap] ? 'bubble' : null),
  need(s, step) {
    const c = s.ch;
    if (!solving(step) || c.closed[c.gap] || c.pieces.some(x => x.st !== 'hang') || !(c.pressed || s.stepT > 10)) return null;
    return c.pieces.find(x => x.sign === c.right).id;
  },
  hint(s, step) {
    const c = s.ch;
    if (solving(step)) {
      if (c.closed[c.gap]) return polar(5.4, C2.gaps[c.gap][0] - 8);
      return { x: s.puff.x, z: s.puff.z };
    }
    if (step === 's6') return C2.peach;
    if (step === 's7') return C2.door;
    return null;
  },
  view(s, sees) {
    const c = s.ch;
    return { closed: c.closed, gap: c.gap, pieces: c.pieces.map(p => ({ ...p })), bubble: sees && c.pieces.length && !c.closed[c.gap] ? c.right : null, peach: c.peach, door: c.door };
  },
};
