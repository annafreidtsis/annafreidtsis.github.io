// Writes the generated parts of index.html from data/site.json, data/texts.json, web/manifest.json and img/manifest.json:
// - "start": a tiny script in <head> that turns the phone layout on (html.mob-on when site.phone.desk_media does not match)
//   before the first drawing, and makes the desk labels wait for their drawing (html.wait-art, at most 4 s);
//   without scripts a <noscript> style shows the phone desk by the same rule;
// - "desk_bg": the desk background named in site.desk_bg.use, as <picture class="desk"> from its web set in
//   img/manifest.json (tools/img.py), with its placeholder colour (also <meta name="theme-color">) and tiny blurred copy;
//   the phone gets its own two lines with narrower files (desk_bg.phone_max_width) and its own place of the picture (desk_bg.phone_place);
// - "preload": the pictures of the first frame of the phone, before the data and the modules;
// - "layers": the desk drawings; on the phone they are an empty picture, so the phone does not download them;
// - "site": the page part of data/site.json (no build.*, no _about) as <script type="application/json" id="site">,
//   read by js/core/data.js while the modules load, so the page never waits for it;
// - the desk icons, their labels, the phone desk (notes card, tiles, dock with the cut-outs of web/manifest.json),
//   the notes card, the dock and the language card as plain markup with the English words, so they show before any script runs (the scripts only find them and translate);
// - the empty folder windows.
// The same input always gives the same output. The GitHub Action runs it after every change of data/.
// Run after changing data/site.json, data/texts.json or web/manifest.json:  node tools/page-markup.mjs
// Check that index.html is up to date:                   node tools/page-markup.mjs --check
import fs from "fs";

const read = (f) =>
  fs.readFileSync(new URL("../" + f, import.meta.url), "utf8");
const site = JSON.parse(read("data/site.json"));
const IMG_W = site.stage.width,
  IMG_H = site.stage.height;
// The lists and the caption rule of the page itself (js/core/items.js). It is run from its text, so
// node does not need to know that the .js files of the site are ES modules.
const { deskIcons, phoneCells, caption, phoneCaption } = await import(
  "data:text/javascript," + encodeURIComponent(read("js/core/items.js"))
);
const ICONS = deskIcons(site);
const MCELLS = phoneCells(site);
const F = site.phone.u_per_px,
  TILE_K = site.phone.tile_k,
  // The border of the icon cut-outs made by tools/gallery.py.
  MPAD = site.build.phone_desk.icon_pad;
const en = JSON.parse(read("data/texts.json")).en;
const label = (k) => caption(k, en.ui[k]);
const phoneLabel = (k) => phoneCaption(en, k, label(k));
const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/"/g, "&quot;");
const book = (ic) => (ic.book ? ` data-book="${ic.book}"` : "");

// Same numbers as buildIcons in js/ui/desktop.js.
// The centre of each drawn icon from web/manifest.json: tools/gallery.py finds it and already
// keeps the box centre when the found one is too far (build.icon_centers.max_shift).
const UI = JSON.parse(read("web/manifest.json")).ui || {};
const DR = site.drawings;
const need = (v, what) => {
  if (!v)
    throw new Error(`web/manifest.json has no ${what}: run tools/gallery.py`);
  return v;
};
const iconCx = need(
  UI[DR.icons_layer]?.icons,
  "icon cut-outs of " + DR.icons_layer,
);
const cxOf = (ic) => iconCx[ic.key]?.cx ?? ic.x + ic.w / 2;
const LABEL_GAP = site.icon_labels.gap;
const icons = ICONS.map((ic) => {
  const box = `left:${(ic.x / IMG_W) * 100}%;top:${(ic.y / IMG_H) * 100}%;width:${(ic.w / IMG_W) * 100}%;height:${(ic.h / IMG_H) * 100}%`;
  const at = `left:${(cxOf(ic) / IMG_W) * 100}%;top:${((ic.y + ic.h + LABEL_GAP + (ic.ly || 0)) / IMG_H) * 100}%`;
  const s = label(ic.key);
  return `<button class="hotspot" data-open="${ic.open}"${book(ic)} style="${box}" title="${esc(s.replace("\n", " "))}"></button><div class="iconlabel" style="${at}">${esc(s)}</div>`;
});
// A phone picture from the width ladder of web/manifest.json (set: narrow to wide, avif and webp):
// the browser takes the width it needs for the screen. sizes is the drawn width: n u, where
// 1u = min(1/100 of the width, 1/182 of the height) (--u in css/site.css only makes it smaller).
const homeU = site.phone.home;
const sizesU = (n) =>
  `min(${+n.toFixed(3)}vw, ${+((n * 100) / homeU.height_u).toFixed(3)}vh)`;
