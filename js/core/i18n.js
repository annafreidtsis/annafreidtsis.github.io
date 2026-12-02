// Words of the site in ru / en / es and switching the language.
// The words live in data/texts.json; this file loads them and switches the language.
import { $ } from "./dom.js?v=3";
import { emit } from "./events.js?v=3";

// data/texts.json: { en: { ui, phone_labels, notes }, ru: {...}, es: {...} }. null until it loads.
let T = null;
export let LANG = "en";
// A word in the current language; a missing word falls back to en, then to "".
export const t = (k) => {
  const own = T && T[LANG] && T[LANG].ui[k];
  if (own !== undefined) return own;
  return (T && T.en.ui[k]) ?? "";
};
// The notes window: title, three button labels and three texts.
const NO_NOTES = { title: "", labels: ["", "", ""], texts: [] };
export const N = () => (T && (T[LANG] || T.en).notes) || NO_NOTES;
export const labelOf = (k) => {
  const s = t(k);
  return k === "t_portfolio" ? s.toUpperCase() : s;
};
// A desk label on the phone desk: its own line break if texts.json has one.
export function phoneLabel(k) {
  const own = T && T[LANG] && T[LANG].phone_labels[k];
  return own ?? labelOf(k);
}
// Load data/texts.json (index.html preloads it). One more try after a failure; on a second failure the page stays without words.
export async function loadTexts() {
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fetch("data/texts.json");
      if (r.ok) return await r.json();
    } catch (e) {}
  }
  console.error("data/texts.json did not load");
  return null;
}
export function setTexts(json) {
  T = json;
}
// Set the language words everywhere: this file does the language menu, other parts listen to "lang".
export function applyLang() {
  document.documentElement.lang = LANG;
  $("lTitle").textContent = t("langs");
  $("langBtn").title = t("langs");
  $("mLang").title = t("langs");
  document
    .querySelectorAll("[data-lang]")
    .forEach((b) => b.classList.toggle("sel", b.dataset.lang === LANG));
  emit("lang");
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
