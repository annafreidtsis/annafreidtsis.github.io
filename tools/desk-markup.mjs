// Writes the desk icons, their labels, the phone desk tiles and the notes card words
// into index.html as plain markup with the English words, so they show before any script runs.
// The scripts then only find these elements and put in the words of the chosen language.
// Source of truth: ICONS in js/ui/desktop.js, MCELLS and the tile sizes in js/ui/phone-desk.js, the en words in data/texts.json.
// Run after changing any of them:  node tools/desk-markup.mjs        (writes index.html)
//                                  node tools/desk-markup.mjs --check (exit 1 if index.html is not up to date)
import fs from "fs";

const read = (f) => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8");
// The value of a top-level `const NAME = ...;` in a script file (plain data only).
function constOf(src, name) {
  const m = src.match(new RegExp(`(?:export )?const ${name} = ([\\s\\S]*?);\\n`));
  if (!m) throw new Error(`const ${name} not found`);
  return Function(`return (${m[1]});`)();
}
const desk = read("js/ui/desktop.js"),
  phone = read("js/ui/phone-desk.js");
const IMG_W = constOf(desk, "IMG_W"),
  IMG_H = constOf(desk, "IMG_H"),
  ICONS = constOf(desk, "ICONS");
const MCELLS = constOf(phone, "MCELLS"),
  F = constOf(phone, "F"),
  TILE_K = constOf(phone, "TILE_K"),
  MPAD = constOf(phone, "MPAD");
const en = JSON.parse(read("data/texts.json")).en;
// The same rules as labelOf and phoneLabel in js/core/i18n.js.
const label = (k) => (k === "t_portfolio" ? en.ui[k].toUpperCase() : en.ui[k]);
const phoneLabel = (k) => en.phone_labels[k] ?? label(k);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const book = (ic) => (ic.book ? ` data-book="${ic.book}"` : "");

// Same numbers as buildIcons in js/ui/desktop.js.
const icons = ICONS.map((ic) => {
  const box = `left:${(ic.x / IMG_W) * 100}%;top:${(ic.y / IMG_H) * 100}%;width:${(ic.w / IMG_W) * 100}%;height:${(ic.h / IMG_H) * 100}%`;
  const at = `left:${((ic.x + ic.w / 2) / IMG_W) * 100}%;top:${((ic.y + ic.h + 4 + (ic.ly || 0)) / IMG_H) * 100}%`;
  const s = label(ic.key);
  return `<button class="hotspot" data-open="${ic.open}"${book(ic)} style="${box}" title="${esc(s.replace("\n", " "))}"></button><div class="iconlabel" style="${at}">${esc(s)}</div>`;
});
// Same numbers as buildMobileGrid in js/ui/phone-desk.js.
const cells = MCELLS.map((mc) => {
  const ic = ICONS.find((i) => i.key === mc.key);
  const wc = (ic.w + 2 * MPAD) * F * TILE_K;
  const im = `<img alt="" draggable="false" style="width:calc(var(--u)*${wc});aspect-ratio:${ic.w + 2 * MPAD + "/" + (ic.h + 2 * MPAD)}">`;
  return `<div class="mcell" role="button" data-open="${ic.open}"${book(ic)} style="--c:${mc.c};--r:${mc.r}" title="${esc(label(ic.key).replace("\n", " "))}">${im}<div class="mlab">${esc(phoneLabel(ic.key))}</div></div>`;
});

let html = read("index.html");
const block = (name, lines) => {
  const re = new RegExp(`(<!-- desk-markup:${name} -->)[\\s\\S]*?(<!-- /desk-markup:${name} -->)`);
  if (!re.test(html)) throw new Error(`markers desk-markup:${name} not found in index.html`);
  html = html.replace(re, (_, a, b) => a + "\n" + lines.join("\n") + "\n" + b);
};
block("icons", icons);
block("phone", cells);
// The notes card words (desk card, phone card, notes window buttons).
const text = (id, s) => {
  const re = new RegExp(`(<(\\w+)\\b[^>]*\\bid="${id}"[^>]*>)[^<]*(</\\2>)`);
  if (!re.test(html)) throw new Error(`#${id} not found in index.html`);
  html = html.replace(re, (_, a, _t, b) => a + esc(s) + b);
};
for (const id of ["wTitle", "mTitle", "nTitle"]) text(id, en.notes.title);
for (let i = 0; i < 3; i++) for (const p of ["wItem", "mItem", "nBtn"]) text(p + i, en.notes.labels[i]);

if (process.argv.includes("--check")) {
  if (html !== read("index.html")) {
    console.error("index.html is not up to date: run node tools/desk-markup.mjs");
    process.exit(1);
  }
  console.log("desk markup: up to date");
} else {
  fs.writeFileSync(new URL("../index.html", import.meta.url), html);
  console.log(`desk markup: ${icons.length} icons, ${cells.length} phone tiles written`);
}