const srcset = (set, t) => set.map((v) => `${v[t]} ${v.w}w`).join(", ");
const ladder = (c, what) => need(c.set, "width ladder (set) of " + what);
// The tiny placeholder of a cut-out (manifest lqip, made by tools/gallery.py): the background of its <img>
// until the picture has come, so the words on it can be read from the first frame. The onload takes it
// away again, or it would show through the clear parts of the picture.
const lqipOf = (c) =>
  c.lqip
    ? [
        `background:url(${c.lqip}) center/100% 100% no-repeat`,
        `onload="this.style.background='none'"`,
      ]
    : ["", ""];
const pictureOf = (set, sizes, img) =>
  `<picture><source type="image/avif" srcset="${srcset(set, "avif")}" sizes="${sizes}"><img src="${set[0].webp}" srcset="${srcset(set, "webp")}" sizes="${sizes}" width="${set.at(-1).w}" height="${set.at(-1).h}" ${img}></picture>`;
// The phone tiles: the icon cut-outs, lazy, so the desk (where #mhome is hidden) does not download them.
const cells = MCELLS.map((mc) => {
  const ic = ICONS.find((i) => i.key === mc.key);
  const cut = need(iconCx[ic.key], "icon cut-out " + ic.key);
  const wc = (ic.w + 2 * MPAD) * F * TILE_K;
  const im = pictureOf(
    ladder(cut, "icon " + ic.key),
    sizesU(wc),
    `alt="" draggable="false" loading="lazy" style="width:calc(var(--u)*${wc});aspect-ratio:${ic.w + 2 * MPAD + "/" + (ic.h + 2 * MPAD)}${lqipOf(cut)[0] && ";" + lqipOf(cut)[0]}" ${lqipOf(cut)[1]}`.trimEnd(),
  );
  return `<div class="mcell" role="button" data-open="${ic.open}"${book(ic)} style="--c:${mc.c};--r:${mc.r}" title="${esc(label(ic.key).replace("\n", " "))}">${im}<div class="mlab">${esc(phoneLabel(ic.key))}</div></div>`;
});

let html = read("index.html");
// A generated part sits between <!-- page-markup:NAME ... --> and <!-- /page-markup:NAME -->.
const NOTE =
  "generated from data/site.json, data/texts.json and web/manifest.json by tools/page-markup.mjs, do not edit by hand";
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
  Object.fromEntries(
    Object.entries(site).filter(
      ([k]) => !["build", "icon_labels", "about", "desk_bg"].includes(k),
    ),
  ),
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
// The phone desk: the notes card and the dock are the cut-outs of the desk drawings, each with its place
// on the field (rect [left, top, width, height]); the words and buttons keep their desk places on them.
const home = site.phone.home;
const nCut = need(
  UI[DR.notes_layer]?.phone,
  "phone cut-out of " + DR.notes_layer,
);
const dCut = need(
  UI[DR.dock_layer]?.phone,
  "phone cut-out of " + DR.dock_layer,
);
const [nL, nT, nW, nH] = nCut.rect;
const onNotes = (xU, yU, fU) =>
  `left:${((xU - nL) / nW) * 100}%;top:${((yU - nT) / nH) * 100}%;font-size:${(fU / nW) * 100}cqw`;
const [dL, , dW, dH] = dCut.rect;
const dw = Math.min(dW * F, home.dock_max_width);
// The height in u of everything on the phone desk below its top padding (--home-body-h for css/site.css).
const bodyH =
  (home.notes_width * nH) / nW +
  home.notes_gap +
  Math.max(...MCELLS.map((mc) => mc.r)) * home.row +
  home.grid_gap +
  (dw * dH) / dW +
  home.pad_bottom;
