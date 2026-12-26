# Preisser Solutions

Canonical source for `preissersolutions.com` (Next.js 15 static export on Cloudflare Pages).

## Workspace
- Canonical checkout (Mac and WSL PC):
  `~/Desktop/Preisser Solutions/Preisser Solutions Website/Website - Current`
- Fresh worktree bootstrap: `bash scripts/worktree-init.sh`

## Gate and deploy
Cloudflare Pages (`preisser-solutions`) is not Git-connected — a GitHub push alone does not deploy production. All testing, typechecking, and gating run in the cloud (never on the PC):

```bash
REPO="$HOME/Desktop/Preisser Solutions/Preisser Solutions Website/Website - Current"
python3 -B scripts/test_guard.py .
"$HOME/Desktop/Preisser Solutions/_workspace/tools/ci-local/run.sh" --typecheck . --repo "$REPO" <pushed sha>
"$HOME/Desktop/Preisser Solutions/_workspace/tools/ci-local/run.sh" --detach --repo "$REPO" --status <pushed sha>
```

Once `ci-local` is green on `origin/main`, deploy from a clean checkout (with `--branch main` and live chunk proof):

```bash
"$HOME/Desktop/Preisser Solutions/_workspace/tools/deploy.sh" "$REPO" <sha> [--dry-run]
```

## Docs
- `CLAUDE.md` — operating guide and repo conventions
- `docs/gate.md` — cloud gate steps, four test kinds, guards, and quarantine rules
- `docs/deploy.md` — deploy flow, rollback, and post-deploy verification
- `DECISIONS/` — Architecture Decision Records (settled intent)
