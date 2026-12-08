import { render, screen, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { profile } from "../profile"
import { ProfilePage } from "./ProfilePage"

describe("ProfilePage", () => {
  it("introduces Paulo with his portrait and bio", () => {
    render(<ProfilePage />)

    expect(
      screen.getByRole("heading", { level: 1, name: profile.name })
    ).toBeInTheDocument()
    expect(
      screen.getByRole("img", { name: profile.portrait.alt })
    ).toHaveAttribute("src", profile.portrait.lightSrc)
    for (const fact of profile.facts) {
      expect(screen.getByText(fact.term)).toBeInTheDocument()
      expect(screen.getByText(fact.detail)).toBeInTheDocument()
    }
    for (const paragraph of profile.paragraphs) {
      expect(screen.getByText(paragraph)).toBeInTheDocument()
    }
  })

  it("links to GitHub, LinkedIn, and Instagram as identity links", () => {
    render(<ProfilePage />)

    const linksNavigation = screen.getByRole("navigation", { name: "Links" })
    const links = within(linksNavigation).getAllByRole("link")

    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "https://github.com/paulrdrs",
      "https://www.linkedin.com/in/paulrdrs",
      "https://instagram.com/paulrdrs"
    ])
    for (const link of links) {
      expect(link).toHaveAttribute("rel", "me noopener")
    }
  })
})
