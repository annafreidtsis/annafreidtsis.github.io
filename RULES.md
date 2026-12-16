# Site rules

These rules used to be the comment at the top of `index.html`. They are moved here word for word, with the same numbers.
Under each rule: where it lives in the code. Where a rule did not match the code, the text is corrected and the change is noted under "Corrected".

Words used below: "the script" is the ES modules in `js/` (start: `js/main.js`; find a function by name with `rg -n "function NAME" js/`), "the styles" is `css/site.css`, "markup" is the HTML of `index.html`.
When you change what a rule describes, change the rule here in the same commit.

## (1)

the phone / tablet-portrait desktop NEVER scrolls.

Where in the code: styles: the `.mob-on` rules, `overflow:clip` on `.tablet`; `--u` in `.mhome` (the phone desk is always scaled to fit, never scrolled).

## (2)

Folder layout: ALWAYS 3 vertical columns as in the first picture.

Where in the code: data: `phone` [column, row] of each entry in `items.list` of `data/site.json` (the tiles are markup in `index.html`, written by `tools/page-markup.mjs`); styles: `.mgrid` (3 columns).

## (3)

The size of the phone desktop = CSS unit --u = min(width/100, height/182), made smaller when the desk does not fit the height. It is CALCULATED directly from the heights of its parts, never below 0.3 of that: no loops, no stuck small size, and right from the first frame.

Where in the code: styles: `--u0` and `--u` in `.mhome`; `tools/page-markup.mjs` writes the heights as `--home-*` (`--home-body-h`: everything below the top padding).

Corrected: the formula was run by the script (`fitMobile`, `--fit`) after the modules loaded, so on some phones the desk shrank once after the first frame (layout shift); since stage 4 it is the same formula in CSS.

## (4)

Folder labels are centered under their folder icon; the label "PORTFOLIO" is always in capital letters (all languages, all versions).

Where in the code: script: `labelOf`, `phoneLabel`, the "lang" handlers in `ui/desktop.js` and `ui/phone-desk.js`; texts: `ui.t_portfolio` in `data/texts.json`.

## (5)

Portfolio pages: ALL pictures of the folder pages/ are shown, sorted by file name as plain text (09, 091, 10 ...).

Where in the code: script: `renderPortfolio`.

## (6)

Phone desktop: folder rows have a fixed height (tile + two-line label + bigger vertical gap), the two book labels are always broken into two lines: only the line break of the text breaks them, a line wider than the tile stays whole and goes over both sides of the tile equally. EVERY label keeps the height of two lines, also a one-line label, so the tops of all tiles of a row are on one line in every language. THE RIGHT COLUMN starts at the top like the other two: Sketches in row 1, Personal in row 2; rows 3 and 4 of the right column are left empty for the drawing of the background (the sheep of the Christmas picture, rule 27).

Where in the code: styles: `.mgrid` (row height), `.mlab` (`min-height`: two lines), `.mcell[data-book] .mlab` (no own line breaks); data: `phone` of each item in `data/site.json` (column, row); texts: `phone_labels` in `data/texts.json` (the two-line book labels).

Corrected: a tile with a one-line label stood half a label line lower than a neighbour with a two-line label (the grid centres each tile in its row and the tiles were not equally high); Sketches and Personal stood in rows 3 and 4 of the right column. The Russian label of the monkey book was wider than the tile and broke into three lines, which lifted its tile.

## (7)

Notes: the three notes (price list, letter to a publisher, agency) are ready in ru / en / es (`notes` in `data/texts.json`). Links inside a note are clickable.

Where in the code: texts: `notes` in `data/texts.json`; script: `renderNotes` (links are made clickable there).

## (8)

Notes, both versions: a tap on a line of the notes card on the desktop (data-rows) opens exactly that note; inside the window the three bookmarks on the left switch the notes.

Where in the code: data: `notes_card` in `data/site.json` (`tools/page-markup.mjs` writes the hotspot and its `data-rows`); markup: `#nBtn0..2`; script: `renderNotes`, `activeNote`.

## (9)

Notes on the phone version: the text of a note has a CONSTANT readable size (16 px, see --note-fs below); the wide version is unchanged.

Where in the code: styles: `--note-fs` in `:root` and `.mob-on .note-text`.

## (10)

The two buttons at the top ("Desktop" and "Admin panel") are removed: files are added only through GitHub. Windows close by tapping the free space (or Esc). The browser storage of the old admin page (IndexedDB) is not read either, so every visitor sees the same site.

