# Deployment

The site runs as the Cloudflare Worker `paulrdrs` (see `wrangler.jsonc`).
Cloudflare serves the prerendered page and its assets from `dist/client`; the
Worker only answers requests without a static file, such as unknown paths,
which get the 404 page.

The Worker has no bindings, secrets, or environment variables.

## Workers Builds

Workers Builds deploys from GitHub. Settings in the Cloudflare dashboard:

- Build command: `pnpm run build`
- Deploy command: `pnpm exec wrangler deploy`

Versions on the build image:

- Node.js comes from `.nvmrc`. It matches the build image's preinstalled
  default, so builds skip a Node download; update it when Cloudflare moves the
  default.
- pnpm comes from `packageManager` in `package.json` through Corepack. The
  version in `pnpm-lock.yaml` does not pin it.

`@cloudflare/vite-plugin` writes the deploy configuration to
`dist/server/wrangler.json` during the build, and `wrangler deploy` reads it
from there. Check a build locally without uploading:

```sh
pnpm build
pnpm exec wrangler deploy --dry-run
```

## Domain

`paulrdrs.com` is managed in Cloudflare. Attach it to the Worker as a custom
domain in the dashboard (Workers & Pages → `paulrdrs` → Settings → Domains &
Routes).

## Compatibility

`compatibility_date` in `wrangler.jsonc` enables Node.js compatibility by
default, which the server bundle needs.
