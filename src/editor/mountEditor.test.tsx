import type { EditorView } from "@codemirror/view"
import { render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { ProfilePage } from "../components/ProfilePage"
import { quitMessage } from "./aboutEditor"
import { insertHint } from "./editorStatus"
import { mountEditor } from "./mountEditor"
import { pageElementIds } from "./pageElements"
import { savedEditsPendingClass } from "./savedEditsGate"

type KeyModifiers = { ctrlKey?: boolean; keyCode?: number }

const pressKey = (
  target: EditorView | HTMLElement,
  key: string,
  modifiers: KeyModifiers = {}
) => {
  const element = target instanceof HTMLElement ? target : target.contentDOM

  element.dispatchEvent(
    new KeyboardEvent("keydown", {
      bubbles: true,
      cancelable: true,
      key,
      ...modifiers
    })
  )
}

const commandLine = () => {
  const element = document.getElementById(pageElementIds.commandLine)

  if (element === null) {
    throw new Error("Missing command line")
  }

  return element
}

// Types an ex command the way a visitor would: ":" opens the prompt in the
// command line, and Enter runs what was typed.
const runExCommand = (view: EditorView, command: string) => {
  pressKey(view, ":")

  const prompt = commandLine().querySelector("input")

  if (prompt === null) {
    throw new Error("The ex prompt did not open")
  }

  prompt.value = command
  pressKey(prompt, "Enter", { keyCode: 13 })

  return commandLine().textContent
}

const statusText = (name: "fileName" | "hint" | "mode" | "position") =>
  document.getElementById(pageElementIds[name])?.textContent

describe("mountEditor", () => {
  let view: EditorView | undefined

  afterEach(() => {
    view?.destroy()
    view = undefined
    window.localStorage.clear()
    vi.restoreAllMocks()
  })

  it("swaps the prerendered buffer for the editor", () => {
    render(<ProfilePage />)
    view = mountEditor()

    expect(screen.getByRole("textbox", { name: "about.md" })).toBe(
      view.contentDOM
    )
    expect(view.contentDOM).toHaveAccessibleDescription(insertHint)
  })

  it("gives the portrait its src only inside its picture", () => {
    // A src set on an image outside a <picture> starts loading at once, so
    // dark mode would download the light portrait too.
    const parentsWhenSourced: (string | undefined)[] = []
    const srcSetter = Object.getOwnPropertyDescriptor(
      HTMLImageElement.prototype,
      "src"
    )?.set
    vi.spyOn(HTMLImageElement.prototype, "src", "set").mockImplementation(
      function (this: HTMLImageElement, value: string) {
        parentsWhenSourced.push(this.parentElement?.tagName)
        srcSetter?.call(this, value)
      }
    )

    render(<ProfilePage />)
    view = mountEditor()

    expect(parentsWhenSourced).not.toHaveLength(0)
    expect(parentsWhenSourced.every((tagName) => tagName === "PICTURE")).toBe(
      true
    )
  })

  it("keeps the static page for screen readers, out of the Tab order", () => {
    render(<ProfilePage />)
    view = mountEditor()

    expect(document.getElementById(pageElementIds.staticBuffer)).toHaveClass(
      "sr-only"
    )
    expect(
      screen.getByRole("heading", { level: 1, name: "Paulo Rodrigues" })
    ).toBeInTheDocument()
    for (const link of screen.getAllByRole("link")) {
      expect(link).toHaveAttribute("tabindex", "-1")
    }
  })

  it("opens a URL on a plain click, but not its label", () => {
    render(<ProfilePage />)
    const editor = mountEditor()
    view = editor

    const document = editor.state.doc.toString()
    const urlPosition = document.indexOf("https://github.com/paulrdrs") + 2
    const labelPosition = document.indexOf("[GitHub]") + 2
    const pointAt = (position: number) => {
      vi.spyOn(editor, "posAtCoords").mockReturnValue(position)
      vi.spyOn(editor, "posAndSideAtCoords").mockReturnValue({
        assoc: 1,
        pos: position
      })
    }
    const openWindow = vi.spyOn(window, "open").mockReturnValue(null)
    const pressOn = (element: Element | null | undefined) =>
      element?.dispatchEvent(
        new MouseEvent("mousedown", {
          bubbles: true,
          button: 0,
          cancelable: true
        })
      )

    const urls = editor.contentDOM.querySelectorAll(".cm-link-url")
    expect([...urls].map((url) => url.textContent)).toEqual([
      "https://github.com/paulrdrs",
      "https://www.linkedin.com/in/paulrdrs",
      "https://instagram.com/paulrdrs"
    ])

    pointAt(labelPosition)
    pressOn(editor.domAtPos(labelPosition).node.parentElement)
    expect(openWindow).not.toHaveBeenCalled()

    pointAt(urlPosition)
    pressOn(urls[0]?.firstElementChild ?? urls[0])
    expect(openWindow).toHaveBeenCalledWith(
      "https://github.com/paulrdrs",
      "_blank",
      "noopener"
    )
  })

  it("opens the link under the cursor with gx", () => {
    render(<ProfilePage />)
    const editor = mountEditor()
    view = editor

    const openWindow = vi.spyOn(window, "open").mockReturnValue(null)
    const linkPosition = editor.state.doc.toString().indexOf("[LinkedIn]") + 2
    editor.dispatch({ selection: { anchor: linkPosition } })

    pressKey(editor, "g")
    pressKey(editor, "x")

    expect(openWindow).toHaveBeenCalledWith(
      "https://www.linkedin.com/in/paulrdrs",
      "_blank",
      "noopener"
    )
    expect(editor.state.doc.toString()).toContain("[LinkedIn]")
  })

  it("hints how to insert until the first key press", () => {
    render(<ProfilePage />)
    view = mountEditor()

    expect(statusText("hint")).toBe(insertHint)
    expect(
      document.getElementById(pageElementIds.commandLine)
    ).toBeEmptyDOMElement()

    pressKey(view, "l")

    expect(statusText("hint")).toBe("")
  })

  it("keeps the status line in step with the editor", () => {
    render(<ProfilePage />)
    view = mountEditor()

    pressKey(view, "l")
    expect(statusText("position")).toBe("1:2")

    pressKey(view, "x")
    expect(statusText("fileName")).toBe("about.md [+]")

    pressKey(view, "i")
    expect(statusText("mode")).toBe("INSERT")
    expect(document.getElementById(pageElementIds.mode)).toHaveClass("bg-blue")
  })

  it("shows vim's visual modes in the status line", () => {
    render(<ProfilePage />)
    view = mountEditor()

    pressKey(view, "v")
    expect(statusText("mode")).toBe("VISUAL")

    pressKey(view, "Escape")
    pressKey(view, "V")
    expect(statusText("mode")).toBe("V-LINE")

    pressKey(view, "Escape")
    pressKey(view, "v", { ctrlKey: true })
    expect(statusText("mode")).toBe("V-BLOCK")

    pressKey(view, "Escape")
    expect(statusText("mode")).toBe("NORMAL")
  })

  it("writes the file the way vim reports it, clearing [+]", () => {
    render(<ProfilePage />)
    const editor = mountEditor()
    view = editor

    const writtenMessage = () => {
      const contents = editor.state.doc.toString()
      const bytes = new TextEncoder().encode(contents).length

      return `"about.md" ${editor.state.doc.lines}L, ${bytes}B written`
    }

    pressKey(editor, "x")
    expect(statusText("fileName")).toBe("about.md [+]")

    expect(runExCommand(editor, "w")).toBe(writtenMessage())
    expect(statusText("fileName")).toBe("about.md")
    expect(commandLine().querySelector(".text-red")).toBeNull()

    pressKey(editor, "x")
    expect(runExCommand(editor, "wq")).toBe(writtenMessage())
    expect(runExCommand(editor, "x")).toBe(writtenMessage())
    expect(runExCommand(editor, "w!")).toBe(writtenMessage())
  })

  it("shows what the visitor wrote when they come back", () => {
    const { unmount } = render(<ProfilePage />)
    const firstVisit = mountEditor()

    pressKey(firstVisit, "x")
    const edited = firstVisit.state.doc.toString()
    runExCommand(firstVisit, "w")
    firstVisit.destroy()
    unmount()

    // The <head> script hid the real page until the editor took its place.
    document.documentElement.classList.add(savedEditsPendingClass)
    render(<ProfilePage />)
    const nextVisit = mountEditor()
    view = nextVisit

    expect(nextVisit.state.doc.toString()).toBe(edited)
    expect(statusText("fileName")).toBe("about.md")
    expect(document.documentElement).not.toHaveClass(savedEditsPendingClass)
  })

  it("keeps unwritten edits to the visit", () => {
    const { unmount } = render(<ProfilePage />)
    const firstVisit = mountEditor()
    const original = firstVisit.state.doc.toString()

    pressKey(firstVisit, "x")
    firstVisit.destroy()
    unmount()

    render(<ProfilePage />)
    view = mountEditor()

    expect(view.state.doc.toString()).toBe(original)
  })

  it("asks the visitor to close the tab to quit", () => {
    render(<ProfilePage />)
    const editor = mountEditor()
    view = editor

    expect(runExCommand(editor, "q")).toBe(quitMessage)

    pressKey(editor, "x")

    expect(runExCommand(editor, "q")).toBe(quitMessage)
    expect(runExCommand(editor, "q!")).toBe(quitMessage)
  })

  it("opens a link on a primary click with the platform modifier", () => {
    render(<ProfilePage />)
    const editor = mountEditor()
    view = editor

    const linkPosition = editor.state.doc.toString().indexOf("[GitHub]") + 2
    // jsdom has no layout, so point every click at the GitHub link label.
    vi.spyOn(editor, "posAtCoords").mockReturnValue(linkPosition)
    vi.spyOn(editor, "posAndSideAtCoords").mockReturnValue({
      assoc: 1,
      pos: linkPosition
    })
    const openWindow = vi.spyOn(window, "open").mockReturnValue(null)

    const click = (options: MouseEventInit) =>
      editor.contentDOM.dispatchEvent(
        new MouseEvent("mousedown", {
          bubbles: true,
          button: 0,
          cancelable: true,
          ...options
        })
      )

    click({})
    // jsdom is not an Apple platform, so Ctrl is the link modifier and Cmd
    // (the Meta key) is not; secondary buttons never follow links.
    click({ metaKey: true })
    click({ button: 2, ctrlKey: true })
    expect(openWindow).not.toHaveBeenCalled()

    click({ ctrlKey: true })
    expect(openWindow).toHaveBeenCalledOnce()
    expect(openWindow).toHaveBeenCalledWith(
      "https://github.com/paulrdrs",
      "_blank",
      "noopener"
    )
  })

  it("reports vim's cursor, not the selection edge, in visual modes", () => {
    render(<ProfilePage />)
    view = mountEditor()

    pressKey(view, "v")
    expect(statusText("position")).toBe("1:1")

    pressKey(view, "Escape")
    pressKey(view, "V")
    expect(statusText("position")).toBe("1:1")
  })

  it("keeps the cursor out of the hidden portrait markdown", () => {
    render(<ProfilePage />)
    view = mountEditor()

    for (const key of ["1", "0", "G", "5", "l"]) {
      pressKey(view, key)
    }

    expect(statusText("position")).toBe("10:1")
  })
})
