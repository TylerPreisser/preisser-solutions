#!/usr/bin/env node
/**
 * Regression bed runner (`node regression/run.mjs`).
 *
 * Discovers every suite runner at `regression/<suite>/run.mjs`, runs each in
 * sorted order, and exits 0 if all pass (or when the bed is an empty scaffold
 * awaiting its first captured fixtures) and 1 if any suite fails.
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PROVENANCE = path.join(HERE, "PROVENANCE.md");

if (!fs.existsSync(PROVENANCE)) {
  console.error("regression: FAIL missing regression/PROVENANCE.md");
  process.exit(1);
}

const entries = fs
  .readdirSync(HERE, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();

const suites = entries
  .map((name) => ({ name, runner: path.join(HERE, name, "run.mjs") }))
  .filter((s) => fs.existsSync(s.runner));

const t0 = Date.now();
if (suites.length === 0) {
  console.log("regression: OK (0 suites — scaffold ready; provenance verified)");
  process.exit(0);
}

let passed = 0;
let failed = 0;
for (const suite of suites) {
  const res = spawnSync(
    process.execPath,
    ["--disable-warning=MODULE_TYPELESS_PACKAGE_JSON", suite.runner],
    { cwd: path.resolve(HERE, ".."), stdio: "inherit" },
  );
  if (res.status === 0) {
    passed += 1;
  } else {
    failed += 1;
    console.error(`regression: FAIL suite ${suite.name} (exit ${res.status ?? "signal"})`);
  }
}

const elapsedMs = Date.now() - t0;
if (failed > 0) {
  console.error(`regression: FAIL (${passed} passed, ${failed} failed, ${elapsedMs}ms)`);
  process.exit(1);
}
console.log(`regression: OK (${passed} suite(s) passed, ${elapsedMs}ms)`);
