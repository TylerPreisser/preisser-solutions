#!/usr/bin/env bash
# THIS REPO'S CI GATE, sourced by the _workspace ci-local run.sh inside a clean worktree ($WT). First failing step ends it.
# Step names `npm-ci`, `build` and `demo-privacy` are named in overflow.conf (`home preisser-solutions ...`): the deny list
# lives outside this public repo, so a cloud machine leaves that one step to the gate machine.
CI_NODE=22
CI_SHARDS_MAX=1
declare -f parallel_begin > /dev/null 2>&1 || { parallel_begin() { :; }; parallel_end() { :; }; }

ci_steps() {
  run quarantine-check . python3 -B scripts/quarantine.py . check
  run test-size-cap . python3 -B scripts/check_test_size.py
  run npm-ci . npm ci --no-audit --no-fund
  run build . npm run build
  run tsc . npm run typecheck
  run regression . node regression/run.mjs
  run playwright-chromium . npx playwright install chromium
  run demo-privacy-selftest . node tests/demo-privacy.mjs --self-test
  run demo-privacy . node tests/demo-privacy.mjs
}
ci_summary() { printf 'build, tsc, worker regression, client privacy green'; }
