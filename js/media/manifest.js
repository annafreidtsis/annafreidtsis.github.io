// The picture list (web/manifest.json): the only way the page finds files.
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.
import { WEB_DIR } from "../core/paths.js?v=5";
import { showLoadError } from "../core/fail.js?v=5";

export const AEXT = ["png", "jpg", "jpeg", "webp", "PNG", "JPG", "JPEG"];
export const variants = (...bases) =>
  bases.flatMap((b) => AEXT.map((e) => "assets/" + b + "." + e));
export const has = (n, ...w) => w.every((x) => n.includes(x));
export const THUMBS_DIR = "thumbs/";
export const THUMB_RE = /\.(png|jpe?g|webp)$/i;
export const webOf = (u) => WEB_DIR + u.replace(/\.[^./]+$/, ".webp");
const MANIFEST_URL = WEB_DIR + "manifest.json";
export const DPR_MAX = 3;
export const REPICK = 1.15;
const AVIF_OK = new Promise((r) => {
  const i = new Image();
  i.onload = () => r(i.naturalWidth > 0);
  i.onerror = () => r(false);
  i.src =
    "data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAAB0AAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAIAAAACAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQ0MAAAAABNjb2xybmNseAACAAIAAYAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAACVtZGF0EgAKCBgANogQEAwgMg8f8D///8WfhwB8+ErK42A=";
});
// The site cannot work without the manifest: one more try after a failure,
// then a visible error card.
const getManifest = () =>
  fetch(MANIFEST_URL)
    .then((r) => (r.ok ? r.json() : null))
    .then((m) => (m && m.version === 1 && m.folders ? m : null))
    .catch(() => null);
const MAN = Promise.all([
  getManifest().then((m) => m || getManifest()),
  AVIF_OK,
]).then(
  ([m, a]) => {
    if (!m) showLoadError(MANIFEST_URL);
    return m ? ((m.avif = a), m) : null;
  },
  () => null,
);
export let MANV = null;
MAN.then((m) => {
  MANV = m;
});
// The manifest entry ui[name] of a site drawing. Takes "assets/<name>", its
// light copy "web/assets/<name>.webp" and the files gallery.py made from it
// "web/assets/made/<name>/..."; null for other addresses.
export async function uiEntry(u) {
  const m = await MAN,
    x =
      /^web\/assets\/made\/([^/?#]+)\//.exec(u) ||
      /^web\/assets\/([^/?#]+)\.webp(?:[?#].*)?$/.exec(u) ||
      /^assets\/([^/?#]+)(?:[?#].*)?$/.exec(u);
  return (m && m.ui && x && m.ui[decodeURIComponent(x[1])]) || null;
}
export async function manDir(dir, word) {
  const m = await MAN;
  if (!m) return null;
  const d = m.folders[dir]
    ? dir
    : word &&
      Object.keys(m.folders).find((k) => k.toLowerCase().includes(word));
  return d ? { dir: d, list: m.folders[d], avif: m.avif } : null;
}
export function manItem(d, e, av, th) {
  const u = encodeURIComponent(d) + "/" + encodeURIComponent(e.name),
    w = e.width,
    h = e.height;
  if (e.video) return { url: u, name: u, video: true };
  if (!(w > 0 && h > 0)) return { url: u, name: u };
  if (e.plain) return { url: u, name: u, m: e, w, h };
  const b =
      WEB_DIR +
      encodeURIComponent(d) +
      "/" +
      encodeURIComponent(e.name.replace(/\.[^.]+$/, "")),
    k = Math.min(1, 640 / Math.max(w, h));
  return {
    url: u,
    name: u,
    m: e,
    w,
    h,
    thumb: th ? THUMBS_DIR + u : null,
    tw: Math.round(w * k),
    full: b + ".webp",
    fw: Math.min(w, 1920),
    avif:
      av && e.avif && e.avif.length
        ? e.avif.map((x) => [x, b + "-" + x + ".avif"])
        : null,
  };
}
export async function firstOf(list) {
  // The first address of the list whose file is in assets/ (manifest assets).
  const m = await MAN;
  if (!m || !Array.isArray(m.assets)) return null;
  const a = new Set(m.assets);
  return (
    list.find(
      (u) => /^assets\/[^/]+$/.test(u) && a.has(decodeURIComponent(u.slice(7))),
    ) || null
  );
}
let assetListPromise = null;
export function assetNames() {
  if (!assetListPromise)
    assetListPromise = MAN.then((m) =>
      m && Array.isArray(m.assets) ? m.assets : [],
    );
  return assetListPromise;
}
export const VID_RE = /\.(mp4|m4v|mov|webm|ogv)$/i;
export const MEDIA_RE = /\.(png|jpe?g|webp|gif|avif|mp4|m4v|mov|webm|ogv)$/i;
