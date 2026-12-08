import { describeStatus, initialStatus } from "../editor/editorStatus"
import { pageElementIds } from "../editor/pageElements"

type StatusLineProps = {
  /** Replaces about.md, for pages that show another buffer. */
  fileName?: string
  /** An error to show in the command line, in vim's red. */
  message?: string
}

/**
 * Vim's status line, with the command line underneath it. The page renders
 * the initial status; the desktop editor updates it in place.
 */
export const StatusLine = ({ fileName, message }: StatusLineProps) => {
  const status = describeStatus(initialStatus)

  return (
    <footer className="bg-bg sticky bottom-0 shrink-0">
      <div
        aria-hidden="true"
        className="bg-bg2 text-fg4 flex items-stretch select-none"
      >
        <span className={status.modeClassName} id={pageElementIds.mode}>
          {status.modeLabel}
        </span>
        <span className="text-fg px-2" id={pageElementIds.fileName}>
          {fileName ?? status.fileName}
        </span>
        {/* Filled by the desktop editor, which is the only place it applies. */}
        <span
          className="min-w-0 flex-1 truncate px-2"
          id={pageElementIds.hint}
        />
        <span className="hidden px-2 sm:inline">{"markdown"}</span>
        <span className="bg-bg1 hidden px-2 sm:inline">{"utf-8"}</span>
        <span className={status.positionClassName} id={pageElementIds.position}>
          {status.position}
        </span>
      </div>
      {/* Empty until there is a message or a prompt to show, so the
          status line can sit on the bottom edge, as with cmdheight=0. */}
      <div
        aria-live="polite"
        className="command-line px-2"
        id={pageElementIds.commandLine}
      >
        {message ? <span className="text-red">{message}</span> : null}
      </div>
    </footer>
  )
}
