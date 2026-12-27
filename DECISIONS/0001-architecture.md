# ADR-0001: Astro 5 Static Output + React 19 Islands + Cloudflare Workers Static Assets

Status: Accepted (2026-12-27, Ground-Up Rebuild Architecture) | Owner: Tyler Preisser
Supersedes / Superseded by: None

## Context
- `preissersolutions.com` serves 235 static marketing, SEO, location, product, and case-study HTML routes, ~4.8 MiB of static visual assets and fonts, 171 permanent redirects, static AI/agent discovery manifests, and 3 small edge endpoints (`/robots.txt`, `/mcp`, `/api/contact`), with zero databases (`0` D1, `0` KV, `0` R2, `0` DO).
- The prior Next.js 15 + Cloudflare Pages implementation shipped framework JS to 229 purely static routes, coupled build reliability to Google Fonts network fetches, mixed Tailwind v4 with 7,000+ unlayered CSS lines, and split edge logic across Pages Functions.

## Decision
1. **Static Site Generator:** Use Astro 5 with `output: "static"`, `build.format: "file"`, and `trailingSlash: "never"` so purely informational routes ship `0 KB` UI framework JS and `404.html` emits cleanly without `noindex`.
2. **Interactive Islands:** Mount React 19 (`@astrojs/react`) strictly on interactive islands (homepage pillars/showcase, `/contact`, `/roi-calculator`, and the 3 Proof Stage case studies). Keep GSAP lazy-loaded only where needed.
3. **Self-Hosted Fonts & Layered CSS:** Ship OFL variable `.woff2` fonts in `public/fonts/` so builds are 100% offline. Structure CSS in `@layer reset, tokens, base, chrome, components, pages;` with zero `!important`.
4. **Unified Edge Worker:** Consolidate edge routing, `/robots.txt`, `/mcp`, `/api/contact`, host/legacy redirects, `Accept: text/markdown`, and `404` `no-store` handling into `worker/index.ts` on Cloudflare Workers with Static Assets (`not_found_handling: "none"`, pure positive `run_worker_first` list, `workers_dev: false`, unpinned global edge).
5. **Single Source of Truth:** Maintain canonical redirects in `src/data/redirects.ts` and site/brand/mission copy in `src/data/site-config.ts`, consumed by both Astro builds and `worker/*`.

## Consequences
- Worker bundle stays tiny (`< 40 KiB` gzipped) with zero React/Astro/DOM/Node `fs` imports.
- Static assets (`/_astro/*`, `/fonts/*`, `/images/*`, `/.well-known/*`, `/llms*.txt`) bypass the Worker on cache hit (zero Worker invocations) and fall through on miss so every `status >= 400` returns `Cache-Control: no-store`.
- Builds never depend on Google Fonts availability.

## Revisit criteria
- Introduction of a D1 database or server-rendered per-user sessions (which would require explicit `placement: { region: "aws:us-east-1" }` per `cloudflare-hyper-efficiency`).
