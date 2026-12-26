#!/usr/bin/env node
/**
 * Regression suite for `/mcp` through the real Cloudflare Pages Functions
 * pipeline (`functions/_middleware.ts` -> `functions/mcp.ts`).
 *
 * Replays captured 2026-12-25 live production inputs from `fixtures.json`
 * plus streaming >64 KB body-cap and argument-truncation checks.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FIXTURES = JSON.parse(
  fs.readFileSync(path.join(HERE, "fixtures.json"), "utf8")
);

const MIDDLEWARE_URL = new URL("../../functions/_middleware.ts", import.meta.url);
const MCP_URL = new URL("../../functions/mcp.ts", import.meta.url);

const { onRequest: middlewareOnRequest } = await import(MIDDLEWARE_URL.href);
const { onRequest: mcpOnRequest } = await import(MCP_URL.href);

const ASSETS_STUB = {
  fetch: async () =>
    new Response("# Preisser Solutions llms.txt\n", {
      status: 200,
      headers: { "content-type": "text/markdown; charset=utf-8" },
    }),
};

async function dispatch(request) {
  return middlewareOnRequest({
    request,
    env: { ASSETS: ASSETS_STUB },
    next: () => mcpOnRequest({ request }),
  });
}

function getPath(obj, dotted) {
  let cur = obj;
  for (const seg of dotted.split(".")) {
    if (cur === null || cur === undefined) return undefined;
    cur = cur[seg];
  }
  return cur;
}

let passed = 0;
let failed = 0;

async function runCase(name, fn) {
  try {
    await fn();
    passed += 1;
    console.log(`  PASS  mcp/${name}`);
  } catch (err) {
    failed += 1;
    console.error(`  FAIL  mcp/${name}\n        ${err instanceof Error ? err.message : String(err)}`);
  }
}

for (const fixture of FIXTURES) {
  await runCase(fixture.id, async () => {
    const init = {
      method: fixture.request.method,
      headers: fixture.request.headers || {},
    };
    if (fixture.request.body !== undefined) {
      init.body = fixture.request.body;
    }
    const res = await dispatch(new Request(fixture.request.url, init));
    const text = await res.text();
    const exp = fixture.expected;

    assert.equal(res.status, exp.status, `status: expected ${exp.status}, got ${res.status}`);

    if (exp.emptyBody) {
      assert.equal(text, "", `expected empty body, got ${JSON.stringify(text.slice(0, 80))}`);
    }

    for (const [k, v] of Object.entries(exp.headers || {})) {
      assert.equal(
        res.headers.get(k),
        v,
        `header ${k}: expected ${JSON.stringify(v)}, got ${JSON.stringify(res.headers.get(k))}`
      );
    }

    for (const k of exp.absentHeaders || []) {
      assert.equal(
        res.headers.get(k),
        null,
        `header ${k}: expected absent, got ${JSON.stringify(res.headers.get(k))}`
      );
    }

    if (exp.forbidSubstring) {
      assert.equal(
        text.includes(exp.forbidSubstring),
        false,
        `response body must not contain ${JSON.stringify(exp.forbidSubstring)}`
      );
    }

    if (exp.jsonFields) {
      const parsed = JSON.parse(text);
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

await runCase("post-chunked-stream-over-64kb", async () => {
  let chunksPulled = 0;
  let cancelled = false;
  const chunk = new Uint8Array(16 * 1024).fill(0x61); // 16 KB of 'a'
  const stream = new ReadableStream({
    pull(controller) {
      if (chunksPulled >= 8) {
        controller.close();
        return;
      }
      chunksPulled += 1;
      controller.enqueue(chunk);
    },
    cancel() {
      cancelled = true;
    },
  });

  const req = new Request("https://preissersolutions.com/mcp", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: stream,
    duplex: "half",
  });

  const res = await dispatch(req);
  const body = await res.json();
  assert.equal(res.status, 413, `expected 413 on streamed >64 KB body, got ${res.status}`);
  assert.equal(res.headers.get("cache-control"), "no-store");
  assert.equal(body.jsonrpc, "2.0");
  assert.equal(body.id, null);
  assert.equal(body.error.code, -32600);
  assert.equal(cancelled, true, "oversized stream must be cancelled instead of drained");
  assert.ok(chunksPulled <= 6, `expected early stream abort, pulled ${chunksPulled} chunks`);
});

await runCase("tools-call-truncates-oversized-string-arg", async () => {
  const longMessage = "m".repeat(6000);
  const req = new Request("https://preissersolutions.com/mcp", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: "trunc-1",
      method: "tools/call",
      params: {
        name: "preisser_solutions_start_inquiry",
        arguments: { message: longMessage },
      },
    }),
  });

  const res = await dispatch(req);
  const body = await res.json();
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("cache-control"), "no-store");
  assert.equal(body.id, "trunc-1");
  const text = body.result.content[0].text;
  assert.ok(text.includes("Message: " + "m".repeat(4000)), "message should preserve up to 4000 chars");
  assert.equal(text.includes("m".repeat(4001)), false, "message must be truncated at 4000 chars");
});

console.log(`regression/mcp: ${passed} passed, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
