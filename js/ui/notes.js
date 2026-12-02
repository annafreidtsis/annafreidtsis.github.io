// The notes window.
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.
import { later } from "../core/later.js?v=3";
import { $ } from "../core/dom.js?v=3";
import { N } from "../core/i18n.js?v=3";
import { activeNote } from "./window.js?v=3";
import { IMG_H, IMG_W } from "./desktop.js?v=3";
import { loadIm } from "../media/asset.js?v=3";
import { on } from "../core/events.js?v=3";

export const NOTES_ART_URL = "assets/4517.png";
export const NBTN = [
  [11.3, 18.1, 21.1, 8.8],
  [11.8, 32.9, 20.3, 9.3],
  [12.2, 46.9, 20.1, 9.5],
];
function renderNoteLabels() {
  const n = N();
  $("wTitle").textContent = n.title;
  $("nTitle").textContent = n.title;
  $("mTitle").textContent = n.title;
  for (let i = 0; i < 3; i++) {
    $("wItem" + i).textContent = n.labels[i];
    $("mItem" + i).textContent = n.labels[i];
    $("nBtn" + i).textContent = n.labels[i];
  }
}
export function renderNotes() {
  renderNoteLabels();
  for (let i = 0; i < 3; i++)
    $("nBtn" + i).classList.toggle("sel", i === activeNote);
  const box = $("noteText");
  box.replaceChildren();
  String(N().texts[activeNote] || "")
    .split(/(https?:\/\/[^\s]+)/g)
    .forEach((p) => {
      if (/^https?:\/\//.test(p)) {
        const a = document.createElement("a");
        a.href = p;
        a.target = "_blank";
        a.rel = "noopener";
        a.textContent = p;
        a.addEventListener("click", (e) => e.stopPropagation());
        box.append(a);
      } else box.append(document.createTextNode(p));
    });
  $("noteText").parentNode.scrollTop = 0;
}
on("lang", renderNotes);
const NOTE_SEL = 0.14;
later(async () => {
  const im = await loadIm(NOTES_ART_URL);
  if (!im) return;
  const nw = im.naturalWidth,
    nh = im.naturalHeight,
    s0 = Math.min(IMG_W / nw, IMG_H / nh),
    ox = (IMG_W - nw * s0) / 2,
    oy = (IMG_H - nh * s0) / 2;
  NBTN.forEach((s, i) => {
    try {
      const w = (s[2] * IMG_W) / 100,
        h = (s[3] * IMG_H) / 100,
        l = (s[0] * IMG_W) / 100 - 0.04 * w,
        t = (s[1] * IMG_H) / 100 - 0.12 * h,
        ax = Math.max(0, (l - ox) / s0),
        ay = Math.max(0, (t - oy) / s0),
        aw = Math.min(nw - ax, (1.08 * w) / s0),
        ah = Math.min(nh - ay, (1.24 * h) / s0),
        k = Math.min(1, 640 / aw);
      const c = document.createElement("canvas");
      c.width = Math.round(aw * k);
      c.height = Math.round(ah * k);
      const x = c.getContext("2d", { willReadFrequently: true });
      x.imageSmoothingQuality = "high";
      x.drawImage(im, ax, ay, aw, ah, 0, 0, c.width, c.height);
      const d = x.getImageData(0, 0, c.width, c.height),
        p = d.data,
        W = c.width,
        H = c.height,
        avg = (x0, y0, x1, y1) => {
          const a = [0, 0, 0];
          let n = 0;
          for (let y = y0; y < y1; y++)
            for (let q = x0; q < x1; q++) {
              const j = (y * W + q) * 4;
              a[0] += p[j];
              a[1] += p[j + 1];
              a[2] += p[j + 2];
              n++;
            }
          return a.map((v) => v / n);
        };
      const m = Math.max(2, Math.round(W * 0.02)),
        cs = [
          avg(0, 0, m, m),
          avg(W - m, 0, W, m),
          avg(0, H - m, m, H),
          avg(W - m, H - m, W, H),
        ],
        bg = [0, 1, 2].map(
          (q) => (cs[0][q] + cs[1][q] + cs[2][q] + cs[3][q]) / 4,
        ),
        bl = avg(
          Math.round(W * 0.4),
          Math.round(H * 0.4),
          Math.round(W * 0.6),
          Math.round(H * 0.6),
        ),
        v = [0, 1, 2].map((q) => bl[q] - bg[q]),
        len = v[0] * v[0] + v[1] * v[1] + v[2] * v[2];
      if (len < 60) return;
      for (let j = 0; j < p.length; j += 4) {
        const f =
            ((p[j] - bg[0]) * v[0] +
              (p[j + 1] - bg[1]) * v[1] +
              (p[j + 2] - bg[2]) * v[2]) /
            len,
          a = Math.max(0, Math.min(1, (f - 0.3) / 0.5));
        p[j] = p[j + 1] = p[j + 2] = 0;
        p[j + 3] = Math.round(255 * NOTE_SEL * a);
      }
      x.putImageData(d, 0, 0);
      c.toBlob((b) => {
        if (!b) return;
        const e = $("nBtn" + i);
        e.style.setProperty("--selart", "url(" + URL.createObjectURL(b) + ")");
        e.classList.add("shaped");
        c.width = c.height = 0;
      }, "image/png");
    } catch (e) {
      console.warn("note highlight failed", e);
    }
  });
});
