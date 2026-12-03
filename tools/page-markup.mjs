// Writes the generated parts of index.html from data/site.json, data/texts.json and web/manifest.json:
// - "site": the page part of data/site.json (no build.*, no _about) as <script type="application/json" id="site">,
//   read by js/core/data.js while the modules load, so the page never waits for it;
// - the desk icons, their labels, the phone desk tiles, the notes card, the dock and the language card as plain markup
//   with the English words, so they show before any script runs (the scripts only find them and translate);
// - the empty folder windows.
// The same input always gives the same output. The GitHub Action runs it after every change of data/.
// Run after changing data/site.json or data/texts.json:  node tools/page-markup.mjs
// Check that index.html is up to date:                   node tools/page-markup.mjs --check
import fs from "fs";

const read = (f) =>
  fs.readFileSync(new URL("../" + f, import.meta.url), "utf8");
const site = JSON.parse(read("data/site.json"));
const IMG_W = site.stage.width,
  IMG_H = site.stage.height;
// The same lists as ICONS in js/ui/desktop.js and MCELLS in js/ui/phone-desk.js.
const ICONS = site.items.list
  .filter((it) => it.desk)
  .map((it) => ({
    key: it.label,
    open: it.kind === "book" ? "book" : it.id,
    book: it.book,
    x: it.desk[0],
    y: it.desk[1],
    w: it.desk[2],
    h: it.desk[3],
    ly: it.label_dy,
  }));
const MCELLS = site.items.list
  .filter((it) => it.phone)
  .map((it) => ({ key: it.label, c: it.phone[0], r: it.phone[1] }))
  .sort((a, b) => a.r - b.r || a.c - b.c);
const F = site.phone.u_per_px,
  TILE_K = site.phone.tile_k,
  // The border of the icon cut-outs made by tools/gallery.py.
  MPAD = site.build.phone_desk.icon_pad;
const en = JSON.parse(read("data/texts.json")).en;
// The same rules as labelOf and phoneLabel in js/core/i18n.js.
const label = (k) => (k === "t_portfolio" ? en.ui[k].toUpperCase() : en.ui[k]);
const phoneLabel = (k) => en.phone_labels[k] ?? label(k);
const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/"/g, "&quot;");
const book = (ic) => (ic.book ? ` data-book="${ic.book}"` : "");

