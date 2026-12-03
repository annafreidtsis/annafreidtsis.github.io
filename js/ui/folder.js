// Folder windows with their pictures.
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.
import { $ } from "../core/dom.js?v=5";
import { t } from "../core/i18n.js?v=5";
import { showLight } from "./lightbox.js?v=5";
import { MEDIA_RE, THUMBS_DIR, THUMB_RE, VID_RE, listViaGithub, manDir, manItem, seqFiles, webOf } from "../media/manifest.js?v=5";
import { phStyle, setPic } from "../media/pic.js?v=5";
import { YOUTUBE, YT_SVG, ytFor } from "../media/video.js?v=5";

export const folders = {
  ideas: [],
  vectors: [],
  brands: [],
  sketches: [],
  characters: [],
  personal: [],
  photos: [],
  video: [],
};
const GAL_STRETCH = 1.6;
function manTile(item, io) {
  const el = document.createElement("div");
  el.className = "gimg gph";
  sizeThumb(el, item.w / item.h);
  phStyle(el, item);
  const im = document.createElement("img");
  im.alt = "";
  im.draggable = false;
  im.decoding = "async";
  im.onload = () => {
    item.shown = im.currentSrc || im.src;
    (im.decode ? im.decode() : Promise.resolve())
      .catch(() => {})
      .then(() => im.classList.add("in"));
  };
  im._dead = () => el.remove();
  el.append(im);
  el._pic = () => setPic(im, item, el.getBoundingClientRect().width);
  if (io) io.observe(el);
  else requestAnimationFrame(el._pic);
  return el;
}
const FOLDER_DIRS = {
  photos: { dir: "photos", word: "photo" },
  ideas: { dir: "illustrationes", word: "illustration" },
  vectors: { dir: "vector-illustrations", word: "vector" },
  sketches: { dir: "sketches", word: "sketch" },
  characters: { dir: "characters", word: "character" },
  brands: { dir: "book-ideas", word: "book-idea" },
  personal: { dir: "personal", word: "personal" },
  video: { dir: "video", word: "video" },
};
const repoCache = {};
function repoImages(id) {
  if (!repoCache[id])
    repoCache[id] = (async () => {
      const cfg = FOLDER_DIRS[id];
      if (!cfg) return [];
      const md = await manDir(cfg.dir, cfg.word);
      if (md) {
        const out = md.list
            .filter((e) => MEDIA_RE.test(e.name))
            .map((e) => manItem(md.dir, e, md.avif, true)),
          seen = new Set(md.list.map((e) => md.dir + "/" + e.name));
        Object.keys(YOUTUBE).forEach((k) => {
          if (k.startsWith(md.dir + "/") && !seen.has(k))
            out.push({ url: k, name: k, video: true });
        });
        out.forEach((x) => {
          if (!x.video && ytFor(x.url)) x.video = true;
        });
        return out;
      }
      let list = await listViaGithub(cfg.dir, cfg.word, true);
      if (!list.length) list = await seqFiles(cfg.dir);
      // Without the manifest an empty list may be a network failure: the next
      // opening of the folder asks again.
      if (!list.length) setTimeout(() => delete repoCache[id]);
      const pfx = cfg.dir + "/",
        seen = new Set(
          list.map((u) => {
            try {
              return decodeURIComponent(u);
            } catch (e) {
              return u;
            }
          }),
        );
      Object.keys(YOUTUBE).forEach((k) => {
        if (k.startsWith(pfx) && !seen.has(k)) list.push(k);
      });
      return list.map((u) => {
        const pic = THUMB_RE.test(u),
          vid = VID_RE.test(u) || !!ytFor(u);
        return {
          url: u,
          name: u,
          video: vid,
          thumb: pic ? THUMBS_DIR + u : null,
          full: pic ? webOf(u) : null,
        };
      });
    })();
  return repoCache[id];
}
function sizeThumb(el, r) {
  if (!(r > 0)) r = 1.4;
  el.style.flex = r * 100 + " 1 calc(" + r + " * var(--galh))";
  el.style.maxWidth = "calc(" + r * GAL_STRETCH + " * var(--galh))";
}
export async function renderFolder(id) {
  const c = $(id + "Content");
  if (!c) return;
  const token = (c._tok = (c._tok || 0) + 1);
  c.classList.add("gallery");
  const repo = await repoImages(id);
  if (c._tok !== token) return;
  const items = [...repo];
  if (c._io) c._io.disconnect();
  const io = (c._io = window.IntersectionObserver
    ? new IntersectionObserver(
        (es) =>
          es.forEach((e) => {
            if (e.isIntersecting) {
              io.unobserve(e.target);
              e.target._pic();
            }
          }),
        { root: c, rootMargin: "50% 0px" },
      )
    : null);
  c.replaceChildren();
  if (!items.length) {
    const key = id === "video" ? "video_soon" : "empty";
    c.innerHTML = '<div class="empty" data-t="' + key + '">' + t(key) + "</div>";
    return;
  }
  const playable = items.filter((x) => !x.video || ytFor(x.url));
  items.forEach((item) => {
    let el;
    if (item.video) {
      const yt = ytFor(item.url);
      el = document.createElement("div");
      el.className = yt ? "gvid" : "gvid soon";
      sizeThumb(el, 1.78);
      if (yt) {
        const im = document.createElement("img");
        im.className = "gvid-th";
        im.alt = "";
        im.draggable = false;
        im.decoding = "async";
        im.src = "https://i.ytimg.com/vi/" + yt + "/hqdefault.jpg";
        const p = document.createElement("span");
        p.className = "play";
        p.innerHTML = YT_SVG;
        el.append(im, p);
        el.addEventListener("click", (e) => {
          e.stopPropagation();
          showLight(playable, playable.indexOf(item));
        });
      } else {
        const ic = document.createElement("span");
        ic.className = "yt-ico";
        ic.innerHTML = YT_SVG;
        const tx = document.createElement("span");
        tx.className = "gvid-txt";
        tx.dataset.t = "video_soon";
        tx.textContent = t("video_soon");
        el.append(ic, tx);
        el.addEventListener("click", (e) => e.stopPropagation());
      }
    } else if (item.w) {
      el = manTile(item, io);
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        showLight(playable, playable.indexOf(item));
      });
    } else {
      el = document.createElement("img");
      el.className = "gimg";
      sizeThumb(el, 1.4);
      el.alt = "";
      el.draggable = false;
      el.decoding = "async";
      el.addEventListener("load", () =>
        sizeThumb(el, el.naturalWidth / el.naturalHeight),
      );
      el.addEventListener("error", () => {
        if (item.thumb && !el.dataset.fb) {
          el.dataset.fb = "1";
          el.src = item.url;
        } else el.remove();
      });
      el.src = item.thumb || item.url;
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        showLight(playable, playable.indexOf(item));
      });
    }
    c.append(el);
  });
}
