// The notes window.
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.
import { later } from "../core/later.js?v=10";
import { $ } from "../core/dom.js?v=10";
import { N } from "../core/i18n.js?v=10";
import { activeNote } from "./window.js?v=10";
import { uiEntry } from "../media/manifest.js?v=10";
import { SITE } from "../core/data.js?v=10";
import { on, onClick } from "../core/events.js?v=10";

export const NOTES_ART_URL = "assets/" + SITE.drawings.notes_panel;
// A link in a note opens by itself; the click does not close the window.
onClick("#noteText a", () => {});
function renderNoteLabels() {
  const n = N();
  $("wTitle").textContent = n.title;
  $("nTitle").textContent = n.title;
  $("mTitle").textContent = n.title;
  for (let i = 0; i < 3; i++) {
    $("wItem" + i).textContent = n.labels[i];
    $("mItem" + i).textContent = n.labels[i];
    $("nBtn" + i).textContent = n.labels[i];
  }
}
export function renderNotes() {
  renderNoteLabels();
  for (let i = 0; i < 3; i++)
    $("nBtn" + i).classList.toggle("sel", i === activeNote);
  const box = $("noteText");
  box.replaceChildren();
  String(N().texts[activeNote] || "")
    .split(/(https?:\/\/[^\s]+)/g)
    .forEach((p) => {
      if (/^https?:\/\//.test(p)) {
        const a = document.createElement("a");
        a.href = p;
        a.target = "_blank";
        a.rel = "noopener";
        a.textContent = p;
        box.append(a);
      } else box.append(document.createTextNode(p));
    });
  $("noteText").parentNode.scrollTop = 0;
}
on("lang", renderNotes);
// The shaded look of a selected note tab: drawn by tools/gallery.py from the
// notes panel (manifest ui[name].note_buttons[i]; null = the tab is not shaped).
later(async () => {
  const e = await uiEntry(NOTES_ART_URL),
    l = (e && e.note_buttons) || [];
  for (let i = 0; i < 3; i++) {
    if (!l[i]) continue;
    const b = $("nBtn" + i);
    // A url() in a custom property is resolved against the stylesheet that
    // uses it (css/), so the address must be absolute.
    const u = new URL(l[i].src, document.baseURI).href;
    b.style.setProperty("--selart", "url(" + JSON.stringify(u) + ")");
    b.classList.add("shaped");
  }
});
