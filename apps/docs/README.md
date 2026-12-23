# WooStack docs site

Astro and Fumadocs, served as static files by a Cloudflare Worker named `woostack`. Commands are in
[CONTRIBUTING.md](../../CONTRIBUTING.md).

## Check the built Worker

`pnpm build` fails on a dead internal link or anchor. After it, run `npx wrangler dev` from the root and
open `/docs/skills`, `/docs/skills.md`, `/llms.txt` and search. `npx wrangler deploy --dry-run` checks the
packaging without publishing.

## Cloudflare settings

Workers Builds publishes the site. These are the owner's settings under **Settings > Builds**:

| Setting | Value |
| --- | --- |
| Root directory | `/` (repository root) |
| Build command | `pnpm run build` |
| Production deploy command | `npx wrangler deploy` |
| Previews Base preview command | `npx wrangler preview` |
| Build variable | `NODE_VERSION=24.22.1` |

Don't limit build watch paths to `apps/docs`: pages also come from `skills/`. Wrangler is pinned in the
root [package.json](../../package.json) so these commands use a known version, and
`scripts/prepare-worker.mjs` lets them run from the root.

The site needs no secrets, storage or databases. Custom domains, TLS and rollbacks are managed in the
Cloudflare dashboard.

## Social image address

Social images need a full address, fixed at build time. It is the production site by default. For another
deployment, set `DOCS_SITE_ORIGIN` to its HTTPS origin when building:

```bash
DOCS_SITE_ORIGIN=https://docs.example.com pnpm build
```
