// Start of the site: loads every part in the original order and runs the first drawing.
// Made by the mechanical split of the old one-file script (step 4.1): the code is moved here as it was.
// The import order below is the load order of the parts; keep it.
import "./core/dom.js?v=4";
import "./ui/book.js?v=4";
import "./core/i18n.js?v=4";
import "./ui/window.js?v=4";
import "./ui/lightbox.js?v=4";
import "./ui/folder.js?v=4";
import "./media/manifest.js?v=4";
import "./ui/desktop.js?v=4";
import "./ui/phone-desk.js?v=4";
import "./media/asset.js?v=4";
import "./layout/mode.js?v=4";
import "./ui/portfolio.js?v=4";
import "./ui/notes.js?v=4";
import "./media/canvas.js?v=4";
import "./ui/arrows.js?v=4";
import "./core/later.js?v=4";
import "./media/pic.js?v=4";
import "./media/video.js?v=4";
import { applyLang, loadTexts } from "./core/i18n.js?v=4";
import { centerIcons } from "./ui/desktop.js?v=4";
import { buildMobileDesk, fitMobile } from "./ui/phone-desk.js?v=4";
import { isMob } from "./layout/mode.js?v=4";

// The first drawing does not wait for the words: they come with data/texts.json (preloaded by index.html).
applyLang();
if (isMob()) fitMobile();
centerIcons();
buildMobileDesk();
loadTexts();
