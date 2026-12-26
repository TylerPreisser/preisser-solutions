#!/usr/bin/env bash
# THIS REPO'S CI GATE: .github/workflows/pages.yml ("Validate Site") step for step, sourced by the _workspace ci-local run.sh
# inside a CLEAN worktree ($WT). The first failing step ends the gate, as the workflow stops. Keep it in step
# with pages.yml (deploy.yml repeats its build/lint/tsc/validate:seo steps before deploying).
CI_NODE=22
# Cap cloud fan-out at 3 VMs (honored by overflow.sh:1240-1241) so small affected gates never boot 7 VMs.
CI_SHARDS_MAX=3
# SPEED (owner, 2026-12-21, on a 48-minute gate: "THE GATE TOOK 48 MINUTES..."). Measured on gate 0886a93: 1453 s were the four
# browser probes run one after another, 1351 s were the Proof Stage's 453 tests on 3 workers on a 16-CPU cloud machine, and
# every other step together was 139 s. Both now run sliced (README "Shards"): a cloud fan-out of K machines gives each one
# its share of the probes and --shard=i/K of the stage. Off a fan-out (K=1) the four probes run side by side on the one
# machine and the stage uses the machine's CPUs instead of a fixed 3 workers.
CI_SHARD_EVERY='npm-ci build playwright-chromium playwright-stage-browsers'   # what every slice needs: the modules, out/, the browsers
# Older runners: no parallel groups, no shards. There a group runs as plain steps and a sliced step runs once, as 1/1.
declare -f parallel_begin > /dev/null 2>&1 || { parallel_begin() { :; }; parallel_end() { :; }; }
declare -f run_sharded > /dev/null 2>&1 || run_sharded() {
  local n="$1" d="$2" a; shift 2; local -a x=()
  for a in "$@"; do a="${a//\{shard\}/1}"; x[${#x[@]}]="${a//\{of\}/1}"; done
  run "$n" "$d" "${x[@]}"
}

# Cloud quick-check prep (cloud-test-run.sh): generates next-env.d.ts and .next/types so `run.sh --typecheck .`
# succeeds without a full `next build`. If a browser/privacy probe is requested in cloud test mode and `out/` is
# missing, builds the static export first.
ci_test_prep() {
  npx next typegen
  local f
  for f in "$@"; do
    case "$f" in
      tests/demo-privacy.probe.mjs|tests/cta-blend.probe.mjs|tests/footer.probe.mjs|tests/how-we-work.probe.mjs|tests/marcommand-card.probe.mjs|tests/e2e/*.spec.ts)
        [ -d out ] || npm run build
        break ;;
    esac
  done
}

# Portable wall-clock watchdog (no `timeout` binary on Linux/Mac here). Runs the command in its own session
# and SIGKILLs the entire process group (including headless Chromium children) on expiry. Never uses --force-exit.
ps_run_with_timeout() {  # <timeout_s> <cmd...>
  local cap="$1"; shift
  "${CI_PYTHON3:-python3}" -B - "$cap" "$@" <<'PY'
import os, signal, subprocess, sys
cap = float(sys.argv[1])
cmd = sys.argv[2:]
p = subprocess.Popen(cmd, start_new_session=True)
def _forward(signum, _frame):
    try:
        os.killpg(p.pid, signum)
    except ProcessLookupError:
        pass
    sys.exit(128 + signum)
signal.signal(signal.SIGTERM, _forward)
signal.signal(signal.SIGINT, _forward)
try:
    sys.exit(p.wait(timeout=cap))
except subprocess.TimeoutExpired:
    try:
        os.killpg(p.pid, signal.SIGKILL)
    except ProcessLookupError:
        pass
    p.wait()
    sys.stderr.write("WATCHDOG TIMEOUT: %s exceeded %.0fs cap (killed process group)\n" % (" ".join(cmd), cap))
    sys.exit(124)
PY
}

# Quarantine integration (tests/quarantine.txt via scripts/quarantine.py). Parked files are skipped in blocking
# runners and executed non-blocking in full/nightly runs so they cannot be forgotten.
PS_QUARANTINED=""
ps_load_quarantine() {
  PS_QUARANTINED="$(python3 -B scripts/quarantine.py . list 2>/dev/null || true)"
}
ps_is_quarantined() {  # <repo-relative test file> -> 0 when parked in tests/quarantine.txt
  [ -n "${PS_QUARANTINED:-}" ] || return 1
  local target="$1" q
  while IFS= read -r q; do
    [ "$q" = "$target" ] && return 0
  done <<< "$PS_QUARANTINED"
  return 1
}

# Landing-size check (>50 changed files excluding deletions and moves warns in both step log and ci_summary verdict).
ps_landing_changed_count() {
  [ -n "${CI_BASE:-}" ] || { echo 0; return 0; }
  local dir="${WT:-${REPO:-.}}" ref="${SHA:-HEAD}"
  git -C "$dir" diff --name-only -M --diff-filter=AMC "$CI_BASE..$ref" 2>/dev/null | wc -l | tr -d ' '
}
ps_landing_size() {
  if [ -z "${CI_BASE:-}" ]; then
    echo "landing-size: skipped (CI_BASE unset)"
    return 0
  fi
  local n
  n="$(ps_landing_changed_count)"
  if [ "${n:-0}" -gt 50 ]; then
    echo "landing-size: WARNING: >50 changed files ($n, excl. deletions/moves) vs ${CI_BASE:0:7}"
  else
    echo "landing-size: OK ($n changed files, excl. deletions/moves, vs ${CI_BASE:0:7})"
  fi
  return 0
}

# Hermetic unit probes (matches package.json test:unit, honoring tests/quarantine.txt).
PS_UNIT_PROBES='tests/middleware.probe.mjs tests/contact.probe.mjs tests/headers.probe.mjs tests/how-we-work-motion.probe.mjs'
ps_unit_probes() {
  ps_load_quarantine
  local f rc=0
  for f in $PS_UNIT_PROBES; do
    if ps_is_quarantined "$f"; then
      echo "===== unit probe $f: QUARANTINED (skipped in blocking gate)"
      continue
    fi
    if [ "$f" = "tests/how-we-work-motion.probe.mjs" ]; then
      node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON "$f" || rc=$?
    else
      node "$f" || rc=$?
    fi
    [ "$rc" -eq 0 ] || return "$rc"
  done
  return 0
}

# New-test gate (SKILL §5): any newly added test file runs alone 3x under its cap via scripts/run_new_test.mjs:
# unit probes (15s cap inside wrapper), PS_TEST_BASE_URL browser probes (free-port out/ server, 60s cap),
# and Playwright *.spec.{ts,js} files (Chromium only, 90s cap). Runs AFTER build + playwright-chromium.
ps_new_tests() {
  local base="${CI_BASE:-origin/main}"
  python3 -B scripts/new_tests.py . --base "$base" --glob '*.probe.mjs,*.test.*' --run 'node scripts/run_new_test.mjs {file}' --cap 60 || return $?
  python3 -B scripts/new_tests.py . --base "$base" --glob '*.spec.ts,*.spec.js' --run 'node scripts/run_new_test.mjs {file}' --cap 90 || return $?
}

# The browser probes (package.json test:e2e names the same four). They only READ the built site, so they share one static
# server and run side by side. Measured on gate 67f61d0, each alone on a 16-CPU machine: footer 3 s, cta-blend 40 s,
# how-we-work 581 s, marcommand-card about 830 s. The two long ones are a chain of independent checks (each opens its own
# browser context), so each runs as parts (PS_TEST_PART=i/n in the probe: every n-th check; the parts together are every
# check, each once). A UNIT is a probe or one part of one, and the units are what a fan-out slices. The order puts one
# how-we-work part and one or two marcommand-card parts on each of 4 machines.
PS_PROBE_UNITS='how-we-work@1/4 how-we-work@2/4 how-we-work@3/4 how-we-work@4/4 marcommand-card@1/6 marcommand-card@2/6 marcommand-card@3/6 marcommand-card@4/6 marcommand-card@5/6 marcommand-card@6/6 footer cta-blend'
PS_PROBE_AT_ONCE=4   # units side by side on one machine; the rest wait their turn (several of the checks are timed)
# Per-probe wall-clock watchdog cap (seconds). Pre-purge how-we-work@1/4 measured 252s on c84734614 (8/12 units >120s);
# Landing 2 lowers this default to 120s once the purge trims how-we-work and marcommand-card.
PS_PROBE_TIMEOUT_S="${PS_PROBE_TIMEOUT_S:-360}"
ps_probe_slice() {  # <i> <K> -> the units of slice i of K, one per line. A PARTITION for any K: unit j (from 0) is in slice (j mod K)+1 only.
  local i="$1" k="$2" j=0 u
  for u in $PS_PROBE_UNITS; do
    [ $(( j % k )) -eq $(( i - 1 )) ] && echo "$u"
    j=$(( j + 1 ))
  done
  return 0
}
ps_probe_collect() {  # waits for the units started (the caller's $pids), prints each one's output whole, in order; sets the caller's rc
  local x pid u
  for x in $pids; do
    pid="${x%%:*}"; u="${x#*:}"
    if wait "$pid"; then echo "===== probe $u: green"; else rc=1; echo "===== probe $u: RED"; fi
    cat "$WT/.ci-local-probe-${u//[@\/]/-}.log"
  done
  pids=""
}
ps_probes() {  # <i> <K>: this machine's slice of the probe units against one server on a FREE port
  ps_load_quarantine
  local mine port serve u p part rc=0 pids="" n=0 active=""
  mine="$(ps_probe_slice "$1" "$2")"
  if [ -z "$mine" ]; then echo "no browser probe falls in slice $1 of $2"; return 0; fi
  for u in $mine; do
    p="${u%%@*}"
    if ps_is_quarantined "tests/$p.probe.mjs"; then
      echo "===== probe $u: QUARANTINED (skipped in blocking gate)"
    else
      active="$active${active:+ }$u"
    fi
  done
  if [ -z "$active" ]; then echo "all browser probes in slice $1 of $2 are quarantined"; return 0; fi
  # A FREE port, never a fixed one: other sessions' servers squat ports and answer 200 with a foreign build (CLAUDE.md,
  # browser matrix traps). The probes' own copy checks are the fingerprint that the served page is this worktree's export.
  port=$("${CI_PYTHON3:-python3}" -B -c "import socket; s=socket.socket(); s.bind(('127.0.0.1', 0)); print(s.getsockname()[1])") || return 1
  npx --yes serve out -l "$port" --no-clipboard > "$WT/.ci-local-serve.log" 2>&1 &
  serve=$!
  for _ in $(seq 1 30); do curl -sf -o /dev/null "http://127.0.0.1:$port/privacy" && break; sleep 1; done
  # Hard assert the bind: a probe pointed at nothing must not pass as a probe that passed.
  if ! curl -sf -o /dev/null "http://127.0.0.1:$port/privacy"; then kill "$serve" 2>/dev/null; echo "the static server never answered on $port"; return 1; fi
  for u in $active; do
    p="${u%%@*}"; part=""; case "$u" in *@*) part="${u#*@}" ;; esac
    ( t0=$SECONDS; r=0; PS_TEST_BASE_URL="http://127.0.0.1:$port" PS_TEST_PART="$part" ps_run_with_timeout "$PS_PROBE_TIMEOUT_S" node "tests/$p.probe.mjs" || r=$?
      echo "probe $u: exit=$r, took $(( SECONDS - t0 ))s"; exit "$r" ) > "$WT/.ci-local-probe-${u//[@\/]/-}.log" 2>&1 &
    pids="$pids $!:$u"; n=$(( n + 1 ))
    if [ "$n" -ge "$PS_PROBE_AT_ONCE" ]; then ps_probe_collect; n=0; fi
  done
  ps_probe_collect
  kill "$serve" 2>/dev/null
  return "$rc"
}
# TOUCH RULES (owner, 2026-12-01: "RUN THE LITTLE STUFF NEEDED"). The probes open "/", "/services", "/privacy" and
# "/why-automation". A change made ONLY of files that cannot reach those pages skips them; the nightly and a full gate always
# run them. The list is what is known not to reach (checked 2026-12-21 by who imports what), never a guess the other way:
# city routes are leaves, tests/e2e is the Proof Stage's own, the text files are not rendered. NOT on it, on purpose:
# src/lib/seo (service-pillars.tsx imports it), src/data/locations (cta-section.tsx imports it), src/data/site-config.ts.
PS_NOT_ON_PROBED_PAGES='docs/** DECISIONS/** *.md .github/** scripts/sitemap-lastmod.json tests/e2e/** src/app/locations/** src/components/location/** public/llms.txt public/llms-full.txt public/ai.txt public/feed.xml'
ps_only_touches() {  # glob... -> 0 when this is an affected gate and EVERY changed file matches a glob (1 on any doubt)
  local f
  [ "${CI_MODE:-full}" = affected ] || return 1
  declare -f ci_path_matches > /dev/null 2>&1 || return 1
  [ -s "${CI_CHANGED_FILES:-}" ] || return 1
  while IFS= read -r f; do ci_path_matches "$f" "$@" || return 1; done < "$CI_CHANGED_FILES"
  return 0
}
ps_stage() {  # [--shard=i/K]: the Proof Stage matrix, this machine's slice. 1/1 is dropped, so off a fan-out playwright runs the command it always did.
  ps_load_quarantine
  if ps_is_quarantined "tests/e2e/demo-stage.spec.ts"; then
    echo "===== e2e-demo-stage (tests/e2e/demo-stage.spec.ts): QUARANTINED (skipped in blocking gate)"
    return 0
  fi
  [ "${1:-}" = --shard=1/1 ] && shift
  # Workers follow the CPUs this step may use (nproc honours a cpu lease): 6 on a 16-CPU cloud machine, never fewer than the
  # 3 the config defaults to, never more than 8 (the motion tests are timed).
  local n; n=$(nproc 2>/dev/null || sysctl -n hw.ncpu 2>/dev/null || echo 8); n=$(( n * 3 / 8 ))
  [ "$n" -lt 3 ] && n=3; [ "$n" -gt 8 ] && n=8
  PS_E2E_WORKERS="${PS_E2E_WORKERS:-$n}" npx playwright test --config playwright.config.ts "$@"
}

# Full / nightly non-blocking quarantine report: executes parked files under their real runner and logs outcomes
# without failing the gate, so healed tests are visible and can be unquarantined.
ps_run_quarantined() {
  ps_load_quarantine
  [ -n "${PS_QUARANTINED:-}" ] || { echo "quarantined-report: none parked"; return 0; }
  local q r t0 n
  n=$(nproc 2>/dev/null || sysctl -n hw.ncpu 2>/dev/null || echo 8); n=$(( n * 3 / 8 ))
  [ "$n" -lt 3 ] && n=3; [ "$n" -gt 8 ] && n=8
  while IFS= read -r q; do
    [ -n "$q" ] || continue
    t0=$SECONDS; r=0
    case "$q" in
      tests/e2e/*.spec.ts|tests/e2e/*.spec.js)
        PS_E2E_WORKERS="${PS_E2E_WORKERS:-$n}" npx playwright test --config playwright.config.ts "$q" || r=$? ;;
      *)
        node scripts/run_new_test.mjs --cap "$PS_PROBE_TIMEOUT_S" "$q" || r=$? ;;
    esac
    if [ "$r" -eq 0 ]; then
      echo "QUARANTINED-RUN $q: GREEN (took $(( SECONDS - t0 ))s — ready to unquarantine)"
    else
      echo "QUARANTINED-RUN $q: RED (exit=$r, took $(( SECONDS - t0 ))s — still failing, non-blocking)"
    fi
  done <<< "$PS_QUARANTINED"
  return 0
}

ci_steps() {
  # SKILL §5 fast guards first (git/static only, seconds, run no tests).
  run test-guard . python3 -B scripts/test_guard.py . --base "${CI_BASE:-origin/main}"
  run quarantine-check . python3 -B scripts/quarantine.py . check
  run landing-size . ps_landing_size
  run npm-ci . npm ci --no-audit --no-fund
  run node-version . node --version
  # Hermetic unit probes (contact endpoint + host middleware + headers + motion) & regression bed: before build, fast.
  run test . ps_unit_probes
  run regression . node regression/run.mjs
  run build . npm run build
  # Side by side: each only reads (lint the source, tsc the source and .next/types, validate-seo the export in out/).
  parallel_begin
  run lint . npm run lint
  run tsc . npx tsc --noEmit
  run validate-seo . npm run validate:seo
  parallel_end
  # The probes launch chromium (two of them webkit as well, from the gate image). The other browsers are the Proof
  # Stage matrix's and are installed below, only when that step runs. macOS has no apt, so no --with-deps.
  run playwright-chromium . npx playwright install chromium
  # Any newly added test file proves itself 3x alone after build + Chromium are ready (15s unit, 60s probe, 90s spec).
  run new-tests . ps_new_tests
  # shellcheck disable=SC2086  # the list is globs, split on purpose; set -f keeps the shell from expanding them here
  if ( set -f; ps_only_touches $PS_NOT_ON_PROBED_PAGES ); then
    ci_skip e2e "the change cannot reach the pages the probes open"
  else
    run_sharded e2e . ps_probes '{shard}' '{of}'
  fi
  # Proof Stage (ADR-0016). The privacy guard proves it can fail before it is trusted, then scans
  # out/. The real run reads the deny list at PS_DEMO_DENYLIST or ~/.config/preisser/demo-denylist.txt
  # and FAILS CLOSED when it is missing.
  run demo-privacy-selftest . node tests/demo-privacy.probe.mjs --self-test
  run demo-privacy . node tests/demo-privacy.probe.mjs
  # The Proof Stage matrix (3 browsers x 14 viewports x 2 themes) is the slow step. It runs when the change can
  # reach the stage: its scenes and data, the case-study pages, shared layout/styles, or the test setup. A change
  # elsewhere (a home card's copy or link) skips it; a full gate and the nightly always run it. src/lib is named file
  # by file: src/lib/seo (structured data and <head> metadata) is not on the list, because the stage imports none of it
  # and gate 0886a93, an SEO-links change, paid 22 minutes of stage for it. A NEW file in src/lib the stage uses goes here.
  if ci_touched 'src/components/case-study/**' 'src/data/demos/**' 'src/data/case-studies/**' 'src/app/case-studies/**' \
      'src/app/layout.tsx' 'src/app/globals.css' 'src/styles/**' 'src/components/layout/**' 'src/components/ui/**' \
      'src/lib/animations.ts' 'src/lib/breadcrumbs.ts' 'src/lib/gsap.ts' 'src/lib/utils.ts' 'tests/e2e/**' 'playwright.config.ts' 'package.json' 'package-lock.json' 'next.config.ts' \
      'postcss.config.mjs' 'scripts/ci-steps.sh'; then
    run playwright-stage-browsers . npx playwright install webkit firefox
    run_sharded e2e-demo-stage . ps_stage '--shard={shard}/{of}'
  else
    ci_skip e2e-demo-stage "the change does not reach the Proof Stage"
  fi
  # In full / nightly runs, execute any quarantined files non-blocking and log their outcomes.
  if [ "${CI_MODE:-full}" = full ] || [ "${FULL_WHY:-}" = nightly ]; then
    if [ -n "$(python3 -B scripts/quarantine.py . list 2>/dev/null || true)" ]; then
      run quarantined-report . ps_run_quarantined
    fi
  fi
}
ci_summary() {
  local base="probes, build, lint, tsc, seo, browser e2e, demo privacy, demo stage green"
  if [ -n "${CI_BASE:-}" ]; then
    local n
    n="$(ps_landing_changed_count)"
    if [ "${n:-0}" -gt 50 ]; then
      printf '%s; WARNING: >50 changed files (%s, excl. deletions/moves)' "$base" "$n"
      return 0
    fi
  fi
  printf '%s' "$base"
}
