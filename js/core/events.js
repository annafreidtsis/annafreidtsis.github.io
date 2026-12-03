// A tiny event bus: a part of the site says what happened, other parts react.
// Events: "lang" with { changed }: the words were set; changed = the language is not the one shown before.
const handlers = {};
export function on(name, fn) {
  (handlers[name] ||= []).push(fn);
}
// Handlers run in the order they were added, that is the load order of the modules.
// A handler that throws is logged and does not stop the next ones.
export function emit(name, data) {
  (handlers[name] || []).forEach((fn) => {
    try {
      fn(data);
    } catch (e) {
      console.error(e);
    }
  });
}

// One click handler for the whole page. A part of the site says which elements it answers:
// onClick(selector, fn). A click runs fn(e, el) of the nearest such element around the target, and
// only that one, as if the element had its own handler that stops the click there. A click no element
// answers is a click outside: then every onOutside(fn) runs (they close the window and the language menu).
// Every element that answers also gets an empty click listener of its own, as each had its own handler
// before: Chrome moves a near-miss tap only onto elements with a listener, and Safari on iPhone may not
// send a tap on a plain DIV up to the document at all. Elements added later get it when they are added.
const own = [],
  outside = [];
const NOOP = () => {};
const mark = (root, sel) => {
  if (root.matches(sel)) root.addEventListener("click", NOOP);
  root
    .querySelectorAll(sel)
    .forEach((el) => el.addEventListener("click", NOOP));
};
export const onClick = (sel, fn) => {
  own.push([sel, fn]);
  mark(document.documentElement, sel);
};
new MutationObserver((list) => {
  const sel = own.map(([s]) => s).join(",");
  if (!sel) return;
  for (const m of list)
    for (const n of m.addedNodes) if (n.nodeType === 1) mark(n, sel);
}).observe(document.documentElement, { childList: true, subtree: true });
export const onOutside = (fn) => outside.push(fn);
document.addEventListener("click", (e) => {
  for (let n = e.target; n && n.nodeType === 1; n = n.parentElement)
    for (const [sel, fn] of own)
      if (n.matches(sel)) {
        fn(e, n);
        return;
      }
  outside.forEach((fn) => fn(e));
});
