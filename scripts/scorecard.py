#!/usr/bin/env python3
"""scorecard.py: one repo's health in numbers, before and after an overhaul. Read-only: it writes only the files you name.
  scorecard.py <repo> [--days 14] [--json out.json]     measure (origin/main when it exists, else HEAD)
  scorecard.py --compare before.json after.json         the table for the owner
Sources: git, ci-local's gate logs (~/.cache/ci-local/<repo>/), the cloud test ledger (tests/runs.tsv), the tree itself.
A number it could not read prints as "?" and never as 0. Python 3.9, standard library only."""
import collections, glob, json, os, re, statistics, subprocess, sys, time
from datetime import datetime, timezone

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from false_tests import TEST, scan_text  # one definition of "a test file" for every script here

CODE = re.compile(r'\.(?:[mc]?[jt]sx?|py|go|rs|swift|kt|java|cs|rb|php|sql)$')
SKIP = re.compile(r'(^|/)(node_modules|dist|build|vendor|graphify-out|\.next|\.wrangler)/|\.min\.js$|(^|/)generated/')
LOCAL_TESTS = re.compile(r'(?:^|[`\s:])((?:python3? -m )?pytest\b|npx vitest|vitest run|npm (?:run )?(?:test|typecheck)\b|npx tsc)')
LABELS = [  # key, words for the owner, which way is better (-1 lower, 1 higher, 0 neither)
    ('gate_red_pct', 'Gates that ended red (%)', -1), ('gate_median_min', 'Median gate, start to verdict (min)', -1), ('gate_p90_min', 'Slowest tenth of gates (min)', -1),
    ('cloud_test_bad_pct', 'Quick cloud test runs that failed or broke (%)', -1), ('cloud_test_median_s', 'Median quick cloud test run (s)', -1),
    ('test_files', 'Test files', -1), ('test_blocks', 'Tests written', -1), ('test_lines', 'Lines of tests', -1), ('product_lines', 'Lines of product code', 0),
    ('tests_added', 'Test files added in the window', -1), ('tests_deleted', 'Test files deleted in the window', 1), ('suspect_tests', 'Tests that look unable to fail', -1), ('skipped_tests', 'Tests switched off', -1),
    ('tiny_test_files', 'Test files holding 3 tests or fewer', -1), ('magnet_files', 'Files that 1 commit in 10 has to touch', -1),
    ('branches', 'Branches (GitHub)', -1), ('local_branches', 'Branches (this machine)', -1), ('worktrees', 'Extra worktrees', -1), ('open_prs', 'Open pull requests', -1),
    ('tracked_files', 'Files in the repo', -1), ('claude_md_lines', 'CLAUDE.md lines', -1), ('local_test_orders', 'Instructions telling agents to run tests on the PC', -1),
    ('cf_violations', 'Cloudflare house-rule violations', -1), ('import_cycles', 'Import cycles', -1), ('has_size_cap', 'Test size cap in the gate (1 = yes)', 1), ('has_worktree_init', 'One-step worktree setup (1 = yes)', 1)]


def run(cmd, cwd=None, timeout=120):
    try:
        p = subprocess.run(cmd, cwd=cwd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, timeout=timeout)
        return p.returncode, p.stdout.decode('utf8', 'replace'), p.stderr.decode('utf8', 'replace')
    except (OSError, subprocess.TimeoutExpired) as e:
        return 127, '', str(e)


def when(s):
    try:
        return datetime.strptime(s, '%Y-%m-%dT%H:%M:%SZ').replace(tzinfo=timezone.utc).timestamp()
    except ValueError:
        return None


def gates(cache, since):
    """One row per gated sha: verdict, minutes from the log's `started` to the result's end time."""
    out = []
    for f in glob.glob(os.path.join(cache, '*.result')):
        if os.path.getmtime(f) < since: continue
        part = open(f, errors='replace').read().split('\t')
        if len(part) < 5 or part[1] not in ('green', 'red'): continue
        try:
            with open(f[:-7] + '.log', errors='replace') as fh: head = fh.read(4000)
        except OSError: head = ''
        m = re.search(r'started (\S+Z)', head); a, b = when(m.group(1)) if m else None, when(part[4])
        out.append((part[1], (b - a) / 60 if a and b and b > a else None))
    return out


def cloud_tests(cache, since):
    rows = []
    try: lines = open(os.path.join(cache, 'tests', 'runs.tsv'), errors='replace').read().splitlines()
    except OSError: return None
    for l in lines:
        c = l.split('\t'); t = when(c[0])
        if len(c) > 6 and t and t >= since and c[5] in ('GREEN', 'RED', 'ERROR'): rows.append((c[5], int(c[6]) if c[6].isdigit() else None))
    return rows