// The notes card and the dock pictures: an <img> under the words and buttons (css .mbg), lazy so the desk
// does not download them; on the phone the preload below has already brought them.
const nSet = ladder(nCut, "phone cut-out of " + DR.notes_layer),
  dSet = ladder(dCut, "phone cut-out of " + DR.dock_layer),
  nSizes = sizesU(home.notes_width),
  dSizes = sizesU(dw);
const bgImg = (c) => {
  const [style, onload] = lqipOf(c);
  return `class="mbg" alt="" draggable="false" loading="lazy" fetchpriority="high"${style && ` style="${style}" ${onload}`}`;
};
const PHONE_DOCK = {
  whatsapp: 'id="mWa" title="WhatsApp"',
  email: 'id="mMail" title="Email"',
  instagram: 'id="mInsta" title="Instagram"',
  lang: 'id="mLang" aria-label="Language"',
  video: 'id="mVideo" aria-label="Video" data-open="video"',
};
block("phone", [
  `<div class="mnotes" id="mNotes" data-open="notes" data-rows="${nc.rows.y.map((y) => ((y - nT) / nH).toFixed(3)).join(",")}" style="width:calc(var(--u)*${home.notes_width});aspect-ratio:${nW}/${nH}">` +
    pictureOf(nSet, nSizes, bgImg(nCut)) +
    `<span class="mtext mtitle" id="mTitle" style="${onNotes(nc.title.at[0], nc.title.at[1], nc.title.font)}">${esc(en.notes.title)}</span>` +
    nc.rows.y
      .map(
        (y, i) =>
          `<span class="mtext mitem" id="mItem${i}" style="${onNotes(nc.rows.x, y, nc.rows.font)}">${esc(en.notes.labels[i])}</span>`,
      )
      .join("") +
    "</div>",
  '<div class="mgrid" id="mGrid">',
  ...cells,
  "</div>",
  `<div class="mdock" id="mDock" style="width:calc(var(--u)*${dw});aspect-ratio:${dW}/${dH}">` +
    pictureOf(dSet, dSizes, bgImg(dCut)),
  ...site.dock.buttons.map(
    ({ id, box: [x, , w] }) =>
      `<button ${PHONE_DOCK[id]} style="left:${((x - dL) / dW) * 100}%;width:${(w / dW) * 100}%"></button>`,
  ),
  "</div>",
]);
// The start script: the same rule as js/layout/mode.js, before the first drawing.
// Without scripts the same rule shows the phone desk by CSS alone: it is all plain markup.
// "html" makes these rules win over css/site.css, which comes later in the page. No onload runs
// without scripts, so the lqip placeholders would never go away: they are not used at all.
const deskMedia = site.phone.desk_media,
  media = "not all and " + deskMedia;
block("start", [
  `<script>(function(d){d.classList.toggle("mob-on",matchMedia(${JSON.stringify(media)}).matches);d.classList.add("wait-art");setTimeout(function(){d.classList.remove("wait-art")},4000)})(document.documentElement)</script>`,
  `<noscript><style>@media ${media}{html .homeD{display:none}html .mhome{display:block}}html .mhome img{background:none!important}</style></noscript>`,
]);
// The desk background (rule 27): one of the web sets of img/manifest.json, named in site.desk_bg.use.
// The picture is drawn as wide as the screen or, on a screen less wide than the picture, as high as
// the screen (css/site.css .desk), so its drawn width is the larger of the two.
const BG_ID = site.desk_bg.use;
const BG = JSON.parse(read("img/manifest.json"))[BG_ID];
if (!BG?.files?.avif || !BG.files.webp || !BG.files.jpg)
  throw new Error(
    `img/manifest.json has no opaque web set "${BG_ID}" (desk_bg.use in data/site.json): run tools/img.py add`,
  );
// The phone takes the same picture from files at most desk_bg.phone_max_width wide: it shows only a
// narrow cut of the picture, so the sizes below alone would ask for the widest file.
const bgWidths = Object.keys(BG.files.avif)
  .map(Number)
  .sort((a, b) => a - b);
const bgPhoneMax = site.desk_bg.phone_max_width;
const bgPhoneWidths = bgWidths.filter((w) => w <= bgPhoneMax);
if (!bgPhoneWidths.length)
  throw new Error(
    `desk_bg.phone_max_width in data/site.json is smaller than the narrowest file of "${BG_ID}"`,
  );
