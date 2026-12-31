// The family's own recordings. The list is made once at startup; missing files are normal.
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { LINES } from '../shared/sim/lines.js';

export function voiceFiles(dir) {
  const list = lang => {
    try { return readdirSync(join(dir, lang)).filter(f => f.endsWith('.mp3')).map(f => f.slice(0, -4)).filter(id => LINES[id]); } catch { return []; }
  };
  return { lt: list('lt'), en: list('en') };
}
