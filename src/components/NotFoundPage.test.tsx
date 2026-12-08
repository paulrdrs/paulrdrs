import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { pageElementIds } from "../editor/pageElements"
import { NotFoundPage } from "./NotFoundPage"

describe("NotFoundPage", () => {
  it("opens the missing path with vim's error and a link home", () => {
    render(<NotFoundPage path="/nope" />)

    expect(
      screen.getByRole("heading", { level: 1, name: "Page not found" })
    ).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "about.md" })).toHaveAttribute(
      "href",
      "/"
    )
    expect(document.getElementById(pageElementIds.fileName)).toHaveTextContent(
      "nope"
    )
    expect(
      document.getElementById(pageElementIds.commandLine)
    ).toHaveTextContent(`E447: Can't find file "nope" in path`)
  })

  it("has no buffer, so the client entry never loads the editor", () => {
    render(<NotFoundPage path="/nope" />)

    expect(document.getElementById(pageElementIds.staticBuffer)).toBeNull()
  })
})
