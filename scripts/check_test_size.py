#!/usr/bin/env python3
"""Guardrail: enforce a hard ceiling on test/probe suite size under tests/.

Counts all test/probe/spec files across tests/** (including tests/e2e/**) for
file count, test/check count, and line count, plus total code lines across all
files under tests/** so helper folders cannot hide test bloat. Ceilings are
set ~10% above the post-purge suite baseline (2026-12-25).
"""
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TESTS_DIR = os.path.join(ROOT, "tests")

CODE_EXTS = (".js", ".mjs", ".cjs", ".ts", ".tsx")
HELPER_DIRS = ("tests/e2e/lib/", "tests/support/")

# Post-purge baseline (2026-12-25): 9 test files, 59 checks/tests, 3,289 test lines, 4,425 total tests/** code lines.
# Ceilings are ~10% above baseline.
MAX_TEST_FILES = 10
MAX_TEST_CASES = 65
MAX_TEST_LINES = 3620
MAX_ALL_CODE_LINES = 4870

CHECK_RE = re.compile(r"^\s*(?:await\s+)?check\s*\(", re.MULTILINE)
TEST_RE = re.compile(r"^\s*(?:test|it)(?:\.(?:only|fixme|concurrent))?\s*\(", re.MULTILINE)


def count_lines(text):
    if not text:
        return 0
    return text.count("\n") + (0 if text.endswith("\n") else 1)


def is_test_file(rel):
    base = os.path.basename(rel)
    if any(tok in base for tok in (".probe.", ".spec.", ".test.")):
        return True
    for prefix in HELPER_DIRS:
        if rel.startswith(prefix):
            return False
    return True


def main():
    if not os.path.isdir(TESTS_DIR):
        print("FAIL check_test_size: tests/ directory not found")
        return 1

    test_files = []
    all_code_files = []
    for dirpath, dirnames, filenames in os.walk(TESTS_DIR):
        dirnames[:] = sorted(d for d in dirnames if not d.startswith("."))
        for fname in sorted(filenames):
            if not fname.endswith(CODE_EXTS):
                continue
            full = os.path.join(dirpath, fname)
            rel = os.path.relpath(full, ROOT).replace(os.sep, "/")
            all_code_files.append((rel, full))
            if is_test_file(rel):
                test_files.append((rel, full))

    test_lines = 0
    test_cases = 0
    for rel, full in test_files:
        src = open(full, encoding="utf8").read()
        test_lines += count_lines(src)
        n = len(CHECK_RE.findall(src)) + len(TEST_RE.findall(src))
        if rel == "tests/demo-privacy.probe.mjs" and n == 0:
            n = 2  # main() + runSelfTest()
        test_cases += n

    all_code_lines = 0
    for _, full in all_code_files:
        all_code_lines += count_lines(open(full, encoding="utf8").read())

    failures = []
    if len(test_files) > MAX_TEST_FILES:
        failures.append(
            "test files: %d > cap %d" % (len(test_files), MAX_TEST_FILES)
        )
    if test_cases > MAX_TEST_CASES:
        failures.append(
            "checks/tests: %d > cap %d" % (test_cases, MAX_TEST_CASES)
        )
    if test_lines > MAX_TEST_LINES:
        failures.append(
            "test/probe/spec lines: %d > cap %d" % (test_lines, MAX_TEST_LINES)
        )
    if all_code_lines > MAX_ALL_CODE_LINES:
        failures.append(
            "all tests/** code lines: %d > cap %d" % (all_code_lines, MAX_ALL_CODE_LINES)
        )

    summary = (
        "files=%d/%d checks=%d/%d test_lines=%d/%d all_tests_code_lines=%d/%d"
        % (
            len(test_files),
            MAX_TEST_FILES,
            test_cases,
            MAX_TEST_CASES,
            test_lines,
            MAX_TEST_LINES,
            all_code_lines,
            MAX_ALL_CODE_LINES,
        )
    )
    if failures:
        print("FAIL check_test_size: " + "; ".join(failures))
        print("     " + summary)
        return 1

    print("PASS check_test_size: " + summary)
    return 0


if __name__ == "__main__":
    sys.exit(main())
