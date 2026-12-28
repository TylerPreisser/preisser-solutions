# Preisser Solutions (`preissersolutions.com`)

## Stack & Runtime
- **Static SSG:** Astro 5 (`output: "static"`, `build.format: "file"`, `trailingSlash: "never"`).
- **Interactive islands:** React 19 (`@astrojs/react`) only on interactive sections/pages; purely informational pages ship `0 KB` UI framework JS.
- **Styling:** Layered native CSS (`@layer reset, tokens, base, chrome, components, pages;`), zero `!important`, zero Tailwind, self-hosted OFL variable `.woff2` fonts in `public/fonts/`.
- **Edge runtime:** Unified stateless Cloudflare Worker (`worker/index.ts`) with Cloudflare Workers Static Assets (`wrangler.jsonc`, `workers_dev: false`, unpinned global edge because there is no D1).

## Commands
- `npm run dev` : Astro local dev server.
- Typecheck (`src/` and `worker/`) runs in the cloud only: `_workspace/tools/ci-local/run.sh --typecheck . --repo preisser-solutions <pushed-sha>`.
- `npm run build` : offline static build to `dist/` (zero Google Fonts network calls).
- `npm run preview` : local `wrangler dev` serving `dist/` + `worker/index.ts` (uses gitignored `.dev.vars`).

- `npm run regression` : replays captured requests against the built Worker (run in a clean worktree: it reads `.dev.vars`).
- `scripts/ci-steps.sh` : the ci-local gate. `scripts/deploy-from-clean-checkout.sh` : the only way to production, through `_workspace/tools/deploy.sh`.

## Hard Invariants
1. **Verbatim owner copy:** Never edit the hero 3-pillar tagline (`Business Software. Business Automation. AI Integration.`), `siteConfig.mission` (its layout: `DECISIONS/0002-*`), How We Work copy, homepage CTA copy, or `/contact` monthly-service pricing FAQ.
2. **Zero em dashes (`\u2014`):** Never emit em dashes in HTML, `llms*.txt`, `robots.txt`, `feed.xml`, or `/mcp` responses. Use commas or colons.
3. **Zero public pricing & strict client privacy:** No dollar rate cards or `priceRange` in copy/JSON-LD (invented currency only inside labeled demo stages and `/roi-calculator`). Never reveal anonymized clients (`alliant-mgu-insurance`, `chicago-bus-operator`) or unshipped `C3 Studio`.
4. **Cloudflare static-asset physics:** Never set `run_worker_first: true` or negative `!/...` patterns with immutable `_headers`. Keep `not_found_handling: "none"` so missing hashed assets and unknown HTML routes return `404` with `Cache-Control: no-store`. Preserve `! Cache-Control` detach lines in `public/_headers`.
5. **Module boundaries:** `worker/*` imports only `src/data/{redirects,site-config}.ts` (zero React, Astro, DOM, or Node `fs`). `src/types/*` imports nothing. Keep `public/` strictly runtime assets (no `.words.json` or test files).
6. **Secrets & telemetry:** Never commit `.dev.vars` or real keys. Load `mc.js` only from `https://marcommand.preissersolutions.com/mc.js` (never `*.workers.dev`).

## Docs & Decisions
- Architecture map: `docs/architecture.md`
- Decisions: `DECISIONS/0001-architecture.md`
- Security baseline: `SECURITY.md`
