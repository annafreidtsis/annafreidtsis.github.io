// Places window parts on the phone panel. The numbers are field pixels (data/site.json windows);
// the frame turns them into screen pixels of the panel drawn at left, top with scale k.
// Everything placed here is remembered, so the desk layout can take the inline styles off again.
const placed = new Set();

// left, top: where the panel drawing starts on the screen; k: screen pixels per pixel of the drawing;
// L, T: where the drawing starts in the field.
export const panelFrame = (left, top, k, L, T) => ({
  x: (x) => left + (x - L) * k,
  y: (y) => top + (y - T) * k,
  k,
});

// Sets left/top/width/height (any of them may be null: not set) and the font size in px.
export function setPx(el, { left, top, width, height, font } = {}) {
  const s = el.style;
  if (left != null) s.left = left + "px";
  if (top != null) s.top = top + "px";
  if (width != null) s.width = width + "px";
  if (height != null) s.height = height + "px";
  if (font != null) s.fontSize = font + "px";
  placed.add(el);
}

// A box [x, y, w, h] of the field on the frame.
export const place = (el, [x, y, w, h], f) =>
  setPx(el, { left: f.x(x), top: f.y(y), width: w * f.k, height: h * f.k });

// A text: left x, middle y and font size of the field on the frame.
export const placeText = (el, [x, y], font, f) =>
  setPx(el, { left: f.x(x), top: f.y(y), font: font * f.k });

// Back to the desk: the places come from the CSS again.
export function clearPlaced() {
  placed.forEach((el) => {
    const s = el.style;
    s.left = s.top = s.width = s.height = s.fontSize = "";
  });
  placed.clear();
}
