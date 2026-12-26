#!/usr/bin/env python3
"""false_tests.py: tests that go green without proving anything. Read-only; a list of SUSPECTS for a reader to judge, never a delete list.
  false_tests.py <worktree> [--tsv out.tsv]
Kinds: NO-ASSERT    the test body checks nothing (no expect/assert in it, nor a call to a helper of the file that has one)
       ALWAYS-TRUE  expect(true).toBe(true), assert True, expect(x).toBe(x)
       SWALLOWED    a catch or except that hides the failure inside a test
       MOCK-ONLY    every check in the body only asks whether a mock was called
       SOURCE-TEXT  reads the repo's own source as text and matches words in it
       WORDS        checks the wording, links or markup of a page: goes out of date each time somebody improves the page
       CLOCK        waits a fixed time, or reads the real clock: green by day, red at night or under load
       SKIPPED      switched off (skip, todo, xit), so it guards nothing
Python 3.9, standard library only."""
import collections, os, re, subprocess, sys

TEST = re.compile(r'(\.(test|spec|case|probe)\.[mc]?[jt]sx?$|(^|/)test_[^/]+\.py$|_test\.(py|go)$)')
JS_START = re.compile(r'^([ \t]*)(?:await\s+)?(?:it|test|check)((?:\.(?!describe|step|use|extend|before|after|info|setTimeout|slow)\w+)*)\s*(?:\(|`)', re.M)
CHECK = re.compile(r'\bexpect\w*\s*[(.<]|\bassert\w*\b|\.should\b|\bt\.(?:is|ok|equal|deepEqual|true|false|throws|like|not)\b|\.rejects\b|\bfail\s*\(|pytest\.raises|self\.assert|toMatchSnapshot|\bstrictEqual\b')
SAME = re.compile(r'expect\(\s*(true|false|1|0|null|undefined|"[^"]*"|\'[^\']*\'|[A-Za-z_$][\w$.]*)\s*\)\s*\.(?:toBe|toEqual|toStrictEqual)\(\s*\1\s*\)|expect\(\s*true\s*\)\.toBeTruthy\(\)|assert(?:\.ok)?\(\s*true\s*\)|^\s*assert True\s*(?:#.*)?$', re.M)
SWALLOW = re.compile(r'catch\s*(?:\(\s*\w*\s*\))?\s*\{\s*(?://[^\n]*\s*)?\}|\.catch\(\s*\(\s*\w*\s*\)\s*=>\s*(?:\{\s*\}|undefined|null|void 0)\s*\)|except(?:\s+\w+)?\s*:\s*\n\s*pass\b')
MOCK = re.compile(r'\.(?:not\.)?toHaveBeen\w+|\.assert_(?:not_)?called\w*|assert_has_calls'); EXPECT = re.compile(r'\bexpect\s*\(|\bassert\b|\.assert_\w+')
SRC = re.compile(r'readFileSync\([^)]*(?:src/|\.\./src|\.tsx?|\.mjs|\.css)|\?raw[\'"]|read_text\(\)|open\([^)]*\.(?:js|ts|tsx|py|css)[\'"]'); WORDS = re.compile(r'toMatch\(|toContain\(|\.match\(|re\.search|includes\(|\bin (?:src|source|text|code)\b')
CLOCK = re.compile(r'waitForTimeout\(|setTimeout\([^,]*,\s*\d{2,}|\btime\.sleep\(|\bsleep\(\s*\d|Date\.now\(\)|new Date\(\)|datetime\.(?:now|utcnow)\('); FAKE = re.compile(r'useFakeTimers|setSystemTime|freeze_time|page\.clock')

LITERAL = r"""'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`"""
SAYS = re.compile(r'(\.not)?\.(?:toContain|toMatch|toBe|toEqual|toHaveText|toContainText)\(\s*(' + LITERAL + r'|/(?:\\.|[^/\\\n])+/[a-z]*)\s*[,)]'); PY_SAYS = re.compile(r'\bassert\s+(' + LITERAL + r')\s+(not )?in\b')
# node:assert: assert.match / doesNotMatch(page, x), assert[.ok]([!]page.includes(x))
NODE_SAYS = re.compile(r'\bassert\.(match|doesNotMatch)\([^;\n]*?,\s*(' + LITERAL + r'|/(?:\\.|[^/\\\n])+/[a-z]*)\s*[,)]')
NODE_HAS = re.compile(r'\bassert(?:\.ok)?\(\s*(!?)[^;\n]*?\.includes\(\s*(' + LITERAL + r')\s*\)')
PAGE = re.compile(r'\.text\(\)|[Hh]tml\b|<!doctype|innerText|textContent|markup|render\w*\(|\bpage\b')


