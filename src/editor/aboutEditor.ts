import { defaultKeymap, history, historyKeymap } from "@codemirror/commands"
import { commonmarkLanguage } from "@codemirror/lang-markdown"
import { yamlFrontmatter } from "@codemirror/lang-yaml"
import {
  HighlightStyle,
  Language,
  syntaxHighlighting,
  syntaxTree
} from "@codemirror/language"
import {
  EditorSelection,
  EditorState,
  type Extension,
  Facet,
  RangeSetBuilder,
  StateEffect,
  StateField
} from "@codemirror/state"
import {
  Decoration,
  type DecorationSet,
  drawSelection,
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
  panels,
  ViewPlugin,
  type ViewUpdate,
  WidgetType
} from "@codemirror/view"
import { styleTags, Tag, tags } from "@lezer/highlight"
import { MarkdownParser } from "@lezer/markdown"
import { type CodeMirrorV, getCM, Vim, vim } from "@replit/codemirror-vim"
import { aboutFileName, portraitMarkdown } from "../about/aboutDocument"
import type { EditorMode, EditorStatus } from "./editorStatus"

export type EditorPortrait = {
  alt: string
  darkSrc: string
  height: number
  lightSrc: string
  width: number
}

type AboutEditorOptions = {
  document: string
  onStatusChange: (status: EditorStatus) => void
  onWrite: (contents: string) => void
  panelContainer: HTMLElement
  parent: HTMLElement
  portrait: EditorPortrait
}

// Where :w sends the document. The ex command is defined once for every
// editor, so each editor's handler travels in its state.
const writeHandlers = Facet.define<(contents: string) => void>()

// The document as of the last :w, so the status line can show "[+]" for
// changes since.
const markWritten = StateEffect.define<string>()

const writtenDocument = StateField.define<string>({
  create: (state) => state.doc.toString(),
  update: (written, transaction) => {
    for (const effect of transaction.effects) {
      if (effect.is(markWritten)) {
        return effect.value
      }
    }

    return written
  }
})

const isModified = (view: EditorView) =>
  view.state.doc.toString() !== view.state.field(writtenDocument)

// Markdown tags heading marks like list and link marks; give "#" its own tag
// so it can be orange, as in gruvbox's markdown syntax colors.
const headerMark = Tag.define()

// Built from the CommonMark parser rather than with markdown(), which always
// adds HTML support and, with it, HTML, CSS, and JavaScript parsers.
const createMarkdownLanguage = () => {
  const { parser } = commonmarkLanguage

  if (!(parser instanceof MarkdownParser)) {
    throw new Error("Expected the CommonMark parser from lang-markdown")
  }

  return new Language(
    commonmarkLanguage.data,
    parser.configure({ props: [styleTags({ HeaderMark: headerMark })] }),
    [],
    "markdown"
  )
}

export const markdownLanguage = createMarkdownLanguage()

// Order matters: marks nested inside headings and links come later so their
// colors win over the enclosing heading or link color.
const gruvboxHighlightStyle = HighlightStyle.define([
  { tag: tags.heading, color: "var(--color-green)", fontWeight: "700" },
  { tag: tags.link, color: "var(--color-aqua)" },
  { tag: tags.propertyName, color: "var(--color-blue)" },
  { tag: tags.emphasis, fontStyle: "italic" },
  { tag: tags.strong, fontWeight: "700" },
  { tag: tags.monospace, color: "var(--color-yellow)" },
  { tag: tags.quote, color: "var(--color-gray)", fontStyle: "italic" },
  {
    tag: [
      tags.processingInstruction,
      tags.meta,
      tags.separator,
      tags.contentSeparator
    ],
    color: "var(--color-gray)"
  },
  { tag: headerMark, color: "var(--color-orange)" },
  { tag: tags.url, color: "var(--color-purple)" }
])

