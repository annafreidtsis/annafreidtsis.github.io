// The desk icons, the phone tiles and the caption rule, made from data/site.json and data/texts.json.
// Pure code with no imports: the page uses it, and tools/page-markup.mjs runs the same file in node,
// so the markup and the scripts always agree.

// The desk icons: the items with a desk box, in their order.
export const deskIcons = (site) =>
  site.items.list
    .filter((it) => it.desk)
    .map((it) => ({
      key: it.label,
      open: it.kind === "book" ? "book" : it.id,
      book: it.book,
      x: it.desk[0],
      y: it.desk[1],
      w: it.desk[2],
      h: it.desk[3],
      ly: it.label_dy,
    }));
// The phone tiles: the items with a phone cell (column, row from 1), row by row.
export const phoneCells = (site) =>
  site.items.list
    .filter((it) => it.phone)
    .map((it) => ({ key: it.label, c: it.phone[0], r: it.phone[1] }))
    .sort((a, b) => a.r - b.r || a.c - b.c);
// A desk caption: the word of key k, the portfolio in capitals.
export const caption = (k, word) =>
  k === "t_portfolio" ? word.toUpperCase() : word;
// A phone caption: its own line break from phone_labels of the language, else the desk caption.
export const phoneCaption = (words, k, deskCaption) =>
  words?.phone_labels?.[k] ?? deskCaption;
