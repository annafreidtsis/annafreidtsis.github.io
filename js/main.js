// Start of the site: loads every part in the original order and runs the first drawing.
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.
// The import order below is the load order of the parts; keep it.
import "./core/dom.js?v=9";
import "./ui/book.js?v=9";
import "./core/i18n.js?v=9";
import "./ui/window.js?v=9";
import "./ui/lightbox.js?v=9";
import "./ui/folder.js?v=9";
import "./media/manifest.js?v=9";
import "./ui/desktop.js?v=9";
import "./ui/phone-desk.js?v=9";
import "./media/asset.js?v=9";
import "./layout/mode.js?v=9";
import "./ui/portfolio.js?v=9";
import "./ui/notes.js?v=9";
import "./media/canvas.js?v=9";
import "./ui/arrows.js?v=9";
import "./core/later.js?v=9";
import "./media/pic.js?v=9";
import "./media/video.js?v=9";
import { applyLang, loadTexts } from "./core/i18n.js?v=9";
import "./ui/phone-desk.js?v=9";
import "./layout/mode.js?v=9";
import { openFromAddress } from "./ui/window.js?v=9";

// The first drawing does not wait for the words: they come with data/texts.json (preloaded by index.html).
applyLang();
loadTexts();
// A link to a window (#photos, #book-fish, ...) opens it at once.
openFromAddress();