const gruvboxTheme = EditorView.theme({
  "&": {
    backgroundColor: "transparent",
    color: "var(--color-fg)",
    fontSize: "inherit"
  },
  "&.cm-focused": { outline: "none" },
  ".cm-scroller": {
    fontFamily: "inherit",
    lineHeight: "inherit",
    overflow: "visible"
  },
  ".cm-content": {
    caretColor: "var(--color-fg)",
    maxWidth: "calc(72ch + 1rem)",
    padding: "0",
    paddingRight: "1rem"
  },
  ".cm-line": { padding: "0" },
  ".cm-gutters": {
    backgroundColor: "transparent",
    border: "none",
    color: "var(--color-bg4)"
  },
  ".cm-lineNumbers .cm-gutterElement": {
    minWidth: "5ch",
    padding: "0 0.5rem 0 0"
  },
  ".cm-activeLine": { backgroundColor: "var(--color-bg1)" },
  ".cm-activeLineGutter": {
    backgroundColor: "var(--color-bg1)",
    color: "var(--color-yellow)",
    fontWeight: "700"
  },
  ".cm-link-url": { cursor: "pointer" },
  ".cm-link-url:hover": {
    textDecoration: "underline",
    textUnderlineOffset: "4px"
  },
  // The command line sits in the page's status area, so it takes the page's
  // colors rather than CodeMirror's default light gray panel.
  ".cm-panels": {
    backgroundColor: "transparent",
    color: "inherit"
  },
  ".cm-panels-bottom": { borderTop: "none" },
  ".cm-fat-cursor": {
    background: "var(--color-fg) !important",
    color: "var(--color-bg) !important",
    outline: "none !important"
  },
  // Unfocused, vim's block cursor turns hollow. The outline is drawn inside
  // the cursor box, because at the start of a line the line-number gutter
  // would cover an outline drawn outside it.
  "&:not(.cm-focused) .cm-fat-cursor": {
    background: "none !important",
    outline: "1px solid var(--color-fg) !important",
    outlineOffset: "-1px"
  },
  ".cm-cursor": { borderLeftColor: "var(--color-fg)" },
  ".cm-selectionBackground, &.cm-focused .cm-selectionBackground": {
    backgroundColor: "var(--color-bg2) !important"
  }
})

class PortraitWidget extends WidgetType {
  constructor(private readonly portrait: EditorPortrait) {
    super()
  }

  override eq() {
    return true
  }

  override toDOM() {
    const picture = document.createElement("picture")
    // Inline so CodeMirror's widget buffers share its line instead of adding their own.
    picture.className = "inline-block py-1 align-top"

    const darkSource = document.createElement("source")
    darkSource.media = "(prefers-color-scheme: dark)"
    darkSource.srcset = this.portrait.darkSrc

    const image = document.createElement("img")
    image.alt = this.portrait.alt
    image.className = "pixelated"
    image.height = this.portrait.height
    image.width = this.portrait.width

    // The image joins the picture before it gets a src: a src set on an image
    // outside a picture starts loading at once, so dark mode would download
    // the light portrait as well as the dark one.
    picture.append(darkSource, image)
    image.src = this.portrait.lightSrc
    return picture
  }
}

// Shows the portrait in place of its markdown line until that line is edited.
const portraitPlugin = (portrait: EditorPortrait) =>
  ViewPlugin.fromClass(
    class {
      decorations: DecorationSet

      constructor(view: EditorView) {
        this.decorations = this.build(view)
      }

      update(update: ViewUpdate) {
        if (update.docChanged || update.viewportChanged) {
          this.decorations = this.build(update.view)
        }
      }

      build(view: EditorView) {
        const builder = new RangeSetBuilder<Decoration>()
        const widget = Decoration.replace({
          widget: new PortraitWidget(portrait)
        })

        for (
          let lineNumber = 1;
          lineNumber <= view.state.doc.lines;
          lineNumber++
        ) {
          const line = view.state.doc.line(lineNumber)
          if (line.text === portraitMarkdown) {
            builder.add(line.from, line.to, widget)
          }
        }

        return builder.finish()
      }
    },
    {
      decorations: (plugin) => plugin.decorations,
      provide: (plugin) =>
        EditorView.atomicRanges.of(
          (view) => view.plugin(plugin)?.decorations ?? Decoration.none
        )
    }
  )