const bgSrcset = (t, widths = bgWidths) =>
  widths.map((w) => `img/${BG_ID}/${BG_ID}-${w}.${t} ${w}w`).join(", ");
const bgSizes = `max(100vw, calc(100vh * ${+(BG.width / BG.height).toFixed(4)}))`;
// Where the phone puts this picture (css/site.css .mob-on .desk): [the point of the picture width, the
// place of the screen width where it stands]; a set without it keeps the place of the wide desk.
const bgPhonePlace = site.desk_bg.phone_place?.[BG_ID];
block("desk_bg", [
  '<picture class="desk">',
  ...["avif", "webp"].map(
    (t) =>
      `<source media="${media}" type="image/${t}" srcset="${bgSrcset(t, bgPhoneWidths)}" sizes="${bgSizes}">`,
  ),
  ...["avif", "webp"].map(
    (t) =>
      `<source type="image/${t}" srcset="${bgSrcset(t)}" sizes="${bgSizes}">`,
  ),
  `<img src="img/${BG_ID}/${BG_ID}-${Object.keys(BG.files.jpg)[0]}.jpg" width="${BG.width}" height="${BG.height}" alt="" decoding="async" fetchpriority="high">`,
  "</picture>",
]);
// The browser bar of a phone takes the placeholder colour of the background too.
{
  const re = /(<meta name="theme-color" content=")[^"]*"/;
  if (!re.test(html)) throw new Error("index.html: theme-color not found");
  html = html.replace(re, (_, a) => a + BG.color + '"');
}
// The pictures of the first frame, in <head> before the data and the modules, so they are asked for first:
// the desk background (the same avif srcset, sizes and screen condition as the two avif lines of
// <picture class="desk">: the phone one or the wide desk one, never both), then the desk drawings
// (desk only), then the phone notes card and dock (phone only, the same avif widths and sizes as their
// <picture>). The browser takes the preloaded file; browsers without avif skip these and take webp.
// The desk drawings: a width ladder each (manifest ui[n].desk, the widest is the original), drawn with
// object-fit: contain in .stage (1420:1080), so the drawn width is the stage height times their own ratio.
const LAYERS = [DR.notes_layer, DR.icons_layer, DR.dock_layer];
const layerSet = (n) => need(UI[n]?.desk, "desk width ladder (desk) of " + n);
const layerSizes = (set) => {
  const { w, h } = set.at(-1),
    sh = site.stage.height / site.stage.width;
  return `min(${+((sh * w * 100) / h).toFixed(3)}vw, ${+((w * 100) / h).toFixed(3)}vh)`;
};
block("preload", [
  `<link rel="preload" as="image" type="image/avif" imagesrcset="${bgSrcset("avif", bgPhoneWidths)}" imagesizes="${bgSizes}" media="${media}" fetchpriority="high">`,
  `<link rel="preload" as="image" type="image/avif" imagesrcset="${bgSrcset("avif")}" imagesizes="${bgSizes}" media="${deskMedia}" fetchpriority="high">`,
  ...LAYERS.map(
    (n) =>
      `<link rel="preload" as="image" type="image/avif" imagesrcset="${srcset(layerSet(n), "avif")}" imagesizes="${layerSizes(layerSet(n))}" media="${deskMedia}" fetchpriority="high">`,
  ),
  ...[
    [nSet, nSizes],
    [dSet, dSizes],
  ].map(
    ([set, sizes]) =>
      `<link rel="preload" as="image" type="image/avif" imagesrcset="${srcset(set, "avif")}" imagesizes="${sizes}" media="${media}" fetchpriority="high">`,
  ),
]);
// The desk drawings. On the phone the first <source> gives an empty picture instead, so nothing is downloaded.
// When a drawing has come, its words may show (css/site.css: html.wait-art). If no file of the
// ladder comes, onerror drops the ladder and takes the original from assets/.
const GIF =
  "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";
