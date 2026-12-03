// Desk or phone layout, and the common re-layout after a resize.
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.
import { $ } from "../core/dom.js?v=7";
import {
  FOLDER_ART_URL,
  current,
  layoutClose,
  layoutVeil,
} from "../ui/window.js?v=7";
import { SITE } from "../core/data.js?v=7";
import {
  clearPlaced,
  panelFrame,
  place,
  placeText,
  setPx,
} from "./frame.js?v=7";
import { layoutLight } from "../ui/lightbox.js?v=7";
import { fitMobile } from "../ui/phone-desk.js?v=7";
import { PORTFOLIO_URL, layoutPortfolio } from "../ui/portfolio.js?v=7";
import { NOTES_ART_URL } from "../ui/notes.js?v=7";
import { uiEntry } from "../media/manifest.js?v=7";
import { layoutBookPanel, setBookH } from "../ui/book.js?v=7";
import { upgradePics } from "../media/pic.js?v=7";

export const viewSize = () => {
  const r = $("tablet").getBoundingClientRect();
  return { W: r.width, H: r.height };
};
// The phone layout is on when the wide desk rule (data/site.json phone.desk_media) is not. The start
// script in index.html uses the same rule for the first drawing; here it is checked again on every
// resize and turn of the screen.
const DESK = matchMedia(SITE.phone.desk_media);
const wantMobile = () => !DESK.matches;
export const isMob = () =>
  document.documentElement.classList.contains("mob-on");
