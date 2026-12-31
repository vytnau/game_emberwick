// Every sound and the music are made here with the Web Audio API. There are no audio files.
import { PEAK, BELLS, FOOTPRINTS, DUCK_DB } from './levels.js';
import { settings, onSetting } from '../settings.js';

const rand = (a, b) => a + Math.random() * (b - a);

export function createAudio() {
  let ctx = null, fx, music, duck, noise, mothNodes = null, humNodes = null, timer = null;
  let tune = { chapter: 0, party: false, beat: 0, at: 0, notes: [] };
  const played = []; // the last sounds, for tests

  function start() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    ctx = new Context();
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -12; limiter.knee.value = 4; limiter.ratio.value = 20; limiter.attack.value = 0.003; limiter.release.value = 0.2;
    limiter.connect(ctx.destination);
    fx = ctx.createGain(); music = ctx.createGain(); duck = ctx.createGain();
    fx.gain.value = settings.sound; music.gain.value = settings.music;
    fx.connect(limiter); music.connect(duck); duck.connect(limiter);
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    sea();
    timer ||= setInterval(schedule, 100);
  }
  onSetting((key, value) => {
    if (!ctx) return;
    if (key === 'sound') fx.gain.setTargetAtTime(value, ctx.currentTime, 0.05);
    if (key === 'music') music.gain.setTargetAtTime(value, ctx.currentTime, 0.05);
  });

  // Moves a volume or side towards a value, but only when it changes: every call adds work to the
  // audio engine's timeline, and these are asked for on every picture.
  const aimed = new WeakMap();
  function aim(param, value, speed) {
    const last = aimed.get(param) ?? param.value;
    if (last === value || (value !== 0 && Math.abs(value - last) < 0.002)) return;
    aimed.set(param, value);
    param.setTargetAtTime(value, ctx.currentTime, speed);
  }

  // ---- building blocks ----
  function envelope(at, peak, attack, decay, out = fx) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(peak, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay);
    g.connect(out);
    return g;
  }
  function tone(freq, { at = 0, peak = PEAK.effect, attack = 0.005, decay = 1.2, type = 'sine', to = 0, out = fx } = {}) {
    const t = ctx.currentTime + at, o = ctx.createOscillator();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.linearRampToValueAtTime(to, t + attack + decay);
    o.connect(envelope(t, peak, attack, decay, out));
    o.start(t); o.stop(t + attack + decay + 0.05);
    return o;
  }
  function hiss(freq, { at = 0, peak = PEAK.effect, attack = 0.005, decay = 0.06, type = 'bandpass', q = 1, out = fx } = {}) {
    const t = ctx.currentTime + at, s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
    s.buffer = noise; f.type = type; f.frequency.value = freq; f.Q.value = q;
    s.connect(f); f.connect(envelope(t, peak, attack, decay, out));
    s.start(t, rand(0, 1)); s.stop(t + attack + decay + 0.05);
  }
  // a bell: the note and a quiet octave above it
  const bell = (freq, at = 0, k = 1) => { tone(freq, { at, peak: PEAK.effect * 0.75 * k }); tone(freq * 2, { at, peak: PEAK.effect * 0.18 * k }); };

  const sounds = {
    step: ({ surface, volume = 1 }) => hiss({ wood: 620, ice: 2600, stone: 1200 }[surface] || 620, { peak: PEAK.step * volume, decay: 0.06, q: surface === 'ice' ? 4 : 1.2 }),
    footprint: ({ i }) => bell(FOOTPRINTS[i % 7]),
    bell: ({ i }) => bell(BELLS[i]),
    correct: () => { bell(BELLS[0]); bell(BELLS[1], 0.12); bell(BELLS[2], 0.24); },
    pop: () => { bell(BELLS[2]); bell(1046.5, 0.15); bell(1318.5, 0.3, 0.8); },
    boing: () => {
      const o = tone(180, { to: 420, decay: 0.4, type: 'sine' });
      const wob = ctx.createOscillator(), depth = ctx.createGain();
      wob.frequency.value = 18; depth.gain.value = 35; wob.connect(depth); depth.connect(o.frequency); wob.start(); wob.stop(ctx.currentTime + 0.45);
    },
    giggle: () => { let at = 0; for (let i = 0; i < 5; i++) { tone(rand(700, 1100), { at, decay: 0.09, peak: PEAK.effect * 0.6 }); at += rand(0.09, 0.17); } },
    light: () => { hiss(1500, { peak: PEAK.effect * 0.35, attack: 0.3, decay: 0.5, q: 0.6 }); tone(392, { attack: 0.15, decay: 0.8, peak: PEAK.effect * 0.6 }); tone(587.33, { attack: 0.2, decay: 0.8, peak: PEAK.effect * 0.5 }); },
    move: () => { tone(110, { to: 138.6, attack: 0.08, decay: 0.7, type: 'triangle' }); tone(196, { at: 0.75, decay: 0.12, type: 'square', peak: PEAK.effect * 0.3 }); hiss(400, { at: 0.75, peak: PEAK.effect * 0.6, q: 3 }); },
    freeze: () => { const f = Array.from({ length: 12 }, () => rand(2000, 5000)).sort((a, b) => b - a); f.forEach((freq, i) => tone(freq, { at: i * 0.045, decay: 0.3, peak: PEAK.effect * 0.18 })); },
    drum: () => { tone(120, { to: 55, decay: 0.35, peak: PEAK.effect }); hiss(200, { peak: PEAK.effect * 0.5, decay: 0.08 }); },
    yawn: () => tone(520, { to: 260, attack: 0.2, decay: 0.8, peak: PEAK.effect * 0.6 }),
    whoosh: () => hiss(700, { peak: PEAK.effect * 0.6, attack: 0.25, decay: 0.45, q: 0.5 }),
    pickup: () => { tone(660, { to: 990, decay: 0.25, peak: PEAK.effect * 0.6 }); },
    tap: () => tone(440, { decay: 0.1, peak: PEAK.effect * 0.5, type: 'triangle' }),
    hum: ({ note }) => { tone(BELLS[note], { attack: 0.08, decay: 0.7, peak: PEAK.effect * 0.6, type: 'triangle' }); tone(BELLS[note] / 2, { attack: 0.08, decay: 0.7, peak: PEAK.effect * 0.3 }); },
    puff: () => { tone(rand(600, 750), { to: rand(850, 1000), decay: 0.18, peak: PEAK.effect * 0.5 }); tone(rand(800, 950), { at: 0.2, to: 700, decay: 0.2, peak: PEAK.effect * 0.4 }); },
    wake: () => { [261.63, 392, 523.25, 659.25].forEach(f => tone(f, { attack: 3, decay: 3, peak: PEAK.effect * 0.4, type: 'triangle' })); for (let i = 0; i < 8; i++) bell(FOOTPRINTS[i % 7] * 2, 3 + i * 0.22, 0.45); },
    firework: () => { tone(300, { to: 900, attack: 0.3, decay: 0.2, peak: PEAK.effect * 0.3 }); hiss(2500, { at: 0.55, peak: PEAK.effect * 0.45, decay: 0.6, q: 0.7 }); },
  };

  function play(name, options = {}) {
    if (name !== 'step') { played.push(name); if (played.length > 60) played.shift(); }
    if (ctx && ctx.state === 'running' && settings.sound > 0) sounds[name]?.(options);
  }

  // ---- always there: the sea ----
  function sea() {
    for (const [freq, rate, level] of [[320, 0.09, 1], [900, 0.05, 0.35]]) {
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), lfo = ctx.createOscillator(), depth = ctx.createGain();
      s.buffer = noise; s.loop = true; f.type = 'lowpass'; f.frequency.value = freq;
      g.gain.value = PEAK.ambience * level * 0.65; lfo.frequency.value = rate; depth.gain.value = PEAK.ambience * level * 0.35;
      lfo.connect(depth); depth.connect(g.gain); s.connect(f); f.connect(g); g.connect(fx);
      s.start(0, freq / 1000); lfo.start();
    }
  }

  // ---- a rustling paper moth: louder when closer, on the side where it is ----
  function moth(volume, pan) {
    if (!ctx) return;
    if (!mothNodes) {
      if (!volume) return;
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), flutter = ctx.createGain(), lfo = ctx.createOscillator(), depth = ctx.createGain(), g = ctx.createGain(), p = ctx.createStereoPanner();
      s.buffer = noise; s.loop = true; f.type = 'bandpass'; f.frequency.value = 4000; f.Q.value = 2;
      flutter.gain.value = 0.5; lfo.type = 'square'; lfo.frequency.value = 14; depth.gain.value = 0.5; lfo.connect(depth); depth.connect(flutter.gain);
      g.gain.value = 0;
      s.connect(f); f.connect(flutter); flutter.connect(g); g.connect(p); p.connect(fx); s.start(); lfo.start();
      mothNodes = { g, p };
    }
    aim(mothNodes.g.gain, PEAK.moth * volume, 0.1);
    aim(mothNodes.p.pan, Math.max(-1, Math.min(1, pan)), 0.1);
  }
  // ---- someone humming behind the door (chapter 4) ----
  function humming(on) {
    if (!ctx) return;
    if (!humNodes) {
      if (!on) return;
      const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter(), lfo = ctx.createOscillator(), depth = ctx.createGain();
      o.type = 'triangle'; o.frequency.value = 330; f.type = 'lowpass'; f.frequency.value = 500; g.gain.value = 0;
      lfo.frequency.value = 0.35; depth.gain.value = 40; lfo.connect(depth); depth.connect(o.frequency);
      o.connect(f); f.connect(g); g.connect(fx); o.start(); lfo.start();
      humNodes = { g };
    }
    aim(humNodes.g.gain, on ? PEAK.hum : 0, 0.4);
  }

  // ---- music: eight bars in C major pentatonic, a new pattern for each chapter from a fixed seed ----
  const SCALE = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25];
  function compose(seed) {
    let s = seed * 7919 + 13;
    const next = () => (s = (s * 16807) % 2147483647) / 2147483647;
    let at = 3;
    return Array.from({ length: 32 }, (_, beat) => {
      at = Math.max(0, Math.min(SCALE.length - 1, at + Math.round(next() * 4 - 2)));
      return { melody: beat % 4 === 0 || next() < 0.6 ? SCALE[at] : 0, bass: beat % 4 === 0 ? SCALE[[0, 0, 3, 4][Math.floor(next() * 4)]] / 2 : 0 };
    });
  }
  function setMusic(chapter, party) {
    if (tune.chapter === chapter && tune.party === party && tune.notes.length) return;
    tune = { chapter, party, beat: 0, at: 0, notes: compose(chapter + 1) };
  }
  function schedule() {
    if (!ctx || ctx.state !== 'running' || !tune.notes.length) return;
    const length = 60 / (tune.party ? 112 : 72);
    if (tune.at < ctx.currentTime) tune.at = ctx.currentTime + 0.05;
    while (tune.at < ctx.currentTime + 0.3) {
      const n = tune.notes[tune.beat % 32], at = tune.at - ctx.currentTime;
      if (n.melody) tone(n.melody, { at, attack: 0.04, decay: length * 1.6, peak: PEAK.music * 0.8, type: 'triangle', out: music });
      if (n.bass) tone(n.bass, { at, attack: 0.1, decay: length * 3.5, peak: PEAK.music, out: music });
      if (tune.party) {
        tone(100, { at, to: 45, decay: 0.15, peak: PEAK.music, out: music });
        hiss(7000, { at: at + length / 2, decay: 0.04, peak: PEAK.music * 0.5, type: 'highpass', out: music });
      }
      tune.beat++;
      tune.at += length;
    }
  }

  return {
    start,
    play,
    moth,
    humming,
    setMusic,
    // the music steps back while somebody speaks
    speaking(on) { if (ctx) duck.gain.setTargetAtTime(on ? 10 ** (-DUCK_DB / 20) : 1, ctx.currentTime, 0.15); },
    played,
    get running() { return ctx?.state === 'running'; },
  };
}
