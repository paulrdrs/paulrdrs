import { editorMediaQuery } from "./editorMedia"
import { savedEditsStorageKey } from "./savedEdits"

// A visitor with saved edits should never glimpse the real page: the static
// buffer is prerendered from it, and the editor with their edits arrives a
// moment later. This script runs in <head>, before the buffer is drawn, and
// hides the buffer (keeping its space) until the editor mounts. styles.css
// holds the matching rule.
export const savedEditsPendingClass = "saved-edits-pending"

// If the editor never arrives, as on a failed download, show the real page.
const revealAfterMilliseconds = 5000

const root = "document.documentElement"
const pendingClass = JSON.stringify(savedEditsPendingClass)

export const savedEditsGateScript = [
  "try{",
  `if(matchMedia(${JSON.stringify(editorMediaQuery)}).matches&&localStorage.getItem(${JSON.stringify(savedEditsStorageKey)})!==null){`,
  `${root}.classList.add(${pendingClass});`,
  `setTimeout(function(){${root}.classList.remove(${pendingClass})},${revealAfterMilliseconds})`,
  "}",
  "}catch(error){}"
].join("")

/** Shows the static buffer again once the editor has taken its place. */
export const revealStaticBuffer = () =>
  document.documentElement.classList.remove(savedEditsPendingClass)
