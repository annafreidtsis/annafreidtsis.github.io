// Start of the site: loads every part in the original order and runs the first drawing.
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.
// The import order below is the load order of the parts; keep it.
import "./core/dom.js?v=8";
import "./ui/book.js?v=8";
import "./core/i18n.js?v=8";
import "./ui/window.js?v=8";
import "./ui/lightbox.js?v=8";
import "./ui/folder.js?v=8";
import "./media/manifest.js?v=8";
import "./ui/desktop.js?v=8";
import "./ui/phone-desk.js?v=8";
import "./media/asset.js?v=8";
import "./layout/mode.js?v=8";
import "./ui/portfolio.js?v=8";
import "./ui/notes.js?v=8";
import "./media/canvas.js?v=8";
import "./ui/arrows.js?v=8";
import "./core/later.js?v=8";
import "./media/pic.js?v=8";
import "./media/video.js?v=8";
import { applyLang, loadTexts } from "./core/i18n.js?v=8";
import { fitMobile } from "./ui/phone-desk.js?v=8";
import { isMob } from "./layout/mode.js?v=8";
import { openFromAddress } from "./ui/window.js?v=8";

// The first drawing does not wait for the words: they come with data/texts.json (preloaded by index.html).
applyLang();
if (isMob()) fitMobile();
loadTexts();
// A link to a window (#photos, #book-fish, ...) opens it at once.
openFromAddress();
