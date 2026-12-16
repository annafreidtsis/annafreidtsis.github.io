// Opening and closing windows, the veil and the close button.
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.
import { $ } from "../core/dom.js?v=10";
import { later, runLater } from "../core/later.js?v=10";
import {
  backPending,
  hideLight,
  layoutLight,
  stepLight,
} from "./lightbox.js?v=10";
import { isFolder, renderFolder } from "./folder.js?v=10";
import { firstOf } from "../media/manifest.js?v=10";
import { isMob, layoutMWindow, viewSize } from "../layout/mode.js?v=10";
import {
  PANEL_BOX,
  layoutPortfolio,
  renderPortfolio,
} from "./portfolio.js?v=10";
import { SITE } from "../core/data.js?v=10";
import { IMG_H, IMG_W } from "./desktop.js?v=10";
import { NOTES_ART_URL, renderNotes } from "./notes.js?v=10";
import { boxDone, cropArt, opaqueBox, solidUrl } from "../media/canvas.js?v=10";
import {
  bookRect,
  bookStep,
  clearFlip,
  curBookKey,
  lastState,
  openBook,
  state,
} from "./book.js?v=10";
import { t } from "../core/i18n.js?v=10";
import { on, onClick, onOutside } from "../core/events.js?v=10";

export let current = null;
export let activeNote = 0;
export let FOLDER_ART_URL = null;
// The close button outside a panel (data/site.json windows.close_button).
const CLOSE = SITE.windows.close_button;
export const XGAP = CLOSE.gap;
document.querySelectorAll(".fwin,#portfolio,#book,#lightbox").forEach((w) => {
  const b = document.createElement("button");
  b.className = "winclose";
  b.type = "button";
  b.setAttribute("aria-label", "Close");
  w.append(b);
});
onClick(".winclose", (e, b) =>
  b.parentNode.id === "lightbox" ? hideLight() : closeAll(),
);
export const FILES = {
  folderBlank: ["assets/" + SITE.drawings.folder_panel],
  portfolioBg: ["assets/" + SITE.drawings.portfolio_panel],
};
later(async () => {
  const blank = await firstOf(FILES.folderBlank);
  const src = blank;
  FOLDER_ART_URL = src;
  if (src) opaqueBox(src);
  opaqueBox(NOTES_ART_URL).then(() => layoutClose());
  const art = src ? await solidUrl(src) : null;
  document.querySelectorAll(".folderart").forEach((i) => {
    if (art) i.src = art;
  });
  if (blank)
    document
      .querySelectorAll(".wintitle")
      .forEach((x) => x.classList.add("show"));
  if (current && isMob()) layoutMWindow(current);
});
later(async () => {
  const u = await firstOf(["assets/" + SITE.drawings.close]),
    a = u ? await cropArt(u) : null;
  document.querySelectorAll(".winclose").forEach((b) => {
    if (a) {
      b.style.backgroundImage = "url(" + a.url + ")";
      b.style.setProperty("--xr", String(a.ratio));
    } else b.textContent = "\u00d7";
  });
  if (!a) console.warn(SITE.drawings.close + " NOT FOUND");
  layoutClose();
  layoutLight();
});
export function fitCard(img, box, l, tp, w, h) {
  const sx = w / (box.x1 - box.x0),
    sy = h / (box.y1 - box.y0);
  const s = img.style;
  s.position = "absolute";
  s.inset = "auto";
  s.transform = "none";
  s.left = l - box.x0 * sx + "px";
  s.top = tp - box.y0 * sy + "px";
  s.width = box.w * sx + "px";
  s.height = box.h * sy + "px";
}
export function layoutVeil() {
  if (!PANEL_BOX) return;
  const v = $("veil"),
    r = $("stage").getBoundingClientRect(),
    s = viewSize(),
    W = s.W,
    H = s.H;
  if (W < 50 || H < 50) return;
  v.style.left = -r.left + "px";
  v.style.top = -r.top + "px";
  v.style.width = W + "px";
  v.style.height = H + "px";
  const ex = 0.03;
  // The veil copy is already cut to the panel's visible part: it fills this box.
  const a = $("veilArt").style;
  a.left = -ex * W + "px";
  a.top = -ex * H + "px";
  a.width = (1 + 2 * ex) * W + "px";
  a.height = (1 + 2 * ex) * H + "px";
}
onClick("#nBtn0, #nBtn1, #nBtn2", (e, b) => {
  activeNote = +b.id.slice(4);
  renderNotes();
  setAddress();
});
function openWin(id, bk) {
  runLater();
  clearFlip();
  hideLight(false);
  document
    .querySelectorAll(".window")
    .forEach((w) => w.classList.remove("active"));
  $(id).classList.add("active");
  $("tablet").classList.add("inwin");
  layoutVeil();
  current = id;
  if (id === "book") openBook(bk);
  if (id === "notes") renderNotes();
  if (id === "portfolio") {
    renderPortfolio();
    layoutPortfolio();
  }
  if (isFolder(id)) renderFolder(id);
  if (isMob()) layoutMWindow(id);
  layoutClose();
  setAddress();
}
export function closeAll() {
  clearFlip();
  document
    .querySelectorAll(".window")
    .forEach((w) => w.classList.remove("active"));
  $("tablet").classList.remove("inwin");
  hideLight(false);
  $("langMenu").classList.remove("active");
  current = null;
  // The entry of a picture (lightbox.js) may be on top even when the picture is closed
  // (back then forward, a reload): step back over it too, unless that step is already on its way.
  clearAddress(history.state?.light && !backPending ? 1 : 0, backPending);
}
// The address of the open window: #photos (a folder), #portfolio, #book-fish, #notes-2 (the tab).
// A link with it opens the window, "back" closes it. A window opened by a click adds one history
// entry; another window or another note tab only replaces it. An address that is no window is left
// alone, and without one the page is as before.
const WIN_RE = /^#([a-z]+)(?:-([a-z0-9]+))?$/;
function winOfAddress() {
  const m = WIN_RE.exec(location.hash);
  if (!m) return null;
  const [, id, x] = m;
  if (id === "book") return SITE.books[x] ? { id, bk: x } : null;
  if (id === "notes") {
    const n = x ? +x - 1 : 0;
    return Number.isInteger(n) && n >= 0 && n < 3 ? { id, note: n } : null;
  }
  return !x && (id === "portfolio" || isFolder(id)) ? { id } : null;
}
const addressOf = (id) =>
  id === "book"
    ? "#book-" + curBookKey
    : id === "notes"
      ? "#notes-" + (activeNote + 1)
      : "#" + id;
