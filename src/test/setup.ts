import "@testing-library/jest-dom/vitest"
import { cleanup } from "@testing-library/react"
import { afterEach } from "vitest"

afterEach(() => {
  cleanup()
})

// jsdom has no layout engine. CodeMirror measures text ranges when handling
// mouse events, so give ranges the empty measurements elements already have.
if (!("getClientRects" in Range.prototype)) {
  Object.defineProperties(Range.prototype, {
    getBoundingClientRect: {
      value: () => document.createElement("div").getBoundingClientRect()
    },
    getClientRects: {
      value: () => document.createElement("div").getClientRects()
    }
  })
}
