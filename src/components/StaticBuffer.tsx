import { profile } from "../profile"
import { BufferLine, Syntax } from "./BufferLine"

/**
 * The page as a read-only vim buffer. It mirrors the lines of
 * `createAboutDocument`, so its line numbers match the desktop editor's.
 */
export const StaticBuffer = () => {
  let lastLineNumber = 0
  const nextLineNumber = () => {
    lastLineNumber += 1
    return lastLineNumber
  }

  return (
    <>
      <BufferLine current number={nextLineNumber()}>
        <FrontMatterDelimiter cursor />
      </BufferLine>
      <dl>
        {profile.facts.map((fact) => (
          <BufferLine key={fact.term} number={nextLineNumber()}>
            <dt className="text-blue inline">{fact.term}</dt>
            <Syntax className="text-gray">{": "}</Syntax>
            <dd className="inline">{fact.detail}</dd>
          </BufferLine>
        ))}
      </dl>
      <BufferLine number={nextLineNumber()}>
        <FrontMatterDelimiter />
      </BufferLine>
      <BufferLine number={nextLineNumber()} />
      <BufferLine number={nextLineNumber()}>
        <h1 className="text-green font-bold">
          <Syntax className="text-orange">{"# "}</Syntax>
          {profile.name}
        </h1>
      </BufferLine>
      <BufferLine number={nextLineNumber()} />
      <BufferLine number={nextLineNumber()}>
        <picture className="block py-1">
          <source
            media="(prefers-color-scheme: dark)"
            srcSet={profile.portrait.darkSrc}
          />
          <img
            alt={profile.portrait.alt}
            className="pixelated"
            height={profile.portrait.height}
            src={profile.portrait.lightSrc}
            width={profile.portrait.width}
          />
        </picture>
      </BufferLine>
      {profile.paragraphs.map((paragraph) => (
        <div key={paragraph}>
          <BufferLine number={nextLineNumber()} />
          <BufferLine number={nextLineNumber()}>
            <p>{paragraph}</p>
          </BufferLine>
        </div>
      ))}
      <BufferLine number={nextLineNumber()} />
      <nav aria-labelledby="links">
        <BufferLine number={nextLineNumber()}>
          <h2 className="text-green font-bold" id="links">
            <Syntax className="text-orange">{"## "}</Syntax>
            {"Links"}
          </h2>
        </BufferLine>
        <BufferLine number={nextLineNumber()} />
        <ul>
          {profile.links.map((link) => (
            <BufferLine as="li" key={link.href} number={nextLineNumber()}>
              <Syntax className="text-gray">{"- "}</Syntax>
              <a
                className="group underline-offset-4 hover:underline"
                href={link.href}
                rel="me noopener"
              >
                <Syntax className="text-gray">{"["}</Syntax>
                <span className="text-aqua">{link.label}</span>
                <Syntax className="text-gray">{"]("}</Syntax>
                <Syntax className="text-purple">{link.href}</Syntax>
                <Syntax className="text-gray">{")"}</Syntax>
              </a>
            </BufferLine>
          ))}
        </ul>
      </nav>
    </>
  )
}

const FrontMatterDelimiter = ({ cursor = false }: { cursor?: boolean }) => {
  return (
    <span aria-hidden="true" className="text-gray">
      {cursor ? <span className="cursor-block">{"-"}</span> : "-"}
      {"--"}
    </span>
  )
}
