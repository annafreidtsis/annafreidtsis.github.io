// The phone desk: icon grid, notes card, dock.
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.
import { $ } from "../core/dom.js?v=5";
import { ICONS, IMG_H, IMG_W, centerIcons } from "./desktop.js?v=5";
import { isMob, scheduleRefresh } from "../layout/mode.js?v=5";
import { uiEntry } from "../media/manifest.js?v=5";
import { labelOf, phoneLabel } from "../core/i18n.js?v=5";
import { on } from "../core/events.js?v=5";

const F = 0.1937;
// TILE_K: tile size; used by tools/desk-markup.mjs for the tiles in index.html.
const TILE_K = 1.45;
const NOTES_U = 96;
const ROW_U = 34;
const PADTOP_U = 6;
const PADBOT_U = 3;
const MOBU = { notesH: NOTES_U / 2.2, dockH: 18 };
const MPAD = 8;
const MCELLS = [
  { key: "t_photos", c: 1, r: 1 },
  { key: "t_portfolio", c: 2, r: 1 },
  { key: "t_ideas", c: 1, r: 2 },
  { key: "ic_fish", c: 2, r: 2 },
  { key: "t_vectors", c: 1, r: 3 },
  { key: "ic_monkey", c: 2, r: 3 },
  { key: "t_sketches", c: 3, r: 3 },
  { key: "t_characters", c: 1, r: 4 },
  { key: "t_brands", c: 2, r: 4 },
  { key: "t_personal", c: 3, r: 4 },
];
export let MOB_READY = false;
export const mIconEls = [];
// The tiles are plain markup in index.html (tools/desk-markup.mjs writes them from MCELLS),
// so they show before the scripts run. Here we only find them, in MCELLS order.
(function findMobileGrid() {
  const cells = $("mGrid").querySelectorAll(".mcell");
  MCELLS.forEach((mc, i) => {
    const ic = ICONS.find((x) => x.key === mc.key);
    const b = cells[i];
    mIconEls.push({ b, d: b.querySelector(".mlab"), im: b.querySelector("img"), ic, key: ic.key });
  });
})();
on("lang", () => {
  mIconEls.forEach((o) => {
    o.d.textContent = phoneLabel(o.key);
    o.b.title = labelOf(o.key).replace("\n", " ");
  });
  if (isMob()) fitMobile();
});
export function fitMobile() {
  const hm = $("mhome");
  if (!hm) return;
  const inner = $("minner");
  const H = inner.clientHeight,
    W = inner.clientWidth;
  if (H < 120 || W < 100) {
    hm.style.setProperty("--fit", "1");
    return;
  }
  const u0 = Math.min(W / 100, H / 182);
  const other = MOBU.notesH + 3 + 4 * ROW_U + 2 + MOBU.dockH + PADBOT_U;
  const total = other + PADTOP_U;
  let fit = H / (total * u0);
  if (PADTOP_U * u0 * fit < 28) fit = (H - 28) / (other * u0);
  fit = Math.max(0.3, Math.min(1, fit * 0.985));
  hm.style.setProperty("--fit", String(fit));
}
// The cut-outs of the phone desk are made by tools/gallery.py (manifest ui):
// the icons from 4494.png, the notes card from 4493.png and the dock from 4495.png,
// each with its place on the stage (rect [left, top, width, height]).
export async function buildMobileDesk() {
  const [e4, e3, e5] = await Promise.all(
    ["assets/4494.png", "assets/4493.png", "assets/4495.png"].map(uiEntry),
  );
  const icons = e4 && e4.icons,
    notes = e3 && e3.phone,
    dock = e5 && e5.phone;
  if (!icons || !notes || !dock) {
    console.warn(
      "no phone cut-outs of 4493/4494/4495.png in web/manifest.json: the wide desktop is shown on phones as well",
    );
    return;
  }
  await centerIcons();
  const rectOf = (c) => ({
    url: c.src,
    L: c.rect[0],
    T: c.rect[1],
    W: c.rect[2],
    H: c.rect[3],
  });
  try {
    mIconEls.forEach((o) => {
      const c = icons[o.key];
      if (c) o.im.src = c.src;
    });
    const n = rectOf(notes);
    $("mNotes").style.backgroundImage = "url(" + n.url + ")";
    $("mNotes").style.width = "calc(var(--u)*" + NOTES_U + ")";
    $("mNotes").style.aspectRatio = n.W + "/" + n.H;
    MOBU.notesH = (NOTES_U * n.H) / n.W;
    const place = (el, xU, yU, fU) => {
      el.style.left = ((xU - n.L) / n.W) * 100 + "%";
      el.style.top = ((yU - n.T) / n.H) * 100 + "%";
      el.style.fontSize = (fU / n.W) * 100 + "cqw";
    };
    place($("mTitle"), 0.718 * IMG_W, 0.109 * IMG_H, 0.014 * IMG_W);
    [0.147, 0.191, 0.234].forEach((y, i) =>
      place($("mItem" + i), 0.688 * IMG_W, y * IMG_H, 0.011 * IMG_W),
    );
    $("mNotes").dataset.rows = [0.147, 0.191, 0.234]
      .map((y) => ((y * IMG_H - n.T) / n.H).toFixed(3))
      .join(",");
    const d = rectOf(dock);
    const dw = Math.min(d.W * F, 92);
    $("mDock").style.backgroundImage = "url(" + d.url + ")";
    $("mDock").style.width = "calc(var(--u)*" + dw + ")";
    $("mDock").style.aspectRatio = d.W + "/" + d.H;
    MOBU.dockH = (dw * d.H) / d.W;
    [
      ["mWa", 0.31, 0.09],
      ["mMail", 0.41, 0.09],
      ["mInsta", 0.51, 0.065],
      ["mLang", 0.58, 0.08],
      ["mVideo", 0.68, 0.09],
    ].forEach(([id, x, w]) => {
      const b = $(id);
      b.style.left = ((x * IMG_W - d.L) / d.W) * 100 + "%";
      b.style.width = ((w * IMG_W) / d.W) * 100 + "%";
    });
    MOB_READY = true;
    scheduleRefresh();
  } catch (e) {
    console.warn("phone desktop failed", e);
  }
}
