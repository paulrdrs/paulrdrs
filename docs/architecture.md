# Architecture

paulrdrs.com is a single "about me" page. It looks like a vim buffer named
`about.md`, in the gruvbox palette. On desktop the buffer is a real editor with
vim keys; edits stay in the visitor's browser, and those written with `:w`
come back on their next visit.

## Stack

- [TanStack Start](https://tanstack.com/start) on Vite, with React 19. React
  only renders HTML at build time.
- Tailwind CSS 4 for styling, with theme tokens in `src/styles.css`.
- CodeMirror 6 and `@replit/codemirror-vim` for the desktop editor.
- Cloudflare Workers through `@cloudflare/vite-plugin`. See
  [Deployment](./deployment.md).

## One Source Of Content

`src/profile.ts` holds every fact, paragraph, and link. Everything else derives
from it:

- `src/about/aboutDocument.ts` turns the profile into the `about.md` text:
  front matter, heading, portrait line, paragraphs, and links.
- `src/components/StaticBuffer.tsx` renders the same lines as semantic HTML: a
  definition list, headings, paragraphs, and a links `nav`. A test checks that
  it shows the document line for line, so line numbers match the editor.
- The desktop editor starts from the document text.
- `README.md` is generated from the document for the GitHub profile, without
  the name and portrait, which the profile already shows. See
  [Development](./development.md).

## Rendering

The build prerenders `/` to static HTML (`prerender: { enabled: true }` in
`vite.config.ts`). The browser never hydrates React:

- `src/client.ts` replaces TanStack Start's default client entry. It loads the
  editor only when the page has the static buffer and the device matches
  `(pointer: fine) and (min-width: 768px)`. Phones and tablets run nothing
  else.
- `src/editor/mountEditor.ts` finds the prerendered elements by the ids in
  `src/editor/pageElements.ts`, creates the editor, and updates the status
  line DOM directly.
- Unknown paths render `src/components/NotFoundPage.tsx` with a 404 status.
  It has no buffer, so it never loads the editor.

The status line (`src/components/StatusLine.tsx`) is rendered once with the
initial status. Its labels and colors come from `src/editor/editorStatus.ts`,
which the editor also uses to update it.

## Desktop Editor

`src/editor/aboutEditor.ts` configures CodeMirror:

- Vim keys, line numbers, the active line, history, and line wrapping.
- Markdown with YAML front matter, highlighted with gruvbox colors.
- The portrait line shows the dithered image until that line is edited. The
  cursor cannot rest inside the hidden markdown.
- Ex commands play along: `:w`, `:wq`, and `:x` report the file written, as
  vim does, and clear `[+]`. `:q` asks the visitor to close the tab.
- Written edits go to the visitor's `localStorage` (`src/editor/savedEdits.ts`)
  and load on their next visit, so the page looks edited to them alone. They
  are stored with the document they changed and dropped once the real page
  changes. Unwritten edits last only for the visit. Phones and screen readers
  always get the real page.
- So a visitor with saved edits never glimpses the real page, an inline
  `<head>` script (`src/editor/savedEditsGate.ts`) hides the static buffer,
  keeping its space, until the editor mounts, or for at most five seconds if
  it never does.
- A plain click on a link URL opens it. Anywhere on a link, Cmd+click on Apple
  platforms or Ctrl+click elsewhere opens it too, and so does `gx` in normal
  mode. Other clicks place the cursor.
- Messages and the `:` prompt appear in the command line under the status
  line. The command line is empty, and takes no space, otherwise.
- A hint in the status line explains `i` and `Esc` until the first key press.

When the editor mounts, the static buffer stays in the accessibility tree with
`sr-only`, and its links leave the Tab order, so screen readers keep the page's
headings and links.

## Presentation

- Gruvbox light and dark palettes follow the visitor's operating-system
  preference. Use the theme tokens (`bg`, `fg`, `aqua`, and so on) rather than
  raw colors.
- The font is JetBrains Mono, self-hosted through `@fontsource-variable`.
- The static buffer and the editor share one geometry: a `5ch` gutter that
  includes `0.5rem` of padding, and up to `72ch` of text plus `1rem` of right
  padding. Change both together, or the text shifts when the editor loads.
- The buffer sits on the left, as in a terminal, and the status line spans the
  full width.
- Animations respect `prefers-reduced-motion`.

### Spacing Scale

Padding, margin, and gap utilities use only Tailwind spacing values `1`, `2`,
`4`, `8`, `12`, or `16`. The CodeMirror theme is CSS in TypeScript; it uses the
matching `rem` values (`0.5rem` for `2`, `1rem` for `4`).
