# Development

Use the Node.js version in `.nvmrc` and the pnpm version in `package.json`'s
`packageManager` field (Corepack picks it up).

```sh
pnpm install
pnpm dev        # http://localhost:3000
```

## Commands

| Command           | What it does                                           |
| ----------------- | ------------------------------------------------------ |
| `pnpm dev`        | Vite dev server on port 3000.                          |
| `pnpm build`      | Production build into `dist/`, prerendering `/`.       |
| `pnpm preview`    | Serves the production build locally. Rebuild first.    |
| `pnpm lint`       | Biome lint and format check. `pnpm fix` applies fixes. |
| `pnpm typecheck`  | TypeScript, no emit.                                   |
| `pnpm test`       | Vitest with jsdom.                                     |
| `pnpm readme`     | Regenerates `README.md` from the profile.              |
| `pnpm cf-typegen` | Generates Worker types from `wrangler.jsonc`.          |

The pre-commit hook runs lint, typecheck, and tests. Commit messages follow
Conventional Commits, checked by commitlint.

## Changing The Profile

Edit `src/profile.ts`, then run `pnpm readme`. The README test fails while
`README.md` differs from the site, so the GitHub profile cannot drift.

`README.md` is excluded from Biome: Biome's Markdown formatter reads the front
matter's `---` as a horizontal rule.

## Tests

Tests sit next to the code they cover. jsdom has no layout, so editor tests
avoid motions that measure text (such as `j` and `k`) and stub
`posAtCoords` for mouse events. `src/test/setup.ts` gives text ranges empty
measurements for CodeMirror's own mouse handling.

## Portrait Images

`public/` holds three portraits:

- `portrait-light.png` and `portrait-dark.png`: 200×200 one-bit Atkinson
  dithers on a transparent background, with ink `#3c3836` (light) and
  `#ebdbb2` (dark). The page and the README pick one by color scheme.
- `portrait.jpg`: the photo used for `og:image`.

The dithers are generated outside the repository. Keep their size, ink
colors, and transparent background if you replace them.

## Favicon

The favicon is the `~` vim shows on empty lines, drawn on a 16×16 pixel grid
in gruvbox orange (`#d65d0e`) on a transparent background. That orange reads
on both light and dark tab bars; Safari puts a white backing behind favicons it
finds too dark for its tab bar. `public/` holds it three ways:

- `favicon.svg`: the grid as paths, for browsers that take SVG icons.
- `favicon.ico`: 16, 32, and 48 pixel PNGs, for the rest and for
  `/favicon.ico` requests.
- `apple-touch-icon.png`: 180×180 on an opaque `#282828` square with a margin,
  since iOS shows transparency as black and rounds the corners itself.

Like the portraits, they are generated outside the repository. Keep the three
in step and on the pixel grid if you change the design.
