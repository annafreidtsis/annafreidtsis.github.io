// The portfolio window.
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.
import { $ } from "../core/dom.js?v=10";
import { later } from "../core/later.js?v=10";
import { t } from "../core/i18n.js?v=10";
import {
  FILES,
  current,
  fitCard,
  layoutClose,
  layoutVeil,
} from "./window.js?v=10";
import { layoutLight } from "./lightbox.js?v=10";
import { MANV, firstOf, manDir, manItem } from "../media/manifest.js?v=10";
import { IMG_H, IMG_W } from "./desktop.js?v=10";
import { SITE } from "../core/data.js?v=10";
import { isMob, layoutMWindow } from "../layout/mode.js?v=10";
import { opaqueBox, solidUrl } from "../media/canvas.js?v=10";
import { layoutBookPanel } from "./book.js?v=10";
import { phStyle, setPic, setSizes } from "../media/pic.js?v=10";

export let PORTFOLIO_URL = null;
// The box of the pages and the panel around it (data/site.json windows.portfolio).
const PF = SITE.windows.portfolio;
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
    PW = SITE.phone.window,
    pw = Math.min(PW.width_share * W, PW.max_width_px),
    E = PF.inset;
  return Math.ceil(
    Math.max(v.clientWidth, pw - (2 * E * pw) / (PF.view[2] + 2 * E)),
  );
}
export let PANEL_BOX = null;
export function layoutPortfolio() {
  if (!PANEL_BOX) return;
  const tb = $("pstage"),
    W = tb.clientWidth,
    H = tb.clientHeight,
    sx = W / IMG_W,
    sy = H / IMG_H,
    E = PF.inset * sx,
    [x, y, w, h] = PF.view;
  fitCard(
    $("portfolioArt"),
    PANEL_BOX,
    x * sx - E,
    y * sy - E,
    w * sx + 2 * E,
    h * sy + 2 * E,
  );
}
later(async () => {
  const u = await firstOf(FILES.portfolioBg);
  if (!u) {
    console.warn(SITE.drawings.portfolio_panel + " NOT FOUND");
    return;
  }
  PORTFOLIO_URL = u;
  // The veil: the small copy of the panel cut to its visible part (manifest ui[name].veil, made by
  // tools/gallery.py), drawn twice on top of itself, stretched over the screen by layoutVeil.
  const vc = MANV?.ui?.[SITE.drawings.portfolio_panel]?.veil;
  if (vc) {
    const url = `url("${MANV.avif ? vc.avif : vc.webp}")`;
    $("veilArt").style.backgroundImage = url + ", " + url;
  } else
    console.warn("web/manifest.json has no veil copy: run tools/gallery.py");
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
    box.innerHTML =
      '<div class="pdf-msg" data-t="pdf_none">' + t("pdf_none") + "</div>";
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
