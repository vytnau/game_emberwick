// Choices remembered on this device.
const KEY = 'emberwick.settings';
const stored = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })();

export const settings = {
  lang: stored.lang === 'lt' || stored.lang === 'en' ? stored.lang : (navigator.language || '').toLowerCase().startsWith('lt') ? 'lt' : 'en',
  sound: stored.sound ?? 0.6,
  music: stored.music ?? 0.35,
  voice: stored.voice ?? true,
  quality: stored.quality ?? 'auto',
  char: stored.char ?? null,
  name: stored.name ?? '',
};
const listeners = [];
export const onSetting = f => listeners.push(f);
export function change(key, value) {
  settings[key] = value;
  try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* private window */ }
  if (key === 'lang') document.documentElement.lang = value;
  listeners.forEach(f => f(key, value));
}
document.documentElement.lang = settings.lang;
