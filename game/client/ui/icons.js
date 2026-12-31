// Icons and pictures of the interface, as drawn in the designs.
const svg = (box, body, cls = '') => `<svg class="${cls}" viewBox="${box}" aria-hidden="true" focusable="false">${body}</svg>`;

const FLAME = 'M15 2C22 13 27 18 27 26A12 12 0 0 1 3 26C3 18 10 13 15 2Z';
export const flame = lit => svg('0 0 30 40', lit
  ? `<path d="${FLAME}" fill="#ffc46b" stroke="#ffc46b" stroke-width="1.6"/><path d="M15 18C19 24 21 26 21 30A6 6 0 0 1 9 30C9 26 12 24 15 18Z" fill="#fff3d6"/>`
  : `<path d="${FLAME}" fill="rgba(9,36,42,.75)" stroke="#8fb0ae" stroke-width="1.6"/>`, 'flame');

export const mitten = () => svg('0 0 40 48', '<path d="M11 36C6 30 6 18 9 11C12 3 26 3 28 12C29 16 29 19 29 21C33 17 38 18 36 24C34 29 30 33 28 36Z" fill="#6fa54a" stroke="#eef0e4" stroke-width="2"/><rect x="9" y="36" width="21" height="8" rx="3" fill="#e6dcc0"/>');

const icons = {
  hand: ['0 0 100 100', '<path fill="currentColor" d="M34 78C24 68 20 56 22 48C24 42 30 44 31 50L33 56L33 26C33 19 42 19 42 26L43 46L44 18C44 11 53 11 53 18L53 46L57 21C58 15 66 16 65 23L63 49L69 34C71 28 79 30 77 37L70 64C66 78 58 84 48 84C42 84 37 81 34 78Z"/>'],
  bubble: ['0 0 100 100', '<path fill="currentColor" d="M18 24H82V66H52L36 82V66H18Z"/>'],
  bell: ['0 0 100 100', '<path fill="currentColor" d="M50 14C54 14 56 17 56 20C68 24 72 35 72 48C72 62 76 68 82 72V76H18V72C24 68 28 62 28 48C28 35 32 24 44 20C44 17 46 14 50 14ZM40 80H60C60 86 55 90 50 90C45 90 40 86 40 80Z"/>'],
  note: ['0 0 100 100', '<path fill="currentColor" d="M40 22L80 14V66C80 73 73 78 66 77C59 76 56 70 59 65C62 60 68 59 73 61V32L47 37V74C47 81 40 86 33 85C26 84 23 78 26 73C29 68 35 67 40 69Z"/>'],
  puff: ['0 0 100 100', '<path fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" d="M14 38H58C70 38 70 20 58 20C52 20 49 24 49 28M14 54H74C88 54 88 74 74 74C68 74 65 70 65 66M14 70H40"/>'],
  speaker: ['0 0 24 24', '<path d="M4 9.5V14.5H8L13 19V5L8 9.5Z" fill="currentColor"/><path d="M16.5 9A4 4 0 0 1 16.5 15M19 6.5A8 8 0 0 1 19 17.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'],
  gear: ['0 0 24 24', '<path fill="currentColor" fill-rule="evenodd" d="M10.5 2h3l.5 2.6 1.6.7 2.2-1.5 2.1 2.1-1.5 2.2.7 1.6 2.6.5v3l-2.6.5-.7 1.6 1.5 2.2-2.1 2.1-2.2-1.5-1.6.7-.5 2.6h-3l-.5-2.6-1.6-.7-2.2 1.5-2.1-2.1 1.5-2.2-.7-1.6L2 13.500v-3l2.600-.5.7-1.600-1.500-2.200 2.100-2.100 2.200 1.500 1.600-.7ZM12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7Z"/>'],
  play: ['0 0 46 52', '<path d="M4 3L43 26L4 49Z" fill="currentColor"/>'],
};
export const icon = name => svg(icons[name][0], icons[name][1], 'icon');

