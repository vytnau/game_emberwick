// Network, joining, leaving, coming back, saving, secrets and broken messages.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import WebSocket from 'ws';
import { start } from '../../server/index.js';
import { parseClientMessage } from '../../shared/protocol.js';

const dir = () => mkdtempSync(join(tmpdir(), 'emberwick-'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const running = [];
test.afterEach(async () => { while (running.length) await running.pop().close(); });
const boot = async (options = {}) => { const s = await start({ port: 0, dataDir: dir(), test: true, seed: 5, ...options }); running.push(s); return s; };

async function client(server, token) {
  const ws = new WebSocket(`ws://127.0.0.1:${server.port}`);
  const c = { ws, state: {}, events: [], welcome: null, closed: false, raw: [] };
  ws.on('message', data => {
    const m = JSON.parse(data);
    c.raw.push(m);
    if (m.t === 'welcome') c.welcome = m;
    if (m.t === 'state') Object.assign(c.state, m);
    if (m.t === 'event') c.events.push(m);
  });
  ws.on('close', () => (c.closed = true));
  ws.on('error', () => {});
  c.send = m => ws.send(typeof m === 'string' ? m : JSON.stringify(m));
  c.until = async (pred, what = 'state') => {
    for (let i = 0; i < 1500; i++) { if (pred()) return; await sleep(10); }
    throw new Error('timed out waiting for ' + what);
  };
  await new Promise((resolve, reject) => { ws.once('open', resolve); ws.once('error', reject); });
  c.send({ t: 'hello', token, v: 1 });
  await c.until(() => c.welcome, 'welcome');
  return c;
}
const join4 = async server => {
  const all = [];
  for (const char of ['helper', 'juno', 'milo', 'ada']) {
    const c = await client(server);
    c.send({ t: 'pick', char, name: '' });
    await c.until(() => c.state.players?.some(p => p.char === char), 'pick ' + char);
    all.push(c);
  }
  return all;
};

test('four connections play at once; a taken character is refused', async () => {
  const server = await boot();
  const all = await join4(server);
  await all[0].until(() => all[0].state.players.length === 4);
  const fifth = await client(server);
  fifth.send({ t: 'pick', char: 'juno', name: 'X' });
  await fifth.until(() => fifth.events.some(e => e.kind === 'taken'), 'taken');
});

test('a player who drops in the middle of a puzzle comes back to the same character', async () => {
  const server = await boot();
  const all = await join4(server);
  all[0].send({ t: 'test', jump: 'c2.s3' });
  await all[0].until(() => all[0].state.step === 'c2.s3' && all[0].state.objects.pieces.length === 3, 'puzzle');
  const { token, id } = all[1].welcome;
  const pieces = JSON.stringify(all[0].state.objects.pieces);
  all[1].ws.terminate();
  await all[0].until(() => all[0].state.players.find(p => p.id === id)?.connected === false, 'sleeping');
  const back = await client(server, token);
  assert.equal(back.welcome.id, id);
  assert.equal(back.welcome.char, 'juno');
  await back.until(() => back.state.players?.find(p => p.id === id)?.connected === true, 'awake');
  assert.equal(back.state.step, 'c2.s3');
  assert.equal(JSON.stringify(back.state.objects.pieces), pieces);
});

test('going to the main menu frees the character and keeps the progress', async () => {
  const server = await boot();
  const all = await join4(server);
  const [helper, juno] = all;
  helper.send({ t: 'test', jump: 'c2.s3' });
  await helper.until(() => helper.state.step === 'c2.s3', 'jump');
  juno.send({ t: 'ui', do: 'menu' });
  await helper.until(() => helper.state.players.length === 3, 'left');
  assert.ok(!helper.state.players.some(p => p.char === 'juno'));
  assert.equal(helper.state.step, 'c2.s3');
  // a reconnect from the menu does not put the character back
  const back = await client(server, juno.welcome.token);
  assert.equal(back.welcome.char, null);
  back.send({ t: 'pick', char: 'theo', name: '' });
  await back.until(() => back.state.players?.some(p => p.char === 'theo' && p.connected), 'back');
  assert.equal(back.state.step, 'c2.s3');
});

test('after a restart the game continues at the start of the current chapter', async () => {
  const dataDir = dir();
  let server = await boot({ dataDir, speed: 10 });
  let c = await client(server);
  c.send({ t: 'pick', char: 'helper', name: 'Ugnė' });
  await c.until(() => c.state.screen === 'play');
  c.send({ t: 'test', jump: 'c1.s7' });
  await c.until(() => c.state.screen === 'map', 'map');
  const save = JSON.parse(readFileSync(join(dataDir, 'save.json'), 'utf8'));
  assert.equal(save.finished, 1);
  assert.equal(save.seed, 5);
  assert.deepEqual(save.names, { helper: 'Ugnė' });
  assert.deepEqual(save.characters, [{ char: 'helper', name: 'Ugnė' }]);
  await running.pop().close();
  server = await boot({ dataDir });
  c = await client(server, c.welcome.token);
  assert.equal(c.welcome.hasSave, true);
  assert.equal(c.welcome.char, null);
  c.send({ t: 'pick', char: 'helper', name: 'Ugnė' });
  await c.until(() => c.state.step === 'c2.s1', 'chapter 2');
  assert.equal(c.state.lights.n, 1);
});

test('a broken save file is kept and a new game starts', async () => {
  const dataDir = dir();
  writeFileSync(join(dataDir, 'save.json'), '{ not json');
  const server = await boot({ dataDir });
  const c = await client(server);
  assert.equal(c.welcome.hasSave, false);
  assert.ok(existsSync(join(dataDir, 'save.broken.json')));
});

test('secrets are sent only to the helper, or to everyone when there is no helper', async () => {
  const server = await boot();
  const helper = await client(server), keeper = await client(server);
  helper.send({ t: 'pick', char: 'helper', name: '' });
  keeper.send({ t: 'pick', char: 'juno', name: '' });
  await keeper.until(() => keeper.state.players?.length === 2);
  const jump = async id => { helper.send({ t: 'test', jump: id }); await keeper.until(() => keeper.state.step === id && helper.state.step === id, id); await sleep(150); };

  await jump('c1.s3');
  assert.equal(helper.state.objects.prints.length, 7);
  assert.deepEqual(keeper.state.objects.prints.map(p => p.i), [2, 4, 6], 'keepers see only the dark patches');
  await jump('c2.s3');
  assert.ok(helper.state.objects.bubble);
  assert.equal(keeper.state.objects.bubble, null);
  await jump('c3.s2');
  assert.equal(helper.state.objects.moths.length, 6);
  assert.equal(keeper.state.objects.moths.length, 0);
  assert.ok(!keeper.state.objects.items.some(i => i.id.startsWith('moth')));
  await jump('c4.s3');
  keeper.send({ t: 'cast', spell: null, target: 'wheel0' });
  await helper.until(() => helper.events.some(e => e.kind === 'sing' && e.note !== undefined), 'song');
  await sleep(1500);
  assert.ok(keeper.events.some(e => e.kind === 'sing'));
  assert.ok(keeper.events.filter(e => e.kind === 'sing').every(e => e.note === undefined));
  for (const m of keeper.raw) {
    if (m.objects?.note != null || m.objects?.tune || m.objects?.pad != null) assert.fail('a keeper was told the bell order');
    assert.ok(!('seed' in m) && !('rng' in m));
  }
  helper.ws.terminate();
  await keeper.until(() => keeper.state.players.find(p => p.char === 'helper').connected === false);
  keeper.send({ t: 'test', jump: 'c2.s3' });
  await keeper.until(() => keeper.state.step === 'c2.s3' && keeper.state.objects.bubble, 'bubble for the keeper');
});

test('1000 random broken messages do not stop the server', async () => {
  const server = await boot();
  const good = await client(server);
  good.send({ t: 'pick', char: 'helper', name: '' });
  await good.until(() => good.state.screen === 'play');
  const bad = await client(server);
  const junk = ['', '{', 'null', '[]', '1', '"x"', '{"t":1}', '{"t":"pick","char":"__proto__"}', '{"t":"move","x":"1","z":0}', '{"t":"move","x":1e999,"z":0}', '{"t":"walkTo"}', '{"t":"cast","spell":"fire","target":{}}', '{"t":"ui","do":"reboot"}', '{"t":"test","jump":"c9.s9"}', 'x'.repeat(3000), '{"__proto__":{"t":"act"}}'];
  for (let i = 0; i < 1000; i++) {
    const random = Buffer.from(Array.from({ length: 1 + (i % 90) }, (_, k) => (i * 31 + k * 17) % 256));
    if (i % 2) bad.ws.send(random);
    else bad.send(junk[(i / 2) % junk.length]);
  }
  bad.send(random => random);
  const huge = await client(server);
  huge.send('x'.repeat(100000));
  await huge.until(() => huge.closed, 'oversized message closes only its own connection');
  const before = good.state.tick;
  await good.until(() => good.state.tick > before + 5, 'ticks');
  const late = await client(server);
  assert.ok(late.welcome);
});

test('at most 8 connections', async () => {
  const server = await boot();
  for (let i = 0; i < 8; i++) await client(server);
  const ninth = new WebSocket(`ws://127.0.0.1:${server.port}`);
  const code = await new Promise(resolve => ninth.on('close', resolve));
  assert.equal(code, 1013);
});

test('names keep only letters, digits, spaces and hyphens, at most 12', () => {
  const name = n => parseClientMessage(JSON.stringify({ t: 'pick', char: 'ada', name: n })).name;
  assert.equal(name('<img src=x>'), 'img srcx');
  assert.equal(name('  Eglė-Marija Žalioji '), 'Eglė-Marija');
  assert.equal(name(42), '');
});

test('files outside the game are not served', async () => {
  const server = await boot();
  const get = async path => (await fetch(`http://127.0.0.1:${server.port}${path}`)).status;
  assert.equal(await get('/'), 200);
  assert.equal(await get('/version'), 200);
  assert.equal(await get('/..%2fpackage.json'), 404);
  assert.equal(await get('/voice/lt/c1.puff.mp3'), 404);
});
