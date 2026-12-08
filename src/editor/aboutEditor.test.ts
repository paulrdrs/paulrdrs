import { yamlFrontmatter } from "@codemirror/lang-yaml"
import { ensureSyntaxTree } from "@codemirror/language"
import { EditorState } from "@codemirror/state"
import { describe, expect, it } from "vitest"
import { createAboutDocument } from "../about/aboutDocument"
import { findLinkUrl, markdownLanguage } from "./aboutEditor"

const createState = (document: string) => {
  const state = EditorState.create({
    doc: document,
    extensions: [yamlFrontmatter({ content: markdownLanguage })]
  })
  ensureSyntaxTree(state, state.doc.length, 5000)
  return state
}

describe("findLinkUrl", () => {
  it("returns the URL of the markdown link under the pointer", () => {
    const document = createAboutDocument()
    const state = createState(document)
    const labelPosition = document.indexOf("[GitHub]") + 2

    expect(findLinkUrl(state, labelPosition)).toBe(
      "https://github.com/paulrdrs"
    )
  })

  it("ignores text outside links and non-web URLs", () => {
    const state = createState("plain text\n\n[mail](mailto:someone)")

    expect(findLinkUrl(state, 2)).toBeNull()
    expect(findLinkUrl(state, 14)).toBeNull()
  })
})
