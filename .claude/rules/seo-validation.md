---
paths:
  - src/app/**
  - src/lib/seo/**
  - src/data/locations/**
  - public/llms.txt
  - public/llms-full.txt
  - public/robots.txt
  - public/ai.txt
  - scripts/validate-seo.mjs
  - scripts/generate-sitemap.mjs
---

# SEO / AI-discoverability validation

`scripts/validate-seo.mjs` (run by the `validate-seo` step in `scripts/ci-steps.sh`) enforces the AI-native SEO checks and exits non-zero on any failure. Against the built `out/`, it checks:

- AI-discoverability root files exist in `public/` and are non-trivial: `llms.txt`, `llms-full.txt`, `robots.txt`, `ai.txt` (each >100 chars; note live `/robots.txt` is generated at the edge by `functions/_middleware.ts`).
- The sitemap contains every required route (`/`, `/about`, `/contact`, `/case-studies`, ...).
- Every page has title, meta description length, canonical URL, an `h1`, JSON-LD, zero em dashes (ADR-0009), and an internal `/contact` link.

Use `src/lib/seo/metadata.ts`, `schema.ts`, and `site.ts` for page metadata and structured data instead of hand-rolling `<head>` tags per page so pages pass the validator without bespoke per-page logic.

New routes under `src/app/` and new entries in `src/data/locations/` must pass `validate-seo` in the cloud `ci-local` gate (`_workspace/tools/ci-local/run.sh --detach --repo "$REPO" --status <sha>`) before merge — never run full test or typecheck suites on the PC.
