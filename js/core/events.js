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
