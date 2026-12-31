// Emberwick server: serves the built game and runs one family game.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { networkInterfaces } from 'node:os';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { WebSocketServer } from 'ws';
import { createRoom } from './room.js';
import { voiceFiles } from './voice.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };

export function start({ port = 8080, dataDir = join(root, 'data'), voiceDir = join(root, 'voice'), test = false, speed = 1, seed } = {}) {
  const dist = join(root, 'dist');
  const voice = voiceFiles(voiceDir);
  const room = createRoom({ dataDir, voice, test, speed, seed });

  const server = createServer(async (req, res) => {
    try {
      const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      let base = dist, name = path === '/' ? 'index.html' : path === '/version' ? 'version.json' : path.slice(1);
      const spoken = /^voice\/(lt|en)\/([a-z0-9.]+)\.mp3$/.exec(name);
      if (spoken) {
        if (!voice[spoken[1]].includes(spoken[2])) return res.writeHead(404).end();
        base = voiceDir; name = `${spoken[1]}/${spoken[2]}.mp3`;
      }
      if (test && name === 'test-hook.js') { base = join(root, 'server'); }
      const file = normalize(join(base, name));
      if (!file.startsWith(normalize(base) + sep)) return res.writeHead(404).end();
      let body = await readFile(file);
      if (test && name === 'index.html') body = body.toString().replace('<script type="module"', '<script src="test-hook.js"></script>\n<script type="module"');
      res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' }).end(body);
    } catch { res.writeHead(404).end(); }
  });
  const sockets = new WebSocketServer({ server, maxPayload: 4096 });
  sockets.on('connection', ws => room.connect(ws));

  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '0.0.0.0', () => resolve({
      port: server.address().port,
      room,
      close: () => new Promise(done => {
        room.stop();
        for (const ws of sockets.clients) ws.terminate();
        server.closeAllConnections();
        server.close(() => done());
      }),
    }));
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const env = process.env, test = env.EMBERWICK_TEST === '1';
  const { port } = await start({
    port: +(env.PORT || 8080), dataDir: env.DATA_DIR || undefined, voiceDir: env.VOICE_DIR || undefined, test,
    speed: test ? Math.max(1, +env.EMBERWICK_SPEED || 1) : 1, seed: test && env.EMBERWICK_SEED ? +env.EMBERWICK_SEED : undefined,
  });
  const addresses = Object.values(networkInterfaces()).flat().filter(a => a && a.family === 'IPv4' && !a.internal);
  console.log('Emberwick is running. Open one of these addresses on the home network:');
  for (const a of addresses) console.log(`  http://${a.address}:${port}`);
  console.log(`  http://localhost:${port}  (only on this machine)`);
  const stop = () => process.exit(0);
  process.on('SIGTERM', stop);
  process.on('SIGINT', stop);
}
