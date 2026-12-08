import { render } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { createAboutDocument, portraitMarkdown } from "../about/aboutDocument"
import { StaticBuffer } from "./StaticBuffer"

// What the static page shows for a document line: blank lines hold a
// non-breaking space, and the portrait line shows the image instead of text.
const expectedLineText = (documentLine: string) => {
  if (documentLine === portraitMarkdown) {
    return ""
  }

  return documentLine === "" ? " " : documentLine
}

describe("StaticBuffer", () => {
  it("shows the about.md document line for line", () => {
    const { container } = render(<StaticBuffer />)
    const lines = [...container.querySelectorAll("[data-line-number]")].map(
      (gutter) => ({
        number: Number(gutter.getAttribute("data-line-number")),
        text: gutter.nextElementSibling?.textContent
      })
    )
    const documentLines = createAboutDocument().split("\n")

    expect(lines).toEqual(
      documentLines.map((documentLine, index) => ({
        number: index + 1,
        text: expectedLineText(documentLine)
      }))
    )
  })
})