def words(raw, py=False):
    """[(literal, offset, negated)]: what a test expects a page to say or link to."""
    if not PAGE.search(raw): return []
    out = [(m.group(1), m.start(1), bool(m.group(2))) for m in PY_SAYS.finditer(raw)] if py else [(m.group(2), m.start(2), bool(m.group(1))) for m in SAYS.finditer(raw)]
    if not py:
        out += [(m.group(2), m.start(2), m.group(1) == 'doesNotMatch') for m in NODE_SAYS.finditer(raw)]
        out += [(m.group(2), m.start(2), bool(m.group(1))) for m in NODE_HAS.finditer(raw)]
    return [(l[1:].rstrip('gimsuy')[:-1] if l[0] == '/' else l[1:-1], at, no) for l, at, no in out if re.search(r"[A-Za-z][a-z']+ [A-Za-z']+|(?:href|class|data-[\w-]+|aria-[\w-]+)=", l)]


def blank(src):
    """Comments and string bodies become spaces, so a bracket or the word expect inside one does not count. Offsets stay the same."""
    out, i, n, stack = list(src), 0, len(src), []
    while i < n:
        c, two = src[i], src[i:i + 2]
        if two == '//' and (i == 0 or src[i - 1] != ':'):
            while i < n and src[i] != '\n': out[i] = ' '; i += 1
        elif two == '/*':
            e = src.find('*/', i + 2); e = n if e < 0 else e + 2
            for k in range(i, e):
                if src[k] != '\n': out[k] = ' '
            i = e
        elif c == '/' and re.search(r'(?:[(,=:\[!&|?{};\n]|=>|\breturn)\s*$', src[max(0, i - 12):i] or '\n') and re.match(r'/(?![*/])(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n\[])+/', src[i:i + 400]):
            e = i + re.match(r'/(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^/\\\n\[])+/', src[i:i + 400]).end()
            for k in range(i, e): out[k] = ' '
            i = e
        elif c in '\'"`':
            i += 1
            while i < n and src[i] != c:
                if c != '`' and src[i] == '\n': break
                if c == '`' and src[i:i + 2] == '${':  # keep the code inside a template, blank the words
                    d = 1; i += 2
                    while i < n and d: d += (src[i] == '{') - (src[i] == '}'); i += 1
                    continue
                w = 2 if src[i] == '\\' else 1
                for k in range(i, min(n, i + w)):
                    if src[k] != '\n': out[k] = ' '
                i += w
            i += 1
        else: i += 1
    return ''.join(out)


def close(code, at):
    d = 0
    for i in range(at, len(code)):
        if code[i] in '([{': d += 1
        elif code[i] in ')]}':
            d -= 1
            if d <= 0: return i + 1
    return len(code)


def js_tests(src, code):
    for m in JS_START.finditer(code):
        p = code.find('(', m.end() - 1)
        if p < 0: continue
        e = close(code, p)
        if m.group(2) and re.search(r'\.(each|for|runIf|skipIf)', m.group(2)) and code[e:e + 1] == '(': p, e = e, close(code, e)  # it.each(table)(name, fn)
        t = re.match(r'\s*([\'"`])(.*?)(?<!\\)\1', src[p + 1:e], re.S)
        if not t and (m.group(2) or re.match(r'\s*\)', src[p + 1:e] or ')')): continue  # test.setTimeout(..), test.skip(condition): not a test
        yield m.start() + len(m.group(1)), e, (t.group(2) if t else '(title is a variable)').split('\n')[0][:110], m.group(2)


def py_tests(src):
    L = src.split('\n'); off = [0]
    for l in L: off.append(off[-1] + len(l) + 1)
    for i, l in enumerate(L):
        m = re.match(r'([ \t]*)(?:async )?def (test_\w+)\(', l)
        if not m: continue
        j = i + 1
        while j < len(L) and (not L[j].strip() or len(L[j]) - len(L[j].lstrip()) > len(m.group(1)) or re.match(r'\s*\)', L[j])): j += 1
        dec = '\n'.join(L[max(0, i - 3):i]); yield off[i], min(off[j], len(src)), m.group(2), '.skip' if re.search(r'@pytest\.mark\.skip\b|@unittest\.skip\b', dec) else ''


def helpers(code, py):
    """Names of functions in this file that check something themselves (two rounds, so a helper of a helper counts)."""
    F = re.compile(r'^[ \t]*(?:async )?def (\w+)\(', re.M) if py else re.compile(r'(?:function\s+(\w+)\s*(?:<[^>(]*>)?\(|(?:const|let)\s+(\w+)\s*(?::[^=\n]+)?=\s*(?:async\s*)?(?:<[^>(]*>)?\()')
    body = {}
    for m in F.finditer(code):
        name = next(x for x in m.groups() if x)
        if py:  # to the next line that is not indented deeper than the def
            ind = len(m.group(0)) - len(m.group(0).lstrip()); e = re.compile(r'^[ \t]{0,%d}[^\s)]' % ind, re.M).search(code, code.find('\n', m.end()) + 1); body[name] = code[m.end():e.start() if e else len(code)]
        else: body[name] = code[m.end() - 1:close(code, code.find('{', m.end()) if code.find('{', m.end()) > 0 else m.end())]
    ok = {n for n, b in body.items() if CHECK.search(b)}
    for _ in range(2): ok |= {n for n, b in body.items() if any(re.search(r'\b%s\(' % re.escape(o), b) for o in ok)}
    return ok


