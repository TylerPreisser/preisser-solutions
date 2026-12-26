#!/usr/bin/env python3
"""new_tests.py: a new test file proves itself before it may stay: run alone, three times in a row, green each time, and quick. Runs tests, so in the gate or the quick cloud run, never on the PC.
  new_tests.py <repo> --run '<command with {file}>' [--base origin/main] [--runs 3] [--cap 15] [--glob '*.test.mjs']
Only files this change ADDS are run (a renamed file is not new). It fails on a red, on a different verdict between runs, on a file that needs another file to have run first, and on one that is not
finished after --cap seconds (a hang: an open server, timer or connection, or simply too slow). Example runs: 'node --test {file}'   'npx vitest run {file}'   'python3 -m pytest -q {file}'
Python 3.9, standard library."""
import fnmatch, os, shlex, signal, subprocess, sys, time


def main(a):
    if not a or a[0].startswith('-') or '--run' not in a: print(__doc__); return 2
    opt = lambda k, d: a[a.index(k) + 1] if k in a else d; root, cmd, runs, cap = a[0], opt('--run', ''), int(opt('--runs', 3)), float(opt('--cap', 15)); globs = opt('--glob', '*.test.*,*.spec.*,test_*.py,*_test.py').split(',')
    def git(*x):
        p = subprocess.run(['git', '-C', root] + list(x), stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        if p.returncode: sys.exit('new_tests: git %s: %s' % (x[0], p.stderr.decode()[:200]))
        return p.stdout.decode('utf8', 'replace')
    base = git('merge-base', opt('--base', 'origin/main'), 'HEAD').strip(); new = [f for f in git('diff', '--name-only', '-M', '--diff-filter=A', base, 'HEAD').split('\n') if f and any(fnmatch.fnmatch(os.path.basename(f), g) for g in globs)]; bad = 0
    for f in new:
        seen = []
        for _ in range(runs):
            t = time.time(); p = subprocess.Popen(cmd.replace('{file}', shlex.quote(f)), shell=True, cwd=root, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, start_new_session=True)
            try: out = p.communicate(timeout=cap)[0]; seen.append('green' if p.returncode == 0 else 'red')
            except subprocess.TimeoutExpired: os.killpg(p.pid, signal.SIGKILL); out = p.communicate()[0]; seen.append('not finished after %g s' % cap)
            seen[-1] += ' %.1fs' % (time.time() - t)
            if not seen[-1].startswith('green'): print(out.decode('utf8', 'replace')[-1500:]); break
        ok = len(seen) == runs and all(s.startswith('green') for s in seen); bad += not ok; print('%s %s: %s' % ('ok ' if ok else 'BAD', f, ', '.join(seen)))
    print('new_tests: %s, %d new test files, each alone %d times' % ('%d to fix' % bad if bad else 'OK', len(new), runs)); return 1 if bad else 0


if __name__ == '__main__': sys.exit(main(sys.argv[1:]))
