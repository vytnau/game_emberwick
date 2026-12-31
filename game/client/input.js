// Keyboard, mouse and touch. Both the keyboard alone and touch alone can finish the game.
const DIRS = { ArrowUp: [0, 1], KeyW: [0, 1], ArrowDown: [0, -1], KeyS: [0, -1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };

export function createInput(surface, { onWalk, onTap, onAct, onSpell, onPause, active }) {
  const held = new Set();
  const report = () => {
    let x = 0, y = 0;
    for (const code of held) { x += DIRS[code][0]; y += DIRS[code][1]; }
    onWalk(Math.sign(x), Math.sign(y));
  };
  const typing = e => e.target.matches?.('input[type=text]');

  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'Escape') { onPause(); e.preventDefault(); return; }
    if (!active() || typing(e)) return;
    if (DIRS[e.code]) { e.preventDefault(); if (!held.has(e.code)) { held.add(e.code); report(); } return; }
    if (e.code === 'Space' || e.code === 'Enter') {
      // a focused button does its own thing
      if (e.target.matches?.('button')) return;
      e.preventDefault();
      if (!e.repeat) onAct();
    }
    const n = /^(?:Digit|Numpad)([123])$/.exec(e.code);
    if (n) onSpell(+n[1] - 1);
  });
  const release = e => { if (held.delete(e.code)) report(); };
  addEventListener('keyup', release);
  addEventListener('blur', () => { if (held.size) { held.clear(); report(); } });
  surface.addEventListener('pointerdown', e => {
    if (!active() || e.button > 0) return;
    document.activeElement?.blur?.();
    onTap(e.clientX, e.clientY);
  });
  surface.addEventListener('contextmenu', e => e.preventDefault());
  return { stop() { if (held.size) { held.clear(); report(); } } };
}
