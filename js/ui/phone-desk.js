// The phone desk: icon grid, notes card, dock.
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.
import { $ } from "../core/dom.js?v=7";
import { SITE } from "../core/data.js?v=7";
import { ICONS } from "./desktop.js?v=7";
import { isMob } from "../layout/mode.js?v=7";
import { labelOf, phoneLabel } from "../core/i18n.js?v=7";
import { on } from "../core/events.js?v=7";

// Sizes of the phone desk in units u (data/site.json phone; css/site.css uses the same numbers as --home-*).
const HOME = SITE.phone.home;
// The notes card and the dock are the cut-outs of web/manifest.json, written into index.html by
// tools/page-markup.mjs with their places; data-h is their height in u.
const MOBU = { notesH: +$("mNotes").dataset.h, dockH: +$("mDock").dataset.h };
// The phone tiles: the items of data/site.json with a phone cell, row by row.
const MCELLS = SITE.items.list
  .filter((it) => it.phone)
  .map((it) => ({ key: it.label, c: it.phone[0], r: it.phone[1] }))
  .sort((a, b) => a.r - b.r || a.c - b.c);
// The rows of the tile grid (css/site.css gets the same number as --home-rows).
const ROWS = Math.max(...MCELLS.map((mc) => mc.r));
const mIconEls = [];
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
    ROWS * HOME.row +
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
