// A small visible card when a file the site needs did not load: "Could not load the site." and a Reload button.
// Shared by every loader (data/texts.json now, web/manifest.json later). Shown once.
import { onClick } from "./events.js?v=10";

let shown = false;
onClick(".load-error button", () => location.reload());
export function showLoadError(what) {
  console.error(what + " did not load");
  if (shown) return;
  shown = true;
  const box = document.createElement("div");
  box.className = "load-error";
  box.setAttribute("role", "alert");
  const p = document.createElement("p");
  p.textContent = "Could not load the site.";
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = "Reload";
  box.append(p, b);
  document.body.append(box);
}
