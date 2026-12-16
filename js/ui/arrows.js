// Arrow buttons of the lightbox and the book.
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.
import { opaqueBox } from "../media/canvas.js?v=10";
import { SITE } from "../core/data.js?v=10";

const ARROW_IMG = 0.5;
const ARROW_MAX = 0.17;
export const ARROW_EDGE = 0.012;
export const BOOK_FILL = 1;
export function arrowIW(A, W) {
  const f = (A.x1 - A.x0) / A.w;
  let iw = ARROW_IMG * W;
  if (iw * f > ARROW_MAX * W) iw = (ARROW_MAX * W) / f;
  return iw;
}
export async function sizeArrows(prev, next, W) {
  const A = await opaqueBox("assets/" + SITE.drawings.arrow);
  if (A) {
    const iw = arrowIW(A, W),
      k = iw / A.w,
      gw = (A.x1 - A.x0) * k,
      gh = (A.y1 - A.y0) * k;
    const size = (btn, mirror) => {
      btn.style.width = gw + "px";
      btn.style.height = gh + "px";
      const im = btn.firstElementChild;
      im.style.width = iw + "px";
      im.style.height = A.h * k + "px";
      im.style.left = -(mirror ? A.w - A.x1 : A.x0) * k + "px";
      im.style.top = -A.y0 * k + "px";
    };
    size(next, false);
    size(prev, true);
    return gw;
  }
}
