// Words of the site in ru / en / es and switching the language.
// The words live in data/texts.json; this file loads them and switches the language.
import { $ } from "./dom.js?v=5";
import { emit } from "./events.js?v=5";
import { showLoadError } from "./fail.js?v=5";

// data/texts.json: { en: { ui, phone_labels, notes }, ru: {...}, es: {...} }. null until it loads.
let T = null;
export let LANG = "en";
// A word in the current language; a missing word falls back to en, then to "". Never null.
export const t = (k) => T?.[LANG]?.ui[k] ?? T?.en.ui[k] ?? "";
// The notes window: title, three button labels and three texts.
const NO_NOTES = { title: "", labels: ["", "", ""], texts: [] };
export const N = () => (T && (T[LANG] || T.en).notes) || NO_NOTES;
export const labelOf = (k) => {
  const s = t(k);
  return k === "t_portfolio" ? s.toUpperCase() : s;
};
// A desk label on the phone desk: its own line break if texts.json has one.
export function phoneLabel(k) {
  return T?.[LANG]?.phone_labels[k] ?? labelOf(k);
}
// Load data/texts.json (index.html preloads it), then show the words.
// After a failure one more try in 1.5 s; after the second the page shows the "could not load" card.
export async function loadTexts() {
  for (let i = 0; i < 2; i++) {
    if (i) await new Promise((r) => setTimeout(r, 1500));
    try {
      const r = await fetch("data/texts.json");
      if (r.ok) {
        T = await r.json();
        applyLang();
        return;
      }
    } catch (e) {}
  }
  showLoadError("data/texts.json");
}
// The language whose words are on the page now. Open windows are drawn again only when it changes.
let shownLang = LANG;
// Set the language everywhere: this file does the language menu and the [data-t] words,
// other parts listen to "lang". Before data/texts.json arrives only the menu is set.
export function applyLang() {
  document.documentElement.lang = LANG;
  document
    .querySelectorAll("[data-lang]")
    .forEach((b) => b.classList.toggle("sel", b.dataset.lang === LANG));
  if (!T) return;
  $("lTitle").textContent = t("langs");
  $("langBtn").title = t("langs");
  $("mLang").title = t("langs");
  document.querySelectorAll("[data-t]").forEach((e) => (e.textContent = t(e.dataset.t)));
  const changed = LANG !== shownLang;
  shownLang = LANG;
  emit("lang", { changed });
}
document.querySelectorAll("[data-lang]").forEach((b) =>
  b.addEventListener("click", (e) => {
    e.stopPropagation();
    LANG = b.dataset.lang;
    applyLang();
    $("langMenu").classList.remove("active");
  }),
);
$("langBtn").addEventListener("click", (e) => {
  e.stopPropagation();
  $("langMenu").classList.toggle("active");
});
$("mLang").addEventListener("click", (e) => {
  e.stopPropagation();
  $("langMenu").classList.toggle("active");
});
document.addEventListener("click", (e) => {
  if (!e.target.closest("#langMenu")) $("langMenu").classList.remove("active");
});