// Vim moves the cursor by setting the selection directly, which skips the
// atomic range above, so a cursor that lands inside the hidden markdown is
// moved back to the start of the portrait line.
const portraitCursorFilter = EditorState.transactionFilter.of((transaction) => {
  if (transaction.selection === undefined) {
    return transaction
  }

  const document = transaction.newDoc
  let clamped = false
  const ranges = transaction.selection.ranges.map((range) => {
    const line = document.lineAt(range.head)

    if (
      !range.empty ||
      line.text !== portraitMarkdown ||
      range.head === line.from
    ) {
      return range
    }

    clamped = true
    return EditorSelection.cursor(line.from)
  })

  if (!clamped) {
    return transaction
  }

  return [
    transaction,
    {
      selection: EditorSelection.create(
        ranges,
        transaction.selection.mainIndex
      ),
      sequential: true
    }
  ]
})

export const findLinkUrl = (state: EditorState, position: number) => {
  for (
    let node = syntaxTree(state).resolveInner(position, 1).node;
    node.parent !== null;
    node = node.parent
  ) {
    if (node.name !== "Link") {
      continue
    }

    const url = node.getChild("URL")
    const href = url ? state.sliceDoc(url.from, url.to) : ""

    return isWebUrl(href) ? href : null
  }

  return null
}

const linkUrlClass = "cm-link-url"
const linkUrlMark = Decoration.mark({ class: linkUrlClass })

const isWebUrl = (url: string) => /^https?:\/\//.test(url)

// Marks the URL of every markdown link so it looks and acts like a link.
const linkUrlPlugin = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet

    constructor(view: EditorView) {
      this.decorations = this.build(view)
    }

    update(update: ViewUpdate) {
      const treeChanged =
        syntaxTree(update.startState) !== syntaxTree(update.state)

      if (update.docChanged || update.viewportChanged || treeChanged) {
        this.decorations = this.build(update.view)
      }
    }

    build(view: EditorView) {
      const builder = new RangeSetBuilder<Decoration>()

      for (const visibleRange of view.visibleRanges) {
        syntaxTree(view.state).iterate({
          ...visibleRange,
          enter: (node) => {
            const isLinkUrl =
              node.name === "URL" && node.node.parent?.name === "Link"

            if (
              isLinkUrl &&
              isWebUrl(view.state.sliceDoc(node.from, node.to))
            ) {
              builder.add(node.from, node.to, linkUrlMark)
            }
          }
        })
      }

      return builder.finish()
    }
  },
  { decorations: (plugin) => plugin.decorations }
)

// Cmd on Apple platforms and Ctrl elsewhere, as in code editors. On a Mac,
// Ctrl+click is the secondary click, so it must not follow links.
const isApplePlatform = () => /Mac|iPhone|iPad/.test(navigator.userAgent)

const isOnLinkUrl = (event: MouseEvent) =>
  event.target instanceof Element &&
  event.target.closest(`.${linkUrlClass}`) !== null

// A plain click on a URL follows it; anywhere on a link, the platform's
// modifier does too.
const followsLink = (event: MouseEvent) =>
  event.button === 0 &&
  (isOnLinkUrl(event) || (isApplePlatform() ? event.metaKey : event.ctrlKey))

const openLinkAt = (view: EditorView, position: number | null) => {
  const href = position === null ? null : findLinkUrl(view.state, position)

  if (href === null) {
    return false
  }

  window.open(href, "_blank", "noopener")
  return true
}

// Any other click places the cursor, as in any editor.
const linkClickHandler = EditorView.domEventHandlers({
  mousedown(event, view) {
    if (!followsLink(event)) {
      return false
    }

    const position = view.posAtCoords({ x: event.clientX, y: event.clientY })
    const opened = openLinkAt(view, position)

    if (opened) {
      event.preventDefault()
    }

    return opened
  }
})

// gx opens the link under the cursor, as in vim, so links work without a
// mouse too.
Vim.defineAction("openLinkUnderCursor", (codeMirror) => {
  const view: unknown = codeMirror.cm6

  if (view instanceof EditorView) {
    openLinkAt(view, view.state.selection.main.head)
  }
})
Vim.mapCommand("gx", "action", "openLinkUnderCursor", {}, { context: "normal" })

const showMessage = (codeMirror: CodeMirrorV, message: string) => {
  const element = document.createElement("span")
  element.textContent = message
  codeMirror.openNotification(element, { bottom: true, duration: 5000 })
}

export const quitMessage = "Close the tab to quit."