const SPELL_ICON = {
  light: '<path d="M50 26C58 38 66 45 66 56A16 16 0 0 1 34 56C34 45 42 38 50 26Z"/>',
  move: '<path d="M30 62L50 50L70 62L50 74Z"/><path d="M46 45V31H38L50 18L62 31H54V45Z"/>',
  freeze: '<g stroke-width="6" stroke-linecap="round" fill="none" class="arms">' + [0, 60, 120].map(a => `<path transform="rotate(${a} 50 50)" d="M50 26V74M43 30L50 37L57 30M43 70L50 63L57 70"/>`).join('') + '</g>',
};
export function spell(name, learned, selected) {
  const ring = !learned ? { stroke: '#5f8285', dash: '48 18 48 18 90 18', inner: '#0c3138', ink: '#5f8285', size: 0 }
    : selected ? { stroke: '#ffc46b', dash: '62 20 118 20', inner: '#ffc46b', ink: '#1b2a26', size: 36 }
      : { stroke: '#cfe0da', dash: '240 26', inner: '#0c3138', ink: '#eef0e4', size: 36 };
  return svg('0 0 100 100', `<circle cx="50" cy="50" r="48" fill="rgba(9,36,42,.92)"/><circle cx="50" cy="50" r="43" fill="none" stroke="${ring.stroke}" stroke-width="5" stroke-dasharray="${ring.dash}"/><circle cx="50" cy="50" r="36" fill="${ring.inner}"/><circle cx="50" cy="50" r="31" fill="none" stroke="${ring.ink}" stroke-width="1" opacity=".28"/>${learned ? `<g fill="${ring.ink}" stroke="${ring.ink}">${SPELL_ICON[name]}</g>` : ''}`, 'spell-ring');
}

// who is speaking: the story book, or a face cut out of the picture of the cast
const CROPS = { puff: '384 503 330 330', nell: '735 105 330 330', ivo: '1095 45 320 320', peach: '1385 575 290 290' };
export function portrait(speaker) {
  if (!CROPS[speaker]) return svg('0 0 100 100', '<circle cx="50" cy="50" r="48" fill="#123f47"/><path d="M50 34C42 27 30 25 20 27V70C30 68 42 70 50 77C58 70 70 68 80 70V27C70 25 58 27 50 34Z" fill="#eef0e4"/><path d="M50 34V77" stroke="#123f47" stroke-width="3"/>', 'portrait');
  return `<svg class="portrait face" viewBox="${CROPS[speaker]}" aria-hidden="true" focusable="false"><image href="assets/cast.jpg" width="1920" height="1080"/></svg>`;
}

// the four signs, each with its own colour and shape
const SIGN_SHAPE = {
  circle: '<circle cx="128" cy="128" r="62"/>',
  star: '<path d="M128 50L149 105L208 108L162 145L178 202L128 170L78 202L94 145L48 108L107 105Z"/>',
  moon: '<path d="M172 79A72 72 0 1 0 172 177Q100 128 172 79Z"/>',
  heart: '<path d="M128 202C30 130 48 62 92 62C114 62 126 78 128 92C130 78 142 62 164 62C208 62 226 130 128 202Z"/>',
};
export const sign = (name, color) => svg('0 0 256 256', `<circle cx="128" cy="128" r="124" fill="#eef0e4"/><circle cx="128" cy="128" r="108" fill="${color}"/><g fill="#fff4d8" transform="translate(128 128) scale(.86) translate(-128 -128)">${SIGN_SHAPE[name]}</g>`, 'sign');

// a phone being turned on its side
export const rotate = svg('0 0 200 200', '<g fill="none" stroke="#eef0e4" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"><g class="phone"><rect x="70" y="45" width="60" height="110" rx="10"/><path d="M92 140h16"/></g><path d="M40 70A70 70 0 0 1 80 32M80 32l-20 0M80 32l-6 18M160 130a70 70 0 0 1-40 38M120 168l20 0M120 168l6-18"/></g>', 'rotate');
