# Preisser Solutions — Operating Guide

**What:** Marketing and lead-gen site for `preissersolutions.com` — Next.js 15 App Router, React 19, TypeScript, Tailwind v4, static export (`out/`) deployed to Cloudflare Pages (`preisser-solutions`). Repo `TylerPreisser/preisser-solutions`, branch `main`, Node >=22.18. Domains: `preissersolutions.com`, `www.preissersolutions.com`, `preisser-solutions.pages.dev`.

**Why:** Cloudflare Pages is **not Git-connected**; a GitHub push alone never deploys production.

## Workspace and worktrees
- Canonical checkout (Mac and WSL PC): `~/Desktop/Preisser Solutions/Preisser Solutions Website/Website - Current`.
- Use git worktrees for isolated work or builds; bootstrap any fresh worktree in seconds with:
  ```bash
  bash scripts/worktree-init.sh
  ```

## Gate and tests (cloud only — never run tests or tsc on the PC)
Push your branch first. `REPO` is the canonical checkout path above; `CI` is `"$HOME/Desktop/Preisser Solutions/_workspace/tools/ci-local/run.sh"`.

- Pre-merge static guard (seconds, runs no tests): `python3 -B scripts/test_guard.py .`
- Cloud typecheck: `"$CI" --typecheck . --repo "$REPO" <pushed sha>`
- Cloud gate (once, background, on the merge tip): `"$CI" --detach --repo "$REPO" --status <sha>`
- Gate steps live in `scripts/ci-steps.sh`; `docs/gate.md` documents the four test kinds, guards, size cap, and regression bed.
- Tests check what comes out (the answer, the saved row, the screen), never which inner function was called.
- Every new test must be one of the four kinds in `docs/gate.md` (bug that happened, money/access/consent/privacy/data-loss rule, real input with outside oracle, or the one golden scenario of a live feature).
- Park an unrelated red (never money, access, or privacy) in `tests/quarantine.txt` with a reason and due date <=14 days via `python3 -B scripts/quarantine.py . check`.

## Deploy
- Deploy only from a `ci-local`-green tip of `origin/main` via:
  ```bash
  "$HOME/Desktop/Preisser Solutions/_workspace/tools/deploy.sh" "$REPO" <sha> [--dry-run]
  ```
- `deploy.sh` runs `scripts/deploy-from-clean-checkout.sh` (clean detached worktree, flock lock, rollback target recorded before rollout, `--branch main`, and live apex chunk proof).
- Autonomous deploy of Tyler's own Cloudflare site is authorized once `ci-local` is green on `origin/main` (Accepted ADR-0001). See `docs/deploy.md` and `.claude/rules/cloudflare-deploy-gate.md`.
- GitHub Actions workflows (`.github/workflows/*.yml`) are manual fallbacks only (`workflow_dispatch`; billing disabled).

## Real Safari and visual checks
- Use the repo's Node Playwright (`node_modules/playwright`) for repo probes and tests (run in the cloud via `ci-local`).
- Real Safari on iPhone/iPad simulators runs on the Mac via `~/.claude/tools/ios-safari-check/run.sh` (never boot simulators or run `safaridriver` by hand; Playwright WebKit is not Safari — real Safari wins).
- Look at rendered screenshots at phone + desktop widths in both themes before shipping UI changes: `data-theme` set in `addInitScript` is overwritten by `layout.tsx` (set post-load and confirm background changed), walk `:focus-visible` with real Tab, wait past `scroll-behavior: smooth`, and never trust a fixed localhost port without checking the served asset hash.

## Key paths and hard rules
- `src/app/` — static-export App Router pages (route count verified by `scripts/validate-seo.mjs`; do not hardcode counts).
- `src/lib/seo/` — canonical `metadata.ts`, `schema.ts`, `site.ts`; never hand-roll `<head>` metadata per page.
- `src/data/locations/` — city data feeding `scripts/regenerate-location-routes.mjs`.
- `functions/` — Cloudflare Pages Functions (`_middleware.ts`, `mcp.ts`, `api/contact.ts`); Cloudflare also reads `wrangler.toml`, `public/_headers`, and `public/_redirects`.
- Active docs: `docs/gate.md`, `docs/deploy.md`, `docs/design-system.md`, `docs/CANONICAL-PROJECTS.md`, `docs/WRITER-AGENT-PROMPT.md`, `docs/performance-audit.md`, `REVIEW.md`.
- Legacy `/agents/*` URLs are redirect-only (`public/_redirects`); never restore `/agents` routes, `basePath`, or `assetPrefix`.
- `CONTACT_FROM` / `CONTACT_TO` in `wrangler.toml` `[vars]` are intentionally public; `RESEND_API_KEY` is an encrypted Pages secret only.
- Keep `out/`, `.next/`, `node_modules/`, `.wrangler/`, `.context/`, `.cursor/`, `.claude/settings.local.json`, `next-env.d.ts`, `*.tsbuildinfo`, and `__pycache__/` out of git (`.claude/rules/` is tracked intentionally).
- Repo deterministic gates live in `scripts/ci-steps.sh` and `scripts/deploy-from-clean-checkout.sh`; machine-wide hooks live in `~/.claude/hooks/`.
- Use existing tokens (`docs/design-system.md`), CSS media queries over hydration-sensitive branching, and tap targets >=44px.

## Decisions and graphify
- `DECISIONS/` holds settled intent (`~/.claude-shared/DECISIONS/` holds global ADRs, which win on conflict). Conformance to an Accepted ADR is never a defect; supersede, never edit. Record settled owner decisions immediately from `DECISIONS/0000-template.md`.
- Query `graphify query "<question>"` before grepping when `graphify-out/graph.json` exists; run `graphify update .` after code edits.
