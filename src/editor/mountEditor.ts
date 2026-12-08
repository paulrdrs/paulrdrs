import { createAboutDocument } from "../about/aboutDocument"
import { profile } from "../profile"
import { createAboutEditor } from "./aboutEditor"
import { describeStatus, type EditorStatus, insertHint } from "./editorStatus"
import { type PageElementName, pageElementIds } from "./pageElements"
import { loadSavedEdits, saveEdits } from "./savedEdits"
import { revealStaticBuffer } from "./savedEditsGate"

const findPageElement = (name: PageElementName) => {
  const element = document.getElementById(pageElementIds[name])

  if (element === null) {
    throw new Error(`Missing page element: ${pageElementIds[name]}`)
  }

  return element
}

const createStatusRenderer = () => {
  const fileName = findPageElement("fileName")
  const mode = findPageElement("mode")
  const position = findPageElement("position")

  return (status: EditorStatus) => {
    const description = describeStatus(status)

    fileName.textContent = description.fileName
    mode.className = description.modeClassName
    mode.textContent = description.modeLabel
    position.className = description.positionClassName
    position.textContent = description.position
  }
}

// Guides visitors who don't know vim; stays until their first key press.
const showInsertHint = (editorContent: HTMLElement) => {
  const hint = findPageElement("hint")

  hint.textContent = insertHint
  editorContent.setAttribute("aria-describedby", pageElementIds.hint)
  editorContent.addEventListener(
    "keydown",
    () => {
      hint.textContent = ""
    },
    { once: true }
  )
}

/** Replaces the prerendered buffer with the vim editor. */
export const mountEditor = () => {
  const staticBuffer = findPageElement("staticBuffer")
  const original = createAboutDocument()

  const view = createAboutEditor({
    document: loadSavedEdits(original) ?? original,
    onStatusChange: createStatusRenderer(),
    onWrite: (contents) => saveEdits(original, contents),
    panelContainer: findPageElement("commandLine"),
    parent: findPageElement("editor"),
    portrait: profile.portrait
  })

  // Screen readers keep the static page's headings, list, and links; the
  // links leave the Tab order so keyboard focus never lands on hidden text.
  staticBuffer.classList.add("sr-only")
  for (const link of staticBuffer.querySelectorAll("a")) {
    link.tabIndex = -1
  }
  revealStaticBuffer()
  showInsertHint(view.contentDOM)
  view.focus()

  return view
}
