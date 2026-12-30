// The connection to the game server. It reconnects by itself.
const KEY = 'emberwick.token';

export function connect({ onWelcome, onState, onEvent, onOpenChange }) {
  let socket, wait = 500, closed = false;
  const open = () => {
    socket = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`);
    socket.onopen = () => { wait = 500; socket.send(JSON.stringify({ t: 'hello', token: sessionStorage.getItem(KEY) })); };
    socket.onmessage = m => {
      const data = JSON.parse(m.data);
      if (data.t === 'welcome') { sessionStorage.setItem(KEY, data.token); onOpenChange(true); onWelcome(data); }
      else if (data.t === 'state') onState(data);
      else if (data.t === 'event') onEvent(data);
    };
    socket.onclose = e => {
      onOpenChange(false);
      if (closed || e.code === 4000) return; // the same player opened the game somewhere else
      setTimeout(open, wait);
      wait = Math.min(4000, wait * 2);
    };
  };
  open();
  return {
    send: message => { if (socket.readyState === 1) socket.send(JSON.stringify(message)); },
    close: () => { closed = true; socket.close(); },
  };
}
