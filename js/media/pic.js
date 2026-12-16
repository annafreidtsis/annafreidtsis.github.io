// Choosing and loading the right size of a picture.
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.
import { $ } from "../core/dom.js?v=10";
import { current } from "../ui/window.js?v=10";
import { isFolder } from "../ui/folder.js?v=10";
import { DPR_MAX } from "./manifest.js?v=10";
import { pdfW } from "../ui/portfolio.js?v=10";
import { bookPages, bookPick, bookSrc, busy, loadImg, preloadNeighbours, state } from "../ui/book.js?v=10";

export const dprNow = () => Math.min(DPR_MAX, window.devicePixelRatio || 1);
export function picChain(it, w) {
  const n = w * dprNow(),
    c = [];
  if (it.avif) {
    const s = it.avif.find((a) => a[0] >= n) || it.avif[it.avif.length - 1];
    c.push(s[1]);
  }
  if (it.full) c.push(it.full);
  c.push(it.url);
  return c;
}
function picSet(it) {
  return it.avif
    ? it.avif.map((a) => a[1] + " " + a[0] + "w").join(", ")
    : [
        it.thumb && it.thumb + " " + it.tw + "w",
        it.full && it.full + " " + it.fw + "w",
      ]
        .filter(Boolean)
        .join(", ");
}
export function setSizes(im, w) {
  const v = Math.ceil((w * dprNow()) / (window.devicePixelRatio || 1));
  if (v > (im._sz || 0)) {
    im._sz = v;
    im.sizes = v + "px";
  }
}
export function phStyle(el, it, fit) {
  const m = it.m;
  el.style.background =
    m && !m.alpha && m.color
      ? m.color +
        (m.lqip
          ? ' url("' + m.lqip + '") center/' + (fit || "cover") + " no-repeat"
          : "")
      : "";
}
export function setPic(im, it, w) {
  const s = picSet(it),
    fb = [it.avif || !s ? it.thumb : 0, it.full, it.url].filter(Boolean);
  im.onerror = () => {
    const u = fb.shift();
    if (!u) {
      im.onerror = null;
      if (im._dead) im._dead();
      return;
    }
    im.removeAttribute("srcset");
    im._sz = 1e9;
    im.src = u;
  };
  if (s) {
    setSizes(im, w);
    im.srcset = s;
  } else im.src = fb.shift();
}
// The one loader of whole pictures (book pages, the opened photo and its
// neighbours). One address is loaded once; a failed load is forgotten, so it
// is tried again next time; only the last KEEP pictures stay in memory.
const KEEP = 16;
const loads = new Map();
export function loadImage(u) {
  let p = loads.get(u);
  if (p) loads.delete(u);
  else
    p = new Promise((r) => {
      const im = new Image();
      im.decoding = "async";
      im.onload = () =>
        (im.decode ? im.decode() : Promise.resolve())
          .catch(() => {})
          .then(() => r(im));
      im.onerror = () => r(null);
      im.src = u;
    }).then((im) => {
      if (!im && loads.get(u) === p) loads.delete(u);
      return im;
    });
  loads.set(u, p);
  while (loads.size > KEEP) loads.delete(loads.keys().next().value);
  return p;
}
export async function firstPic(ch) {
  for (const u of ch) if (await loadImage(u)) return u;
  return null;
}
export function upgradePics() {
  if (current === "book" && bookPick()) {
    preloadNeighbours();
    const u = bookPages[state - 1];
    if (u)
      loadImg(u).then(() => {
        if (current === "book" && !busy && bookPages[state - 1] === u)
          bookSrc(u);
      });
  }
  if (current && isFolder(current))
    $(current + "Content")
      .querySelectorAll(".gph>img")
      .forEach((im) => {
        if (im._sz < 1e9)
          setSizes(im, im.parentNode.getBoundingClientRect().width);
      });
  if (current === "portfolio") {
    // pdfW: the real page width (on phones it is wider than #pdfView).
    const v = $("pdfView"),
      w = v.clientWidth && pdfW(v);
    if (w)
      v.querySelectorAll("img").forEach((im) => {
        if (im._sz < 1e9) setSizes(im, w);
      });
  }
}
