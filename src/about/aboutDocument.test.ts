import { describe, expect, it } from "vitest"
import { profile } from "../profile"
import { createAboutDocument, portraitMarkdown } from "./aboutDocument"

describe("createAboutDocument", () => {
  it("starts with front matter holding every profile fact", () => {
    const lines = createAboutDocument().split("\n")
    const closingDelimiter = lines.indexOf("---", 1)

    expect(lines[0]).toBe("---")
    expect(lines.slice(1, closingDelimiter)).toEqual(
      profile.facts.map((fact) => `${fact.term}: ${fact.detail}`)
    )
  })

  it("includes the heading, portrait, paragraphs, and links", () => {
    const lines = createAboutDocument().split("\n")

    expect(lines).toContain(`# ${profile.name}`)
    expect(lines).toContain(portraitMarkdown)
    for (const paragraph of profile.paragraphs) {
      expect(lines).toContain(paragraph)
    }
    for (const link of profile.links) {
      expect(lines).toContain(`- [${link.label}](${link.href})`)
    }
  })
})
