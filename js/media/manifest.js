// The picture list (web/manifest.json) and the old ways to find files.
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.
import { uiSet } from "./asset.js?v=5";
import { WEB_DIR } from "../core/paths.js?v=5";

export const probe = (u) =>
  new Promise((r) => {
    const im = new Image();
    im.onload = () => r(im.naturalWidth > 2 && im.naturalHeight > 2);
    im.onerror = () => r(false);
    if (MAND && !MANV) im.src = u;
    else uiSet(im, u);
  });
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
const MAN = Promise.all([
  fetch(MANIFEST_URL)
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null),
  AVIF_OK,
]).then(
  ([m, a]) => (m && m.version === 1 && m.folders ? ((m.avif = a), m) : null),
  () => null,
);
export let MANV = null;
let MAND = false;
MAN.then((m) => {
  MANV = m;
  MAND = true;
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
  const m = await MAN;
  if (
    m &&
    Array.isArray(m.assets) &&
    list.every((u) => /^assets\/[^/]+$/.test(u))
  ) {
    const a = new Set(m.assets);
    return list.find((u) => a.has(decodeURIComponent(u.slice(7)))) || null;
  }
  const res = await Promise.all(list.map(probe));
  const k = res.indexOf(true);
  return k < 0 ? null : list[k];
}
let assetListPromise = null;
export function assetNames() {
  if (!assetListPromise)
    assetListPromise = (async () => {
      try {
        const m = await MAN;
        if (m && Array.isArray(m.assets)) return m.assets;
        const host = location.hostname;
        if (!host.endsWith(".github.io")) return [];
        const owner = host.split(".")[0];
        const repo = location.pathname.split("/")[1] || owner + ".github.io";
        const r = await fetch(
          "https://api.github.com/repos/" +
            owner +
            "/" +
            repo +
            "/contents/assets",
        );
        if (!r.ok) return [];
        return (await r.json())
          .filter((x) => x.type === "file")
          .map((x) => x.name);
      } catch (e) {
        return [];
      }
    })();
  return assetListPromise;
}
const IMG_RE = /\.(png|jpe?g|webp|gif|avif)$/i;
export const VID_RE = /\.(mp4|m4v|mov|webm|ogv)$/i;
export const MEDIA_RE = /\.(png|jpe?g|webp|gif|avif|mp4|m4v|mov|webm|ogv)$/i;
export const pad = (n, w) => String(n).padStart(w, "0");
export async function listViaGithub(dir, word, media) {
  try {
    const host = location.hostname;
    if (!host.endsWith(".github.io")) return [];
    const owner = host.split(".")[0];
    const repo = location.pathname.split("/")[1] || owner + ".github.io";
    const api =
      "https://api.github.com/repos/" + owner + "/" + repo + "/contents/";
    let r = await fetch(api + encodeURIComponent(dir));
    let name = dir;
    if (!r.ok) {
      const root = await fetch(api);
      if (!root.ok) return [];
      const items = await root.json();
      const hit = items.find(
        (x) => x.type === "dir" && x.name.toLowerCase().includes(word),
      );
      if (!hit) return [];
      name = hit.name;
      r = await fetch(api + encodeURIComponent(name));
      if (!r.ok) return [];
    }
    const re = media ? MEDIA_RE : IMG_RE;
    const files = (await r.json()).filter(
      (x) => x.type === "file" && re.test(x.name),
    );
    files.sort((a, b) =>
      a.name.localeCompare(b.name, undefined, {
        numeric: true,
        sensitivity: "base",
      }),
    );
    return files.map((x) => name + "/" + encodeURIComponent(x.name));
  } catch (e) {
    console.warn("github listing failed", e);
    return [];
  }
}
export async function seqFiles(dir) {
  let f = null;
  const out = [];
  const find = async (i) => {
    if (f) {
      const u = dir + "/" + pad(i, f.w) + "." + f.ext;
      return (await probe(u)) ? u : null;
    }
    const c = [];
    [2, 1, 3].forEach((w) =>
      AEXT.forEach((ext) =>
        c.push({ w, ext, u: dir + "/" + pad(i, w) + "." + ext }),
      ),
    );
    const r = await Promise.all(c.map((x) => probe(x.u)));
    const k = r.indexOf(true);
    if (k < 0) return null;
    if (!f) f = { w: c[k].w, ext: c[k].ext };
    return c[k].u;
  };
  const first = await find(1);
  if (!first) return out;
  out.push(first);
  for (let i = 2; i <= 400; i += 8) {
    const res = await Promise.all([...Array(8).keys()].map((k) => find(i + k)));
    let stop = false;
    for (const u of res) {
      if (!u) {
        stop = true;
        break;
      }
      out.push(u);
    }
    if (stop) break;
  }
  return out;
}
