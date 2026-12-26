# Deploy

Production (`https://preissersolutions.com`) deploys to Cloudflare Pages (`preisser-solutions`). Cloudflare Pages is **not Git-connected** — pushing to GitHub never deploys production.

Read `CLAUDE.md` and `.claude/rules/cloudflare-deploy-gate.md` alongside this guide.

## Workspace
- Canonical checkout (Mac and WSL PC):
  `~/Desktop/Preisser Solutions/Preisser Solutions Website/Website - Current`
- Git worktrees are supported for development and review; the deploy script always builds from a fresh detached worktree of the exact target SHA on `origin/main`.

## Gate first (cloud only)
Never run full test suites or `tsc` on the PC. Push your branch, run the pre-merge static check, and gate the tip in the cloud:

```bash
REPO="$HOME/Desktop/Preisser Solutions/Preisser Solutions Website/Website - Current"
python3 -B scripts/test_guard.py .
"$HOME/Desktop/Preisser Solutions/_workspace/tools/ci-local/run.sh" --detach --repo "$REPO" --status <sha>
```

Fast-forward merge the gated SHA to `origin/main` so the merged SHA is the gated SHA.

## Deploy
Run `_workspace/tools/deploy.sh`, which exports `CLOUDFLARE_API_TOKEN` from the vault and calls `scripts/deploy-from-clean-checkout.sh`:

```bash
"$HOME/Desktop/Preisser Solutions/_workspace/tools/deploy.sh" "$REPO" <sha> [--dry-run]
```

What `scripts/deploy-from-clean-checkout.sh` does:
1. Acquires a per-repo `flock` lock (one deployer at a time).
2. Verifies `<sha>` is the tip of `origin/main` and carries a green `ci-local` commit status.
3. Checks out `<sha>` into a clean detached worktree, builds `out/`, runs release checks, and asserts a clean tree.
4. Prints the current production deployment ID and exact rollback command **before** uploading.
5. Uploads with pinned Wrangler (`wrangler@4.53.0`) and required `--branch main --commit-hash <sha> --commit-dirty=false`.
6. Polls `https://preissersolutions.com/` until HTTP 200 serves the exact built `app/page-*.js` chunk.

Per Accepted ADR-0001, deploy autonomously once `ci-local` is green on `origin/main`.

Manual emergency reference (if bypassing `deploy.sh` — `--branch main` is mandatory so Cloudflare does not file a Preview deployment):

```bash
npx --yes wrangler@4.53.0 pages deploy out --project-name preisser-solutions --branch main --commit-hash <sha> --commit-dirty=false
```

## Post-Deploy Verify
```bash
npx --yes wrangler@4.53.0 pages deployment list --project-name preisser-solutions | head -5
curl -I https://preissersolutions.com
curl -I https://www.preissersolutions.com
curl -I https://preisser-solutions.pages.dev
```

## Important Cloudflare Files
- `wrangler.toml` — Cloudflare Pages output directory (`./out`) and public `[vars]` (`CONTACT_FROM`, `CONTACT_TO`).
- `public/_redirects` — legacy URL redirects.
- `public/_headers` — cache, security, crawler, and discovery headers.
- `functions/_middleware.ts` — host canonicalization, `/robots.txt`, and AI-agent response handling.
- `functions/mcp.ts` — MCP JSON-RPC endpoint.
- `functions/api/contact.ts` — contact form handler (`RESEND_API_KEY` lives as an encrypted Pages secret only).
- `public/.well-known/*` — agent discovery and metadata files.

## GitHub Actions
GitHub Actions workflows (`.github/workflows/*.yml`) are manual fallbacks only (`workflow_dispatch`, billing disabled). All gating runs through `ci-local` and all deploys run through `_workspace/tools/deploy.sh`.

## Rollback and Deployment Cleanup
`scripts/deploy-from-clean-checkout.sh` prints the exact Cloudflare API rollback command before every rollout.

If stale Preview or old Production deployments accumulate, inspect first and delete only non-current deployments:

```bash
npx --yes wrangler@4.53.0 pages deployment list --project-name preisser-solutions --json
npx --yes wrangler@4.53.0 pages deployment delete DEPLOYMENT_ID --project-name preisser-solutions --force
```

Never delete the active live deployment or recreate the `preisser-solutions` Pages project.
