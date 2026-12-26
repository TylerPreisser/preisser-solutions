#!/usr/bin/env python3
"""quarantine.py: failing, flaky or slow tests stop blocking the gate without being forgotten. One line per test file in tests/quarantine.txt (or --file):
     <test file> | <last day, YYYY-MM-DD, at most 14 days away> | <why, and what would end it>
  quarantine.py <repo> check                 first gate step: exit 1 on an entry that is past its day, has no reason, names no file, or when more than 10 files are in it
  quarantine.py <repo> gate <glob> [...]     prints the test files the gate runs: every tracked match that is not in quarantine
  quarantine.py <repo> list                  prints the quarantined files, for the nightly to run without failing on them
A test of money, access or personal data is fixed at once, never parked: an entry whose reason or path says so is refused (--also adds words).
Past its day it is fixed or deleted. Nothing is moved to a third day by editing the date: git history is read and a second date for the same file is refused. Python 3.9, standard library."""
import datetime, fnmatch, os, re, subprocess, sys

MAX, DAYS = 10, 14
NEVER = r'pay|charge|checkout|refund|price|money|stripe|auth|sign-?in|session|access|csrf|consent|privacy|leak'


def entries(root, name):
    p = os.path.join(root, name)
    for n, l in enumerate(open(p, encoding='utf8') if os.path.exists(p) else [], 1):
        l = l.strip()
        if l and l[0] != '#': yield n, [x.strip() for x in l.split('|', 2)]


def main(a):
    if len(a) < 2 or a[1] not in ('check', 'gate', 'list'): print(__doc__); return 2
    opt = lambda k, d: a[a.index(k) + 1] if k in a else d; root, what = a[0], a[1]; name = opt('--file', 'tests/quarantine.txt'); E = list(entries(root, name)); parked = {e[0] for _, e in E}
    git = lambda *x: subprocess.run(['git', '-C', root] + list(x), stdout=subprocess.PIPE, stderr=subprocess.DEVNULL).stdout.decode('utf8', 'replace')
    if what == 'list': print('\n'.join(sorted(parked))); return 0
    if what == 'gate':
        globs = [x for x in a[2:] if not x.startswith('--') and x != name]; files = [f for f in git('ls-files').split('\n') if any(fnmatch.fnmatch(f, g) for g in globs) and f not in parked and os.path.exists(os.path.join(root, f))]
        print('\n'.join(files)); return 0 if files else 1
    today = datetime.date.fromisoformat(opt('--today', datetime.date.today().isoformat())); never = re.compile(NEVER + ('|' + opt('--also', '') if '--also' in a else ''), re.I); bad = []
    past = git('log', '--format=', '-p', '--', name)
    for n, e in E:
        at = '%s:%d ' % (name, n)
        if len(e) < 3 or len(e[2]) < 15: bad.append(at + 'needs: file | YYYY-MM-DD | why, and what would end it'); continue
        try: day = datetime.date.fromisoformat(e[1])
        except ValueError: bad.append(at + '%r is not a date' % e[1]); continue
        if not os.path.exists(os.path.join(root, e[0])): bad.append(at + e[0] + ' does not exist: take the line out')
        if day < today: bad.append(at + '%s was due %s: fix it or delete it now' % (e[0], e[1]))
        if (day - today).days > DAYS: bad.append(at + 'at most %d days: %s is too far' % (DAYS, e[1]))
        if never.search(e[0] + ' ' + e[2]): bad.append(at + '%s guards money, access or personal data: fix it, it cannot be parked' % e[0])
        dates = {m for m in re.findall(r'^\+%s\s*\|\s*(\d{4}-\d\d-\d\d)' % re.escape(e[0]), past, re.M)} | {e[1]}
        if len(dates) > 1: bad.append(at + '%s already had another day (%s): fix it or delete it' % (e[0], ', '.join(sorted(dates - {e[1]}))))
    if len(E) > MAX: bad.append('%s holds %d files, the most is %d' % (name, len(E), MAX))
    for b in bad: print(b)
    print('quarantine: %s, %d parked' % ('%d to fix' % len(bad) if bad else 'OK', len(E))); return 1 if bad else 0


if __name__ == '__main__': sys.exit(main(sys.argv[1:]))
