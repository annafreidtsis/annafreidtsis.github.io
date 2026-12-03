// The notes window.
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.
import { later } from "../core/later.js?v=5";
import { $ } from "../core/dom.js?v=5";
import { N } from "../core/i18n.js?v=5";
import { activeNote } from "./window.js?v=5";
import { uiEntry } from "../media/manifest.js?v=5";
import { on } from "../core/events.js?v=5";

export const NOTES_ART_URL = "assets/4517.png";
export const NBTN = [
  [11.3, 18.1, 21.1, 8.8],
  [11.8, 32.9, 20.3, 9.3],
  [12.2, 46.9, 20.1, 9.5],
];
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
        a.addEventListener("click", (e) => e.stopPropagation());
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
  NBTN.forEach((s, i) => {
    if (!l[i]) return;
    const b = $("nBtn" + i);
    b.style.setProperty("--selart", "url(" + l[i].src + ")");
    b.classList.add("shaped");
  });
});
