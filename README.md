# Preisser Solutions (`preissersolutions.com`)

Static marketing site and stateless Cloudflare Worker for Preisser Solutions, built with Astro 5, React 19 islands, layered CSS, self-hosted variable `.woff2` fonts, and Cloudflare Workers with Static Assets.

## Requirements

- Node.js `>= 22.18`
- npm `>= 10`

## Local Development

```bash
npm install
cp .dev.vars.example .dev.vars
npm run dev
```

## Build, Typecheck & Edge Preview

```bash
npm run typecheck
npm run build
npm run preview
```

`npm run preview` runs `wrangler dev`, serving `./dist` through Cloudflare's Static Assets layer and `worker/index.ts` (including `/robots.txt`, `/mcp`, `/api/contact`, host and legacy redirects, `Accept: text/markdown`, and `Cache-Control: no-store` on all `404` responses).

## Local Environment Variables

Never commit real credentials. Copy `.dev.vars.example` to `.dev.vars` (gitignored) for local `wrangler dev`:

- `RESEND_API_KEY`: safe dummy value locally; real key is bound in Cloudflare via `secrets.py push-worker`
- `CONTACT_FROM`: sender header for `/api/contact`
- `CONTACT_TO`: destination inbox for `/api/contact`

## Deploy

```bash
_workspace/tools/ci-local/run.sh --detach --repo <repo> --status <sha>   # the gate
_workspace/tools/deploy.sh <repo> <sha>                                  # Worker preisser-solutions-site
```

The site ran on Next.js and Cloudflare Pages until 2026-12-27. That code, its tests and its decision records (ADR-0001 to
ADR-0037) are in this repo's history at `f95a1ba`.

## Architecture

See [docs/architecture.md](docs/architecture.md) and [DECISIONS/0001-architecture.md](DECISIONS/0001-architecture.md).
