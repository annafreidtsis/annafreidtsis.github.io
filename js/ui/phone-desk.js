// The phone desk: icon grid, notes card, dock.
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.
import { $ } from "../core/dom.js?v=10";
import { SITE } from "../core/data.js?v=10";
import { ICONS } from "./desktop.js?v=10";
import "../layout/mode.js?v=10";
import { labelOf, phoneLabel } from "../core/i18n.js?v=10";
import { on } from "../core/events.js?v=10";
import { phoneCells } from "../core/items.js?v=10";

// The phone tiles: the items of data/site.json with a phone cell, row by row.
const MCELLS = phoneCells(SITE);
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
});
