import type { ReactNode } from "react"

// Enough filler lines to cover the tallest screens; only the space left
// below the content shows them, as in vim.
const fillerLineCount = 200

type BufferPageProps = {
  children: ReactNode
  statusLine: ReactNode
}

/** A vim window: the buffer's lines, "~" filler below them, a status line. */
export const BufferPage = ({ children, statusLine }: BufferPageProps) => {
  return (
    <div className="flex min-h-svh flex-col">
      <main className="flex flex-1 flex-col py-1">
        {children}
        <FillerLines />
      </main>
      {statusLine}
    </div>
  )
}

const FillerLines = () => {
  return (
    <div
      aria-hidden="true"
      className="min-h-0 flex-1 basis-0 overflow-hidden select-none"
    >
      <div className="text-bg2 w-[5ch] pr-2 text-right whitespace-pre-line">
        {"~\n".repeat(fillerLineCount)}
      </div>
    </div>
  )
}
