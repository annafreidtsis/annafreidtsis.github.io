// The wide desk: icons, captions, contact buttons.
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.
import { $ } from "../core/dom.js?v=5";
import { SITE } from "../core/data.js?v=5";
import { uiEntry } from "../media/manifest.js?v=5";
import { labelOf } from "../core/i18n.js?v=5";
import { on } from "../core/events.js?v=5";

const INSTA_URL = SITE.contacts.instagram;
export const IMG_W = SITE.stage.width;
export const IMG_H = SITE.stage.height;
// The desk icons: the items of data/site.json with a desk box, in their order.
export const ICONS = SITE.items.list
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
export const iconEls = [];
// The icon buttons and labels are plain markup in index.html (tools/page-markup.mjs writes them
// from ICONS), so they show before the scripts run. Here we only find them, in ICONS order.
(function findIcons() {
  const L = $("iconLayer"),
    bs = L.querySelectorAll(".hotspot"),
    ds = L.querySelectorAll(".iconlabel");
  ICONS.forEach((ic, i) => iconEls.push({ b: bs[i], d: ds[i], key: ic.key }));
})();
on("lang", () =>
  iconEls.forEach((o) => {
    const s = labelOf(o.key);
    o.d.textContent = s;
    o.b.title = s.replace("\n", " ");
  }),
);
// The centre of each drawn icon: found by tools/gallery.py in the icons layer
// (manifest ui[name].icons[key].cx, stage px). A centre far from the icon box
// is not trusted, as before.
let ICON_CENTERS = null;
export function centerIcons() {
  if (!ICON_CENTERS)
    ICON_CENTERS = (async () => {
      const e = await uiEntry("assets/4494.png"),
        m = (e && e.icons) || {};
      ICONS.forEach((ic, i) => {
        const c = m[ic.key] && m[ic.key].cx;
        if (c != null && Math.abs(c - (ic.x + ic.w / 2)) < 35) ic.cx = c;
        const cx = ic.cx || ic.x + ic.w / 2;
        iconEls[i].d.style.left = (cx / IMG_W) * 100 + "%";
      });
    })();
  return ICON_CENTERS;
}
const WA_URL = SITE.contacts.whatsapp;
const MAIL_URL = SITE.contacts.email;
$("waBtn").onclick = (e) => {
  e.stopPropagation();
  window.open(WA_URL, "_blank", "noopener");
};
$("mWa").onclick = (e) => {
  e.stopPropagation();
  window.open(WA_URL, "_blank", "noopener");
};
$("instaBtn").onclick = (e) => {
  e.stopPropagation();
  window.open(INSTA_URL, "_blank", "noopener");
};
$("mInsta").onclick = (e) => {
  e.stopPropagation();
  window.open(INSTA_URL, "_blank", "noopener");
};
$("emailBtn").onclick = (e) => {
  e.stopPropagation();
  location.href = MAIL_URL;
};
$("mMail").onclick = (e) => {
  e.stopPropagation();
  location.href = MAIL_URL;
};
