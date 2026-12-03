// The wide desk: icons, captions, contact buttons.
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.
import { $ } from "../core/dom.js?v=5";
import { uiEntry } from "../media/manifest.js?v=5";
import { labelOf } from "../core/i18n.js?v=5";
import { on } from "../core/events.js?v=5";

const INSTA_URL = "https://www.instagram.com/anna.freidtsis/";
export const IMG_W = 1420;
export const IMG_H = 1080;
export const ICONS = [
  { key: "t_photos", open: "photos", x: 102, y: 141, w: 95, h: 72 },
  { key: "t_ideas", open: "ideas", x: 102, y: 312, w: 95, h: 72 },
  { key: "t_vectors", open: "vectors", x: 102, y: 486, w: 95, h: 72, ly: 8 },
  { key: "t_portfolio", open: "portfolio", x: 514, y: 400, w: 95, h: 72 },
  { key: "t_sketches", open: "sketches", x: 1114, y: 400, w: 95, h: 72 },
  { key: "t_characters", open: "characters", x: 103, y: 682, w: 95, h: 72 },
  { key: "t_brands", open: "brands", x: 310, y: 682, w: 95, h: 72 },
  { key: "t_personal", open: "personal", x: 1080, y: 635, w: 95, h: 72 },
  { key: "ic_fish", open: "book", book: "fish", x: 643, y: 203, w: 95, h: 72 },
  {
    key: "ic_monkey",
    open: "book",
    book: "monkey",
    x: 804,
    y: 380,
    w: 95,
    h: 72,
  },
];
export const iconEls = [];
// The icon buttons and labels are plain markup in index.html (tools/desk-markup.mjs writes them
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
const WA_URL = "https://wa.me/34603674427";
const MAIL_URL = "mailto:freidtsisart@gmail.com";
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
