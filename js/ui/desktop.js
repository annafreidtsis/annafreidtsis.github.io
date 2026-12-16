// The wide desk: icons, captions, contact buttons.
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.
import { $ } from "../core/dom.js?v=10";
import { SITE } from "../core/data.js?v=10";
import { labelOf } from "../core/i18n.js?v=10";
import { on, onClick } from "../core/events.js?v=10";
import { deskIcons } from "../core/items.js?v=10";

const INSTA_URL = SITE.contacts.instagram;
export const IMG_W = SITE.stage.width;
export const IMG_H = SITE.stage.height;
// The desk icons: the items of data/site.json with a desk box, in their order.
export const ICONS = deskIcons(SITE);
const iconEls = [];
// The icon buttons and labels are plain markup in index.html (tools/page-markup.mjs writes them
// from ICONS, the labels at the icon centres of web/manifest.json), so they show before the scripts run
// and do not move. Here we only find them, in ICONS order.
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
const WA_URL = SITE.contacts.whatsapp;
const MAIL_URL = SITE.contacts.email;
onClick("#waBtn, #mWa", () => window.open(WA_URL, "_blank", "noopener"));
onClick("#instaBtn, #mInsta", () =>
  window.open(INSTA_URL, "_blank", "noopener"),
);
onClick("#emailBtn, #mMail", () => (location.href = MAIL_URL));