def guarded(body, at):
    """The code whose failure a swallow at `at` hides: its try block, or the one statement a .catch() hangs on."""
    if body[at:at + 1] == '.': return body[max(body.rfind(c, 0, at) for c in ';\n') + 1:at]
    t = max([m.start() for m in re.finditer(r'\btry\b', body[:at])] or [at]); return body[t:at]


def scan_text(path, src):
    """(how many tests, [(path, line, kind, title, why)])"""
    if re.search(r'\.go$', path): return len(re.findall(r'^func Test', src, re.M)), []
    py = path.endswith('.py'); code = src if py else blank(src); tests = list(py_tests(src) if py else js_tests(src, code)); rows = []
    if not tests: return 0, rows
    ok = helpers(code, py); imported = set(re.findall(r'\b(\w*(?:expect|assert|check|verify|must|should|prove)\w*)\b\s*\(', code, re.I)); fake = FAKE.search(code)
    if not py: ok.discard('check'); imported.discard('check')  # probe runner wrapper, not an assertion itself
    for names in re.findall(r'import\s*\{([^}]*)\}\s*from\s*[\'"]\.[^\'"]*(?:test|help|harness|fixture|support|setup|util|world|/_)[^\'"]*[\'"]', src, re.I): imported |= {x.split(' as ')[-1].strip() for x in names.split(',')}  # a shared test helper may check for it
    if py: imported |= {n.strip() for l in re.findall(r'^from (?:tests?|\.|conftest|\w*(?:help|harness|util)\w*)[\w.]* import (.+)$', src, re.M) for n in l.strip('()').split(',')}
    for a, e, title, mods in tests:
        body, raw = code[a:e], src[a:e]; line = src.count('\n', 0, a) + 1; add = lambda k, why: rows.append((path, line, k, title, why))
        if re.search(r'\.(skip|todo)\b', mods): add('SKIPPED', 'switched off'); continue
        calls = set(re.findall(r'\b(\w+)\s*\(', body)) - ({title} if py else set())
        if not CHECK.search(body) and not (calls & ok) and not (calls & imported): add('NO-ASSERT', 'nothing in the body can turn it red but a crash')
        s = SAME.search(raw)
        if s: add('ALWAYS-TRUE', ' '.join(s.group(0).split())[:80])
        if any(CHECK.search(guarded(body, w.start())) for w in SWALLOW.finditer(raw)): add('SWALLOWED', 'the check sits where its failure is caught and dropped')
        c = EXPECT.findall(body)
        if c and len(MOCK.findall(body)) >= len(c) and not (calls & ok): add('MOCK-ONLY', '%d checks, all on mocks' % len(c))
        if SRC.search(raw) and WORDS.search(raw): add('SOURCE-TEXT', 'matches words in a file of the repo')
        w = words(raw, py)
        if w: add('WORDS', '%d of %d checks: %s' % (len(w), max(len(c), len(w)), w[0][0][:50]))
        if CLOCK.search(body) and not fake: add('CLOCK', ' '.join(CLOCK.search(body).group(0).split())[:60])
    return len(tests), rows


def main(a):
    if not a or a[0].startswith('-'): print(__doc__); return 2
    root = os.path.realpath(a[0]); p = subprocess.run(['git', '-C', root, 'ls-files', '-z'], stdout=subprocess.PIPE)
    files = [f for f in p.stdout.decode('utf8', 'replace').split('\0') if TEST.search(f) and os.path.exists(os.path.join(root, f))]
    if not files: print('false_tests: no test file found in %s (a scan of nothing is not a pass)' % root); return 1
    n, rows = 0, []
    for f in files: k, r = scan_text(f, open(os.path.join(root, f), errors='replace').read()); n += k; rows += r
    c = collections.Counter(r[2] for r in rows); print('%d tests in %d files; suspects: %s' % (n, len(files), dict(c) or 'none'))
    if '--tsv' in a:
        with open(a[a.index('--tsv') + 1], 'w') as out: out.write('file\tline\tkind\ttitle\twhy\n' + ''.join('\t'.join(str(x).replace('\t', ' ') for x in r) + '\n' for r in rows))
    else:
        for r in rows[:60]: print('  %s:%d %s "%s" (%s)' % r)
        if len(rows) > 60: print('  ... %d more; use --tsv' % (len(rows) - 60))
    return 0


if __name__ == '__main__': sys.exit(main(sys.argv[1:]))