// Same numbers as buildIcons in js/ui/desktop.js.
// The centre of each drawn icon from web/manifest.json (made by tools/gallery.py), the same rule as
// centerIcons in js/ui/desktop.js, so the labels do not move when the scripts start.
const iconCx = JSON.parse(read("web/manifest.json")).ui["4494.png"]?.icons || {};
const cxOf = (ic) => {
  const c = iconCx[ic.key]?.cx;
  return c != null && Math.abs(c - (ic.x + ic.w / 2)) < 35 ? c : ic.x + ic.w / 2;
};
const icons = ICONS.map((ic) => {
  const box = `left:${(ic.x / IMG_W) * 100}%;top:${(ic.y / IMG_H) * 100}%;width:${(ic.w / IMG_W) * 100}%;height:${(ic.h / IMG_H) * 100}%`;
  const at = `left:${(cxOf(ic) / IMG_W) * 100}%;top:${((ic.y + ic.h + 4 + (ic.ly || 0)) / IMG_H) * 100}%`;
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
// A generated part sits between <!-- page-markup:NAME ... --> and <!-- /page-markup:NAME -->.
const NOTE =
  "generated from data/site.json and data/texts.json by tools/page-markup.mjs, do not edit by hand";
const block = (name, lines) => {
  const re = new RegExp(
    `<!-- page-markup:${name}\\b[^>]*-->[\\s\\S]*?<!-- /page-markup:${name} -->`,
  );
  if (!re.test(html))
    throw new Error(`markers page-markup:${name} not found in index.html`);
  html = html.replace(
    re,
    () =>
      `<!-- page-markup:${name}: ${NOTE} -->\n` +
      lines.join("\n") +
      `\n<!-- /page-markup:${name} -->`,
  );
};
// The page part of site.json: every section but build, without the _about notes.
const strip = (v) =>
  Array.isArray(v)
    ? v.map(strip)
    : v && typeof v === "object"
      ? Object.fromEntries(
          Object.entries(v)
            .filter(([k]) => k !== "_about")
            .map(([k, x]) => [k, strip(x)]),
        )
      : v;
const pageSite = strip(
  Object.fromEntries(Object.entries(site).filter(([k]) => k !== "build")),
);
block("site", [
  `<script type="application/json" id="site">${JSON.stringify(pageSite).replace(/</g, "\\u003c")}</script>`,
]);
block("icons", icons);
// A share of the field as a CSS percent, short and the same on every run.
const pct = (v, of) => +((v / of) * 100).toFixed(4) + "%";
const cqw = (px) => +((px / IMG_W) * 100).toFixed(4) + "cqw";
const boxStyle = ([x, y, w, h]) =>
  `left:${pct(x, IMG_W)};top:${pct(y, IMG_H)};width:${pct(w, IMG_W)};height:${pct(h, IMG_H)}`;
const at = ([x, y], font) =>
  `left:${pct(x, IMG_W)};top:${pct(y, IMG_H)};font-size:${cqw(font)}`;
// The notes card of the desk: words, and the clickable box with the middle of each row as a share of the box.
const nc = site.notes_card;
block("notes_card", [
  `<div class="wtext wtitle" id="wTitle" style="${at(nc.title.at, nc.title.font)}">${esc(en.notes.title)}</div>`,
  ...nc.rows.y.map(
    (y, i) =>
      `<div class="wtext witem" id="wItem${i}" style="${at([nc.rows.x, y], nc.rows.font)}">${esc(en.notes.labels[i])}</div>`,
  ),
  `<button class="hotspot" style="${boxStyle(nc.box)}" data-open="notes" aria-label="${esc(en.notes.title)}" data-rows="${nc.rows.y.map((y) => +((y - nc.box[1]) / nc.box[3]).toFixed(3)).join(",")}"></button>`,
]);
// The dock of the desk. The ids and names are what the scripts and the stand look for.
const DOCK = {
  whatsapp: 'id="waBtn" title="WhatsApp"',
  email: 'id="emailBtn" title="Email"',
  instagram: 'id="instaBtn" title="Instagram"',
  lang: 'id="langBtn" aria-label="Language"',
  video: 'data-open="video" aria-label="Video"',
};
block(
  "dock",
  site.dock.buttons.map(
    (b) =>
      `<button class="hotspot" style="${boxStyle(b.box)}" ${DOCK[b.id]}></button>`,
  ),
);
// The language card. The phone keeps the card in the middle of the screen: --lcx, --lcy are its centre as shares of the field width.
const lw = site.windows.lang;
block("lang", [
  `<div class="l-card" style="${boxStyle(lw.card)}"></div>`,
  `<div class="l-title" id="lTitle" style="${at(lw.title.at, lw.title.font)}"></div>`,
  ...lw.buttons.langs.map(
    (l) =>
      `<button class="l-btn" data-lang="${l.lang}" style="${boxStyle([lw.buttons.x, l.y, lw.buttons.w, lw.buttons.h])};font-size:${cqw(lw.buttons.font)}">${esc(l.name)}</button>`,
  ),
]);
html = html.replace(
  /(<div class="langmenu" id="langMenu" style=")[^"]*"/,
  (_, a) =>
    a +
    `--lcx:${+((lw.card[0] + lw.card[2] / 2) / IMG_W).toFixed(4)};--lcy:${+((lw.card[1] + lw.card[3] / 2) / IMG_W).toFixed(4)}"`,
);
block("phone", cells);
// The folder windows, one for each item of kind "folder"; the scripts fill them.
block(
  "folders",
  site.items.list
    .filter((it) => it.kind === "folder")
    .map(
      (it) =>
        `<div class="window fwin" id="${it.id}"><img class="art folderart"><div class="wintitle"></div><div class="folder-content" id="${it.id}Content"></div></div>`,
    ),
);
// The phone desk sizes for css/site.css (--home-*), on #mhome.
const home = site.phone.home;
const homeVars = [
  ["w", home.width_u],
  ["h", home.height_u],
  ["pad-top", home.pad_top],
  ["pad-top-min", home.pad_top_min_px + "px"],
  ["pad-bottom", home.pad_bottom],
  ["notes-w", home.notes_width],
  ["notes-gap", home.notes_gap],
  ["row", home.row],
  ["grid-gap", home.grid_gap],
]
  .map(([k, v]) => `--home-${k}:${v}`)
  .join(";");
if (!/<div class="mhome" id="mhome"[^>]*>/.test(html))
  throw new Error("#mhome not found in index.html");
html = html.replace(
  /<div class="mhome" id="mhome"[^>]*>/,
  `<div class="mhome" id="mhome" style="${homeVars}">`,
);
// The places of the window parts on the desk, as CSS after css/site.css. On the phone
// js/layout/mode.js puts the same boxes on the phone panel as inline styles, which win over these.
const win = site.windows;
const cb = win.close_button;
const rule = (sel, css) => `${sel}{${css}}`;
const xy = ([x, y]) => `left:${pct(x, IMG_W)};top:${pct(y, IMG_H)}`;
block("layout", [
  "<style>",
  rule(
    ".wintitle",
    `${xy(win.folder.title.at)};font-size:${cqw(win.folder.title.font)}`,
  ),
  rule(".folder-content", boxStyle(win.folder.content)),
  rule(
    ".fwin:not(#notes) .winclose",
    `--hx:${pct(win.folder.close.at[0], IMG_W)};--hy:${pct(win.folder.close.at[1], IMG_H)};left:calc(var(--hx) - ${cb.shift} * var(--xw));top:var(--hy)`,
  ),
  rule(
    ".n-title",
    `${xy(win.notes.title.at)};font-size:${cqw(win.notes.title.font)}`,
  ),
  rule(".n-btn", `font-size:${cqw(win.notes.tab_font)}`),
  ...win.notes.tabs.map((b, i) => rule(`#nBtn${i}`, boxStyle(b))),
  rule(".notes-pane", boxStyle(win.notes.pane)),
  rule(".note-text", `font-size:${cqw(win.notes.text_font)}`),
  "</style>",
]);
// The notes card words (desk card, phone card, notes window buttons).
const text = (id, s) => {
  const re = new RegExp(`(<(\\w+)\\b[^>]*\\bid="${id}"[^>]*>)[^<]*(</\\2>)`);
  if (!re.test(html)) throw new Error(`#${id} not found in index.html`);
  html = html.replace(re, (_, a, _t, b) => a + esc(s) + b);
};
for (const id of ["mTitle", "nTitle"]) text(id, en.notes.title);
for (let i = 0; i < 3; i++)
  for (const p of ["mItem", "nBtn"]) text(p + i, en.notes.labels[i]);

if (process.argv.includes("--check")) {
  if (html !== read("index.html")) {
    console.error(
      "index.html is not up to date: run node tools/page-markup.mjs",
    );
    process.exit(1);
  }
  console.log("page markup: up to date");
} else {
  fs.writeFileSync(new URL("../index.html", import.meta.url), html);
  console.log(
    `page markup: ${icons.length} icons, ${cells.length} phone tiles written`,
  );
}
