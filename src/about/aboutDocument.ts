import { profile } from "../profile"

export const aboutFileName = "about.md"

// The image line uses a neutral file name; the editor swaps it for the
// dithered portrait that matches the visitor's color scheme.
export const portraitMarkdown = `![${profile.name}](portrait.png)`

/**
 * The page as a markdown file. The desktop editor starts from this text, and
 * the static page renders the same lines so their line numbers match.
 */
export const createAboutDocument = () => {
  const frontMatter = [
    "---",
    ...profile.facts.map((fact) => `${fact.term}: ${fact.detail}`),
    "---"
  ]
  const paragraphs = profile.paragraphs.flatMap((paragraph) => ["", paragraph])
  const links = profile.links.map((link) => `- [${link.label}](${link.href})`)

  return [
    ...frontMatter,
    "",
    `# ${profile.name}`,
    "",
    portraitMarkdown,
    ...paragraphs,
    "",
    "## Links",
    "",
    ...links
  ].join("\n")
}
