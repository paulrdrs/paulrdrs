import { profile } from "../profile"
import { createAboutDocument, portraitMarkdown } from "./aboutDocument"

// The GitHub profile already shows the name and photo next to the README, so
// the README leaves out the page's heading and portrait.
const nameAndPortrait = `\n# ${profile.name}\n\n${portraitMarkdown}\n`

/**
 * README.md, shown on the GitHub profile: the site's about.md without the
 * name and portrait.
 */
export const createProfileReadme = () => {
  const document = createAboutDocument()

  if (!document.includes(nameAndPortrait)) {
    throw new Error("Expected the name and portrait in the about document")
  }

  return `${document.replace(nameAndPortrait, "")}\n`
}
