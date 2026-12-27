# Regression Bed (`regression/`)

Real inputs captured from live production traffic or live proofs, replayed on every CI gate by one runner (`node regression/run.mjs`) in under a couple of seconds.

## Rules

1. **Outside oracle required:** Every fixture committed here MUST have a row in [`PROVENANCE.md`](./PROVENANCE.md) naming where the input was captured (date, URL, `cf-ray` or session) and what outside oracle says the expected output is right (owner's quoted words, protocol spec, or observed live contract). Without an outside oracle, label the fixture `characterization` and surface diffs instead of asserting truth.
2. **Never invent or tidy fixtures:** Capture real requests/responses verbatim, then scrub any secrets, tokens, cookies, or personal/client data before committing.
3. **One runner in every gate:** `scripts/ci-steps.sh` runs `node regression/run.mjs` on every gate (affected and full). Keep total runtime fast (target `<5s` for edge handler replays, always well under 5 minutes).

## Layout

- `regression/run.mjs` — discovers and replays every suite (`regression/<suite>/run.mjs`) and prints a single pass/fail summary line. Exits `0` cleanly when no suites exist yet.
- `regression/PROVENANCE.md` — capture log and oracle table for every committed fixture.
- `regression/worker/`: boots the Worker on the built site and replays the captured `/mcp` requests plus the contact, redirect and 404 cases. Needs `npm run build` first.