def measure(repo, days):
    root = run(['git', '-C', repo, 'rev-parse', '--show-toplevel'])[1].strip()
    if not root: sys.exit('scorecard: %s is not a git repo' % repo)
    git = lambda *a: run(['git', '-C', root] + list(a))[1]
    url = git('remote', 'get-url', 'origin').strip(); names = [re.sub(r'\.git$', '', url).split('/')[-1]] if url else []
    main = os.path.dirname(os.path.realpath(git('rev-parse', '--path-format=absolute', '--git-common-dir').strip())); names.append(os.path.basename(main))
    caches = [d for d in (os.path.expanduser('~/.cache/ci-local/' + n) for n in dict.fromkeys(names)) if os.path.isdir(d)]
    base = next((b for b in ('origin/main', 'origin/master') if git('rev-parse', '-q', '--verify', b).strip()), 'HEAD'); since = time.time() - days * 86400
    r = {'repo': names[0], 'path': root, 'base': base, 'sha': git('rev-parse', base).strip(), 'days': days, 'measured': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())}
    m = {k: None for k, _, _ in LABELS}; detail = {}
    g = [x for c in caches for x in gates(c, since)]
    if g:
        m['gate_red_pct'] = round(100 * sum(v == 'red' for v, _ in g) / len(g)); mins = sorted(t for _, t in g if t is not None); detail['gates_counted'] = len(g)
        if mins: m['gate_median_min'] = round(statistics.median(mins), 1); m['gate_p90_min'] = round(mins[-(-9 * (len(mins) - 1) // 10)], 1)
    ct = [x for c in caches for x in (cloud_tests(c, since) or [])]
    if ct:
        m['cloud_test_bad_pct'] = round(100 * sum(v != 'GREEN' for v, _ in ct) / len(ct)); secs = [s for _, s in ct if s]; detail['cloud_tests_counted'] = len(ct)
        if secs: m['cloud_test_median_s'] = round(statistics.median(secs))
    # the tree, read from the commit so that an unsaved checkout changes nothing
    tree = [f for f in git('ls-tree', '-r', '--name-only', base).split('\n') if f]; m['tracked_files'] = len(tree)
    code = [f for f in tree if CODE.search(f) and not SKIP.search(f)]; tests = [f for f in code if TEST.search(f)]
    text = blobs(root, base, code + [f for f in tree if re.search(r'^(CLAUDE|AGENTS|GEMINI|README|REVIEW)\.md$|^(\.claude|\.agents)/.*\.md$|(^|/)CLAUDE\.md$|(^|/)ci-steps\.sh$', f)])
    m['product_lines'] = sum(text.get(f, '').count('\n') for f in code if f not in set(tests)); m['test_files'] = len(tests); m['test_lines'] = sum(text.get(f, '').count('\n') for f in tests)
    sus, skipped, blocks, tiny = collections.Counter(), 0, 0, 0
    for f in tests:
        n, rows = scan_text(f, text.get(f, '')); blocks += n; tiny += 0 < n <= 3
        for row in rows:
            if row[2] == 'SKIPPED': skipped += 1
            elif row[2] in ('NO-ASSERT', 'ALWAYS-TRUE', 'SWALLOWED'): sus[row[2]] += 1
    m.update(test_blocks=blocks, tiny_test_files=tiny, skipped_tests=skipped, suspect_tests=sum(sus.values())); detail['suspects'] = dict(sus)
    log = lambda flt: {f for f in git('log', '--since=%d.days' % days, '--diff-filter=' + flt, '--name-only', '--format=', base).split('\n') if TEST.search(f)}
    m['tests_added'], m['tests_deleted'] = len(log('A')), len(log('D'))
    n = int(git('rev-list', '--count', '--no-merges', '--since=30.days', base).strip() or 0)
    touched = collections.Counter(f for f in git('log', '--since=30.days', '--no-merges', '--name-only', '--format=', base).split('\n') if f)
    if n >= 20: mag = [(k, f) for f, k in touched.most_common(60) if k >= n / 10]; m['magnet_files'] = len(mag); detail['magnets'] = ['%d of %d  %s' % (k, n, f) for k, f in mag[:15]]
    refs = [l for l in git('for-each-ref', '--format=%(refname)').split('\n')]
    m['branches'] = sum(l.startswith('refs/remotes/origin/') and not l.endswith('/HEAD') for l in refs); m['local_branches'] = sum(l.startswith('refs/heads/') for l in refs)
    m['worktrees'] = git('worktree', 'list', '--porcelain').count('worktree ') - 1
    if 'github.com' in url:
        rc, out, _ = run(['gh', 'pr', 'list', '--state', 'open', '--limit', '200', '--json', 'number'], cwd=root)
        if rc == 0: m['open_prs'] = len(json.loads(out or '[]'))
    if 'CLAUDE.md' in text: m['claude_md_lines'] = text['CLAUDE.md'].count('\n')
    docs = [(f, i, l.strip()) for f, t in text.items() if f.endswith('.md') for i, l in enumerate(t.split('\n'), 1) if LOCAL_TESTS.search(l) and not re.search(r'(?i)never|do not|don.t|cloud|not run', l)]
    m['local_test_orders'] = len(docs); detail['local_test_orders'] = ['%s:%d %s' % (f, i, l[:120]) for f, i, l in docs[:12]]
    steps = '\n'.join(t for f, t in text.items() if f.endswith('ci-steps.sh')); m['has_size_cap'] = int(bool(re.search(r'check[-_]test[-_]size', steps))); m['has_worktree_init'] = int('scripts/worktree-init.sh' in tree)
    chk = os.path.expanduser('~/Desktop/Preisser Solutions/_workspace/tools/cf-latency/check_wrangler_compliance.py')
    if any(re.search(r'(^|/)wrangler(\.[^/]+)?\.(toml|jsonc?)$', f) for f in tree) and os.path.exists(chk):
        rc, out, err = run(['python3', chk, root, r['sha']]); bad = [l for l in (out + err).split('\n') if re.search(r'FAIL|VIOLATION|✗|^\s*-\s', l)]
        if rc in (0, 1): m['cf_violations'] = 0 if rc == 0 else max(1, len(bad)); detail['cf'] = bad[:12]
    audit = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'repo-architecture', 'scripts', 'repo_audit.py')
    if os.path.exists(audit):
        out = run(['python3', audit, root], timeout=300)[1]; c = re.search(r'(\d+) import cycles?', out)
        if out: m['import_cycles'] = int(c.group(1)) if c else 0; detail['structure'] = [l[:200] for l in out.split('\n') if re.match(r'- \*\*(ACT|WATCH)', l)]
    r['metrics'], r['detail'] = m, detail
    return r


def blobs(root, base, files):
    """Many files of one commit in one git call."""
    files = list(dict.fromkeys(files)); p = subprocess.run(['git', '-C', root, 'cat-file', '--batch'], input='\n'.join('%s:%s' % (base, f) for f in files).encode() + b'\n', stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
    out, pos, res = p.stdout, 0, {}
    for f in files:
        end = out.find(b'\n', pos)
        if end < 0: break
        head = out[pos:end].split(b' '); pos = end + 1
        if head[-1] == b'missing' or len(head) < 3: continue
        size = int(head[-1]); res[f] = out[pos:pos + size].decode('utf8', 'replace'); pos += size + 1
    return res


def show(v): return '?' if v is None else ('{:,}'.format(v) if isinstance(v, int) else str(v))


def main(a):
    if a[:1] == ['--compare'] and len(a) == 3:
        x, y = (json.load(open(f)) for f in a[1:]); print('%s, %s to %s\n\n| | Before | After | |\n|---|---|---|---|' % (x['repo'], x['measured'][:10], y['measured'][:10]))
        for k, label, way in LABELS:
            p, q = x['metrics'].get(k), y['metrics'].get(k); word = ''
            if p is not None and q is not None and p != q and way: word = 'better' if (q > p) == (way > 0) else 'WORSE'
            if p is not None or q is not None: print('| %s | %s | %s | %s |' % (label, show(p), show(q), word))
        return 0
    if not a or a[0].startswith('-'): print(__doc__); return 2
    days = int(a[a.index('--days') + 1]) if '--days' in a else 14; r = measure(a[0], days)
    if '--json' in a: json.dump(r, open(a[a.index('--json') + 1], 'w'), indent=1)
    print('%s at %s (%s), gates and tests of the last %d days' % (r['repo'], r['sha'][:9], r['base'], days))
    for k, label, _ in LABELS: print('  %-52s %s' % (label, show(r['metrics'][k])))
    for k, v in r['detail'].items(): print('%s: %s' % (k, v if not isinstance(v, list) else ''.join('\n    ' + str(z) for z in v) or 'none'))
    return 0


if __name__ == '__main__': sys.exit(main(sys.argv[1:]))
