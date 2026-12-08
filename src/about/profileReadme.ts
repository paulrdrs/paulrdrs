import { profile } from "../profile"
import { createAboutDocument, portraitMarkdown } from "./aboutDocument"

// GitHub serves the repository's files, so the portrait points at the same
// dithered images the site uses and follows GitHub's color scheme.
const portraitHtml = [
  "<picture>",
  `  <source media="(prefers-color-scheme: dark)" srcset="public${profile.portrait.darkSrc}">`,
  `  <img alt="${profile.portrait.alt}" height="${profile.portrait.height}" src="public${profile.portrait.lightSrc}" width="${profile.portrait.width}">`,
  "</picture>"
].join("\n")

/**
 * README.md, shown on the GitHub profile: the site's about.md, with the
 * portrait line swapped for an image GitHub can display.
 */
export const createProfileReadme = () =>
  `${createAboutDocument().replace(portraitMarkdown, portraitHtml)}\n`
