// Light copies of the site drawings (web/assets) with the original as a fallback.
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.
import { MANV } from "./manifest.js?v=4";
import { WEB_DIR } from "../core/paths.js?v=4";

export const loadIm = (u) =>
  new Promise((r) => {
    const im = new Image();
    im.onload = () => r(im);
    im.onerror = () => r(null);
    uiSet(im, u);
  });
const UI_DIR = WEB_DIR + "assets/";
export function uiCopy(u, sure) {
  const m = /^assets\/([^/?#]+)$/.exec(u),
    e = MANV && MANV.ui;
  if (!m || (sure && !e)) return null;
  return e && !(e[decodeURIComponent(m[1])] || {}).webp
    ? null
    : UI_DIR + m[1] + ".webp";
}
function uiErr(e) {
  const u = this._ui;
  if (u) {
    this._ui = "";
    this.src = u;
  } else if (this._uiOe) return this._uiOe.call(this, e);
}
export function uiSet(im, u, sure) {
  const c = uiCopy(u, sure);
  if (im.onerror !== uiErr) {
    im._uiOe = im.onerror;
    im.onerror = uiErr;
  }
  im._ui = c ? u : "";
  im.src = c || u;
}
