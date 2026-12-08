import { editorMediaQuery } from "./editor/editorMedia"
import { pageElementIds } from "./editor/pageElements"

// The browser entry. The page is prerendered HTML and CSS, so there is
// nothing to hydrate: phones run only this check, and desktops load the vim
// editor. Pages without the buffer, such as the 404 page, never load it.

const hasBuffer = document.getElementById(pageElementIds.staticBuffer) !== null

if (hasBuffer && window.matchMedia(editorMediaQuery).matches) {
  import("./editor/mountEditor").then(({ mountEditor }) => mountEditor())
}
