// The one family game: connections, the 20 Hz loop, and what each player is told.
import { randomUUID, randomInt } from 'node:crypto';
import { createGame, step, jumpTo } from '../shared/sim/game.js';
import { view, eventsFor } from '../shared/sim/view.js';
import { parseClientMessage, MAX_CONNECTIONS, MAX_PER_SECOND, PROTOCOL } from '../shared/protocol.js';
import { loadSave, saveContents, writeSave } from './save.js';

const TICK = 0.05;

export function createRoom({ dataDir, voice, test = false, speed = 1, seed }) {
  const newSeed = () => seed ?? randomInt(1, 2 ** 31);
  const saved = loadSave(dataDir);
  let state = createGame({ seed: saved?.seed ?? newSeed(), finished: saved?.finished ?? 0, names: saved?.names ?? {} });
  let inputs = [], count = 0;
  const clients = new Map(); // socket -> client
  const tokens = new Map(); // token -> player number
  let nextId = 1;
  let lastSaved = JSON.stringify([state.finished, state.names]);

  const send = (ws, message) => { if (ws.readyState === 1) ws.send(JSON.stringify(message)); };

  function connect(ws) {
    if (clients.size >= MAX_CONNECTIONS) { ws.close(1013, 'full'); return; }
    const client = { pid: null, sent: {}, window: 0, used: 0 };
    clients.set(ws, client);
    ws.on('error', () => {});
    ws.on('message', (data, binary) => {
      try { if (!binary) receive(ws, client, data.toString()); } catch (e) { console.error('message ignored:', e.message); }
    });
    ws.on('close', () => {
      clients.delete(ws);
      if (client.pid && ![...clients.values()].some(c => c.pid === client.pid)) inputs.push({ p: client.pid, t: 'leave' });
    });
  }

  function receive(ws, client, text) {
    const now = Math.floor(Date.now() / 1000);
    if (now !== client.window) { client.window = now; client.used = 0; }
    if (++client.used > MAX_PER_SECOND) return;
    const m = parseClientMessage(text);
    if (!m) return;
    if (m.t === 'ping') return send(ws, { t: 'pong', at: m.at });
    if (m.t === 'hello') {
      if (client.pid) return;
      let token = m.token, pid = tokens.get(token);
      if (!pid) { token = randomUUID(); pid = nextId++; tokens.set(token, pid); }
      for (const [other, c] of clients) if (c !== client && c.pid === pid) { c.pid = null; other.close(4000, 'replaced'); }
      client.pid = pid;
      inputs.push({ p: pid, t: 'join' });
      const char = state.players.find(p => p.id === pid)?.char ?? null;
      return send(ws, { t: 'welcome', id: pid, token, v: PROTOCOL, voice, hasSave: state.finished > 0, char, names: state.names, test });
    }
    if (!client.pid) return;
    if (m.t === 'test') { if (test && state.screen !== 'lobby') jumpTo(state, m.jump); return; }
    if (m.t === 'ui' && (m.do === 'newGame' || m.do === 'again')) m.seed = newSeed();
    inputs.push({ ...m, p: client.pid });
  }

  function tick() {
    const events = new Map();
    let pending = inputs;
    inputs = [];
    for (let i = 0; i < speed; i++) {
      state = step(state, pending, TICK);
      pending = [];
      if (state.events.length) for (const c of clients.values()) if (c.pid) events.set(c, [...(events.get(c) || []), ...eventsFor(state, c.pid)]);
    }
    const now = JSON.stringify([state.finished, state.names]);
    if (now !== lastSaved) {
      lastSaved = now;
      try { writeSave(dataDir, saveContents(state)); } catch (e) { console.error('could not save:', e.message); }
    }
    count++;
    for (const [ws, client] of clients) {
      if (!client.pid) continue;
      const full = count % 40 === 0 || !client.sent.ch;
      const message = { t: 'state', n: count, full };
      for (const [key, value] of Object.entries(view(state, client.pid))) {
        const json = JSON.stringify(value);
        if (full || client.sent[key] !== json) { message[key] = value; client.sent[key] = json; }
      }
      send(ws, message);
      for (const e of events.get(client) || []) send(ws, { ...e, t: 'event' });
    }
  }

  const timer = setInterval(() => { try { tick(); } catch (e) { console.error(e); } }, TICK * 1000);
  return { connect, stop: () => clearInterval(timer), get state() { return state; } };
}
