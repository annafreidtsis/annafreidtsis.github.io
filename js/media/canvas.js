// Drawing work done in the browser (moves to tools/gallery.py in stage 3).
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.
import { IMG_H, IMG_W } from "../ui/desktop.js?v=5";
import { loadIm } from "./asset.js?v=5";
import { uiEntry } from "./manifest.js?v=5";
import { NOTES_ART_URL } from "../ui/notes.js?v=5";

// A window panel with its inside made opaque, 2400 px wide: made by
// tools/gallery.py (manifest ui[name].solid, the copy used to be drawn here).
export async function solidUrl(u) {
  const e = await uiEntry(u),
    l = (e && e.solid) || [];
  const c = l.find((x) => x.w === 2400) || l[l.length - 1];
  return c ? c.src : u;
}
const ARTS = {};
export function getArt(url, minStageY) {
  const key = url + "|" + (minStageY || 0);
  if (!ARTS[key])
    ARTS[key] = (async () => {
      const im = await loadIm(url);
      if (!im) return null;
      const box = await opaqueBox(url);
      if (!box) return null;
      const bw = box.x1 - box.x0,
        bh = box.y1 - box.y0,
        sc = Math.min(1, 1500 / bw),
        cw = Math.max(2, Math.round(bw * sc)),
        ch = Math.max(2, Math.round(bh * sc));
      const cv = document.createElement("canvas");
      cv.width = cw;
      cv.height = ch;
      cv.getContext("2d").drawImage(im, box.x0, box.y0, bw, bh, 0, 0, cw, ch);
      const s0 = Math.min(IMG_W / im.naturalWidth, IMG_H / im.naturalHeight),
        ox = (IMG_W - im.naturalWidth * s0) / 2,
        oy = (IMG_H - im.naturalHeight * s0) / 2;
      const L = ox + box.x0 * s0,
        T = oy + box.y0 * s0,
        R = ox + box.x1 * s0,
        B = oy + box.y1 * s0;
      const sw = Math.min(cw, 240),
        sm = document.createElement("canvas");
      sm.width = sw;
      sm.height = ch;
      const sg = sm.getContext("2d", { willReadFrequently: true });
      sg.drawImage(cv, 0, 0, sw, ch);
      const d = sg.getImageData(0, 0, sw, ch).data;
      sm.width = sm.height = 0;
      const rd = new Float32Array(ch);
      for (let y = 0; y < ch - 1; y++) {
        let s = 0;
        const a = y * sw * 4,
          b = (y + 1) * sw * 4;
        for (let i = 0; i < sw * 4; i++) s += Math.abs(d[a + i] - d[b + i]);
        rd[y] = s / (sw * 4);
      }
      const rowMin = minStageY
        ? Math.max(
            0,
            Math.min(ch - 2, Math.round(((minStageY - T) / (B - T)) * ch)),
          )
        : 0;
      let best = [0, 0],
        y = rowMin;
      while (y < ch - 1) {
        if (rd[y] < 1.5) {
          let y2 = y;
          while (y2 < ch - 1 && rd[y2] < 1.5) y2++;
          if (y2 - y > best[1] - best[0]) best = [y, y2];
          y = y2;
        } else y++;
      }
      let ya = best[0] + 2,
        yb = best[1] - 1;
      if (yb - ya < ch * 0.05) {
        ya = Math.max(rowMin, Math.round(ch * 0.5));
        yb = Math.min(ch - 2, ya + Math.round(ch * 0.12));
      }
      if (url !== NOTES_ART_URL) {
        try {
          solidify(cv);
        } catch (e) {}
      }
      return { cv, cw, ch, ya, yb, L, T, R, B };
    })();
  return ARTS[key];
}
export function drawPanel(cv, art, pw, ph) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(pw * dpr);
  cv.height = Math.round(ph * dpr);
  cv.style.width = pw + "px";
  cv.style.height = ph + "px";
  const g = cv.getContext("2d");
  g.imageSmoothingQuality = "high";
  const sc = cv.width / art.cw,
    topH = art.ya * sc,
    botH = (art.ch - art.yb) * sc,
    midH = Math.max(2, cv.height - topH - botH);
  g.drawImage(art.cv, 0, 0, art.cw, art.ya, 0, 0, cv.width, topH);
  g.drawImage(
    art.cv,
    0,
    art.ya,
    art.cw,
    art.yb - art.ya,
    0,
    topH,
    cv.width,
    midH,
  );
  g.drawImage(
    art.cv,
    0,
    art.yb,
    art.cw,
    art.ch - art.yb,
    0,
    topH + midH,
    cv.width,
    botH,
  );
}
// The close button drawing cropped to its opaque box: made by
// tools/gallery.py (manifest ui[name].close). thr and max are its settings
// there; they stay in the call for the reader.
export async function cropArt(u, thr, max) {
  const e = await uiEntry(u);
  return e && e.close ? { url: e.close.src, ratio: e.close.ratio } : null;
}
// The backing of a "clean" book with the white paper around it made
// transparent: made by tools/gallery.py (manifest ui[name].clean).
export async function cleanedUrl(u) {
  const e = await uiEntry(u);
  return e && e.clean ? e.clean.src : u;
}
const boxCache = {};
export const boxDone = {};
// The box of the non-transparent pixels of a site drawing, in its own pixels:
// computed by tools/gallery.py (manifest ui[name].box = [x0, y0, x1, y1]).
// Not in the manifest (or a fully transparent drawing): null.
function manBox(u) {
  return uiEntry(u).then((e) => {
    // The cleaned copy has its own size and box.
    const c = e && /\/clean\.[a-z]+$/.test(u) ? e.clean : null,
      b = c ? c.box : e && e.box;
    return b
      ? {
          w: c ? c.w : e.width,
          h: c ? c.h : e.height,
          x0: b[0],
          y0: b[1],
          x1: b[2],
          y1: b[3],
        }
      : null;
  });
}
export function opaqueBox(u) {
  if (!boxCache[u]) {
    boxCache[u] = manBox(u);
    boxCache[u].then((r) => {
      boxDone[u] = r;
      // Not known yet (no manifest): forget it, so the next call asks again.
      if (!r) delete boxCache[u];
    });
  }
  return boxCache[u];
}
