// The portfolio window.
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.
import { $ } from "../core/dom.js?v=5";
import { later } from "../core/later.js?v=5";
import { t } from "../core/i18n.js?v=5";
import { FILES, current, fitCard, layoutClose, layoutVeil } from "./window.js?v=5";
import { layoutLight } from "./lightbox.js?v=5";
import { firstOf, manDir, manItem } from "../media/manifest.js?v=5";
import { IMG_W } from "./desktop.js?v=5";
import { uiSet } from "../media/asset.js?v=5";
import { isMob, layoutMWindow } from "../layout/mode.js?v=5";
import { opaqueBox, solidUrl } from "../media/canvas.js?v=5";
import { layoutBookPanel } from "./book.js?v=5";
import { phStyle, setPic, setSizes } from "../media/pic.js?v=5";

export let PORTFOLIO_URL = null;
export const PF_EXTRA = 0.024;
function manPage(im, it, box) {
  im.decoding = "async";
  im.loading = "lazy";
  im.width = it.w;
  im.height = it.h;
  phStyle(im, it);
  setPic(im, it, pdfW(box));
}
export function pdfW(v) {
  if (!isMob()) return v.clientWidth || innerWidth;
  const W = $("pstage").clientWidth,
    pw = Math.min(0.96 * W, 820),
    E = PF_EXTRA * IMG_W;
  return Math.ceil(
    Math.max(v.clientWidth, pw - (2 * E * pw) / (0.74 * IMG_W + 2 * E)),
  );
}
export let PANEL_BOX = null;
export function layoutPortfolio() {
  if (!PANEL_BOX) return;
  const tb = $("pstage"),
    W = tb.clientWidth,
    H = tb.clientHeight,
    E = PF_EXTRA * W;
  fitCard(
    $("portfolioArt"),
    PANEL_BOX,
    0.13 * W - E,
    0.134 * H - E,
    0.74 * W + 2 * E,
    0.71 * H + 2 * E,
  );
}
later(async () => {
  const u = await firstOf(FILES.portfolioBg);
  if (!u) {
    console.warn("portfolio-bg.png NOT FOUND");
    return;
  }
  PORTFOLIO_URL = u;
  uiSet($("veilA"), u);
  uiSet($("veilB"), u);
  const solid = await solidUrl(u);
  $("portfolioArt").src = solid;
  $("lbPanel").src = solid;
  $("bookPanelImg").src = solid;
  PANEL_BOX = await opaqueBox(u);
  layoutPortfolio();
  layoutVeil();
  layoutLight();
  layoutClose();
  layoutBookPanel();
  if (current && isMob()) layoutMWindow(current);
});
let portfolioDone = false;
async function pageList() {
  const md = await manDir("pages");
  if (md)
    return md.list
      .filter((e) => !e.video && /\.(png|jpe?g|webp)$/i.test(e.name))
      .sort((a, b) => {
        const x = a.name.toLowerCase(),
          y = b.name.toLowerCase();
        return x < y ? -1 : x > y ? 1 : 0;
      })
      .map((e) => manItem(md.dir, e, md.avif));
  return [];
}
export async function renderPortfolio() {
  if (portfolioDone) return;
  const box = $("pdfView");
  box.replaceChildren();
  const list = await pageList();
  list.forEach((x, i) => {
    const im = new Image();
    if (x.w) manPage(im, x, box);
    else im.src = x.url || x;
    im.alt = "Page " + (i + 1);
    box.append(im);
  });
  if (!list.length)
    box.innerHTML = '<div class="pdf-msg" data-t="pdf_none">' + t("pdf_none") + "</div>";
  portfolioDone = list.length > 0;
}
if (window.ResizeObserver)
  new ResizeObserver(() => {
    const v = $("pdfView"),
      w = v.clientWidth && pdfW(v);
    if (w)
      v.querySelectorAll("img").forEach((im) => {
        if (im._sz < 1e9) setSizes(im, w);
      });
  }).observe($("pdfView"));
