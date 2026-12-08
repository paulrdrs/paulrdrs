// What a visitor writes with :w is kept in their browser and shown again on
// their next visit, as if they had edited the site. No one else sees it.
export const savedEditsStorageKey = "about.md"

type SavedEdits = {
  // The document the edits were made to, so they are dropped once the real
  // page changes rather than hiding the new content forever.
  original: string
  contents: string
}

const isSavedEdits = (value: unknown): value is SavedEdits =>
  typeof value === "object" &&
  value !== null &&
  "original" in value &&
  typeof value.original === "string" &&
  "contents" in value &&
  typeof value.contents === "string"

// Storage can be missing or refuse access, as in some private windows; the
// page then simply forgets edits, like it did before.
const readStorage = () => {
  try {
    return window.localStorage.getItem(savedEditsStorageKey)
  } catch {
    return null
  }
}

const forget = () => {
  try {
    window.localStorage.removeItem(savedEditsStorageKey)
  } catch {
    // Nothing to forget without access.
  }
}

const parse = (stored: string): unknown => {
  try {
    return JSON.parse(stored)
  } catch {
    return null
  }
}

/** The visitor's last written edits to this document, if any. */
export const loadSavedEdits = (original: string) => {
  const stored = readStorage()

  if (stored === null) {
    return null
  }

  const saved = parse(stored)

  // Edits to an older page, or a value this page did not write, are dropped
  // so the next visit no longer waits for them (see savedEditsGate.ts).
  if (!isSavedEdits(saved) || saved.original !== original) {
    forget()
    return null
  }

  return saved.contents
}

/** Keeps the visitor's edits, or forgets them once they match the page. */
export const saveEdits = (original: string, contents: string) => {
  try {
    if (contents === original) {
      window.localStorage.removeItem(savedEditsStorageKey)
      return
    }

    const saved: SavedEdits = { contents, original }
    window.localStorage.setItem(savedEditsStorageKey, JSON.stringify(saved))
  } catch {
    // Out of space or no access: the write only lasts for this visit.
  }
}
