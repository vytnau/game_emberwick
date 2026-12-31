// Small helpers to build the interface.
export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'class') el.className = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...children.flat().filter(c => c !== null && c !== undefined && c !== false));
  return el;
}
// sets text or an attribute only when it changes
export const set = (el, text) => { if (el.textContent !== text) el.textContent = text; };
export const attr = (el, name, value) => { if (el.getAttribute(name) !== value) el.setAttribute(name, value); };
// puts an element's lower middle on a point of the screen
export function pin(el, p) {
  const at = `${Math.round(p.x)}px, ${Math.round(p.y)}px`;
  if (el.pinned !== at) { el.pinned = at; el.style.transform = `translate(${at}) translate(-50%, -100%)`; }
}
export const toggle = (el, name, on) => { if (el.classList.contains(name) !== on) el.classList.toggle(name, on); };
