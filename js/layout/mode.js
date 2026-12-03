// Desk or phone layout, and the common re-layout after a resize.
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.
import { $ } from "../core/dom.js?v=5";
import { FOLDER_ART_URL, XBAR, current, layoutClose, layoutVeil } from "../ui/window.js?v=5";
import { layoutLight } from "../ui/lightbox.js?v=5";
import { IMG_H, IMG_W } from "../ui/desktop.js?v=5";
import { MOB_READY, fitMobile } from "../ui/phone-desk.js?v=5";
import { PF_EXTRA, PORTFOLIO_URL, layoutPortfolio } from "../ui/portfolio.js?v=5";
import { NBTN, NOTES_ART_URL } from "../ui/notes.js?v=5";
import { uiEntry } from "../media/manifest.js?v=5";
import { layoutBookPanel, setBookH } from "../ui/book.js?v=5";
import { upgradePics } from "../media/pic.js?v=5";

export const viewSize = () => {
  const r = $("tablet").getBoundingClientRect();
  return { W: r.width, H: r.height };
};
const wantMobile = () => {
  const { W, H } = viewSize();
  return W <= H || Math.min(W, (H * IMG_W) / IMG_H) < 820;
};
export const isMob = () =>
  MOB_READY && document.documentElement.classList.contains("mob-on");
function updateMode() {
  const { W, H } = viewSize();
  if (W < 100 || H < 100) return isMob();
  const on = MOB_READY && wantMobile();
  document.documentElement.classList.toggle("mob-on", on);
  return on;
}
function clearMStyles() {
  document.querySelectorAll(".fwin").forEach((w) => {
    const a = w.querySelector(".wintitle"),
      b = w.querySelector(".folder-content");
    if (a) {
      a.style.left = a.style.top = a.style.fontSize = "";
    }
    if (b) {
      b.style.left = b.style.top = b.style.width = b.style.height = "";
    }
  });
  const v = $("pdfView");
  v.style.left = v.style.top = v.style.width = v.style.height = "";
  document.querySelectorAll(".window>.winclose").forEach((b) => {
    b.style.left = b.style.top = b.style.width = "";
  });
  const nt = $("nTitle");
  nt.style.left = nt.style.top = nt.style.fontSize = "";
  NBTN.forEach((s, i) => {
    const b = $("nBtn" + i);
    b.style.left = s[0] + "%";
    b.style.top = s[1] + "%";
    b.style.width = s[2] + "%";
    b.style.height = s[3] + "%";
    b.style.fontSize = "";
  });
  const np = document.querySelector(".notes-pane");
  np.style.left = np.style.top = np.style.width = np.style.height = "";
  $("noteText").style.fontSize = "";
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
function showPanel(pn, art, pw, ph) {
  const k = pw / art.w,
    topH = art.ya * k,
    botH = (art.h - art.yb) * k,
    s = pn.style;
  s.boxSizing = "border-box";
  s.width = pw + "px";
  s.height = Math.max(ph, topH + botH + 1) + "px";
  s.borderStyle = "solid";
  s.borderWidth = `${topH}px 0 ${botH}px 0`;
  s.borderImage = `url("${art.src}") ${art.ya} 0 ${art.h - art.yb} 0 fill / ${topH}px 0 ${botH}px 0 stretch`;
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
  const base = H - 64 - 0.12 * H,
    ph = Math.max(220, (isPf ? 0.9 : 0.88) * base),
    pw = Math.min(0.96 * W, 820),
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
    const E = PF_EXTRA * IMG_W,
      k = pw / (0.74 * IMG_W + 2 * E),
      v = $("pdfView");
    v.style.left = left + E * k + "px";
    v.style.top = top + E * k + "px";
    v.style.width = pw - 2 * E * k + "px";
    v.style.height = ph - 2 * E * k + "px";
    layoutClose();
    return;
  }
  const k = pw / (art.R - art.L);
  const xb = win.querySelector(".winclose");
  if (xb && id !== "notes") {
    const sz = Math.max(26, Math.min(34, 0.85 * XBAR[2] * IMG_H * k));
    xb.style.width = sz + "px";
    xb.style.left = left + (XBAR[0] * IMG_W - art.L) * k - 0.8 * sz + "px";
    xb.style.top = top + (XBAR[1] * IMG_H - art.T) * k + "px";
  }
  if (id === "notes") {
    const rx = (p) => left + ((p * IMG_W) / 100 - art.L) * k,
      ry = (p) => top + ((p * IMG_H) / 100 - art.T) * k;
    const nt = $("nTitle");
    nt.style.left = rx(39.8) + "px";
    nt.style.top = ry(9.3) + "px";
    nt.style.fontSize = 0.024 * IMG_W * k + "px";
    NBTN.forEach((s, i) => {
      const b = $("nBtn" + i);
      b.style.left = rx(s[0]) + "px";
      b.style.top = ry(s[1]) + "px";
      b.style.width = ((s[2] * IMG_W) / 100) * k + "px";
      b.style.height = ((s[3] * IMG_H) / 100) * k + "px";
      b.style.fontSize = 0.015 * IMG_W * k + "px";
    });
    const np = document.querySelector(".notes-pane"),
      pt = ry(15),
      pb = top + ph - (art.B - 0.85 * IMG_H) * k;
    np.style.left = rx(35.5) + "px";
    np.style.top = pt + "px";
    np.style.width = ((60.5 * IMG_W) / 100) * k + "px";
    np.style.height = Math.max(60, pb - pt) + "px";
    layoutClose();
    return;
  }
  const tt = win.querySelector(".wintitle"),
    cc = win.querySelector(".folder-content");
  const Lc = 0.29 * IMG_W,
    Tc = 0.16 * IMG_H,
    Wc = 0.61 * IMG_W,
    Hc = 0.65 * IMG_H;
  const cl = (Lc - art.L) * k,
    ct = (Tc - art.T) * k,
    cb = (art.B - (Tc + Hc)) * k;
  cc.style.left = left + cl + "px";
  cc.style.top = top + ct + "px";
  cc.style.width = Wc * k + "px";
  cc.style.height = Math.max(60, ph - ct - cb) + "px";
  tt.style.left = left + (0.29 * IMG_W - art.L) * k + "px";
  tt.style.top = top + (0.086 * IMG_H - art.T) * k + "px";
  tt.style.fontSize = 0.032 * IMG_W * k + "px";
}
const _timers = [];
function refreshMode() {
  if (updateMode()) {
    fitMobile();
    if (current) layoutMWindow(current);
  } else clearMStyles();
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
