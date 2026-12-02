// The phone desk: icon grid, notes card, dock.
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.
import { $ } from "../core/dom.js?v=2";
import { ICONS, IMG_H, IMG_W, centerIcons } from "./desktop.js?v=2";
import { loadIm } from "../media/asset.js?v=2";
import { scheduleRefresh } from "../layout/mode.js?v=2";
import { opaqueBox } from "../media/canvas.js?v=2";

const F = 0.1937;
const TILE_K = 1.45;
const NOTES_U = 96;
const ROW_U = 34;
const PADTOP_U = 6;
const PADBOT_U = 3;
const MOBU = { notesH: NOTES_U / 2.2, dockH: 18 };
const MPAD = 8;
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
(function buildMobileGrid() {
  const G = $("mGrid");
  MCELLS.forEach((mc) => {
    const ic = ICONS.find((i) => i.key === mc.key);
    const b = document.createElement("div");
    b.className = "mcell";
    b.setAttribute("role", "button");
    b.dataset.open = ic.open;
    if (ic.book) b.dataset.book = ic.book;
    b.style.setProperty("--c", mc.c);
    b.style.setProperty("--r", mc.r);
    const im = document.createElement("img");
    im.alt = "";
    im.draggable = false;
    const wc = (ic.w + 2 * MPAD) * F * TILE_K;
    im.style.width = "calc(var(--u)*" + wc + ")";
    im.style.aspectRatio = ic.w + 2 * MPAD + "/" + (ic.h + 2 * MPAD);
    const d = document.createElement("div");
    d.className = "mlab";
    b.append(im, d);
    G.append(b);
    mIconEls.push({ b, d, im, ic, key: ic.key });
  });
})();
export function mLabel(key, s) {
  if (s.includes("\n") || !/^ic_/.test(key)) return s;
  const mid = s.length / 2;
  let best = -1;
  for (let i = 0; i < s.length; i++)
    if (s[i] === " " && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid)))
      best = i;
  return best < 0 ? s : s.slice(0, best) + "\n" + s.slice(best + 1);
}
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
  const u0 = Math.min(W / 100, H / 182);
  const other = MOBU.notesH + 3 + 4 * ROW_U + 2 + MOBU.dockH + PADBOT_U;
  const total = other + PADTOP_U;
  let fit = H / (total * u0);
  if (PADTOP_U * u0 * fit < 28) fit = (H - 28) / (other * u0);
  fit = Math.max(0.3, Math.min(1, fit * 0.985));
  hm.style.setProperty("--fit", String(fit));
}
const FB_NOTES = [0.64, 0.085, 0.945, 0.265];
const FB_DOCK = [0.275, 0.835, 0.8, 0.985];
export async function buildMobileDesk() {
  const [i4, i3, i5] = await Promise.all(
    ["assets/4494.png", "assets/4493.png", "assets/4495.png"].map(loadIm),
  );
  if (!i4 || !i3 || !i5) {
    console.warn(
      "4493/4494/4495.png not found: the wide desktop is shown on phones as well",
    );
    return;
  }
  await centerIcons();
  const geo = (im) => {
    const s0 = Math.min(IMG_W / im.naturalWidth, IMG_H / im.naturalHeight);
    return {
      s0,
      ox: (IMG_W - im.naturalWidth * s0) / 2,
      oy: (IMG_H - im.naturalHeight * s0) / 2,
    };
  };
  const cutU = (im, g, x, y, w, h) => {
    const px = (x - g.ox) / g.s0,
      py = (y - g.oy) / g.s0,
      pw = w / g.s0,
      ph = h / g.s0;
    const c = document.createElement("canvas");
    c.width = Math.max(2, Math.round(pw));
    c.height = Math.max(2, Math.round(ph));
    c.getContext("2d").drawImage(im, px, py, pw, ph, 0, 0, c.width, c.height);
    const u = c.toDataURL("image/png");
    c.width = c.height = 0;
    return u;
  };
  try {
    const g4 = geo(i4);
    mIconEls.forEach((o) => {
      const ic = o.ic,
        cx = ic.cx || ic.x + ic.w / 2;
      o.im.src = cutU(
        i4,
        g4,
        cx - (ic.w + 2 * MPAD) / 2,
        ic.y - MPAD,
        ic.w + 2 * MPAD,
        ic.h + 2 * MPAD,
      );
    });
    const boxCut = async (im, url, fb) => {
      const g = geo(im);
      let b = await opaqueBox(url);
      const bad =
        !b || b.guess || ((b.x1 - b.x0) * (b.y1 - b.y0)) / (b.w * b.h) > 0.6;
      if (bad) {
        b = {
          w: im.naturalWidth,
          h: im.naturalHeight,
          x0: (fb[0] * IMG_W - g.ox) / g.s0,
          y0: (fb[1] * IMG_H - g.oy) / g.s0,
          x1: (fb[2] * IMG_W - g.ox) / g.s0,
          y1: (fb[3] * IMG_H - g.oy) / g.s0,
        };
      }
      const m = 4;
      const x0 = Math.max(0, b.x0 - m),
        y0 = Math.max(0, b.y0 - m),
        x1 = Math.min(b.w, b.x1 + m),
        y1 = Math.min(b.h, b.y1 + m);
      const L = g.ox + x0 * g.s0,
        T = g.oy + y0 * g.s0,
        W = (x1 - x0) * g.s0,
        H = (y1 - y0) * g.s0;
      const c = document.createElement("canvas");
      c.width = Math.round(x1 - x0);
      c.height = Math.round(y1 - y0);
      c.getContext("2d").drawImage(
        im,
        x0,
        y0,
        x1 - x0,
        y1 - y0,
        0,
        0,
        c.width,
        c.height,
      );
      const url2 = c.toDataURL("image/png");
      c.width = c.height = 0;
      return { url: url2, L, T, W, H };
    };
    const n = await boxCut(i3, "assets/4493.png", FB_NOTES);
    $("mNotes").style.backgroundImage = "url(" + n.url + ")";
    $("mNotes").style.width = "calc(var(--u)*" + NOTES_U + ")";
    $("mNotes").style.aspectRatio = n.W + "/" + n.H;
    MOBU.notesH = (NOTES_U * n.H) / n.W;
    const place = (el, xU, yU, fU) => {
      el.style.left = ((xU - n.L) / n.W) * 100 + "%";
      el.style.top = ((yU - n.T) / n.H) * 100 + "%";
      el.style.fontSize = (fU / n.W) * 100 + "cqw";
    };
    place($("mTitle"), 0.718 * IMG_W, 0.109 * IMG_H, 0.014 * IMG_W);
    [0.147, 0.191, 0.234].forEach((y, i) =>
      place($("mItem" + i), 0.688 * IMG_W, y * IMG_H, 0.011 * IMG_W),
    );
    $("mNotes").dataset.rows = [0.147, 0.191, 0.234]
      .map((y) => ((y * IMG_H - n.T) / n.H).toFixed(3))
      .join(",");
    const d = await boxCut(i5, "assets/4495.png", FB_DOCK);
    const dw = Math.min(d.W * F, 92);
    $("mDock").style.backgroundImage = "url(" + d.url + ")";
    $("mDock").style.width = "calc(var(--u)*" + dw + ")";
    $("mDock").style.aspectRatio = d.W + "/" + d.H;
    MOBU.dockH = (dw * d.H) / d.W;
    [
      ["mWa", 0.31, 0.09],
      ["mMail", 0.41, 0.09],
      ["mInsta", 0.51, 0.065],
      ["mLang", 0.58, 0.08],
      ["mVideo", 0.68, 0.09],
    ].forEach(([id, x, w]) => {
      const b = $(id);
      b.style.left = ((x * IMG_W - d.L) / d.W) * 100 + "%";
      b.style.width = ((w * IMG_W) / d.W) * 100 + "%";
    });
    MOB_READY = true;
    scheduleRefresh();
  } catch (e) {
    console.warn("phone desktop failed", e);
  }
}
