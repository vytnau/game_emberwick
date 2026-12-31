// Lines read aloud: the family's own recording first, then the browser's voice, else only the text.
import { settings } from './settings.js';
import { t } from './i18n.js';
import { LINES, duration } from '../shared/sim/lines.js';

export function createVoice(audio) {
  let files = { lt: [], en: [] }, player = null, turn = 0, timer = 0;
  const said = []; // what was done with each line, for tests

  const browserVoice = lang => (window.speechSynthesis?.getVoices() || []).find(v => v.lang.toLowerCase().startsWith(lang));

  function stop() {
    turn++;
    clearTimeout(timer);
    player?.pause();
    player = null;
    window.speechSynthesis?.cancel();
    audio.speaking(false);
  }
  function say(id) {
    stop();
    const line = LINES[id], lang = settings.lang, mine = turn;
    if (!line) return;
    const done = () => { if (mine === turn) audio.speaking(false); };
    audio.speaking(true);
    timer = setTimeout(done, duration(id) * 1000 + 2000);
    const how = settings.voice && files[lang]?.includes(id) ? 'file' : settings.voice && browserVoice(lang) ? 'speech' : 'text';
    said.push({ id, lang, how });
    if (said.length > 60) said.shift();
    if (how === 'file') {
      player = new Audio(`voice/${lang}/${id}.mp3`);
      player.volume = Math.min(1, settings.sound + 0.3);
      player.onended = done;
      player.play().catch(done);
    } else if (how === 'speech') {
      const words = new SpeechSynthesisUtterance(t(id));
      words.voice = browserVoice(lang); // never an English voice for Lithuanian words
      words.lang = words.voice.lang;
      words.rate = 0.9;
      words.pitch = line.speaker === 'puff' ? 1.5 : 1;
      words.onend = words.onerror = done;
      window.speechSynthesis.speak(words);
    } else {
      if (line.speaker === 'puff') audio.play('puff'); // something is always heard
      clearTimeout(timer);
      timer = setTimeout(done, 1200);
    }
  }
  return { say, stop, said, setFiles: list => { files = list || files; } };
}