Where in the code: script: closing is the `onOutside` handler in `ui/window.js` (run by the page click handler in `core/events.js`) that calls `closeAll`, and the `keydown` handler (Esc).

Corrected: the admin page was gone, but every visit still opened its IndexedDB and mixed its files into the folders; that code is removed in stage 2.

## (11)

Phone desktop, same look on EVERY load: the cut-out of the notes card and of the dock is repeated and, if the browser gives a blank picture, fixed fallback boxes are used.

Where in the code: data: `build.phone_desk` in `data/site.json` (the fallback boxes `FB_NOTES`, `FB_DOCK`); `tools/gallery.py` cuts the notes card and the dock once (manifest `ui[n].phone`); `tools/page-markup.mjs` writes the phone desk as markup.

Corrected: the cut-out was made by the script (`buildMobileDesk`) on every load; since stage 4 it is made once by the build and the phone desk is plain markup.

## (12)

Instagram: a button in the dock, in the free space between the mail icon and the translation icon (wide: #instaBtn, phone: #mInsta). It opens https://www.instagram.com/anna.freidtsis/ in a new tab.

Where in the code: data: `contacts.instagram` in `data/site.json`; markup: `#instaBtn`, `#mInsta`; script: `INSTA_URL` and its `onClick` in `ui/desktop.js`.

## (13)

Phone version only: the monkey book (class .monkeybook on #book) is made 1.27 times bigger so that its width equals the fish book, and it is centered on the screen. This class gives only the STARTING box: layoutBookBox (31, 32) measures it and then sets the final box in px. It is done with a REAL bigger window box (width/height 127%, negative left/top), NOT with a CSS transform: with a transform the page-turn animation was drawn in a different pixel grid than the page and jumped up/down. The wide version is not changed.

Where in the code: styles: `.mob-on #book.monkeybook`; script: `openBook` (sets the class), `layoutBookBox` (the final box).

Corrected: the rule read as if 127% were the final size; since (31) and (32) layoutBookBox sets the book box again in px.

## (14)

BOOKS BY LANGUAGE (section books of data/site.json). Monkey book: only Russian and Spanish exist. ru = folder book/ from page 03 + assets/cover-front.png; es = folder book-es/ from page 01 + assets/cover-front-es.jpg; the back cover is cover-back.png for all. WHEN THE SITE LANGUAGE IS ENGLISH THE MONKEY BOOK OPENS IN SPANISH (book-es/ and the es cover). If the pages of book-es/ are not uploaded yet, the Russian pages (book/) are shown (fallback). Fish book: the pages are the same for all languages (folder book-fish/ from 01), only the covers change: assets/fish-cover-front-xx and fish-cover-back-xx (xx = ru, en, es). To change a cover it is enough to upload the file with the right name (any of png, jpg, jpeg, webp): the GitHub Action finds it (tools/gallery.py, books.<book>.covers in data/site.json) and writes the found names into web/manifest.json; a file named without the language ending is used for the languages that have no own file. Changing the language while a book is open reloads that book.

Where in the code: data: `books` in `data/site.json`; script: `bookConfig` in `ui/book.js`; the "lang" handler in `ui/window.js` reopens an open book.

## (15)

Page-turn animation: the animation canvas is placed with the SAME css (left/top = --px/--py and translate(-50%,-50%)) and the same size as the page, so it lies exactly on the page. The page never moves during a turn.

Where in the code: script: `flip`, `bookStep`; styles: the flip canvas, `--px`, `--py`.

## (16)

The main frame can never scroll (overflow: clip + a scroll reset), and the book buttons lose the focus after a tap: a tap can no longer shift the whole picture.

Where in the code: styles: `overflow:clip` on `.tablet`; script: the scroll reset and `blur()` after book taps.

## (17)

Phone version: every opened window (folders, portfolio, notes) with the half-transparent panel is centered VERTICALLY on the screen (layoutMWindow: top = (H - panel height) / 2).

On a low screen (a phone held sideways) the notes panel is drawn smaller, so that its three drawn tabs stay above its visible bottom (`windows.notes.phone_fit.margin` in `data/site.json`).

Where in the code: script: `layoutMWindow`, `notesFitWidth`.

## (18)

VEIL: while ANY window is open (class "inwin" on #tablet) the desktop is covered by a veil = the half-transparent portfolio background (assets/portfolio-bg), stretched over the whole screen. It sits inside .stage (z-index 9): above the desktop but below the windows. A tap on the veil (anywhere outside the open window) closes the window. THE STRENGTH of the veil is ONE number in the css rule ".tablet.inwin .veil{opacity:.33}" (1 = strongest, 0 = invisible). It is now 3 times weaker than the first version (.33). Make it even weaker, e.g. .15, if needed. The SIZE of the veil is a separate number: ex = .03 in layoutVeil (the veil reaches 3% past the screen on each side).

Where in the code: styles: `.veil`, `.veilart`, `.tablet.inwin .veil{opacity:.33}`; markup: `#veilArt` (the picture drawn twice on top of itself, as two background layers); `tools/gallery.py` makes the small copy cut to the visible part of the picture (manifest `ui[n].veil`, 1600 px wide); script: `layoutVeil` (size and place), the `later(...)` block in `ui/portfolio.js` that sets the picture.

Corrected: the veil was the full picture (5205×3995) in two `<img>` stretched out of its proportions; since stage 4 it is the small cut copy as a background.

Corrected: the rule spoke of one number; the strength is one number, but the size has its own (ex in layoutVeil).

## (19)

WINDOW PANELS ARE LESS SEE-THROUGH than the pictures they are drawn from, so the desktop behind an open window no longer competes with its content. The half-transparent panel pictures (assets/folder-blank for the folder windows, assets/portfolio-bg for the portfolio window and the frame of an opened photo) are NOT changed: the script re-maps their transparency once after loading (solidUrl for the wide version, solidify inside getArt for the phone panels). THE STRENGTH is the list PANEL_ALPHA in the script = pairs [alpha in the picture, alpha shown], 0 = invisible, 255 = solid: the window body 79 -> 204 (31% -> 80% solid), the title bar 134 -> 230 (52% -> 90%); values in between are interpolated, so soft edges stay soft. To make the windows even more solid raise 204 and 230. The veil and the notes window (already solid) are not affected.

Where in the code: data: `build.panel_alpha` in `data/site.json` (the curve, `PANEL_ALPHA`); `tools/gallery.py` makes the solid copies (manifest `ui[n].solid`, `ui[n].panel`); script: `solidUrl` takes them.

Corrected: the re-mapping was done by the script after loading; since stage 4 the build does it once.

## (20)

A WINDOW CLOSES ONLY BY A TAP OUTSIDE IT: a tap on an empty part of the window itself (the yellow title bar of the notes, the title bar or a free spot of a folder, the frame around the portfolio) does nothing. "The window" = the drawn panel: panelRect() takes it from the picture (its non-transparent box) in the wide version and from the panel canvas in the phone version. The book is not affected. An opened photo is the exception, kept on purpose: a tap on the free space around it closes the photo AND the folder under it (its cross returns to the folder, see (22)). How it works: one click handler on the page (`core/events.js`). Every button of a window is registered with `onClick(selector, fn)` and takes its own tap; a tap no button takes goes to `onOutside`, which closes the window only when the tap is on the dark field around the drawn panel (or not in the window at all). A NEW button inside a window needs its own `onClick`. `onClick` also puts an empty click listener on every matching element (now and when added later): Chrome moves a near-miss tap only onto elements with a listener, and Safari on iPhone may not pass a tap on a plain DIV to the page.

Where in the code: script: `onClick`, `onOutside` (`core/events.js`), `panelRect`, `onPanel`, the `onOutside` handler in `ui/window.js`.

Corrected: the taps were stopped by `stopPropagation` on every window part; since stage 4 there is one handler and no `stopPropagation`.

Corrected: the rule did not mention the photo case and did not say how "a tap inside does nothing" is made.

## (21)

NOTES, THE CHOSEN SECTION: the three section buttons are drawn in the notes picture (assets/4517) as free-hand spots. The chosen one is shown by making THAT DRAWN SPOT darker, exactly in its own shape - not by a geometric rectangle laid over it. The script finds the spot inside each button area of the picture (the pixels coloured like the middle of the button, unlike its corners) and lays a soft dark copy of that shape over it. THE STRENGTH is ONE number NOTE_SEL in the script (.14 = 14% darker; 0 = no highlight). If the picture cannot be read, the old rounded rectangle is used instead.

Where in the code: data: `windows.notes.tabs` in `data/site.json` (the button areas), `build.note_buttons` (the shape search and the strength `NOTE_SEL`); `tools/gallery.py` makes the shapes (manifest `ui[n].note_buttons`); script: the highlight code next to `renderNotes`; picture: `assets/4517.png`.

Corrected: the shape was found by the script in the browser; since stage 4 the build finds it once.

## (22)

CLOSE CROSS: every window (the notes, all folders, the video folder, the portfolio, the books and an opened photo) has the cross drawn by Anna = assets/close (png/jpg/webp). The script cuts the drawn spot out of the big picture once (cropArt) and puts it on a button with class "winclose". A tap on it closes the window; on an opened photo it closes the photo and returns to the folder. PLACE, two cases:

(a) folders have a free title bar: the cross lies INSIDE it, at its right end. `windows.folder.close` in `data/site.json` = the right end of the title bar (`at`: x, middle line y) and its height (`size`), in field pixels.

(b) windows without a free title bar (the notes - their yellow bar is taken by drawings; the portfolio; an opened photo; the books) carry the cross OUTSIDE, to the right of and above the upper right corner, so it never covers the content or the drawings (placeClose). The distance from the window is ONE number `windows.close_button.gap` in `data/site.json` (.25 = a quarter of the cross width). Near the screen edge the cross is pushed back inside the screen: on phones it therefore sits above the right end of the window. The cross is shown exactly as drawn, with no shadow or other effects (like the photo arrows). THE BOOK: the cross follows what is shown (bookRect): the white panel around a cover, the drawn book backing when the book is open; turning pages does not move it. SIZE: the css number "--xw" on .pstage and #book (4.2cqw = 4.2% of the stage width in the wide version; clamp(26px, 8cqw, 34px) on phones). On phones the cross of a FOLDER is sized by the script instead (layoutMWindow: `of_bar` = 0.85 of the title bar height, kept within `min_px`-`max_px` = 26-34 px, all in `windows.close_button`), so there are two knobs. If assets/close is missing, a plain "x" character is shown instead.

Where in the code: data: `windows.folder.close`, `windows.close_button` in `data/site.json`; script: `cropArt`, `placeClose`, `layoutClose`, `layoutMWindow` (cross of phone folders), `bookRect`; styles: `.winclose`, `--xw` on `.pstage, #book`.

Corrected: the rule said "ONE css number"; phone folders take the cross size from layoutMWindow.

## (23)

BOOK ARROWS: the open book has the SAME arrows as an opened photo (assets/arrow-right.png, mirrored for "back"), drawn by the same code (sizeArrows) with the same size knobs ARROW_IMG / ARROW_MAX, so they have the same size as the photo arrows in every version (on the phone too: small, at the screen edges). They sit at the left / right edge (ARROW_EDGE = 0.012 in the script = the 1.2% gap of the photo arrows; the same gap is written again in the css as 1.2cqw in .arrow.prev / .arrow.next, so change both together), pushed further out when the open book is wider than that, never past the screen edge, and centered on the page height. They do the same as a tap on the page (bookStep: page-turn animation). On the closed front cover only the right arrow is shown (it opens the book), on the back cover only the left one; a tap on an arrow never closes the window. The tap zones on the pages work as before.

Where in the code: script: `ARROW_IMG`, `ARROW_MAX`, `ARROW_EDGE`, `sizeArrows`, `arrowIW`, `layoutBookArrows`, `bookStep`; styles: `.arrow.prev`, `.arrow.next`.

Corrected: the rule did not say that the 1.2% gap is written twice (script and css).

## (24)

BOOK COVER PANEL: on the closed front cover and on the back cover (no drawn book backing there) the cover lies on the SAME white rounded panel as an opened photo (#bookPanel = assets/portfolio-bg, made solid the same way, placed by fitCard like #lbPanel). The gap around the cover is the photo gap --lbpad (2.4cqw wide version, 4.5cqw phone), one knob for both. The panel follows the real cover size (layoutBookPanel: after a cover loads, on resize and on a mode change), is hidden on the inner pages and never takes a tap.

Where in the code: markup: `#bookPanel`; script: `layoutBookPanel`, `fitCard`; styles: `.bookpanel`, `--lbpad`.

## (25)

The two covers (#coverFront, #coverBack, all books and languages) have the same rounded corners as an opened photo: ONE knob --photo-r (6px) in :root, used by .lbphoto and .cover. All cover pictures are opaque to their edges, so the css radius really cuts the corners. The inner pages and the page-turn animation stay square.

Where in the code: styles: `--photo-r` in `:root`, `.lbphoto`, `.cover`.

## (26)

SITE ICON (favicon): the pencil drawn by Anna. The original has a big empty transparent frame, so it is NOT used directly: tools/img.py favicon <original> cuts the frame off and writes favicon.ico (site root) + img/favicon/ (32 and 192 px, and apple-touch-icon.png for phones). To change the icon run that command with the new drawing and raise the number in ?v=N of the four <link> tags in <head> (browsers keep the old icon otherwise).

Where in the code: `tools/img.py favicon`; files `favicon.ico` and `img/favicon/`; the four icon `<link>` tags in `<head>`.

## (27)

DESKTOP BACKGROUND = a long picture (5212x2625). It is NOT one big file: tools/img.py add <original> --id <id> makes a set img/<id>/ (the same picture 640 ... 3840 px wide, as AVIF and WebP, plus one JPG for old browsers) and the browser takes the smallest file that is sharp enough for the screen (<picture class="desk"> at the top of <body>). TWO SETS EXIST: christmas-bg (the Christmas picture, shown now) and desk-bg (the first background, kept as it was). WHICH ONE IS SHOWN is ONE word: desk_bg.use in data/site.json. tools/page-markup.mjs writes everything of the chosen set into index.html: the <picture class="desk">, its preload line, the placeholder colour (--desk-color, also the browser bar colour <meta name="theme-color">) and the tiny blurred copy (--desk-lqip). TO GO BACK to the first background write "desk-bg" there: the GitHub Action rewrites index.html by itself (by hand: node tools/page-markup.mjs). Until the picture arrives the tiny blurred copy (in the css rule ".desk") is shown instead of a dark screen. SCALE: the picture always fills the screen (cover); as it is long, on usual screens its height = the screen height, the same scale as the desktop icons, and only the sides are cut. WHAT IS IN THE MIDDLE: ONE number --bgfx in the css rule ".desk" (.6 = the point at 60% of the picture width stands in the middle of the screen, the same place as in the old short background; .5 = the exact middle). The picture never leaves an empty strip. ON THE PHONE the picture may stand at its own place: desk_bg.phone_place in data/site.json gives, for a set, [the point of the picture width, the place of the screen width where this point stands]. For christmas-bg it is [0.578, 0.95]: the nose of the sheep stands near the right edge, so the whole sheep is on the right, in the empty rows 3 and 4 of the right column (rule 6), on every upright phone and tablet; her head and horns are always fully in view. On a phone held sideways the picture is as wide as the screen and stands as it is. A set without phone_place (desk-bg) keeps the place of the wide desk. The wide desk is not changed by this. PHONE FILES: the phone shows only a narrow cut of the picture, so it takes files at most desk_bg.phone_max_width wide (1920; before, a phone took the 3840 file): two own lines of <picture class="desk"> and an own preload line, under the same screen condition as the phone layout. On very wide screens the top is cut, not the bottom. Both pictures have the same size; a picture of another shape also needs its proportions in --bgw of the css rule ".desk". To replace a picture run the command again with the new original and the same --id; to add one more background use a new --id and write it in desk_bg.use. The old file assets/4492.jpg is removed.

Where in the code: `tools/img.py add ... --id <id>`; files `img/christmas-bg/`, `img/desk-bg/`, `img/manifest.json`; data: `desk_bg` in `data/site.json`; `tools/page-markup.mjs` (the part `desk_bg`, `--desk-color`, `--desk-lqip`, `--desk-phone-fx`, `--desk-phone-at`, the preload lines); markup: `<picture class="desk">`; styles: `.desk`, `--bgfx`, `.mob-on .desk` (the phone place: the same `--bgdx` sum with the phone point and place, the same two limits), `body`, `.tablet`.

Corrected: the rule knew one background, with its markup, colour and blurred copy written by hand in index.html and in the styles; since the Christmas background they are written by tools/page-markup.mjs from the set named in desk_bg.use. On the phone the sheep of the Christmas picture stood on the left under the icons, and the phone downloaded the widest file; now the phone has its own place and its own narrower files.

## (28)

OPENING A BOOK WITHOUT BLINKING: the cover is loaded FIRST and everything of the closed book (cover, white panel, close cross, right arrow, tap hint) appears in ONE moment, only when the cover picture is fully ready; nothing from the previously opened book stays on the screen while it loads. The pages and the page backing are loaded only after the cover is shown. A tap on the cover (or on the right arrow) waits until the backing, the spine shadow and page 1 are ready and then shows the whole spread at once. What was found once (file names, page list) is remembered until the page is reloaded, so the second opening of a book is instant (functions openBook, enterBook, setFirst, loadBook).

Where in the code: script: `openBook`, `enterBook`, `setFirst`, `loadBook`, `firstCache`, `loadToken`.

## (29)

VIDEO (YouTube): on-site video playback is removed so the site never downloads video files. Every video in a folder (including the video/ folder) stays in its place as a "Coming soon on YouTube" tile (ru/en/es). To connect a YouTube video, add ONE line to the youtube section of data/site.json with the file path and any YouTube link (youtu.be/..., youtube.com/watch?v=..., /shorts/..., /embed/...), e.g. "video/Ideo01.mp4": "https://youtu.be/VIDEO_ID", then run node tools/page-markup.mjs. When a link is set, the tile shows the YouTube thumbnail and opens the video in the viewer; closing the viewer stops playback.

Where in the code: data: `youtube` in `data/site.json` (then `node tools/page-markup.mjs`); script: `YOUTUBE`, `ytFor`, `renderFolder` (the tiles), `hideLight` (stops playback).

## (30)

OPENED PHOTO SIZE: the photo with its white rounded frame uses the WHOLE SCREEN, not only the middle 4:3 part: it is as big as possible with its proportions kept and stays exactly in the middle of the screen (fitPhoto in the script). Room is kept for the arrows at the sides (the frame never touches them in the wide version) and for the close cross: the cross sits either above the right corner (wide photos) or to the right of the upper corner (tall photos), the script picks the place that gives the bigger photo. A photo is never shown bigger than its real pixel size. In the wide version the arrows move out from the middle 4:3 part towards the screen edges (placeLightArrows) as far as a wide 16:9 picture of full height needs, so wide pictures can grow too. Their place depends only on the screen, not on the picture, so the arrows stay under the cursor while browsing. Phone: the width stays as before (86% of the screen, the small arrows may touch the frame), only the height limit follows the screen. The 86% is written twice: in the script (fitPhoto, a margin of .07 of the screen width on each side, this one wins) and in the css (86cqw in .mob-on .lbphoto and .mob-on .lbyt), so change both together. THE SIZE is ONE number PHOTO_FILL in the script (1 = all the free room; .9 = 10% smaller). A YouTube video in the viewer (the .lbyt frame) is treated like a wide 16:9 photo and follows the same rule.

Where in the code: script: `PHOTO_FILL`, `fitPhoto`, `placeLightArrows`, `lightResize`; styles: `.lbphoto`, `.lbyt`, `.mob-on .lbphoto`, `.mob-on .lbyt`.

Corrected: the rule did not say that the 86% is written twice.

## (31)

THE OPEN BOOK IS IN THE MIDDLE OF THE SCREEN: the visible book (the white panel around a cover, the drawn page backing on a spread) is centered on the screen both ways (layoutBookBox in the script). The book window is moved as one real box (left/top in px, never a css transform, see (13) and (15)), so the pages, the backing, the spine shadow, the page-turn animation, the tap zones, the arrows, the cross and the page counter move together. All spreads have the same place, so nothing moves while turning pages. The arrows are the exception: they are placed by the SCREEN (beside the open spread, layoutBookArrows) and stand at the same spot on the cover and on every spread, so they stay under the cursor from the first click to the last page. The drawn backing box is stored in BOOKS[...].geo.bg = [left, top, right, bottom] as parts of the book window (measured from the backing pictures): if a backing picture is redrawn with a different book place, update these 4 numbers.

Where in the code: script: `layoutBookBox`, `layoutBookArrows`, `books.*.geo.bg` in `data/site.json`.

## (32)

THE OPEN BOOK USES THE FREE SCREEN SPACE: the book window (13) is enlarged by one factor S (layoutBookBox), never made smaller than before. S is the largest size at which the closed front cover (with its white panel) AND every spread still fit: above and below the book stays the room for the cross (its height + its gap XGAP + the screen margin), the page counter is centered in the room under the pages; in the wide version left and right of the drawn book stay the arrows with their gap ARROW_EDGE on both sides, on the phone a small side margin. S does not depend on the page pictures, so the cover, the arrows and the cross do not move when the pages arrive, and all spreads have the same size. THE KNOB is BOOK_FILL in the script: 1 = all the free space, 0 = the old size, 0.5 = halfway.

Where in the code: script: `layoutBookBox`, `BOOK_FILL`.

## (33)

FOLDER PICTURES COME FROM ONE LIST, web/manifest.json. The page no longer asks GitHub what is inside a folder and no longer guesses file names (01.jpg, 01.png ...). After every upload the GitHub Action (tools/gallery.py, it needs a minute or two) writes this list - the size, the average colour and a tiny blurred copy of every picture - and makes the smaller copies: thumbs/ (folder previews) and web/ (one WebP plus a few AVIF sizes, 480 ... 2560 px wide). The page reads the list once and, for every picture on the screen (folder preview, opened photo, book page, portfolio page), takes the SMALLEST copy that is still sharp on this screen. Browsers that cannot show AVIF get the WebP; if a copy is missing the original file is used. A bigger copy is taken when the window grows, never a smaller one. NO JUMPING: the place of a picture already has its real shape before it arrives and shows its average colour and the blurred copy (pictures with transparency show nothing behind them); then the picture fades in. An opened photo first shows the preview that is already loaded and turns sharp when the big copy is ready. Nothing is loaded for a window that was never opened; folder previews and portfolio pages further down load when they are scrolled near. KNOBS: DPR_MAX in the script (3 = at most 3 screen pixels per css pixel; 2 = lighter files on phones, a little less sharp); the fade time = ".gph>img{...transition:opacity .3s}" in the css. The list is required: if it cannot be read (one more try), the page shows the card "Could not load the site." with a Reload button; a folder that is not in the list yet is shown empty. A picture uploaded a minute ago appears after the Action has finished.

Where in the code: `tools/gallery.py` and `.github/workflows/`; script: `MAN`, `manDir`, `manItem`, `repoImages`, `setPic`, `upgradePics`, `DPR_MAX`, `REPICK`, `showLoadError`; styles: `.gph>img`.

Corrected: the rule said both "no longer guesses file names" and "uses the old way"; the old way was the fallback, and since stage 4 there is no fallback (the list is required). Known gaps in the code (to be fixed in stage 2, step 6): portfolio pages do not yet take a bigger copy when the window grows, and book pages found through the list are not remembered between openings.

## (34)

DRAWINGS OF THE SITE (assets/) LOAD AS LIGHT COPIES: for every drawing in assets/ the same GitHub Action (33) makes a light copy web/assets/<full file name>.webp - the same size in pixels, the same transparency, colours the same to the eye - about 4 times smaller. The page shows the copy and uses the original only if the copy is missing (functions uiCopy, uiSet). Replace or add drawings in assets/ exactly as before; the copies are made again by themselves. FIRST SCREEN FIRST: the three desktop layers (4493, 4494, 4495) and the background load first; the layers come from a width ladder (`web/assets/made/<name>/desk-<width>.avif|webp`, the widest WebP is the light copy itself), so a usual screen decodes about 1440 px instead of 5205 px; the drawings of the windows (notes, folders, portfolio, the cross, the arrows, the language card) and their preparation start right after the desktop is shown, or at the first tap (later).

Where in the code: `tools/gallery.py` (light copies, the layer ladders: manifest `ui[n].desk`); `tools/page-markup.mjs` (the `<picture class="layer">` lines and their `preload`); script: `uiCopy`, `uiErr`, `uiSet`, `later`, `runLater`.

## (35)

WINDOW ADDRESSES: every window has an address after # : a folder by its id (`#photos`, `#sketches` ...), `#portfolio`, a book by its key (`#book-fish`, `#book-monkey`), the notes by the tab (`#notes-1` ... `#notes-3`). A link with such an address opens the window at once. Opening a window by a tap adds ONE entry to the browser history (another window or another note tab only replaces it), so "back" closes the window; the cross, Esc and a tap outside close it the same way. A window that came with the link loses only its address when closed, so the visitor never leaves the site by closing it. An open picture (the lightbox) adds one more entry with the same address, so "back" closes the picture first and the window next; its cross and Esc step back over that entry, and a tap on its dark field closes both and steps back over both. Any other # address is left alone; without one the page is as before. The address carries no language.

Where in the code: script: `winOfAddress`, `setAddress`, `clearAddress`, `openFromAddress` in `ui/window.js` (called at the start in `main.js` and on `hashchange`); `hideLight`, `showLight` and their `popstate` handler in `ui/lightbox.js`.
