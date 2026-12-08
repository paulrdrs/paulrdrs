import { describe, expect, it } from "vitest"
import { createProfileReadme } from "./profileReadme"

describe("createProfileReadme", () => {
  // README.md is generated: run `pnpm readme` after changing the profile.
  it("keeps README.md in step with the site", async () => {
    await expect(createProfileReadme()).toMatchFileSnapshot("../../README.md")
  })
})
