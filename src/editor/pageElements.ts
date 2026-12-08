// The prerendered page marks the elements the desktop editor takes over.
export const pageElementIds = {
  commandLine: "command-line",
  editor: "editor",
  fileName: "status-file-name",
  hint: "status-hint",
  mode: "status-mode",
  position: "status-position",
  staticBuffer: "static-buffer"
} as const

export type PageElementName = keyof typeof pageElementIds
