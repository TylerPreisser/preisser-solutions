#!/usr/bin/env node
/**
 * Runner wrapper invoked by `scripts/new_tests.py` (and non-blocking quarantine reports).
 *
 * Detects the test kind and enforces its wall-clock cap without relying on a `timeout` binary:
 *   - `*.spec.{ts,js,mts,mjs}`: runs `npx playwright test --project=chromium <file>` (cap: 90s)
 *   - `*.probe.mjs` / `*.test.*` referencing `PS_TEST_BASE_URL`: starts a free-port static
 *     server over `out/`, sets `PS_TEST_BASE_URL`, runs `node <file>` (cap: 60s)
 *   - `*.probe.mjs` / `*.test.*` referencing `playwright` without `PS_TEST_BASE_URL`: runs
 *     `node <file>` directly (cap: 60s)
 *   - pure unit probes (`*.probe.mjs` / `*.test.*`): runs `node <file>` directly (cap: 15s)
 *
 * Usage:
 *   node scripts/run_new_test.mjs [--cap <seconds>] <repo-relative-test-file>
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { spawn } from "node:child_process";

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

function parseArgs(argv) {
  let capOverride = null;
  let file = null;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--cap" && i + 1 < argv.length) {
      capOverride = Number(argv[i + 1]);
      i += 1;
    } else if (!arg.startsWith("-") && !file) {
      file = arg;
    } else {
      console.error(`run_new_test: unexpected argument: ${arg}`);
      process.exit(2);
    }
  }
  if (!file) {
    console.error("Usage: node scripts/run_new_test.mjs [--cap <seconds>] <test-file>");
    process.exit(2);
  }
  if (capOverride !== null && (!Number.isFinite(capOverride) || capOverride <= 0)) {
    console.error(`run_new_test: invalid --cap value: ${capOverride}`);
    process.exit(2);
  }
  return { file, capOverride };
}

function resolveOutFile(outDir, urlPath) {
  let decoded;
  try {
    decoded = decodeURIComponent(urlPath.split("?")[0].split("#")[0]);
  } catch {
    return null;
  }
  const rel = decoded.replace(/^\/+/, "");
  const base = path.resolve(outDir, rel);
  if (base !== outDir && !base.startsWith(outDir + path.sep)) return null;
  const candidates = decoded.endsWith("/")
    ? [path.join(base, "index.html")]
    : [base, `${base}.html`, path.join(base, "index.html")];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate;
  }
  return null;
}

function startStaticServer(outDir) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const target = resolveOutFile(outDir, req.url || "/");
      if (!target) {
        const notFound = path.join(outDir, "404.html");
        if (fs.existsSync(notFound) && fs.statSync(notFound).isFile()) {
          res.writeHead(404, { "content-type": "text/html; charset=utf-8" });
          res.end(fs.readFileSync(notFound));
        } else {
          res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
          res.end("Not found");
        }
        return;
      }
      const ext = path.extname(target).toLowerCase();
      res.writeHead(200, { "content-type": MIME_TYPES[ext] || "application/octet-stream" });
      if (req.method === "HEAD") {
        res.end();
        return;
      }
      fs.createReadStream(target).pipe(res);
    });
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

function killGroup(pid, sig) {
  try {
    process.kill(-pid, sig);
  } catch {
    try {
      process.kill(pid, sig);
    } catch {
      // Child already exited.
    }
  }
}

async function runWithCap(cmd, args, { env, capSeconds, mode, file }) {
  return new Promise((resolve) => {
    const child = spawn(cmd, args, {
      env,
      stdio: "inherit",
      detached: true,
    });
    let settled = false;
    let timedOut = false;

    const finish = (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      process.off("SIGTERM", onSignal);
      process.off("SIGINT", onSignal);
      resolve(code);
    };

    const onSignal = (sig) => {
      killGroup(child.pid, sig);
      finish(128 + (sig === "SIGINT" ? 2 : 15));
    };

    process.on("SIGTERM", onSignal);
    process.on("SIGINT", onSignal);

    const timer = setTimeout(() => {
      timedOut = true;
      console.error(`run_new_test: TIMEOUT ${file} (${mode}) exceeded ${capSeconds}s cap; killing process group`);
      killGroup(child.pid, "SIGKILL");
      finish(124);
    }, Math.round(capSeconds * 1000));

    child.on("error", (err) => {
      console.error(`run_new_test: failed to spawn ${cmd}: ${err.message}`);
      finish(1);
    });
    child.on("exit", (code, signal) => {
      if (timedOut) {
        finish(124);
      } else if (signal) {
        finish(128);
      } else {
        finish(code ?? 1);
      }
    });
  });
}

async function main() {
  const { file, capOverride } = parseArgs(process.argv.slice(2));
  const root = process.cwd();
  const absFile = path.resolve(root, file);
  if (!fs.existsSync(absFile)) {
    console.error(`run_new_test: file not found: ${file}`);
    process.exit(2);
  }

  let mode;
  let defaultCap;
  let cmd;
  let cmdArgs;
  let needsServer = false;

  if (/\.spec\.[mc]?[jt]sx?$/i.test(file)) {
    mode = "spec";
    defaultCap = 90;
    cmd = "npx";
    cmdArgs = ["playwright", "test", "--project=chromium", file];
  } else {
    const src = fs.readFileSync(absFile, "utf8");
    needsServer = /\bPS_TEST_BASE_URL\b/.test(src);
    const usesPlaywright = /\bplaywright\b/.test(src);
    if (needsServer) {
      mode = "browser-probe";
      defaultCap = 60;
    } else if (usesPlaywright) {
      mode = "playwright-probe";
      defaultCap = 60;
    } else {
      mode = "unit-probe";
      defaultCap = 15;
    }
    cmd = process.execPath;
    cmdArgs = ["--disable-warning=MODULE_TYPELESS_PACKAGE_JSON", file];
  }

  const capSeconds = capOverride ?? defaultCap;
  const childEnv = { ...process.env };
  let server = null;

  try {
    if (needsServer) {
      const outDir = path.resolve(root, process.env.PS_OUT_DIR || "out");
      if (!fs.existsSync(outDir) || !fs.statSync(outDir).isDirectory()) {
        console.error(`run_new_test: ${file} requires PS_TEST_BASE_URL, but ${outDir} does not exist (run build first)`);
        process.exit(2);
      }
      const started = await startStaticServer(outDir);
      server = started.server;
      childEnv.PS_TEST_BASE_URL = `http://127.0.0.1:${started.port}`;
    }
    const code = await runWithCap(cmd, cmdArgs, {
      env: childEnv,
      capSeconds,
      mode,
      file,
    });
    process.exitCode = code;
  } finally {
    if (server) {
      await new Promise((resolve) => server.close(() => resolve()));
    }
  }
}

await main();
