import { aboutFileName } from "../about/aboutDocument"

export type EditorMode =
  | "insert"
  | "normal"
  | "replace"
  | "visual"
  | "visual block"
  | "visual line"

export type EditorStatus = {
  column: number
  line: number
  mode: EditorMode
  modified: boolean
}

// Shown in the status line until the visitor's first key press.
export const insertHint = "type i to insert, Esc to stop"

export const initialStatus: EditorStatus = {
  column: 1,
  line: 1,
  mode: "normal",
  modified: false
}

const modeLabels: Record<EditorMode, string> = {
  insert: "INSERT",
  normal: "NORMAL",
  replace: "REPLACE",
  visual: "VISUAL",
  "visual block": "V-BLOCK",
  "visual line": "V-LINE"
}

const modeColors: Record<EditorMode, string> = {
  insert: "bg-blue",
  normal: "bg-fg4",
  replace: "bg-red",
  visual: "bg-orange",
  "visual block": "bg-orange",
  "visual line": "bg-orange"
}

/** Text and classes for the status line parts that follow the editor. */
export const describeStatus = (status: EditorStatus) => ({
  fileName: `${aboutFileName}${status.modified ? " [+]" : ""}`,
  modeClassName: `text-bg px-2 font-bold ${modeColors[status.mode]}`,
  modeLabel: modeLabels[status.mode],
  position: `${status.line}:${status.column}`,
  positionClassName: `text-bg px-2 ${modeColors[status.mode]}`
})
