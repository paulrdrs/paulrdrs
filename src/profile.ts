export type ProfileFact = {
  detail: string
  term: string
}

export type ProfileLink = {
  href: string
  label: string
}

const portraitSize = 200

export const profile = {
  name: "Paulo Rodrigues",
  description: "Paulo Rodrigues, software engineer in Porto, Portugal.",
  facts: [
    { term: "role", detail: "Software Engineer" },
    { term: "location", detail: "Porto, Portugal" },
    { term: "stack", detail: "TypeScript, React, React Native" },
    { term: "tinkering", detail: "Rust, Go" }
  ] satisfies ProfileFact[],
  paragraphs: [
    "Hey, I'm Paulo. I enjoy building software, especially the small details that make it fast and a joy to use.",
    "Away from the keyboard, I read, take photographs, and spend time with my family."
  ],
  portrait: {
    alt: "Dithered black-and-white portrait of Paulo Rodrigues",
    darkSrc: "/portrait-dark.png",
    height: portraitSize,
    lightSrc: "/portrait-light.png",
    socialSrc: "/portrait.jpg",
    width: portraitSize
  },
  links: [
    { href: "https://github.com/paulrdrs", label: "GitHub" },
    { href: "https://www.linkedin.com/in/paulrdrs", label: "LinkedIn" },
    { href: "https://instagram.com/paulrdrs", label: "Instagram" }
  ] satisfies ProfileLink[]
} as const
