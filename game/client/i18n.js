// Every word on screen comes from the two string files.
import lt from '../content/strings.lt.json' with { type: 'json' };
import en from '../content/strings.en.json' with { type: 'json' };
import { settings } from './settings.js';

const all = { lt, en };
export const t = (key, values = {}) => (all[settings.lang][key] ?? key).replace(/\{(\w+)\}/g, (m, k) => values[k] ?? m);
