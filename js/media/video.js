// YouTube links of the videos.
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.
import { SITE } from "../core/data.js?v=10";

// data/site.json youtube: "<folder>/<file>" -> YouTube link.
export const YOUTUBE = SITE.youtube || {};
function ytId(u) {
  if (!u) return null;
  const s = String(u).trim(),
    m = s.match(
      /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:embed\/|shorts\/|live\/|watch\?(?:[^#]*&)?v=))([A-Za-z0-9_-]{11})/,
    );
  return m ? m[1] : /^[A-Za-z0-9_-]{11}$/.test(s) ? s : null;
}
export function ytFor(u) {
  let d = u;
  try {
    d = decodeURIComponent(u);
  } catch (e) {}
  return ytId(YOUTUBE[u] || YOUTUBE[d]);
}
export const YT_SVG =
  '<svg viewBox="0 0 48 34" aria-hidden="true"><rect width="48" height="34" rx="8" fill="#c4302b"/><polygon points="19,10 19,24 32,17" fill="#fff"/></svg>';
