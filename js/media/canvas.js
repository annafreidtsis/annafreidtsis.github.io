// Drawing work done in the browser (moves to tools/gallery.py in stage 3).
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.
import { sleep } from "../core/dom.js?v=5";
import { IMG_H, IMG_W } from "../ui/desktop.js?v=5";
import { loadIm, uiSet } from "./asset.js?v=5";
import { uiEntry } from "./manifest.js?v=5";
import { NOTES_ART_URL } from "../ui/notes.js?v=5";

const PANEL_ALPHA = [
  [0, 0],
  [79, 204],
  [134, 230],
  [255, 255],
];
const ALPHA_LUT = (() => {
  const t = new Uint8ClampedArray(256);
  for (let k = 1; k < PANEL_ALPHA.length; k++) {
    const [a0, b0] = PANEL_ALPHA[k - 1],
      [a1, b1] = PANEL_ALPHA[k];
    for (let a = a0; a <= a1; a++)
      t[a] = Math.round(b0 + ((b1 - b0) * (a - a0)) / (a1 - a0));
  }
  return t;
})();
function solidify(c) {
  const x = c.getContext("2d", { willReadFrequently: true }),
    d = x.getImageData(0, 0, c.width, c.height),
    p = d.data;
  for (let i = 3; i < p.length; i += 4) p[i] = ALPHA_LUT[p[i]];
  x.putImageData(d, 0, 0);
}
const solidCache = {};
export function solidUrl(u) {
  if (!solidCache[u])
    solidCache[u] = new Promise((resolve) => {
      const im = new Image();
      im.onload = () => {
        try {
          const sc = Math.min(1, 2400 / im.naturalWidth),
            c = document.createElement("canvas");
          c.width = Math.round(im.naturalWidth * sc);
          c.height = Math.round(im.naturalHeight * sc);
          const x = c.getContext("2d", { willReadFrequently: true });
          x.imageSmoothingQuality = "high";
          x.drawImage(im, 0, 0, c.width, c.height);
          solidify(c);
          c.toBlob((b) => {
            resolve(b ? URL.createObjectURL(b) : u);
            c.width = c.height = 0;
          }, "image/png");
        } catch (e) {
          resolve(u);
        }
      };
      im.onerror = () => resolve(u);
      uiSet(im, u);
    });
  return solidCache[u];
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
export function cropArt(u, thr, max) {
  return new Promise((res) => {
    const im = new Image();
    im.onload = () => {
      try {
        const W = im.naturalWidth,
          H = im.naturalHeight,
          s = Math.min(1, 800 / Math.max(W, H)),
          w = Math.max(1, Math.round(W * s)),
          h = Math.max(1, Math.round(H * s)),
          c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        let x = c.getContext("2d", { willReadFrequently: true });
        x.drawImage(im, 0, 0, w, h);
        const p = x.getImageData(0, 0, w, h).data;
        let x0 = w,
          y0 = h,
          x1 = -1,
          y1 = -1;
        for (let j = 0; j < h; j++)
          for (let i = 0; i < w; i++) {
            if (p[(j * w + i) * 4 + 3] > thr) {
              if (i < x0) x0 = i;
              if (i > x1) x1 = i;
              if (j < y0) y0 = j;
              if (j > y1) y1 = j;
            }
          }
        if (x1 < 0) {
          res(null);
          return;
        }
        const bx = x0 / s,
          by = y0 / s,
          bw = (x1 + 1 - x0) / s,
          bh = (y1 + 1 - y0) / s,
          k = Math.min(1, max / Math.max(bw, bh));
        c.width = Math.max(1, Math.round(bw * k));
        c.height = Math.max(1, Math.round(bh * k));
        x = c.getContext("2d");
        x.imageSmoothingQuality = "high";
        x.drawImage(im, bx, by, bw, bh, 0, 0, c.width, c.height);
        c.toBlob((b) => {
          res(b ? { url: URL.createObjectURL(b), ratio: bw / bh } : null);
          c.width = c.height = 0;
        }, "image/png");
      } catch (e) {
        res(null);
      }
    };
    im.onerror = () => res(null);
    uiSet(im, u);
  });
}
const cleanCache = {};
export function cleanedUrl(u) {
  if (cleanCache[u]) return cleanCache[u];
  cleanCache[u] = new Promise((resolve) => {
    const im = new Image();
    im.onload = () => {
      try {
        const sc = Math.min(1, 1800 / im.naturalWidth);
        const w = Math.round(im.naturalWidth * sc),
          h = Math.round(im.naturalHeight * sc);
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const x = c.getContext("2d", { willReadFrequently: true });
        x.drawImage(im, 0, 0, w, h);
        const d = x.getImageData(0, 0, w, h),
          p = d.data;
        const light = (i) =>
          p[i + 3] < 12 || (p[i] > 232 && p[i + 1] > 232 && p[i + 2] > 232);
        const seen = new Uint8Array(w * h),
          stack = [];
        const push = (px, py) => {
          const k = py * w + px;
          if (!seen[k] && light(k * 4)) {
            seen[k] = 1;
            stack.push(k);
          }
        };
        for (let i = 0; i < w; i++) {
          push(i, 0);
          push(i, h - 1);
        }
        for (let j = 0; j < h; j++) {
          push(0, j);
          push(w - 1, j);
        }
        while (stack.length) {
          const k = stack.pop(),
            px = k % w,
            py = (k - px) / w;
          if (px > 0) push(px - 1, py);
          if (px < w - 1) push(px + 1, py);
          if (py > 0) push(px, py - 1);
          if (py < h - 1) push(px, py + 1);
        }
        const grow = new Uint8Array(seen);
        for (let py = 1; py < h - 1; py++)
          for (let px = 1; px < w - 1; px++) {
            const k = py * w + px;
            if (seen[k]) continue;
            const i = k * 4;
            if (
              (seen[k - 1] || seen[k + 1] || seen[k - w] || seen[k + w]) &&
              p[i] > 205 &&
              p[i + 1] > 205 &&
              p[i + 2] > 205
            )
              grow[k] = 1;
          }
        for (let k = 0; k < w * h; k++) if (grow[k]) p[k * 4 + 3] = 0;
        x.putImageData(d, 0, 0);
        c.toBlob((b) => {
          resolve(b ? URL.createObjectURL(b) : u);
          c.width = c.height = 0;
        }, "image/png");
      } catch (e) {
        resolve(u);
      }
    };
    im.onerror = () => resolve(u);
    uiSet(im, u);
  });
  return cleanCache[u];
}
const boxCache = {};
export const boxDone = {};
function scanBoxOnce(u) {
  return new Promise((res) => {
    const im = new Image();
    im.onload = () => {
      const W = im.naturalWidth,
        H = im.naturalHeight;
      const full = { w: W, h: H, x0: 0, y0: 0, x1: W, y1: H, guess: true };
      try {
        const s = Math.min(1, 800 / Math.max(W, H));
        const w = Math.max(1, Math.round(W * s)),
          h = Math.max(1, Math.round(H * s));
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const x = c.getContext("2d", { willReadFrequently: true });
        x.drawImage(im, 0, 0, w, h);
        const p = x.getImageData(0, 0, w, h).data;
        c.width = c.height = 0;
        let x0 = w,
          y0 = h,
          x1 = -1,
          y1 = -1;
        for (let j = 0; j < h; j++)
          for (let i = 0; i < w; i++) {
            if (p[(j * w + i) * 4 + 3] > 24) {
              if (i < x0) x0 = i;
              if (i > x1) x1 = i;
              if (j < y0) y0 = j;
              if (j > y1) y1 = j;
            }
          }
        if (x1 >= 0) {
          res({
            w: W,
            h: H,
            x0: x0 / s,
            y0: y0 / s,
            x1: (x1 + 1) / s,
            y1: (y1 + 1) / s,
          });
          return;
        }
      } catch (e) {}
      res(full);
    };
    im.onerror = () => res(null);
    uiSet(im, u);
  });
}
// The box of the non-transparent pixels of a site drawing, in its own pixels:
// computed by tools/gallery.py (manifest ui[name].box = [x0, y0, x1, y1]).
// Not in the manifest (or a fully transparent drawing): null.
function manBox(u) {
  return uiEntry(u).then((e) =>
    e && e.box
      ? {
          w: e.width,
          h: e.height,
          x0: e.box[0],
          y0: e.box[1],
          x1: e.box[2],
          y1: e.box[3],
        }
      : null,
  );
}
export function opaqueBox(u) {
  if (!boxCache[u]) {
    // Pictures made in the page (the cleaned fish backing) are not in the
    // manifest yet: they are still scanned here.
    boxCache[u] = /^(?:web\/)?assets\//.test(u)
      ? manBox(u)
      : (async () => {
          let r = null;
          for (let i = 0; i < 4; i++) {
            r = await scanBoxOnce(u);
            if (!r || !r.guess) return r;
            await sleep(300 * (i + 1));
          }
          return r;
        })();
    boxCache[u].then((r) => {
      boxDone[u] = r;
      // The picture did not load: forget it, so the next call loads it again.
      if (!r) delete boxCache[u];
    });
  }
  return boxCache[u];
}
