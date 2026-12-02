// A tiny event bus: a part of the site says what happened, other parts react.
// Events: "lang" (the language or the words changed).
const handlers = {};
export function on(name, fn) {
  (handlers[name] ||= []).push(fn);
}
// Handlers run in the order they were added, that is the load order of the modules.
export function emit(name, data) {
  (handlers[name] || []).forEach((fn) => fn(data));
}
