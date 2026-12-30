// data/save.json: written to a temporary file first, then renamed.
import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { cleanName } from '../shared/protocol.js';

const VERSION = 1;

export function loadSave(dir) {
  const file = join(dir, 'save.json');
  let text;
  try { text = readFileSync(file, 'utf8'); } catch { return null; }
  try {
    const s = JSON.parse(text);
    if (s.version !== VERSION || !Number.isInteger(s.finished) || s.finished < 0 || s.finished > 5 || !Number.isInteger(s.seed)) throw new Error('bad save');
    const names = Object.fromEntries(Object.entries(s.names || {}).map(([k, v]) => [k, cleanName(v)]).filter(([, v]) => v));
    return { finished: s.finished, seed: s.seed, names };
  } catch {
    renameSync(file, join(dir, 'save.broken.json'));
    console.log('The save file could not be read. It is kept as save.broken.json and a new game starts.');
    return null;
  }
}

export const saveContents = state => ({
  version: VERSION, finished: state.finished, seed: state.seed, names: state.names,
  characters: state.players.map(p => ({ char: p.char, name: p.name })),
});

export function writeSave(dir, contents) {
  mkdirSync(dir, { recursive: true });
  const tmp = join(dir, 'save.json.tmp');
  writeFileSync(tmp, JSON.stringify(contents, null, 2));
  renameSync(tmp, join(dir, 'save.json'));
}
