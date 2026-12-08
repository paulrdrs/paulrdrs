import { aboutFileName } from "../about/aboutDocument"
import { BufferLine, Syntax } from "./BufferLine"
import { BufferPage } from "./BufferPage"
import { StatusLine } from "./StatusLine"

type NotFoundPageProps = {
  path: string
}

/** Unknown paths open as an empty buffer, with vim's error for a missing file. */
export const NotFoundPage = ({ path }: NotFoundPageProps) => {
  const fileName = path.replace(/^\/+/, "") || "/"

  return (
    <BufferPage
      statusLine={
        <StatusLine
          fileName={fileName}
          message={`E447: Can't find file "${fileName}" in path`}
        />
      }
    >
      <h1 className="sr-only">{"Page not found"}</h1>
      <BufferLine current number={1}>
        <a className="underline-offset-4 hover:underline" href="/">
          <Syntax className="text-gray">{"["}</Syntax>
          <span className="text-aqua">{aboutFileName}</span>
          <Syntax className="text-gray">{"]("}</Syntax>
          <Syntax className="text-purple">{"/"}</Syntax>
          <Syntax className="text-gray">{")"}</Syntax>
        </a>
      </BufferLine>
    </BufferPage>
  )
}
