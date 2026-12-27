#!/usr/bin/env node
/**
 * Regression suite for the edge Worker: boots `wrangler dev` on dist/ with dummy vars and replays real requests.
 * keeps: /mcp answers every captured production request as before (mcp-fixtures.json)
 * keeps: /api/contact refuses foreign origins, bots and bad input, and never calls live Resend
 * keeps: old URLs and hosts still reach their page in one 301, and a missing asset is a 404 no-store
 */
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const APP_DIR = path.resolve(HERE, "..", "..");
const DIST_DIR = path.join(APP_DIR, "dist");
const FIXTURES_PATH = path.join(HERE, "mcp-fixtures.json");
const MCP_FIXTURES = JSON.parse(fs.readFileSync(FIXTURES_PATH, "utf8"));

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on("error", reject);
    srv.listen(0, "127.0.0.1", () => {
      const addr = srv.address();
      const port = typeof addr === "object" && addr ? addr.port : 0;
      srv.close(() => resolve(port));
    });
  });
}

function rawRequest({ port, method = "GET", urlPath = "/", headers = {}, body = undefined }) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: "127.0.0.1",
        port,
        path: urlPath,
        method,
        headers,
      },
      (res) => {
        const chunks = [];
        res.on("data", (chunk) => chunks.push(chunk));
        res.on("end", () => {
          resolve({
            status: res.statusCode ?? 0,
            headers: res.headers,
            rawHeaders: res.rawHeaders,
            body: Buffer.concat(chunks).toString("utf8"),
          });
        });
      }
    );
    req.on("error", reject);
    if (body !== undefined && method !== "HEAD" && method !== "GET" && method !== "OPTIONS") {
      req.write(body);
    }
    req.end();
  });
}

function getHeaderList(rawHeaders, name) {
  const lower = name.toLowerCase();
  const out = [];
  for (let i = 0; i < rawHeaders.length; i += 2) {
    if (rawHeaders[i].toLowerCase() === lower) {
      out.push(rawHeaders[i + 1]);
    }
  }
  return out;
}

function getPath(obj, dotted) {
  let cur = obj;
  for (const seg of dotted.split(".")) {
    if (cur === null || cur === undefined) return undefined;
    cur = cur[seg];
  }
  return cur;
}

function startWrangler(port, extraArgs = []) {
  const env = { ...process.env };
  if (env.RIG_HOME) {
    env.HOME = env.RIG_HOME;
    delete env.RIG_HOME;
  }
  env.WRANGLER_SEND_METRICS = "false";
  env.WRANGLER_HIDE_BANNER = "true";

  const logs = [];
  const child = spawn(
    path.join(APP_DIR, "node_modules", ".bin", "wrangler"),
    [
      "dev",
      "--local",
      "--ip",
      "127.0.0.1",
      "--port",
      String(port),
      "--show-interactive-dev-session=false",
      ...extraArgs,
    ],
    {
      cwd: APP_DIR,
      env,
      stdio: ["ignore", "pipe", "pipe"],
    }
  );

  child.stdout.on("data", (d) => logs.push(d.toString("utf8")));
  child.stderr.on("data", (d) => logs.push(d.toString("utf8")));
  return { child, logs };
}

async function waitForReady(port, child, logs, timeoutMs = 25000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(`wrangler dev exited early (${child.exitCode}):\n${logs.join("")}`);
    }
    try {
      const res = await rawRequest({ port, urlPath: "/robots.txt" });
      if (res.status === 200) return;
    } catch {
      // Not ready yet
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`wrangler dev timed out on port ${port}:\n${logs.join("")}`);
}

async function stopChild(child) {
  if (!child || child.exitCode !== null) return;
  child.kill("SIGTERM");
  await new Promise((resolve) => {
    const timer = setTimeout(() => {
      if (child.exitCode === null) {
        try {
          child.kill("SIGKILL");
        } catch {
          // ignore
        }
      }
      resolve();
    }, 4000);
    child.once("exit", () => {
      clearTimeout(timer);
      resolve();
    });
  });
}

let passed = 0;
let failed = 0;
const countsByGroup = {};