function updateMode() {
  const { W, H } = viewSize();
  if (W < 100 || H < 100) return isMob();
  const on = wantMobile();
  document.documentElement.classList.toggle("mob-on", on);
  return on;
}
// The phone window panel: the file tools/gallery.py made (manifest
// ui[name].panel). Rows ya..yb of it are the plain band that stretches.
async function panelArt(url) {
  const e = await uiEntry(url),
    p = e && e.panel;
  if (!p) return null;
  const [L, T, R, B] = p.rect;
  return { ...p, L, T, R, B };
}
// Top and bottom of the panel keep their shape, the band between them
// stretches to the height ph (border-image does what the canvas did).
// When ph is less than top and bottom together (a low screen, the notes panel), the band stays
// 2 px and the panel is cut at ph from below, as the canvas was: it never reaches over the dock.
function showPanel(pn, art, pw, ph) {
  const k = pw / art.w,
    topH = art.ya * k,
    botH = (art.h - art.yb) * k,
    full = Math.max(ph, topH + botH + 2),
    s = pn.style;
  s.boxSizing = "border-box";
  s.width = pw + "px";
  s.height = full + "px";
  s.clipPath = full > ph ? `inset(0 0 ${full - ph}px 0)` : "";
  pn.dataset.h = ph;
  s.borderStyle = "solid";
  s.borderWidth = `${topH}px 0 ${botH}px 0`;
  s.borderImage = `url("${art.src}") ${art.ya} 0 ${art.h - art.yb} 0 fill / ${topH}px 0 ${botH}px 0 stretch`;
}
// The notes tabs are drawn in the panel, so on a low screen they cannot move closer together:
// the whole panel is drawn smaller instead, until the last tab (and a margin) is above its visible bottom.
function notesFitWidth(art, ph) {
  const nw = SITE.windows.notes,
    last = Math.max(...nw.tabs.map(([, y, , h]) => y + h));
  return (ph * (art.R - art.L)) / (last + nw.phone_fit.margin - art.T);
}
export async function layoutMWindow(id) {
  const win = $(id);
  if (!win || !isMob()) return;
  const isPf = id === "portfolio";
  if (!isPf && !win.classList.contains("fwin")) return;
  const url = isPf
    ? PORTFOLIO_URL
    : id === "notes"
      ? NOTES_ART_URL
      : FOLDER_ART_URL;
  if (!url) return;
  const art = await panelArt(url);
  if (!art || !isMob() || current !== id) return;
  const P = $("pstage"),
    W = P.clientWidth,
    H = P.clientHeight;
  if (W < 100 || H < 100) return;
  const PW = SITE.phone.window,
    win_ = SITE.windows,
    base = H - PW.margin_px - PW.margin_share * H,
    ph = Math.max(
      PW.min_height_px,
      (isPf ? PW.portfolio_height_share : PW.height_share) * base,
    ),
    pw = Math.min(
      PW.width_share * W,
      PW.max_width_px,
      id === "notes" ? notesFitWidth(art, ph) : Infinity,
    ),
    left = (W - pw) / 2,
    top = (H - ph) / 2;
  let pn = win.querySelector(".mpanel");
  if (!pn) {
    pn = document.createElement("div");
    pn.className = "mpanel";
    win.prepend(pn);
  }
  pn.style.left = left + "px";
  pn.style.top = top + "px";
  showPanel(pn, art, pw, ph);
  if (isPf) {
    const [, , vw] = win_.portfolio.view,
      E = win_.portfolio.inset,
      k = pw / (vw + 2 * E);
    setPx($("pdfView"), {
      left: left + E * k,
      top: top + E * k,
      width: pw - 2 * E * k,
      height: ph - 2 * E * k,
    });
    layoutClose();
    return;
  }
  const k = pw / (art.R - art.L),
    f = panelFrame(left, top, k, art.L, art.T);
  const xb = win.querySelector(".winclose");
  if (xb && id !== "notes") {
    const cb = win_.close_button,
      c = win_.folder.close,
      sz = Math.max(cb.min_px, Math.min(cb.max_px, cb.of_bar * c.size * k));
    setPx(xb, {
      width: sz,
      left: f.x(c.at[0]) - cb.shift * sz,
      top: f.y(c.at[1]),
    });
  }
  if (id === "notes") {
    const nw = win_.notes;
    placeText($("nTitle"), nw.title.at, nw.title.font, f);
    nw.tabs.forEach((box, i) => {
      const b = $("nBtn" + i);
      place(b, box, f);
      setPx(b, { font: nw.tab_font * k });
    });
    const [px, py, pwid] = nw.pane,
      pt = f.y(py),
      pb = top + ph - (art.B - nw.phone_pane_bottom) * k;
    setPx(document.querySelector(".notes-pane"), {
      left: f.x(px),
      top: pt,
      width: pwid * k,
      height: Math.max(PW.min_box_px, pb - pt),
    });
    layoutClose();
    return;
  }
  const fw = win_.folder,
    [cx, cy, cw, ch] = fw.content,
    ct = (cy - art.T) * k,
    cbot = (art.B - (cy + ch)) * k;
  setPx(win.querySelector(".folder-content"), {
    left: f.x(cx),
    top: top + ct,
    width: cw * k,
    height: Math.max(PW.min_box_px, ph - ct - cbot),
  });
  placeText(win.querySelector(".wintitle"), fw.title.at, fw.title.font, f);
}
const _timers = [];
function refreshMode() {
  if (updateMode()) {
    fitMobile();
    if (current) layoutMWindow(current);
  } else clearPlaced();
  layoutPortfolio();
  layoutLight();
  layoutVeil();
  // The book is laid out here too, so it follows every size or mode change
  // (rotation, the phone mode switching on), not only window resize events.
  setBookH();
  layoutClose();
  layoutBookPanel();
  upgradePics();
}
export function scheduleRefresh() {
  refreshMode();
  _timers.forEach(clearTimeout);
  _timers.length = 0;
  [80, 250, 600, 1200].forEach((ms) =>
    _timers.push(setTimeout(refreshMode, ms)),
  );
}
window.addEventListener("resize", scheduleRefresh);
window.addEventListener("orientationchange", scheduleRefresh);
window.addEventListener("pageshow", scheduleRefresh);
window.addEventListener("load", scheduleRefresh);
if (window.visualViewport)
  window.visualViewport.addEventListener("resize", scheduleRefresh);
if (window.ResizeObserver)
  new ResizeObserver(scheduleRefresh).observe($("tablet"));