// Ex commands play along rather than fail: :w writes, answers the way vim
// does, and clears "[+]".
const writeFile = (codeMirror: CodeMirrorV) => {
  const view: unknown = codeMirror.cm6

  if (!(view instanceof EditorView)) {
    return
  }

  const contents = view.state.doc.toString()
  const bytes = new TextEncoder().encode(contents).length

  for (const handleWrite of view.state.facet(writeHandlers)) {
    handleWrite(contents)
  }
  view.dispatch({ effects: markWritten.of(contents) })
  showMessage(
    codeMirror,
    `"${aboutFileName}" ${view.state.doc.lines}L, ${bytes}B written`
  )
}

const quit = (codeMirror: CodeMirrorV) => showMessage(codeMirror, quitMessage)

Vim.defineEx("write", "w", writeFile)
Vim.defineEx("wq", "wq", writeFile)
Vim.defineEx("xit", "x", writeFile)
Vim.defineEx("quit", "q", quit)

// The vim plugin types its event payloads loosely, so check the shape here.
const readModeChange = (event: unknown) => {
  if (
    typeof event !== "object" ||
    event === null ||
    !("mode" in event) ||
    typeof event.mode !== "string"
  ) {
    return null
  }

  const subMode =
    "subMode" in event && typeof event.subMode === "string"
      ? event.subMode
      : undefined

  return { mode: event.mode, subMode }
}

const toEditorMode = (
  mode: string,
  subMode: string | undefined
): EditorMode => {
  if (mode === "insert" || mode === "replace") {
    return mode
  }

  if (mode !== "visual") {
    return "normal"
  }

  if (subMode === "linewise") {
    return "visual line"
  }

  return subMode === "blockwise" ? "visual block" : "visual"
}

// In visual modes the selection also covers the character under vim's cursor
// (or the whole line), so report the cursor vim keeps instead.
const cursorPosition = (view: EditorView) => {
  const codeMirror = getCM(view)
  const vimState = codeMirror?.state.vim

  if (codeMirror && vimState?.visualMode) {
    return codeMirror.indexFromPos(vimState.sel.head)
  }

  return view.state.selection.main.head
}

// The insert-mode cursor blinks like vim's, unless the visitor asked for less
// motion, matching the static page's cursor.
const cursorBlinkRate = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? 0 : 1200

export const createAboutEditor = ({
  document: initialDocument,
  onStatusChange,
  onWrite,
  panelContainer,
  parent,
  portrait
}: AboutEditorOptions) => {
  let mode: EditorMode = "normal"

  const reportStatus = (view: EditorView) => {
    const head = cursorPosition(view)
    const line = view.state.doc.lineAt(head)

    onStatusChange({
      column: head - line.from + 1,
      line: line.number,
      mode,
      modified: isModified(view)
    })
  }

  const extensions: Extension[] = [
    vim(),
    lineNumbers(),
    highlightActiveLine(),
    highlightActiveLineGutter(),
    drawSelection({ cursorBlinkRate: cursorBlinkRate() }),
    history(),
    keymap.of([...defaultKeymap, ...historyKeymap]),
    EditorView.lineWrapping,
    yamlFrontmatter({ content: markdownLanguage }),
    syntaxHighlighting(gruvboxHighlightStyle),
    gruvboxTheme,
    panels({ bottomContainer: panelContainer }),
    portraitPlugin(portrait),
    portraitCursorFilter,
    linkUrlPlugin,
    linkClickHandler,
    EditorView.contentAttributes.of({ "aria-label": "about.md" }),
    writtenDocument,
    writeHandlers.of(onWrite),
    EditorView.updateListener.of((update) => {
      const written = update.transactions.some((transaction) =>
        transaction.effects.some((effect) => effect.is(markWritten))
      )

      if (update.docChanged || update.selectionSet || written) {
        reportStatus(update.view)
      }
    })
  ]

  const view = new EditorView({
    parent,
    state: EditorState.create({ doc: initialDocument, extensions })
  })

  getCM(view)?.on("vim-mode-change", (event: unknown) => {
    const modeChange = readModeChange(event)

    if (modeChange === null) {
      return
    }

    mode = toEditorMode(modeChange.mode, modeChange.subMode)
    reportStatus(view)
  })

  return view
}
