// Chapter 5: good morning, Lamp (lamp room), and the party.
import { C5 } from '../../layout/rooms.js';
import { say, quiet } from '../lines.js';
import { dist, present, keepers, helperOf, anyNear, canHelp, emit, progress, setLights } from '../util.js';

const placed = c => c.holders.filter(h => h !== 'empty').length;
const carried = s => s.players.filter(p => p.carry).length;
const basket = s => 5 - placed(s.ch) - carried(s);
const lamp = { x: 0, z: 0 };

export default {
  init(s) { s.ch = { ivo: 'sit', nell: 'away', holders: Array(5).fill('empty'), pressed: [], party: false, candles: 0, dance: 0 }; },
  steps: [
    { id: 's1', enter: s => say(s, 'c5.ivo'), update: s => s.stepT >= 12 || (s.stepT >= 2 && anyNear(s, C5.ivo, 2)) },
    {
      id: 's2',
      enter(s) { s.ch.nell = 'run'; progress(s); say(s, 'c5.ivo2', 'c5.nell', 'c5.hug'); },
      update(s) {
        if (s.stepT < 3 || !quiet(s)) return false;
        s.ch.ivo = 'stand'; s.ch.nell = 'here'; setLights(s, 5); return true;
      },
      skip: s => { s.ch.ivo = 'stand'; s.ch.nell = 'here'; s.lights = 5; },
    },
    {
      id: 's3', enter: s => say(s, 'c5.keeper', 'c5.child'), update: s => s.ch.holders.every(h => h === 'lit'),
      skip: s => { s.ch.holders.fill('lit'); },
    },
    {
      id: 's4', enter: s => say(s, 'c5.all'),
      update: s => present(s).length > 0 && present(s).every(p => s.ch.pressed.includes(p.id)),
    },
    { id: 's5', enter(s) { emit(s, 'wake'); say(s, 'c5.awake'); }, update: s => s.stepT >= 9 },
    { id: 's6', enter(s) { s.ch.party = true; s.ch.ivo = 'stand'; s.ch.nell = 'here'; s.finished = 5; emit(s, 'party'); say(s, 'c5.party'); }, update: () => false },
  ],
  tick(s, dt, step) {
    const c = s.ch;
    if (c.candles > 0) c.candles = Math.max(0, c.candles - dt);
    if (step === 's2') c.ivo = s.stepT > 2 ? 'hug' : 'sit';
    if (step === 's2' && s.stepT > 2) c.nell = 'hug';
    for (const p of s.players) if (p.carry && !p.connected) p.carry = false; // the light goes back to the basket
  },
  items(s, step) {
    const c = s.ch, list = [];
    if (step === 's3') {
      if (basket(s) > 0) list.push({ id: 'basket', x: C5.basket.x, y: 0.4, z: C5.basket.z, who: 'keeper', reach: 1.2, pick: 0.6, icon: 'hand', skip: p => p.carry });
      C5.holders.forEach((h, i) => {
        if (c.holders[i] === 'empty') list.push({ id: 'holder' + i, ...h, y: 0.9, who: 'keeper', reach: 1.4, pick: 0.55, icon: 'hand', skip: p => !p.carry });
        if (c.holders[i] === 'light') list.push({ id: 'holder' + i, ...h, y: 0.9, who: 'helper', reach: 1.4, pick: 0.55, icon: 'puff' });
      });
    }
    if (step === 's4') list.push({ id: 'lamp', x: 0, y: 2.5, z: 0, who: 'any', reach: 3.2, pick: 1.4, icon: 'hand' });
    if (c.party) {
      list.push({ id: 'cake', x: C5.cake.x, y: 1.3, z: C5.cake.z, who: 'any', reach: 1.8, pick: 0.9, icon: 'puff' });
      C5.foglings.forEach(([, x, z], i) => list.push({ id: 'fog' + i, x, y: 0.5, z, who: 'any', reach: 1.0, pick: 0.6, icon: 'note', remote: true, party: true }));
    }
    return list;
  },
  use(s, p, item) {
    const c = s.ch;
    if (item.id === 'basket') { if (!p.carry && basket(s) > 0) { p.carry = true; progress(s); emit(s, 'pickup'); } return; }
    if (item.id === 'lamp') { if (!c.pressed.includes(p.id)) { c.pressed.push(p.id); progress(s); emit(s, 'press', { who: p.char }); } return; }
    if (item.id === 'cake') { c.candles = 5; emit(s, 'candles'); return; }
    if (item.id.startsWith('fog')) { emit(s, 'giggle', { id: item.id }); return; }
    const i = +item.id.slice(6);
    if (c.holders[i] === 'empty' && p.carry) { p.carry = false; c.holders[i] = 'light'; progress(s); emit(s, 'place', { i }); }
    else if (c.holders[i] === 'light' && canHelp(s, p)) { c.holders[i] = 'lit'; p.anim = { k: 'blow', t: 0.8 }; progress(s); emit(s, 'blow', { i }); }
  },
  // Puff places a light when there is no keeper
  cast(s, p, item) {
    const i = +item.id.slice(6);
    if (s.ch.holders[i] === 'empty' && basket(s) > 0) { s.ch.holders[i] = 'light'; progress(s); emit(s, 'place', { i }); }
  },
  act(s, p, step) {
    if (step !== 's6' || p.char !== 'helper') return false;
    const kind = s.ch.dance++ % 3;
    const who = present(s).filter(o => dist(o, p) <= 3.5);
    for (const o of who) o.anim = { k: 'dance' + kind, t: 4 };
    emit(s, 'dance', { kind, ids: who.map(o => o.id), x: p.x, z: p.z });
    return true;
  },
  idleIcon: (s, step) => (step === 's6' ? 'note' : null),
  need(s, step) {
    const c = s.ch;
    if (step !== 's3' || c.holders.includes('light') || basket(s) <= 0) return null;
    const i = c.holders.indexOf('empty');
    return i < 0 ? null : 'holder' + i;
  },
  hint(s, step) {
    const c = s.ch;
    if (step === 's1') return C5.ivo;
    if (step === 's3') {
      const lightAt = c.holders.indexOf('light');
      if (lightAt >= 0) return C5.holders[lightAt];
      return carried(s) ? C5.holders[c.holders.indexOf('empty')] : C5.basket;
    }
    if (step === 's4') return { x: 0, z: 2.2 };
    return null;
  },
  view(s) {
    const c = s.ch;
    return {
      ivo: c.ivo, nell: c.nell, holders: c.holders, basket: basket(s), party: c.party, candles: c.candles,
      pressed: s.players.filter(p => c.pressed.includes(p.id)).map(p => p.char),
    };
  },
};