// True while the window follows the address, so it does not write the address back.
let byAddress = false;
function setAddress() {
  if (byAddress || !current) return;
  const h = addressOf(current);
  if (location.hash === h) return;
  if (winOfAddress()) history.replaceState(history.state, "", h);
  else history.pushState({ win: 1 }, "", h);
}
// extra: the open picture had its own entry on top (lightbox.js), step back over it too.
let dropAfterBack = false;
const dropAddress = () =>
  history.replaceState(null, "", location.pathname + location.search);
// pending: a step back over the picture entry is on its way (the page is still on that entry).
function clearAddress(extra = 0, pending = false) {
  if (byAddress) return;
  if (!winOfAddress()) {
    if (extra) history.go(-extra);
    return;
  }
  // Our own entry: step back to the page without it. A window that came with the link: drop
  // only the address, "back" would leave the site.
  if (history.state && history.state.win) history.go(-1 - extra);
  else if (extra || pending) {
    // Drop the address once the page is back on the link entry.
    dropAfterBack = true;
    if (extra) history.go(-extra);
  } else dropAddress();
}
addEventListener("popstate", () => {
  if (!dropAfterBack) return;
  dropAfterBack = false;
  dropAddress();
});
// The windows have the ids of their addresses, and the browser may scroll their (clipped) boxes
// to show them; the page itself never scrolls, so this puts it back.
function unscroll() {
  const w = winOfAddress();
  if (!w) return;
  for (let n = $(w.id).parentElement; n; n = n.parentElement)
    n.scrollTop = n.scrollLeft = 0;
}
export function openFromAddress() {
  const w = winOfAddress();
  byAddress = true;
  try {
    if (!w) {
      if (current) closeAll();
    } else if (w.id === "notes" && current === "notes") {
      if (w.note !== activeNote) {
        activeNote = w.note;
        renderNotes();
      }
    } else if (w.id !== current || (w.bk && w.bk !== curBookKey)) {
      if (w.id === "notes") activeNote = w.note;
      openWin(w.id, w.bk);
    }
  } finally {
    byAddress = false;
  }
  requestAnimationFrame(unscroll);
}
addEventListener("hashchange", openFromAddress);
addEventListener("load", () => requestAnimationFrame(unscroll));
function noteRow(e, el) {
  const rows = String(el.dataset.rows || "")
    .split(",")
    .map(Number);
  if (rows.length < 3 || rows.some(isNaN)) return null;
  const r = el.getBoundingClientRect();
  if (!r.height) return null;
  const f = (e.clientY - r.top) / r.height;
  const gap = rows[1] - rows[0];
  if (f < rows[0] - gap / 2) return null;
  let best = 0;
  rows.forEach((y, i) => {
    if (Math.abs(f - y) < Math.abs(f - rows[best])) best = i;
  });
  return best;
}
onClick("[data-open]", (e, b) => {
  $("langMenu").classList.remove("active");
  if (b.dataset.open === "notes" && b.dataset.rows) {
    const idx = noteRow(e, b);
    if (idx !== null) activeNote = idx;
  }
  openWin(b.dataset.open, b.dataset.book);
});
function panelRect(id) {
  const w = $(id);
  if (!w || id === "book") return null;
  if (isMob()) {
    const c = w.querySelector(".mpanel");
    if (!c || !c.style.width) return null;
    // The panel may be cut from below (showPanel in js/layout/mode.js): only the part you see counts.
    const r = c.getBoundingClientRect(),
      h = +c.dataset.h || r.height;
    return { left: r.left, right: r.right, top: r.top, bottom: r.top + h };
  }
  const r = $("pstage").getBoundingClientRect();
  if (id === "portfolio") {
    const { view, inset } = SITE.windows.portfolio,
      sx = r.width / IMG_W,
      sy = r.height / IMG_H,
      E = inset * sx;
    return {
      left: r.left + view[0] * sx - E,
      top: r.top + view[1] * sy - E,
      right: r.left + (view[0] + view[2]) * sx + E,
      bottom: r.top + (view[1] + view[3]) * sy + E,
    };
  }
  const b = boxDone[id === "notes" ? NOTES_ART_URL : FOLDER_ART_URL];
  if (!b) return null;
  const k = Math.min(r.width / b.w, r.height / b.h),
    ox = r.left + (r.width - b.w * k) / 2,
    oy = r.top + (r.height - b.h * k) / 2;
  return {
    left: ox + b.x0 * k,
    top: oy + b.y0 * k,
    right: ox + b.x1 * k,
    bottom: oy + b.y1 * k,
  };
}
export function placeClose(b, r) {
  if (!b || !r) return;
  const w = b.offsetWidth,
    h = b.offsetHeight;
  if (!w || !h) return;
  const P = b.parentNode.getBoundingClientRect(),
    V = viewSize(),
    g = XGAP * w,
    m = Math.max(CLOSE.margin_min_px, CLOSE.margin * w);
  const cx = Math.min(r.right + g + w / 2, V.W - m - w / 2),
    cy = Math.max(r.top - g - h / 2, m + h / 2);
  b.style.left = cx - P.left + "px";
  b.style.top = cy - P.top + "px";
}
export function layoutClose() {
  if (!current) return;
  const w = $(current);
  if (!w || (w.classList.contains("fwin") && current !== "notes")) return;
  const b = w.querySelector(".winclose");
  if (current === "book") {
    const r = bookRect();
    b.style.visibility = r ? "" : "hidden";
    placeClose(b, r);
    return;
  }
  placeClose(b, panelRect(current));
}
function onPanel(e) {
  const r = panelRect(current);
  return (
    !!r &&
    e.clientX >= r.left &&
    e.clientX <= r.right &&
    e.clientY >= r.top &&
    e.clientY <= r.bottom
  );
}
// A click outside: on the dark field around the open window, or not in it at all, closes it.
onOutside((e) => {
  if (!current) return;
  if (
    e.target.closest("#langMenu") ||
    e.target.closest("#langBtn") ||
    e.target.closest("#mLang")
  )
    return;
  if (e.target.classList.contains("window") && onPanel(e)) return;
  if (
    e.target.classList.contains("window") ||
    e.target.classList.contains("bookstage") ||
    !e.target.closest(".window.active")
  )
    closeAll();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if ($("lightbox").classList.contains("active")) hideLight();
    else closeAll();
  }
  if ($("lightbox").classList.contains("active")) {
    if (e.key === "ArrowRight") stepLight(1);
    if (e.key === "ArrowLeft") stepLight(-1);
  } else if (current === "book") {
    if (e.key === "ArrowRight" && state < lastState()) bookStep(1);
    if (e.key === "ArrowLeft") bookStep(-1);
  }
});
// New words: window titles; the open folder or book is drawn again only for a new language.
on("lang", ({ changed }) => {
  document.querySelectorAll(".window").forEach((w) => {
    const x = w.querySelector(".wintitle");
    if (x) x.textContent = t("t_" + w.id).replace("\n", " ");
  });
  if (!changed) return;
  if (current && isFolder(current)) renderFolder(current);
  if (current === "book") openBook(curBookKey);
});
