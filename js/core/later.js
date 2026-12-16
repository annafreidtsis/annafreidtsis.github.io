// Work put off until the page is idle or touched for the first time.
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.
import { uiSet } from "../media/asset.js?v=10";

const LATER = [];
let laterGo = false;
export function later(f) {
  if (laterGo) f();
  else LATER.push(f);
}
export function runLater() {
  if (laterGo) return;
  laterGo = true;
  document
    .querySelectorAll("img[data-ui]")
    .forEach((i) => uiSet(i, i.dataset.ui));
  LATER.splice(0).forEach((f) => f());
}
addEventListener("load", () =>
  window.requestIdleCallback
    ? requestIdleCallback(runLater, { timeout: 300 })
    : setTimeout(runLater, 30),
);
["pointerdown", "keydown", "click"].forEach((t) =>
  addEventListener(t, runLater, { capture: true, once: true }),
);