const ART = {
  [DR.notes_layer]: "art-notes",
  [DR.icons_layer]: "art-icons",
  [DR.dock_layer]: "art-dock",
};
block(
  "layers",
  LAYERS.map((n) => {
    const set = layerSet(n),
      sizes = layerSizes(set);
    return `<picture><source media="${media}" srcset="${GIF}"><source type="image/avif" srcset="${srcset(set, "avif")}" sizes="${sizes}"><img class="layer" src="${set[0].webp}" srcset="${srcset(set, "webp")}" sizes="${sizes}" alt="" fetchpriority="high" onload="this.closest('.homeD').classList.add('${ART[n]}')" onerror="var i=this;i.onerror=null;i.parentNode.querySelectorAll('source').forEach(function(s){s.remove()});i.removeAttribute('srcset');i.src='assets/${n}'"></picture>`;
  }),
);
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
const homeVars = [
  ["w", home.width_u],
  ["h", home.height_u],
  ["pad-top", home.pad_top],
  ["pad-top-min", home.pad_top_min_px + "px"],
  ["pad-bottom", home.pad_bottom],
  ["notes-w", home.notes_width],
  ["notes-gap", home.notes_gap],
  ["row", home.row],
  // The size of the tile grid: the largest column and row of the items.
  ["cols", Math.max(...MCELLS.map((mc) => mc.c))],
  ["rows", Math.max(...MCELLS.map((mc) => mc.r))],
  ["grid-gap", home.grid_gap],
  ["body-h", +bodyH.toFixed(4)],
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
  rule(":root", `--stage-w:${IMG_W};--stage-h:${IMG_H}`),
  // The placeholder of the desk background until its picture comes (css/site.css: body, .tablet, .desk).
  rule(
    ":root",
    `--desk-color:${BG.color};--desk-lqip:url("${BG.lqip}")` +
      (bgPhonePlace
        ? `;--desk-phone-fx:${bgPhonePlace[0]};--desk-phone-at:${bgPhonePlace[1]}`
        : ""),
  ),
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
  rule(".pdf-view", boxStyle(win.portfolio.view)),
  "</style>",
]);
// The text for search engines, screen readers and browsers without JavaScript, with the contact links.
const ab = site.about,
  ct = site.contacts;
const links = (more) =>
  [
    [ct.whatsapp, ab.whatsapp],
    [ct.email, ct.email.replace(/^mailto:/, "")],
    [ct.instagram, ab.instagram],
    [ab.agency.url, ab.agency.name],
  ]
    .map(([u, s]) => `<a href="${esc(u)}"${more}>${esc(s)}</a>`)
    .join(" · ");
block("about", [
  "<!-- Text for search engines and screen readers. It is hidden from the eye (see .about-sr in css/site.css) and does not change the look. -->",
  '<div class="about-sr">',
  `<h1>${esc(ab.name)}</h1>`,
  `<p>${esc(ab.role)}</p>`,
  `<p>${esc(ab.text)}</p>`,
  `<p>${links(' tabindex="-1"')}</p>`,
  "</div>",
  `<noscript><div class="noscript-card"><p><strong>${esc(ab.name)}</strong> — ${esc(ab.role)}</p><p>${esc(ab.text)}</p><p>${links("")}</p><p>${esc(ab.noscript)}</p></div></noscript>`,
]);
// The profile links of the search-engine data in <head> (ld+json sameAs): Instagram and the agency.
{
  const re = /("sameAs":)\[[^\]]*\]/;
  if (!re.test(html)) throw new Error("index.html: ld+json sameAs not found");
  html = html.replace(
    re,
    (_, k) => k + JSON.stringify([ct.instagram, ab.agency.url]),
  );
}
// The site drawings of the markup: data-art names the drawing in site.drawings, data-ui is its file.
html = html.replace(
  /data-art="(\w+)"(?: data-ui="[^"]*")?/g,
  (_, k) =>
    `data-art="${k}" data-ui="assets/${need(DR[k], "drawings." + k + " in data/site.json")}"`,
);
if (/<img(?![^>]*data-art)[^>]*data-ui=/.test(html))
  throw new Error("index.html: a data-ui picture without data-art");
// The notes card words (desk card, phone card, notes window buttons).
const text = (id, s) => {
  const re = new RegExp(`(<(\\w+)\\b[^>]*\\bid="${id}"[^>]*>)[^<]*(</\\2>)`);
  if (!re.test(html)) throw new Error(`#${id} not found in index.html`);
  html = html.replace(re, (_, a, _t, b) => a + esc(s) + b);
};
text("nTitle", en.notes.title);
for (let i = 0; i < 3; i++) text("nBtn" + i, en.notes.labels[i]);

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
