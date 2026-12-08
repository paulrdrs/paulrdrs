import type { ReactNode } from "react"

type BufferLineProps = {
  as?: "div" | "li"
  children?: ReactNode
  current?: boolean
  number: number
}

/** One line of the buffer: a line number in the gutter, then its text. */
export const BufferLine = ({
  as: Element = "div",
  children,
  current = false,
  number
}: BufferLineProps) => {
  return (
    <Element className={`grid grid-cols-[5ch_1fr] ${current ? "bg-bg1" : ""}`}>
      <span
        aria-hidden="true"
        data-line-number={number}
        className={`pr-2 text-right select-none ${current ? "text-yellow font-bold" : "text-bg4"}`}
      >
        {number}
      </span>
      <div className="max-w-[calc(72ch+1rem)] min-w-0 pr-4 break-words">
        {children ?? "\u00a0"}
      </div>
    </Element>
  )
}

/** Markdown syntax that screen readers skip, such as `#` or `](`. */
export const Syntax = ({
  children,
  className
}: {
  children: ReactNode
  className: string
}) => {
  return (
    <span aria-hidden="true" className={className}>
      {children}
    </span>
  )
}