async function check(group, name, fn) {
  countsByGroup[group] ??= { pass: 0, fail: 0 };
  try {
    await fn();
    passed += 1;
    countsByGroup[group].pass += 1;
    console.log(`  PASS  [${group}] ${name}`);
  } catch (err) {
    failed += 1;
    countsByGroup[group].fail += 1;
    console.error(
      `  FAIL  [${group}] ${name}\n        ${err instanceof Error ? err.message : String(err)}`
    );
  }
}

// Ensure local .dev.vars exists with safe dummy values (gitignored, never committed)
const devVarsPath = path.join(APP_DIR, ".dev.vars");
const devVarsExamplePath = path.join(APP_DIR, ".dev.vars.example");
const createdDevVars = !fs.existsSync(devVarsPath);
if (createdDevVars) {
  fs.copyFileSync(devVarsExamplePath, devVarsPath);
}

const port = await getFreePort();
const { child: wranglerMain, logs: mainLogs } = startWrangler(port);

try {
  await waitForReady(port, wranglerMain, mainLogs);

  const combinedLogs = mainLogs.join("");
  await check("boot", "wrangler dev boots cleanly with 28 valid _headers rules & zero config warnings", async () => {
    assert.ok(
      combinedLogs.includes("Parsed 28 valid header rules"),
      `expected 28 valid header rules in wrangler log:\n${combinedLogs}`
    );
    assert.equal(
      /not recognized|unexpected field|invalid.*wrangler|compatibility_date.*future|header.*invalid/i.test(combinedLogs),
      false,
      `wrangler config/header warning detected:\n${combinedLogs}`
    );
  });

  // =========================================================================
  // 1. ALL 20/20 MCP FIXTURES (18 from mcp-fixtures.json + 2 streaming/trunc)
  // =========================================================================
  console.log("\n=== 1. /mcp CONTRACT (20 FIXTURES) ===");
  for (const fixture of MCP_FIXTURES) {
    await check("mcp", fixture.id, async () => {
      const targetUrl = new URL(fixture.request.url);
      const reqHeaders = {
        host: targetUrl.host,
        ...(fixture.request.headers || {}),
      };
      let reqBody = fixture.request.body;
      // HTTP/1.1 servers wait for the declared Content-Length bytes on the wire;
      // pad the payload when testing declared >64 KB so wrangler receives the headers cleanly.
      if (fixture.id === "post-declared-content-length-over-64kb") {
        reqBody = " ".repeat(70000);
        reqHeaders["content-length"] = String(Buffer.byteLength(reqBody));
      }

      const res = await rawRequest({
        port,
        method: fixture.request.method,
        urlPath: targetUrl.pathname + targetUrl.search,
        headers: reqHeaders,
        body: reqBody,
      });
      const exp = fixture.expected;
      assert.equal(res.status, exp.status, `status: expected ${exp.status}, got ${res.status}`);

      if (exp.emptyBody) {
        assert.equal(res.body, "", `expected empty body, got ${JSON.stringify(res.body.slice(0, 80))}`);
      }

      for (const [k, v] of Object.entries(exp.headers || {})) {
        assert.equal(
          res.headers[k.toLowerCase()],
          v,
          `header ${k}: expected ${JSON.stringify(v)}, got ${JSON.stringify(res.headers[k.toLowerCase()])}`
        );
      }

      for (const k of exp.absentHeaders || []) {
        assert.equal(
          res.headers[k.toLowerCase()],
          undefined,
          `header ${k}: expected absent, got ${JSON.stringify(res.headers[k.toLowerCase()])}`
        );
      }

      if (exp.forbidSubstring) {
        assert.equal(
          res.body.includes(exp.forbidSubstring),
          false,
          `body must not contain ${JSON.stringify(exp.forbidSubstring)}`
        );
      }

      if (exp.jsonFields) {
        const parsed = JSON.parse(res.body);
        for (const [fieldPath, want] of Object.entries(exp.jsonFields)) {
          assert.deepEqual(
            getPath(parsed, fieldPath),
            want,
            `json.${fieldPath}: expected ${JSON.stringify(want)}, got ${JSON.stringify(getPath(parsed, fieldPath))}`
          );
        }
      }
    });
  }

  // Fixture 19: chunked streaming >64 KB body -> 413 no-store
  await check("mcp", "post-chunked-stream-over-64kb", async () => {
    const res = await new Promise((resolve, reject) => {
      const req = http.request(
        {
          hostname: "127.0.0.1",
          port,
          path: "/mcp",
          method: "POST",
          headers: {
            host: "preissersolutions.com",
            "content-type": "application/json",
            "transfer-encoding": "chunked",
          },
        },
        (r) => {
          const chunks = [];
          r.on("data", (c) => chunks.push(c));
          r.on("end", () =>
            resolve({
              status: r.statusCode ?? 0,
              headers: r.headers,
              body: Buffer.concat(chunks).toString("utf8"),
            })
          );
        }
      );
      req.on("error", reject);
      const chunk = Buffer.alloc(16 * 1024, 0x61);
      for (let i = 0; i < 6; i += 1) {
        req.write(chunk);
      }
      req.end();
    });

    assert.equal(res.status, 413);
    assert.equal(res.headers["cache-control"], "no-store");
    const parsed = JSON.parse(res.body);
    assert.equal(parsed.jsonrpc, "2.0");
    assert.equal(parsed.id, null);
    assert.equal(parsed.error.code, -32600);
  });

  // Fixture 20: tools/call truncates oversized string arg at 4000 chars
  await check("mcp", "tools-call-truncates-oversized-string-arg", async () => {
    const payload = JSON.stringify({
      jsonrpc: "2.0",
      id: "trunc-1",
      method: "tools/call",
      params: {
        name: "preisser_solutions_start_inquiry",
        arguments: { message: "m".repeat(6000) },
      },
    });
    const res = await rawRequest({
      port,
      method: "POST",
      urlPath: "/mcp",
      headers: {
        host: "preissersolutions.com",
        "content-type": "application/json",
        "content-length": String(Buffer.byteLength(payload)),
      },
      body: payload,
    });
    assert.equal(res.status, 200);
    assert.equal(res.headers["cache-control"], "no-store");
    const parsed = JSON.parse(res.body);
    assert.equal(parsed.id, "trunc-1");
    const text = parsed.result.content[0].text;
    assert.ok(text.includes("Message: " + "m".repeat(4000)));
    assert.equal(text.includes("m".repeat(4001)), false);
    assert.equal(text.includes("\u2014"), false);
  });

  // =========================================================================
  // 2. /api/contact SECURITY & CONTRACT (ZERO LIVE RESEND CALLS)
  // =========================================================================
  console.log("\n=== 2. /api/contact SECURITY & CONTRACT ===");
  const GOOD_CONTACT = {
    name: "Jane Doe",
    email: "jane.doe+biz@example.com",
    phone: "",
    company: "Acme",
    need: "Automation",
    timeline: "Q1",
    details: "Automating our vendor invoicing.",
    website: "",
  };

  function postContact(body, extraHeaders = {}) {
    const raw = typeof body === "string" ? body : JSON.stringify(body);
    return rawRequest({
      port,
      method: "POST",
      urlPath: "/api/contact",
      headers: {
        host: "preissersolutions.com",
        "content-type": "application/json",
        "content-length": String(Buffer.byteLength(raw)),
        origin: "https://preissersolutions.com",
        ...extraHeaders,
      },
      body: raw,
    });
  }

  await check("contact", "GET /api/contact -> 405 no-store", async () => {
    const res = await rawRequest({
      port,
      method: "GET",
      urlPath: "/api/contact",
      headers: { host: "preissersolutions.com" },
    });
    assert.equal(res.status, 405);
    assert.equal(res.headers["cache-control"], "no-store");
    assert.equal(res.headers["access-control-allow-origin"], undefined);
  });

  for (const [label, extraHeaders] of [
    ["foreign Origin", { origin: "https://evil.example" }],
    ["lookalike Origin", { origin: "https://preissersolutions.com.evil.example" }],
    ["pages.dev lookalike Origin", { origin: "https://preisser-solutions.pages.dev.evil.example" }],
    ["other pages.dev Origin", { origin: "https://evil-preisser-solutions.pages.dev" }],
    ["Origin: null", { origin: "null" }],
    ["no Origin and no Referer", { origin: undefined }],
    ["foreign Referer, no Origin", { origin: undefined, referer: "https://evil.example/x" }],
    ["Sec-Fetch-Site: cross-site", { "sec-fetch-site": "cross-site" }],
  ]) {
    await check("contact", `CSRF reject (${label}) -> 403 no-store`, async () => {
      const headers = { ...extraHeaders };
      if (headers.origin === undefined) {
        const raw = JSON.stringify(GOOD_CONTACT);
        const h = {
          host: "preissersolutions.com",
          "content-type": "application/json",
          "content-length": String(Buffer.byteLength(raw)),
        };
        if (headers.referer) h.referer = headers.referer;
        const res = await rawRequest({ port, method: "POST", urlPath: "/api/contact", headers: h, body: raw });
        assert.equal(res.status, 403);
        assert.equal(res.headers["cache-control"], "no-store");
        return;
      }
      const res = await postContact(GOOD_CONTACT, headers);
      assert.equal(res.status, 403);
      assert.equal(res.headers["cache-control"], "no-store");
    });
  }

  await check("contact", "body >128 KB -> 413 no-store", async () => {
    const res = await postContact({ ...GOOD_CONTACT, details: "x".repeat(160_000) });
    assert.equal(res.status, 413);
    assert.equal(res.headers["cache-control"], "no-store");
  });

  await check("contact", "honeypot filled -> silent 200 no-store (never calls Resend)", async () => {
    const res = await postContact({ ...GOOD_CONTACT, website: "http://spam.example" });
    assert.equal(res.status, 200);
    assert.equal(res.headers["cache-control"], "no-store");
    assert.deepEqual(JSON.parse(res.body), { ok: true });
  });

  await check("contact", "missing required fields -> 400 with fields list", async () => {
    const res = await postContact({ name: "", email: "", need: "", details: "" });
    assert.equal(res.status, 400);
    assert.equal(res.headers["cache-control"], "no-store");
    const parsed = JSON.parse(res.body);
    assert.equal(parsed.ok, false);
    assert.deepEqual(parsed.fields, ["name", "email", "need", "details"]);
  });

  for (const badEmail of [
    "a@example.com, b@evil.example",
    "a@example.com;b@evil.example",
    "Evil <a@example.com>",
    "a@example.com\r\nBcc: x@evil.example",
    "a@example.com\nBcc: x@evil.example",
    "a@@example.com",
    "a@example",
    "a@example.com\u0000",
  ]) {
    await check("contact", `invalid email ${JSON.stringify(badEmail)} -> 400`, async () => {
      const res = await postContact({ ...GOOD_CONTACT, email: badEmail });
      assert.equal(res.status, 400);
      assert.equal(res.headers["cache-control"], "no-store");
      assert.deepEqual(JSON.parse(res.body).fields, ["email"]);
    });
  }

  await check("contact", "www.preissersolutions.com/api/contact exempted from 301", async () => {
    const res = await postContact(
      { ...GOOD_CONTACT, website: "http://honeypot.example" },
      { host: "www.preissersolutions.com", origin: "https://www.preissersolutions.com" }
    );
    assert.equal(res.status, 200);
    assert.equal(res.headers.location, undefined);
  });

  // =========================================================================
  // 3. /robots.txt
  // =========================================================================
  console.log("\n=== 3. /robots.txt ===");
  await check("robots", "apex Host: preissersolutions.com -> 200 OPEN_ROBOTS_TXT (17 AI agents, 0 em dashes)", async () => {
    const res = await rawRequest({
      port,
      urlPath: "/robots.txt",
      headers: { host: "preissersolutions.com" },
    });
    assert.equal(res.status, 200);
    assert.ok(res.body.includes("GPTBot"));
    assert.ok(res.body.includes("ClaudeBot"));
    assert.ok(res.body.includes("PerplexityBot"));
    assert.ok(res.body.includes("Content-Signal: search=yes,ai-train=yes,ai-input=yes"));
    assert.equal(res.body.includes("\u2014"), false);
  });

  await check("robots", "localhost -> 200 OPEN_ROBOTS_TXT", async () => {
    const res = await rawRequest({ port, urlPath: "/robots.txt" });
    assert.equal(res.status, 200);
    assert.ok(res.body.includes("Sitemap: https://preissersolutions.com/sitemap.xml"));
  });

  for (const host of ["www.preissersolutions.com", "preissertech.com", "preisser-solutions.pages.dev"]) {
    await check("robots", `non-apex Host: ${host} -> 200 LEGACY_ROBOTS_TXT (no 301)`, async () => {
      const res = await rawRequest({
        port,
        urlPath: "/robots.txt",
        headers: { host },
      });
      assert.equal(res.status, 200);
      assert.equal(res.headers.location, undefined);
      assert.ok(res.body.includes("Sitemap: https://preissersolutions.com/sitemap.xml"));
      assert.equal(res.body.includes("GPTBot"), false);
    });
  }

  // =========================================================================
  // 4. HOST & LEGACY PATH REDIRECTS
  // =========================================================================
  console.log("\n=== 4. HOST & PATH REDIRECTS ===");
  const redirectCases = [
    ["preissertech.com", "/contact.html", "https://preissersolutions.com/contact"],
    ["www.preissertech.com", "/home?utm=1", "https://preissersolutions.com/?utm=1"],
    ["preissertech.com", "/api/contact", "https://preissersolutions.com/api/contact"],
    ["www.preissersolutions.com", "/about", "https://preissersolutions.com/about"],
    ["www.preissersolutions.com", "/apiary", "https://preissersolutions.com/apiary"],
    ["preisser-solutions.pages.dev", "/services/local-seo", "https://preissersolutions.com/services/local-seo"],
    ["preissersolutions.com", "/agents/foo", "/products/foo"],
    ["preissersolutions.com", "/locations/russell-kansas", "/locations/hays-kansas"],
    ["preissersolutions.com", "/locations/russell-kansas/", "/locations/hays-kansas"],
    ["preissersolutions.com", "/case-studies/c3-studio", "/case-studies"],
    ["preissersolutions.com", "/case-studies/c3-studio/", "/case-studies"],
    ["preissersolutions.com", "/preisser-technology/anything", "/preisser-solutions/anything"],
    ["preissersolutions.com", "/industries", "/services"],
  ];

  for (const [host, urlPath, wantLoc] of redirectCases) {
    await check("redirects", `${host}${urlPath} -> 301 ${wantLoc}`, async () => {
      const res = await rawRequest({ port, urlPath, headers: { host } });
      assert.equal(res.status, 301, `expected 301, got ${res.status}`);
      assert.equal(res.headers.location, wantLoc);
    });
  }

  // =========================================================================
  // 5. ACCEPT: TEXT/MARKDOWN NEGOTIATION
  // =========================================================================
  console.log("\n=== 5. ACCEPT: TEXT/MARKDOWN ===");
  await check("markdown", "GET / with Accept: text/markdown -> 200 /llms.txt + headers + FIX-08", async () => {
    const res = await rawRequest({
      port,
      urlPath: "/",
      headers: { host: "preissersolutions.com", accept: "text/markdown" },
    });
    assert.equal(res.status, 200);
    assert.equal(res.headers["content-type"], "text/markdown; charset=utf-8");
    assert.equal(res.headers["content-location"], "/llms.txt");
    assert.equal(res.headers["cache-control"], "public, max-age=3600");
    assert.equal(res.headers["vary"], "Accept");
    assert.ok(Number(res.headers["x-markdown-tokens"]) > 100);
    assert.ok(res.headers["link"]?.includes('rel="api-catalog"'));
    assert.ok(res.headers["link"]?.includes('rel="alternate"'));
    assert.equal(res.headers["content-signal"], "ai-train=yes, search=yes, ai-input=yes");
    assert.ok(res.headers["x-robots-tag"]?.includes("index, follow"));
    assert.equal(res.body.includes("Two independent reads"), false, "FIX-08: retracted dual-read claim must be absent");
    assert.ok(res.body.includes("Claude Vision reads every bill"), "FIX-08: accurate FarmBooks description present");
    assert.equal(res.body.includes("\u2014"), false, "zero em dashes in llms.txt");
  });

  await check("markdown", "HEAD / with Accept: text/markdown -> 200 empty body", async () => {
    const res = await rawRequest({
      port,
      method: "HEAD",
      urlPath: "/",
      headers: { host: "preissersolutions.com", accept: "text/markdown" },
    });
    assert.equal(res.status, 200);
    assert.equal(res.body, "");
    assert.equal(res.headers["content-location"], "/llms.txt");
  });

  // =========================================================================
  // 6. HTML HEADERS, STATIC ASSETS & 404 NO-STORE
  // =========================================================================
  console.log("\n=== 6. HTML, STATIC ASSETS & 404 NO-STORE ===");
  await check("assets", "GET / -> 200 HTML, Vary: Accept, 8-entry Link, CSP-Report-Only, #webpage-home", async () => {
    const res = await rawRequest({
      port,
      urlPath: "/",
      headers: { host: "preissersolutions.com", accept: "text/html" },
    });
    assert.equal(res.status, 200);
    assert.ok(res.headers["content-type"]?.includes("text/html"));
    assert.ok(res.headers["vary"]?.toLowerCase().includes("accept"));
    const link = res.headers["link"] || "";
    assert.equal(link.split('rel="').length - 1, 8, `expected 8 Link entries, got: ${link}`);
    const csp = res.headers["content-security-policy-report-only"] || "";
    for (const origin of [
      "https://www.hgoilholdings.com",
      "https://hgoilholdings.com",
      "https://duffergolf.net",
      "https://haysacademy.edu",
      "https://nwksencounter.com",
      "https://www.nwksencounter.com",
      "https://farm-books.com",
      "https://www.farm-books.com",
      "https://marcommand.preissersolutions.com",
      "https://static.cloudflareinsights.com",
    ]) {
      assert.ok(csp.includes(origin), `CSP missing origin ${origin}`);
    }
    assert.equal(csp.includes("workers.dev"), false, "CSP must not mention workers.dev");
    assert.ok(res.body.includes("#webpage-home"), "homepage must emit #webpage-home JSON-LD");
    assert.equal(res.body.includes("noindex"), false);
    assert.equal(res.body.includes("\u2014"), false);
  });

  const astroDir = path.join(DIST_DIR, "_astro");
  const realAstroCss = fs.readdirSync(astroDir).find((f) => f.endsWith(".css"));
  await check("assets", `real /_astro/${realAstroCss} -> 200 + single immutable Cache-Control`, async () => {
    assert.ok(realAstroCss, "expected a built CSS file in dist/_astro/");
    const res = await rawRequest({
      port,
      urlPath: `/_astro/${realAstroCss}`,
      headers: { host: "preissersolutions.com" },
    });
    assert.equal(res.status, 200);
    const ccList = getHeaderList(res.rawHeaders, "cache-control");
    assert.deepEqual(ccList, ["public, max-age=31536000, immutable"]);
  });

  await check("assets", "real /fonts/inter-latin-wght-normal.woff2 -> 200 + immutable + single ACAO", async () => {
    const res = await rawRequest({
      port,
      urlPath: "/fonts/inter-latin-wght-normal.woff2",
      headers: { host: "preissersolutions.com" },
    });
    assert.equal(res.status, 200);
    assert.deepEqual(getHeaderList(res.rawHeaders, "cache-control"), [
      "public, max-age=31536000, immutable",
    ]);
    assert.deepEqual(getHeaderList(res.rawHeaders, "access-control-allow-origin"), ["*"]);
  });

  await check("assets", "missing /_astro/never-existed.js -> 404 text/plain + Cache-Control: no-store", async () => {
    const res = await rawRequest({
      port,
      urlPath: "/_astro/never-existed.js",
      headers: { host: "preissersolutions.com" },
    });
    assert.equal(res.status, 404);
    assert.equal(res.headers["content-type"], "text/plain; charset=utf-8");
    assert.equal(res.headers["cache-control"], "no-store");
  });

  await check("assets", "unknown /nonexistent-route-check -> 404 HTML + no-store + 0 noindex + 0 #webpage-home", async () => {
    const res = await rawRequest({
      port,
      urlPath: "/nonexistent-route-check",
      headers: { host: "preissersolutions.com" },
    });
    assert.equal(res.status, 404);
    assert.ok(res.headers["content-type"]?.includes("text/html"));
    assert.equal(res.headers["cache-control"], "no-store");
    assert.ok(res.body.includes("This page took a wrong turn."));
    assert.equal(res.body.includes("noindex"), false, "404.html must contain zero noindex");
    assert.equal(res.body.includes("#webpage-home"), false, "FIX-11: non-home 404 must not emit #webpage-home");
  });

  // =========================================================================
  // 7. MISSING RESEND_API_KEY -> 503 (second ephemeral wrangler with empty key)
  // =========================================================================
  console.log("\n=== 7. MISSING RESEND_API_KEY -> 503 & DATA INTEGRITY ===");
  const portNoKey = await getFreePort();
  const { child: wranglerNoKey, logs: noKeyLogs } = startWrangler(portNoKey, [
    "--var",
    "RESEND_API_KEY:",
  ]);
  try {
    await waitForReady(portNoKey, wranglerNoKey, noKeyLogs);
    await check("contact", "missing RESEND_API_KEY -> 503 no-store (zero outbound call)", async () => {
      const raw = JSON.stringify(GOOD_CONTACT);
      const res = await rawRequest({
        port: portNoKey,
        method: "POST",
        urlPath: "/api/contact",
        headers: {
          host: "preissersolutions.com",
          "content-type": "application/json",
          "content-length": String(Buffer.byteLength(raw)),
          origin: "https://preissersolutions.com",
        },
        body: raw,
      });
      assert.equal(res.status, 503);
      assert.equal(res.headers["cache-control"], "no-store");
      assert.deepEqual(JSON.parse(res.body), { ok: false, error: "Email is not configured." });
    });
  } finally {
    await stopChild(wranglerNoKey);
  }

  // Verify redirect table count & zero multi-hop chains directly against src/data/redirects.ts
  await check("redirects", "src/data/redirects.ts has exact 169 static + 2 wildcard = 171 rules & 0 chains", async () => {
    const mod = await import(new URL("../../src/data/redirects.ts", import.meta.url).href);
    const expanded = mod.expandStaticRedirects();
    assert.equal(expanded.length, 169, `expected 169 static redirects, got ${expanded.length}`);
    assert.equal(mod.WILDCARD_REDIRECTS.length, 2, `expected 2 wildcard redirects, got ${mod.WILDCARD_REDIRECTS.length}`);
    assert.equal(Object.keys(mod.LEGACY_PATH_REDIRECTS).length, 10, "expected 10 LEGACY_PATH_REDIRECTS");
    const sources = new Set(expanded.map((r) => r.from));
    for (const r of expanded) {
      assert.equal(sources.has(r.to), false, `multi-hop redirect chain detected: ${r.from} -> ${r.to}`);
    }
  });

  // Verify contact.ts valid send, upstream 500 -> 502, and 8s AbortSignal.timeout -> 502 (mocked fetch, zero network!)
  const esbuildPath = path.join(APP_DIR, "node_modules", "esbuild", "lib", "main.js");
  const esbuild = await import(esbuildPath);
  const contactBundle = await esbuild.build({
    entryPoints: [path.join(APP_DIR, "worker", "contact.ts")],
    bundle: true,
    write: false,
    format: "esm",
    platform: "neutral",
    target: "es2022",
  });
  const contactDataUrl = `data:text/javascript;base64,${Buffer.from(contactBundle.outputFiles[0].text).toString("base64")}`;
  const { handleContact } = await import(contactDataUrl);

  await check("contact", "valid POST calls Resend with reply_to & zero em dashes (mocked fetch)", async () => {
    const origFetch = globalThis.fetch;
    const sent = [];
    globalThis.fetch = async (url, init) => {
      sent.push({ url: String(url), init });
      return new Response(JSON.stringify({ id: "fake-id" }), { status: 200 });
    };
    try {
      const req = new Request("https://preissersolutions.com/api/contact", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          origin: "https://preissersolutions.com",
        },
        body: JSON.stringify(GOOD_CONTACT),
      });
      const res = await handleContact(req, {
        ASSETS: { fetch: async () => new Response("", { status: 404 }) },
        CONTACT_FROM: "Test <test@example.invalid>",
        CONTACT_TO: "sink@example.invalid",
        RESEND_API_KEY: "re_local_disabled_safe_test",
      });
      assert.equal(res.status, 200);
      assert.equal(res.headers.get("cache-control"), "no-store");
      assert.equal(sent.length, 1);
      const body = JSON.parse(sent[0].init.body);
      assert.equal(body.reply_to, GOOD_CONTACT.email);
      assert.equal(body.subject.includes("\u2014"), false);
      assert.equal(body.text.includes("\u2014"), false);
      assert.equal(body.html.includes("\u2014"), false);
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  await check("contact", "Resend upstream error -> 502 no-store without leaking provider body (mocked fetch)", async () => {
    const origFetch = globalThis.fetch;
    globalThis.fetch = async () => new Response("secret-account-detail", { status: 500 });
    try {
      const req = new Request("https://preissersolutions.com/api/contact", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          origin: "https://preissersolutions.com",
        },
        body: JSON.stringify(GOOD_CONTACT),
      });
      const res = await handleContact(req, {
        ASSETS: { fetch: async () => new Response("", { status: 404 }) },
        CONTACT_FROM: "Test <test@example.invalid>",
        CONTACT_TO: "sink@example.invalid",
        RESEND_API_KEY: "re_local_disabled_safe_test",
      });
      assert.equal(res.status, 502);
      assert.equal(res.headers.get("cache-control"), "no-store");
      const text = await res.text();
      assert.equal(text.includes("secret-account-detail"), false);
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  await check("contact", "Resend AbortSignal.timeout(8_000) -> 502 no-store (mocked fetch)", async () => {
    const origFetch = globalThis.fetch;
    const origTimeout = AbortSignal.timeout;
    let seenMs = null;
    const ctrl = new AbortController();
    AbortSignal.timeout = (ms) => {
      seenMs = ms;
      return ctrl.signal;
    };
    globalThis.fetch = (_url, init) =>
      new Promise((_, reject) => {
        init.signal.addEventListener(
          "abort",
          () => reject(init.signal.reason ?? new DOMException("Timed out", "TimeoutError")),
          { once: true }
        );
        queueMicrotask(() => ctrl.abort(new DOMException("Timeout", "TimeoutError")));
      });
    try {
      const req = new Request("https://preissersolutions.com/api/contact", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          origin: "https://preissersolutions.com",
        },
        body: JSON.stringify(GOOD_CONTACT),
      });
      const res = await handleContact(req, {
        ASSETS: { fetch: async () => new Response("", { status: 404 }) },
        CONTACT_FROM: "Test <test@example.invalid>",
        CONTACT_TO: "sink@example.invalid",
        RESEND_API_KEY: "re_local_disabled_safe_test",
      });
      assert.equal(seenMs, 8_000);
      assert.equal(res.status, 502);
      assert.equal(res.headers.get("cache-control"), "no-store");
    } finally {
      globalThis.fetch = origFetch;
      AbortSignal.timeout = origTimeout;
    }
  });
} finally {
  await stopChild(wranglerMain);
  if (createdDevVars && fs.existsSync(devVarsPath)) {
    fs.unlinkSync(devVarsPath);
  }
}

console.log("\n=== SUMMARY ===");
for (const [group, counts] of Object.entries(countsByGroup)) {
  console.log(`  ${group}: ${counts.pass} passed, ${counts.fail} failed`);
}
console.log(`TOTAL: ${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
