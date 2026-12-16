// A picture or a video shown big.
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.
import { $ } from "../core/dom.js?v=10";
import { onClick } from "../core/events.js?v=10";
import { XGAP, closeAll, fitCard, placeClose } from "./window.js?v=10";
import { REPICK } from "../media/manifest.js?v=10";
import { isMob, viewSize } from "../layout/mode.js?v=10";
import { PANEL_BOX } from "./portfolio.js?v=10";
import { ARROW_EDGE, sizeArrows } from "./arrows.js?v=10";
import { dprNow, firstPic, phStyle, picChain } from "../media/pic.js?v=10";
import { ytFor } from "../media/video.js?v=10";

let photoIndex = 0;
let lightNeed = 0;
function lightFit(it) {
  const cs = getComputedStyle($("lightImg")),
    w0 = it.fw || it.w,
    h0 = (w0 * it.h) / it.w,
    s = Math.min(
      1,
      parseFloat(cs.maxWidth) / w0 || 1,
      parseFloat(cs.maxHeight) / h0 || 1,
    );
  return [w0 * s, h0 * s];
}
function lightLoad(it, w) {
  firstPic(picChain(it, w)).then((u) => {
    const im = $("lightImg");
    if (
      lightItems[photoIndex] !== it ||
      !$("lightbox").classList.contains("active")
    )
      return;
    if (u && im.getAttribute("src") !== u) im.src = u;
    [1, -1].forEach((d) => {
      const n =
        lightItems[(photoIndex + d + lightItems.length) % lightItems.length];
      if (n && n.w && n !== it) firstPic(picChain(n, lightFit(n)[0]));
    });
  });
}
function lightResize() {
  const it = lightItems[photoIndex];
  if (!$("lightbox").classList.contains("active") || !it || !it.w || it.video)
    return;
  const [w, h] = lightFit(it),
    im = $("lightImg");
  im.style.width = w + "px";
  im.style.height = h + "px";
  if (w * dprNow() > lightNeed * REPICK) {
    lightNeed = w * dprNow();
    lightLoad(it, w);
  }
}
function manLight(it) {
  const im = $("lightImg");
  phStyle(im, it, "100% 100%");
  if (it.shown) im.src = it.shown;
  else im.removeAttribute("src");
  lightNeed = 0;
  layoutLight();
}
const PHOTO_FILL = 1;
export async function layoutLight() {
  const lb = $("lightbox");
  if (!lb.classList.contains("active") || !PANEL_BOX) return lightResize();
  placeLightArrows(
    lb,
    await sizeArrows(
      $("lightPrev"),
      $("lightNext"),
      lb.getBoundingClientRect().width,
    ),
  );
  fitPhoto(lb);
  lightResize();
  const R = lb.getBoundingClientRect(),
    F = $("lbFrame").getBoundingClientRect();
  fitCard(
    $("lbPanel"),
    PANEL_BOX,
    F.left - R.left,
    F.top - R.top,
    F.width,
    F.height,
  );
  placeClose(lb.querySelector(".winclose"), F);
  lb.classList.add("ready");
}
function placeLightArrows(lb, gw) {
  const P = $("lightPrev").style,
    N = $("lightNext").style,
    x = lb.querySelector(".winclose"),
    w = x.offsetWidth;
  if (isMob() || !gw || !w) {
    P.left = N.left = N.right = "";
    return;
  }
  const V = viewSize(),
    R = lb.getBoundingClientRect(),
    S = $("stage").getBoundingClientRect(),
    e = ARROW_EDGE * R.width,
    g = XGAP * w,
    m = Math.max(4, 0.12 * w),
    half = ((V.H - 2 * (g + m)) * PHOTO_FILL * 16) / 9 / 2,
    lx = Math.max(e, Math.min(S.left + e, V.W / 2 - half - g - gw));
  P.left = lx - R.left + "px";
  N.left = V.W - lx - gw - R.left + "px";
  N.right = "auto";
}
function fitPhoto(lb) {
  const im = $("lightImg"),
    yt = $("lbFrame").querySelector(".lbyt"),
    it = lightItems[photoIndex] || {},
    nw = yt ? 16 : it.w || im.naturalWidth,
    nh = yt ? 9 : it.w ? it.h : im.naturalHeight,
    x = lb.querySelector(".winclose");
  if (!nw || !nh || !x.offsetWidth) return;
  const V = viewSize(),
    pad = parseFloat(getComputedStyle($("lbFrame")).paddingTop) || 0,
    w = x.offsetWidth,
    h = x.offsetHeight,
    g = XGAP * w,
    m = Math.max(4, 0.12 * w),
    e = g + m,
    P = $("lightPrev").getBoundingClientRect(),
    N = $("lightNext").getBoundingClientRect();
  const mx = isMob() ? 0.07 * V.W - pad : Math.max(P.right, V.W - N.left) + g,
    fit = (W, H) => {
      W = Math.max(1, W * PHOTO_FILL - 2 * pad);
      H = Math.max(1, H * PHOTO_FILL - 2 * pad);
      return { W, H, k: Math.min(W / nw, H / nh) };
    };
  const a = fit(V.W - 2 * mx, V.H - 2 * (h + g + m)),
    b = fit(V.W - 2 * Math.max(mx, w + e), V.H - 2 * e),
    c = b.k > a.k ? b : a;
  if (yt) {
    yt.style.width = Math.min(c.W, (c.H * 16) / 9) + "px";
    yt.style.maxWidth = yt.style.maxHeight = "none";
  } else {
    im.style.maxWidth = c.W + "px";
    im.style.maxHeight = c.H + "px";
  }
}
function clearYt() {
  $("lbFrame")
    .querySelectorAll(".lbyt")
    .forEach((e) => e.remove());
}
// "Back" closes the open picture first: opening it adds one history entry with the same address
// (state.light). Closing it with the cross or Esc steps back over that entry (step); closeAll
// does the step itself together with the window's own entry, so it passes false.
// backPending: that step back is asked for and its popstate has not come yet.
export let backPending = false;
export function hideLight(step = true) {
  const lb = $("lightbox"),
    own = lb.classList.contains("active") && !!history.state?.light;
  clearYt();
  lb.classList.remove("active", "ready");
  $("tablet").classList.remove("lbopen");
  if (own && step) {
    backPending = true;
    history.back();
  }
}
addEventListener("popstate", () => {
  backPending = false;
  if (!history.state?.light && $("lightbox").classList.contains("active"))
    hideLight(false);
});
onClick("#lightbox", (e) => {
  if (e.target.closest(".arrow") || e.target.closest(".lbframe")) return;
  closeAll();
});
let lightItems = [];
$("lightImg").addEventListener("load", layoutLight);
$("lightImg").addEventListener("error", () => {
  const it = lightItems[photoIndex],
    im = $("lightImg");
  if (it && it.full && im.dataset.fb !== "1") {
    im.dataset.fb = "1";
    im.src = it.url;
  }
});
function showItem() {
  const it = lightItems[photoIndex],
    im = $("lightImg");
  clearYt();
  const yt = it && it.video ? ytFor(it.url) : null;
  if (yt) {
    im.style.display = "none";
    im.removeAttribute("src");
    const f = document.createElement("iframe");
    f.className = "lbphoto lbyt";
    f.src =
      "https://www.youtube-nocookie.com/embed/" + yt + "?autoplay=1&rel=0";
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    f.referrerPolicy = "strict-origin-when-cross-origin";
    $("lbFrame").append(f);
    layoutLight();
    requestAnimationFrame(layoutLight);
  } else {
    im.style.display = "block";
    im.dataset.fb = "";
    if (it.w) manLight(it);
    else {
      im.style.width = im.style.height = im.style.background = "";
      im.src = it.full || it.url;
    }
  }
}
export function showLight(arr, i) {
  lightItems = arr;
  photoIndex = i;
  if (!$("lightbox").classList.contains("active"))
    history.pushState({ ...history.state, light: 1 }, "");
  $("lightbox").classList.remove("ready");
  $("lightbox").classList.add("active");
  $("tablet").classList.add("lbopen");
  showItem();
}
export function stepLight(d) {
  if (!lightItems.length) return;
  photoIndex = (photoIndex + d + lightItems.length) % lightItems.length;
  showItem();
}
onClick("#lightPrev", () => stepLight(-1));
onClick("#lightNext", () => stepLight(1));
