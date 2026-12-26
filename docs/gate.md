# The gate

`scripts/ci-steps.sh`, run by `ci-local` in the cloud. Never run full test suites, Playwright, or `tsc` on the PC — run targeted checks and gates in the cloud.

## Commands

Push your branch first. `REPO` is `"$HOME/Desktop/Preisser Solutions/Preisser Solutions Website/Website - Current"` and `CI` is `"$HOME/Desktop/Preisser Solutions/_workspace/tools/ci-local/run.sh"`.

- **Fresh worktree bootstrap (<2s when matching `node_modules` exists):**
  ```bash
  bash scripts/worktree-init.sh
  ```
- **Pre-merge static guard (local, seconds, runs no tests):**
  ```bash
  python3 -B scripts/test_guard.py .
  ```
- **Cloud typecheck (`ci_test_prep` runs `npx next typegen` automatically):**
  ```bash
  "$CI" --typecheck . --repo "$REPO" <pushed sha>
  ```
- **Cloud gate (once, in the background, on the merge tip):**
  ```bash
  "$CI" --detach --repo "$REPO" --status <pushed sha>
  ```

Always pass `-B` to `python3` when running repo scripts (`python3 -B scripts/...`) so Python never writes `scripts/__pycache__/*.pyc` (which would dirty the tree and trip `scripts/validate-seo.mjs` freshness checks).

## What runs when

`affected` compares against the last gated commit; `--full` and the nightly run every step. `CI_SHARDS_MAX=3` bounds cloud fan-out.

| Step | When |
|---|---|
| `test-guard`, `quarantine-check`, `test-size-cap`, `landing-size` (`>50` non-delete file warning), `regression` (`node regression/run.mjs`) | every gate, first |
| `npm-ci`, `node-version`, unit probes (`middleware`, `contact`, `headers`, `how-we-work-motion`), `build` | every gate |
| `lint`, `tsc`, `validate-seo` (parallel) | every gate |
| `new-tests` (`python3 -B scripts/new_tests.py .` — any newly added test file alone, 3× in a row under its cap) | every gate when a new test file is added |
| `playwright-chromium`, `e2e` browser probes | unless every changed file matches `PS_NOT_ON_PROBED_PAGES` |
| `demo-privacy-selftest`, `demo-privacy` (fails closed on missing deny list or source roots) | every gate |
| `playwright-stage-browsers`, `e2e-demo-stage` (Proof Stage suite: chromium, webkit, firefox) | when a changed file can reach the Proof Stage (`ci_touched` list), and in every full gate / nightly |

## The four kinds of test that stay

Owner ruling (2026-12-11, 2026-12-25). Scratch tests are deleted before landing. Every test kept in `tests/` or `regression/` must be one of four kinds:

1. **Bug that happened** — reproduces a real defect observed on production, live proof, or a dated incident.
2. **Money, access, consent, privacy, or data-loss rule** — guards contact/lead handling, security headers/CSP, Proof Stage privacy denylist, or data-loss invariants.
3. **Real input with outside oracle (`regression/`)** — replays a real captured production/live input in `regression/run.mjs` with source, timestamp, and outside oracle recorded in `regression/PROVENANCE.md` (owner quote, settled real-world outcome, or live observation; cases without an oracle are marked `characterization`).
4. **One golden scenario of a live feature** — one end-to-end check proving a shipped user-visible feature works.

Rules enforced across every test:
- **Test outcomes, never internals:** tests check what comes out (the answer, the saved row, the rendered screen), never which inner function was called.
- **No wording-only or mock-only tests:** `python3 -B scripts/test_guard.py .` blocks out-of-date phrase pins and newly added tests that cannot fail, check only mocks, read source as text, or assert mostly wording — unless a real guard explains why inline:
  - `// keeps: bug YYYY-MM-DD <what happened>`
  - `// keeps: money|access|consent|privacy|data|filing <the rule>`
- **No live paid/external calls in offline tests:** unit and probe suites stub external services (such as Resend) at the seam and abort cross-origin browser requests (`url.origin !== ALLOWED_ORIGIN`); reaching a real provider from an offline test is a defect.
- **No runtime skip loops or `.only`/`.fixme`:** keep route selection data-driven (`tests/e2e/stages/*.json` `"tabbed": true`) so routes lacking a feature never boot browsers just to skip.
- **Test size cap (`python3 -B scripts/check_test_size.py`):** enforces ~10% ceilings above the post-purge baseline across `tests/**/*.probe.mjs` and `tests/e2e/**/*.spec.ts` (plus all helper code under `tests/**`). Only the owner raises the cap.

## Parking an unrelated red (`tests/quarantine.txt`)

If an unrelated test is red or flaky and does not guard money, access, consent, or privacy:
1. Add one line to `tests/quarantine.txt`:
   ```text
   tests/<file> | YYYY-MM-DD | <why it fails, and what ends the quarantine>
   ```
2. Verify with `python3 -B scripts/quarantine.py . check`.

Limits enforced by `scripts/quarantine.py`:
- Due date at most **14 days** away; at most **10 files** quarantined at once.
- **No second date:** extending a file's due date is refused (git history is checked) — on that day, fix it or delete it.
- **Never park money, access, consent, or privacy tests** (`demo-privacy`, `contact`, security/headers): fix them immediately.
- Quarantined files are skipped on branch gates and still run (non-blocking, reported) in full/nightly runs.
