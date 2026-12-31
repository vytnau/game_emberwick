// Message limits and checks shared by the server and the client.
export const PROTOCOL = 1;
export const MAX_MESSAGE = 1024;
export const MAX_PER_SECOND = 40;
export const MAX_CONNECTIONS = 8;
export const NAME_LENGTH = 12;

export const cleanName = name => (typeof name === 'string' ? Array.from(name.replace(/[^\p{L}\p{N} -]/gu, '').replace(/\s+/g, ' ').trim()).slice(0, NAME_LENGTH).join('').trim() : '');

const num = (v, max) => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= max;
const CHARS = ['helper', 'juno', 'milo', 'ada', 'theo'];
const SPELLS = ['light', 'move', 'freeze'];
const UI = ['go', 'skip', 'again', 'newGame', 'menu'];

// Returns a clean copy of a valid client message, or null.
export function parseClientMessage(text) {
  if (typeof text !== 'string' || text.length > MAX_MESSAGE) return null;
  let m;
  try { m = JSON.parse(text); } catch { return null; }
  if (!m || typeof m !== 'object' || Array.isArray(m)) return null;
  switch (m.t) {
    case 'hello': return { t: 'hello', token: typeof m.token === 'string' && m.token.length <= 64 ? m.token : null };
    case 'pick': return CHARS.includes(m.char) ? { t: 'pick', char: m.char, name: cleanName(m.name) } : null;
    case 'move': return num(m.x, 1) && num(m.z, 1) ? { t: 'move', x: m.x, z: m.z } : null;
    case 'walkTo': return num(m.x, 20) && num(m.z, 20) ? { t: 'walkTo', x: m.x, z: m.z } : null;
    case 'act': return { t: 'act' };
    case 'cast': return typeof m.target === 'string' && m.target.length <= 24 && (m.spell === null || SPELLS.includes(m.spell)) ? { t: 'cast', spell: m.spell, target: m.target } : null;
    case 'ui': return UI.includes(m.do) ? { t: 'ui', do: m.do } : null;
    case 'ping': return num(m.at, 1e15) ? { t: 'ping', at: m.at } : null;
    case 'test': return typeof m.jump === 'string' && /^c[1-5]\.s[1-7]$/.test(m.jump) ? { t: 'test', jump: m.jump } : null;
    default: return null;
  }
}
