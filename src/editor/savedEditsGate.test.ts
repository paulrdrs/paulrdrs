import { readFileSync } from "node:fs"
import { join } from "node:path"
import { afterEach, describe, expect, it, vi } from "vitest"
import { pageElementIds } from "./pageElements"
import { savedEditsStorageKey } from "./savedEdits"
import {
  revealStaticBuffer,
  savedEditsGateScript,
  savedEditsPendingClass
} from "./savedEditsGate"

// Runs the inline <head> script the way the browser would.
const runGateScript = ({ isDesktop }: { isDesktop: boolean }) => {
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({ matches: isDesktop }))
  )
  new Function(savedEditsGateScript)()
}

const isPending = () =>
  document.documentElement.classList.contains(savedEditsPendingClass)

describe("savedEditsGate", () => {
  afterEach(() => {
    revealStaticBuffer()
    window.localStorage.clear()
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it("hides the real page from a desktop visitor with saved edits", () => {
    window.localStorage.setItem(savedEditsStorageKey, "{}")

    runGateScript({ isDesktop: true })
    expect(isPending()).toBe(true)

    revealStaticBuffer()
    expect(isPending()).toBe(false)
  })

  it("leaves the page alone without saved edits or on phones", () => {
    runGateScript({ isDesktop: true })
    expect(isPending()).toBe(false)

    window.localStorage.setItem(savedEditsStorageKey, "{}")
    runGateScript({ isDesktop: false })
    expect(isPending()).toBe(false)
  })

  it("shows the real page if the editor never arrives", () => {
    vi.useFakeTimers()
    window.localStorage.setItem(savedEditsStorageKey, "{}")

    runGateScript({ isDesktop: true })
    vi.advanceTimersByTime(5000)

    expect(isPending()).toBe(false)
  })

  it("carries on when storage refuses access", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("denied", "SecurityError")
    })

    expect(() => runGateScript({ isDesktop: true })).not.toThrow()
    expect(isPending()).toBe(false)
  })

  it("has a stylesheet rule that hides the buffer", () => {
    // Vitest skips CSS imports, so read the stylesheet itself.
    const styles = readFileSync(join(process.cwd(), "src/styles.css"), "utf8")

    expect(styles).toContain(
      `.${savedEditsPendingClass} #${pageElementIds.staticBuffer} {`
    )
  })
})
