// Drawing work done in the browser (moves to tools/gallery.py in stage 3).
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.
import { uiEntry } from "./manifest.js?v=6";

// A window panel with its inside made opaque, 2400 px wide: made by
// tools/gallery.py (manifest ui[name].solid, the copy used to be drawn here).
export async function solidUrl(u) {
  const e = await uiEntry(u),
    l = (e && e.solid) || [];
  const c = l.find((x) => x.w === 2400) || l[l.length - 1];
  return c ? c.src : u;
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
