// The wide desk: icons, captions, contact buttons.
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.
import { $ } from "../core/dom.js?v=3";
import { loadIm } from "../media/asset.js?v=3";
import { labelOf } from "../core/i18n.js?v=3";
import { on } from "../core/events.js?v=3";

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
(function buildIcons() {
  const L = $("iconLayer");
  ICONS.forEach((ic) => {
    const b = document.createElement("button");
    b.className = "hotspot";
    b.dataset.open = ic.open;
    if (ic.book) b.dataset.book = ic.book;
    b.style.cssText =
      "left:" +
      (ic.x / IMG_W) * 100 +
      "%;top:" +
      (ic.y / IMG_H) * 100 +
      "%;width:" +
      (ic.w / IMG_W) * 100 +
      "%;height:" +
      (ic.h / IMG_H) * 100 +
      "%";
    L.append(b);
    const d = document.createElement("div");
    d.className = "iconlabel";
    d.style.left = ((ic.x + ic.w / 2) / IMG_W) * 100 + "%";
    d.style.top = ((ic.y + ic.h + 4 + (ic.ly || 0)) / IMG_H) * 100 + "%";
    L.append(d);
    iconEls.push({ b, d, key: ic.key });
  });
})();
on("lang", () =>
  iconEls.forEach((o) => {
    const s = labelOf(o.key);
    o.d.textContent = s;
    o.b.title = s.replace("\n", " ");
  }),
);
let ICON_CENTERS = null;
export function centerIcons() {
  if (!ICON_CENTERS)
    ICON_CENTERS = (async () => {
      const im = await loadIm("assets/4494.png");
      if (im) {
        const s0 = Math.min(IMG_W / im.naturalWidth, IMG_H / im.naturalHeight),
          ox = (IMG_W - im.naturalWidth * s0) / 2,
          oy = (IMG_H - im.naturalHeight * s0) / 2,
          M = 14;
        ICONS.forEach((ic) => {
          try {
            const rx = ic.x - M,
              ry = ic.y - M,
              rw = ic.w + 2 * M,
              rh = ic.h + 2 * M,
              cw = Math.max(2, Math.round(rw / s0)),
              ch = Math.max(2, Math.round(rh / s0));
            const c = document.createElement("canvas");
            c.width = cw;
            c.height = ch;
            const g = c.getContext("2d", { willReadFrequently: true });
            g.drawImage(
              im,
              (rx - ox) / s0,
              (ry - oy) / s0,
              rw / s0,
              rh / s0,
              0,
              0,
              cw,
              ch,
            );
            const p = g.getImageData(0, 0, cw, ch).data;
            c.width = c.height = 0;
            let x0 = cw,
              x1 = -1;
            for (let j = 0; j < ch; j++)
              for (let i = 0; i < cw; i++)
                if (p[(j * cw + i) * 4 + 3] > 40) {
                  if (i < x0) x0 = i;
                  if (i > x1) x1 = i;
                }
            if (x1 >= 0) {
              const cx = rx + ((x0 + x1 + 1) / 2 / cw) * rw;
              if (Math.abs(cx - (ic.x + ic.w / 2)) < 35) ic.cx = cx;
            }
          } catch (e) {}
        });
      }
      ICONS.forEach((ic, i) => {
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
