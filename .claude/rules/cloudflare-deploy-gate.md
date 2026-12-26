---
paths:
  - wrangler.toml
  - next.config.ts
  - package.json
  - functions/**
  - public/_headers
  - public/_redirects
  - scripts/**
---

# Cloudflare Pages deploy gate

Cloudflare Pages (`preisser-solutions`) is **not Git-connected** — a GitHub push alone never deploys production. Wrangler uploads the static-export `out/` directory directly (`wrangler.toml`: `pages_build_output_dir = "./out"`).

Before any production deploy, the commit must be the tip of `origin/main` and carry a green `ci-local` cloud status (never run local test/tsc gates on the PC):

```bash
REPO="$HOME/Desktop/Preisser Solutions/Preisser Solutions Website/Website - Current"
python3 -B scripts/test_guard.py .
"$HOME/Desktop/Preisser Solutions/_workspace/tools/ci-local/run.sh" --detach --repo "$REPO" --status <sha>
```

## The deploy command

Always deploy through `_workspace/tools/deploy.sh`, which exports `CLOUDFLARE_API_TOKEN` from the vault and runs `scripts/deploy-from-clean-checkout.sh`:

```bash
"$HOME/Desktop/Preisser Solutions/_workspace/tools/deploy.sh" "$REPO" <sha> [--dry-run]
```

`scripts/deploy-from-clean-checkout.sh` enforces:
- one deployer at a time (`flock`),
- `<sha>` is the tip of `origin/main` with a green `ci-local` status,
- a clean detached git worktree build of exactly `<sha>`,
- rollback deployment ID and command recorded before rollout,
- `--branch main --commit-hash <sha> --commit-dirty=false`, and
- live apex verification polling `https://preissersolutions.com/` for the built `app/page-*.js` chunk.

If you ever inspect or run Wrangler directly in an emergency, `--branch main` is **REQUIRED**:

```bash
npx --yes wrangler@4.53.0 pages deploy out --project-name preisser-solutions --branch main --commit-hash <sha> --commit-dirty=false
```

Without `--branch main`, Wrangler stamps the deployment with the current git branch (or empty on a detached export), and Cloudflare files any branch that is not `main` as a **Preview** deployment. Wrangler exits 0 and prints a working `*.pages.dev` URL while `preissersolutions.com` keeps serving the previous production build. This bit the project on **2026-09-04** (deployment `9c173db9`, Environment `Preview`), caught only by diffing live apex HTML against built `out/index.html`.

**Exit code 0 is not proof of a production release.**

## Why deploy always builds from a clean checkout

Never upload `out/` from a live working tree:
- A stale `out/` can serve new SSR HTML alongside an old client JS chunk, hydrating back to a rejected design while every check passes.
- Other sessions or scratch edits can leave uncommitted changes in a working tree.

`scripts/deploy-from-clean-checkout.sh` creates a clean detached worktree at `<sha>`, runs the release build there, verifies the tree stays clean, uploads `out/` from that root (so `functions/` ships), and deletes the temporary worktree on exit.

## Verify the deploy — the command proves nothing

Confirm the live apex actually serves the new asset hash and clean headers:

```bash
# 1. Cloudflare must list it as Production | main, NOT Preview
npx --yes wrangler@4.53.0 pages deployment list --project-name preisser-solutions | head -5

# 2. The chunk the apex actually serves
curl -s https://preissersolutions.com/ \
  | grep -o '_next/static/chunks/app/page-[a-f0-9]*\.js' | sort -u

# 3. Apex 200; www and pages.dev 301 to the apex
curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' https://preissersolutions.com
curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' https://www.preissersolutions.com
curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' https://preisser-solutions.pages.dev

# 4. Served text surfaces must carry zero em dashes (ADR-0009 decision 5).
#    /robots.txt MUST be cache-busted or read after the TTL -- see below.
curl -s -H 'Cache-Control: no-cache' "https://preissersolutions.com/robots.txt?cb=$RANDOM" \
  | grep -c $'\u2014'
for f in llms.txt llms-full.txt feed.xml ai.txt; do
  printf '%s ' "$f"; curl -s "https://preissersolutions.com/$f" | grep -c $'\u2014'
done
# Note: `grep -c` prints line counts and exits 1 when zero (success here), so read the printed number.
```

If step 1 says `Preview`, production did not update no matter what Wrangler printed.

## /robots.txt lies for five minutes after a deploy — cache-bust it or wait

**A stale `/robots.txt` inside ~5 minutes of a successful deploy is expected, not a failure.** Verify it with a cache-busted request, or re-read after the TTL drains. Do not re-deploy to "fix" something that already shipped.

Why: `/robots.txt` is not served from a static file. `functions/_middleware.ts` intercepts `/robots.txt` with `cache-control: public, max-age=300`, so the edge serves the previous body for up to five minutes. Static text files (`llms.txt`, `llms-full.txt`, `feed.xml`, `ai.txt`) flip immediately.

| Surface | Source | Flips |
|---|---|---|
| `/robots.txt` | `functions/_middleware.ts` (`OPEN_ROBOTS_TXT`, `LEGACY_ROBOTS_TXT` on legacy hosts) | after `max-age=300` |
| `/llms.txt`, `/llms-full.txt`, `/feed.xml`, `/ai.txt` | static `public/`, copied into `out/` | immediately |
| HTML pages and `_next` chunks | static `out/` | immediately |

Note that `public/robots.txt` is **never served**; the middleware overrides it.

GitHub Actions workflows (`.github/workflows/*.yml`) are manual fallbacks only and do not trigger on push (billing disabled); all gating runs via `ci-local` and all deploys run via `_workspace/tools/deploy.sh`.

`CONTACT_FROM` / `CONTACT_TO` in `wrangler.toml` `[vars]` are intentionally version-controlled; `RESEND_API_KEY` is an encrypted Pages secret and must never be added to that file.
