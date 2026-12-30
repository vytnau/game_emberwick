// The browser game: it draws what the server says and sends what the player does.
import { connect } from './net.js';
import { createWorld } from './world/world.js';
import { createPredictor, createSmoother } from './predict.js';

const world = createWorld(document.getElementById('view'));
const predictor = createPredictor(), smoother = createSmoother();
const state = {};
let me = null, last = performance.now(), dir = null;
const listeners = [];

const net = connect({
  onWelcome: w => { me = w.id; for (const k of Object.keys(state)) delete state[k]; predictor.reset(); },
  onState: s => {
    Object.assign(state, s);
    smoother.push(state.players, performance.now() / 1000);
  },
  onEvent: e => listeners.forEach(f => f(e)),
  onOpenChange: () => {},
});

const own = () => state.players?.find(p => p.id === me);

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - last) / 1000), t = now / 1000;
  last = now;
  world.show(state.screen === 'play' ? 'c' + state.ch : null);
  if (state.screen !== 'play') return;
  const mine = own(), body = mine && predictor.step(mine, state, dir, dt);
  world.frame({ players: state.players, puffState: state.actors.puff, chapter: state.ch, objects: state.objects, step: state.step, where: p => (p.id === me && body ? body : smoother.at(p, t)) }, body, dt, t);
  world.view.watch(dt);
}
requestAnimationFrame(frame);
addEventListener('resize', () => world.resize(innerWidth, innerHeight));

globalThis.__emberwickTest?.({ state, send: m => net.send(m), world, me: () => me });
