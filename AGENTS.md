# Agent Instructions

Read `CLAUDE.md` in full first — it is the single operating guide for `preissersolutions.com`.

- **Canonical checkout (Mac and WSL PC):** `~/Desktop/Preisser Solutions/Preisser Solutions Website/Website - Current` (git worktrees encouraged; run `bash scripts/worktree-init.sh` in fresh worktrees).
- **Gate and tests (cloud only — never run tests or typechecks on the PC):** see `docs/gate.md` and run `_workspace/tools/ci-local/run.sh --detach --repo "$REPO" --status <sha>`. Run `python3 -B scripts/test_guard.py .` before merging.
- **Deploy:** Cloudflare Pages (`preisser-solutions`) is not Git-connected. Deploy only from a `ci-local`-green tip of `origin/main` via `_workspace/tools/deploy.sh "$REPO" <sha>` (wraps `scripts/deploy-from-clean-checkout.sh` with `--branch main`). See `docs/deploy.md` and `.claude/rules/cloudflare-deploy-gate.md`.

<!-- agent-kit -->
Agent instructions for this repo live in `CLAUDE.md` (read it in full); settled decisions live in `DECISIONS/` (or the nearest parent's). Conformance to an Accepted ADR is never a defect; Accepted ADRs are immutable — supersede, never edit.
A reviewer may block only with cited code; objections to a settled decision go in a non-blocking "Decision Concerns" section citing the ADR. Per Accepted ADR-0001, deploy `preisser-solutions` autonomously through `_workspace/tools/deploy.sh` once `ci-local` is green on `origin/main` (no manual confirmation required for Tyler's own Cloudflare site).
