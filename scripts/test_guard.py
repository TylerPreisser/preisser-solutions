#!/usr/bin/env python3
"""test_guard.py: no out-of-date test, and no new test that guards nothing. Reads git only, runs nothing, takes seconds: before a merge and as the first gate step.
  test_guard.py <repo> [--base origin/main] [--head HEAD]        exit 1 when it finds one
OUT OF DATE   a test expects a phrase that this change took out of the product. Change or delete that test in the same change.
              Phrases only: attributes such as data-kind="book" are mostly built from parts, and all five such alarms on hourcraft were false (12-25).
NEW           a test this change adds that cannot fail, only checks its own mocks, reads source as text, or whose checks are at least half about a page's wording. Delete it, or make it check the outcome.
              A real one says why it stays, on a line inside it:   // keeps: bug 2026-12-24 <what happened>   or   // keeps: money|access|consent|privacy|data|filing <the rule>
Only what the change touches is judged, so an ordinary edit never has to update anything here. Python 3.9, standard library only."""
import html, os, re, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from false_tests import TEST, blank, js_tests, py_tests, scan_text, words
from scorecard import CODE, SKIP, blobs

KEEPS = re.compile(r'(?://|#|\*)\s*keeps:\s*(?:bug\s+\d{4}-\d\d-\d\d\s+\S+|(?:money|access|consent|privacy|data|filing)\s+\S+)', re.I); REFUSED = ('NO-ASSERT', 'ALWAYS-TRUE', 'SWALLOWED', 'MOCK-ONLY', 'SOURCE-TEXT', 'WORDS'); IS_TEST = re.compile(r'(^|/)(tests?|__tests__|regression|e2e|fixtures?)/')


def main(a):
    if not a or a[0].startswith('-'): print(__doc__); return 2
    opt = lambda k, d: a[a.index(k) + 1] if k in a else d; root = a[0]
    def git(*x):
        p = subprocess.run(['git', '-C', root] + list(x), stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        if p.returncode: sys.exit('test_guard: git %s: %s' % (x[0], p.stderr.decode()[:200]))
        return p.stdout.decode('utf8', 'replace')
    head = git('rev-parse', opt('--head', 'HEAD')).strip(); base = git('merge-base', opt('--base', 'origin/main'), head).strip()
    ls = lambda ref: [f for f in git('ls-tree', '-r', '--name-only', ref).split('\n') if CODE.search(f) and not SKIP.search(f)]
    changed = set(git('diff', '--name-only', '--no-renames', base, head).split('\n')) - {''}; now, was = ls(head), ls(base); product = lambda L: [f for f in L if not TEST.search(f) and not IS_TEST.search(f)]
    if not changed: print('test_guard: nothing changed'); return 0
    old = blobs(root, base, [f for f in product(was) if f in changed]); gone_from = '\n'.join(old.values()); bad = []
    tests = blobs(root, head, [f for f in now if TEST.search(f)])
    if gone_from:
        still = html.unescape('\n'.join(blobs(root, head, product(now)).values())); gone_from = html.unescape(gone_from)
        for f, src in tests.items():
            no_cmt = re.sub(r'#[^\n]*', '', src) if f.endswith('.py') else re.sub(r'/\*[\s\S]*?\*/|(?<!:)//[^\n]*', '', src)
            said = words(src, f.endswith('.py')); own = {l for l, _, _ in said if no_cmt.count(l) > sum(x[0] == l for x in said)}   # the test's own data says it: not the product's words
            for lit, at, no in said:
                if lit in own: continue
                plain = html.unescape(re.sub(r'\\(.)', r'\1', lit))
                if not no and len(plain) > 5 and not re.search(r'\$\{|[<>]|="', plain) and plain in gone_from and plain not in still: bad.append('OUT OF DATE  %s:%d expects "%s", which this change took out of the product' % (f, src.count('\n', 0, at) + 1, plain[:90]))
    titles = lambda src, f: {t for _, _, t, _ in (py_tests(src) if f.endswith('.py') else js_tests(src, blank(src)))}
    touched = [f for f in tests if f in changed]
    if touched:
        before = blobs(root, base, [f for f in was if TEST.search(f) and f in changed]); known = {t for f, src in before.items() for t in titles(src, f)}   # a moved test is not a new one
        for f in touched:
            src = tests[f]; L = src.split('\n')
            for _, line, kind, title, why in scan_text(f, src)[1]:
                if kind not in REFUSED or title in known: continue
                n = re.match(r'(\d+) of (\d+)', why)
                if kind == 'WORDS' and n and 2 * int(n.group(1)) < int(n.group(2)): continue   # mostly outcomes, a few words
                end = next((i for i in range(line, len(L)) if re.match(r'\s*(?:(?:await\s+)?(?:it|test|check))(?:\.\w+)*\(|\s*(?:async )?def test_', L[i])), len(L))
                if not KEEPS.search('\n'.join(L[max(0, line - 2):end])): bad.append('NEW %-12s %s:%d "%s" (%s)' % (kind, f, line, title[:70], why))
    bad = list(dict.fromkeys(bad))
    for b in bad: print(b)
    print('test_guard: %s (%d files changed since %s, %d test files read)' % ('%d to fix' % len(bad) if bad else 'OK', len(changed), base[:9], len(tests))); return 1 if bad else 0


if __name__ == '__main__': sys.exit(main(sys.argv[1:]))
