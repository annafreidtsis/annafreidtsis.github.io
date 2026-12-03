// The phone desk: icon grid, notes card, dock.
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.
import { $ } from "../core/dom.js?v=5";
import { SITE } from "../core/data.js?v=5";
import { ICONS, centerIcons } from "./desktop.js?v=5";
import { isMob, scheduleRefresh } from "../layout/mode.js?v=5";
import { uiEntry } from "../media/manifest.js?v=5";
import { labelOf, phoneLabel } from "../core/i18n.js?v=5";
import { on } from "../core/events.js?v=5";

// Sizes of the phone desk in units u (data/site.json phone; css/site.css uses the same numbers as --home-*).
const HOME = SITE.phone.home;
const MOBU = { notesH: HOME.notes_width / 2.2, dockH: 18 };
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
// The tiles are plain markup in index.html (tools/page-markup.mjs writes them from MCELLS),
// so they show before the scripts run. Here we only find them, in MCELLS order.
(function findMobileGrid() {
  const cells = $("mGrid").querySelectorAll(".mcell");
  MCELLS.forEach((mc, i) => {
    const ic = ICONS.find((x) => x.key === mc.key);
    const b = cells[i];
    mIconEls.push({
      b,
      d: b.querySelector(".mlab"),
      im: b.querySelector("img"),
      ic,
      key: ic.key,
    });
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
  const u0 = Math.min(W / HOME.width_u, H / HOME.height_u);
  const other =
    MOBU.notesH +
    HOME.notes_gap +
    4 * HOME.row +
    HOME.grid_gap +
    MOBU.dockH +
    HOME.pad_bottom;
  const total = other + HOME.pad_top;
  let fit = H / (total * u0);
  if (HOME.pad_top * u0 * fit < HOME.pad_top_min_px)
    fit = (H - HOME.pad_top_min_px) / (other * u0);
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
    $("mNotes").style.width = "calc(var(--u)*" + HOME.notes_width + ")";
    $("mNotes").style.aspectRatio = n.W + "/" + n.H;
    MOBU.notesH = (HOME.notes_width * n.H) / n.W;
    const place = (el, xU, yU, fU) => {
      el.style.left = ((xU - n.L) / n.W) * 100 + "%";
      el.style.top = ((yU - n.T) / n.H) * 100 + "%";
      el.style.fontSize = (fU / n.W) * 100 + "cqw";
    };
    // The same places as on the desk card (data/site.json notes_card), on the cut-out.
    const nc = SITE.notes_card;
    place($("mTitle"), nc.title.at[0], nc.title.at[1], nc.title.font);
    nc.rows.y.forEach((y, i) =>
      place($("mItem" + i), nc.rows.x, y, nc.rows.font),
    );
    $("mNotes").dataset.rows = nc.rows.y
      .map((y) => ((y - n.T) / n.H).toFixed(3))
      .join(",");
    const d = rectOf(dock);
    const dw = Math.min(d.W * SITE.phone.u_per_px, HOME.dock_max_width);
    $("mDock").style.backgroundImage = "url(" + d.url + ")";
    $("mDock").style.width = "calc(var(--u)*" + dw + ")";
    $("mDock").style.aspectRatio = d.W + "/" + d.H;
    MOBU.dockH = (dw * d.H) / d.W;
    // The desk dock buttons (data/site.json dock), on the cut-out: only x and width.
    const PHONE_DOCK = {
      whatsapp: "mWa",
      email: "mMail",
      instagram: "mInsta",
      lang: "mLang",
      video: "mVideo",
    };
    SITE.dock.buttons.forEach(({ id, box: [x, , w] }) => {
      const b = $(PHONE_DOCK[id]);
      b.style.left = ((x - d.L) / d.W) * 100 + "%";
      b.style.width = (w / d.W) * 100 + "%";
    });
    MOB_READY = true;
    scheduleRefresh();
  } catch (e) {
    console.warn("phone desktop failed", e);
  }
}
