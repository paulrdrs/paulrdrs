import { afterEach, describe, expect, it, vi } from "vitest"
import { loadSavedEdits, saveEdits } from "./savedEdits"

const original = "# Paulo\n"
const edited = "# Paulo was here\n"

describe("savedEdits", () => {
  afterEach(() => {
    window.localStorage.clear()
    vi.restoreAllMocks()
  })

  it("has nothing saved on a first visit", () => {
    expect(loadSavedEdits(original)).toBeNull()
  })

  it("loads what was written to the same page", () => {
    saveEdits(original, edited)

    expect(loadSavedEdits(original)).toBe(edited)
  })

  it("drops edits once the page itself changes", () => {
    saveEdits(original, edited)

    expect(loadSavedEdits("# Paulo, updated\n")).toBeNull()
    expect(window.localStorage.length).toBe(0)
  })

  it("forgets edits written back to the original", () => {
    saveEdits(original, edited)
    saveEdits(original, original)

    expect(window.localStorage.length).toBe(0)
    expect(loadSavedEdits(original)).toBeNull()
  })

  it("ignores stored values it did not write", () => {
    window.localStorage.setItem("about.md", "not json")
    expect(loadSavedEdits(original)).toBeNull()

    window.localStorage.setItem("about.md", JSON.stringify({ contents: 1 }))
    expect(loadSavedEdits(original)).toBeNull()
  })

  it("carries on when storage refuses access", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("denied", "SecurityError")
    })
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError")
    })

    expect(() => saveEdits(original, edited)).not.toThrow()
    expect(loadSavedEdits(original)).toBeNull()
  })
})
