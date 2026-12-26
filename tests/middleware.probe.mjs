/**
 * Probe for functions/_middleware.ts.
 *
 * Imports the REAL exported middleware and drives it with constructed Request
 * objects and a recording `next()`, so no network and no build are involved.
 *
 * It exists because of a deploy blocker found 2026-09-05: the duplicate-host
 * 301 fired for EVERY path, including `/api/*`, so a footer newsletter signup
 * submitted on www.preissersolutions.com was either CORS-rejected or had its
 * POST downgraded to GET by the redirect and answered "Method not allowed."
 * The visitor's address was lost either way.
 *
 * Both halves are asserted here on purpose. Exempting `/api/*` is only correct
 * if the SEO reason for the redirect survives, so every page case below must
 * keep 301ing to the apex. Deleting those assertions to "fix" a failure would
 * re-open the duplicate-content problem the redirect exists to solve.
 *
 * Run: node tests/middleware.probe.mjs
 */
import assert from "node:assert/strict";
const MODULE = new URL("../functions/_middleware.ts", import.meta.url);
const { onRequest } = await import(MODULE.href);

let nextCalled = 0;
const ctx = (request, env = {}) => ({
  request,
  env,
  next: async () => {
    nextCalled += 1;
    return new Response(JSON.stringify({ reached: "origin-handler" }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  },
});

let pass = 0, fail = 0;
async function check(name, fn) {
  nextCalled = 0;
  try { await fn(); pass++; console.log(`  PASS  ${name}`); }
  catch (e) { fail++; console.log(`  FAIL  ${name}\n        ${e.message}`); }
}

const post = (url, headers = {}) =>
  new Request(url, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: "{}" });
const get = (url, headers = {}) => new Request(url, { method: "GET", headers });

console.log("\n=== API ROUTES ON DUPLICATE HOSTS MUST REACH THE FUNCTION ===");
for (const host of ["www.preissersolutions.com", "preisser-solutions.pages.dev"]) {
  for (const p of ["/api/contact"]) {
    await check(`POST https://${host}${p} -> passes through (no 301)`, async () => {
      const res = await onRequest(ctx(post(`https://${host}${p}`)));
      assert.notEqual(res.status, 301, `got 301 -> ${res.headers.get("location")}`);
      assert.equal(res.status, 200);
      assert.equal(nextCalled, 1, "context.next() must have been called");
      assert.deepEqual(await res.json(), { reached: "origin-handler" });
    });
  }
}
await check("POST apex /api/contact -> passes through (unchanged)", async () => {
  const res = await onRequest(ctx(post("https://preissersolutions.com/api/contact")));
  assert.equal(res.status, 200);
  assert.equal(nextCalled, 1);
});
await check("Accept: text/markdown POST /api/contact -> NOT llms.txt", async () => {
  const res = await onRequest(ctx(post("https://preissersolutions.com/api/contact", { accept: "text/markdown" })));
  assert.equal(nextCalled, 1, "must reach the API, not serveMarkdownForAgents");
  assert.notEqual(res.headers.get("content-location"), "/llms.txt");
});
await check("Accept: application/json, text/markdown POST /mcp -> NOT llms.txt", async () => {
  // keeps: bug 2026-12-25 POST /mcp with Accept text/markdown returned /llms.txt (cf-ray a6fb5e837fe06189-ORD)
  const assetsEnv = {
    ASSETS: { fetch: async () => new Response("# llms.txt\n", { status: 200 }) },
  };
  const res = await onRequest(
    ctx(post("https://preissersolutions.com/mcp", { accept: "application/json, text/markdown" }), assetsEnv)
  );
  assert.equal(res.status, 200);
  assert.equal(nextCalled, 1, "must reach /mcp handler, not serveMarkdownForAgents");
  assert.notEqual(res.headers.get("content-location"), "/llms.txt");
  assert.deepEqual(await res.json(), { reached: "origin-handler" });
});
await check("POST https://www.preissersolutions.com/mcp -> passes through (no 301)", async () => {
  // keeps: bug 2026-12-25 POST www.preissersolutions.com/mcp returned 301 downgrade (cf-ray a6fb5cf8db990bcd-ORD)
  const res = await onRequest(ctx(post("https://www.preissersolutions.com/mcp")));
  assert.notEqual(res.status, 301, `got 301 -> ${res.headers.get("location")}`);
  assert.equal(res.status, 200);
  assert.equal(nextCalled, 1, "context.next() must have been called");
  assert.deepEqual(await res.json(), { reached: "origin-handler" });
});

console.log("\n=== SEO CONSOLIDATION MUST BE INTACT FOR CONTENT ===");
const pageCases = [
  ["https://www.preissersolutions.com/", "https://preissersolutions.com/"],
  ["https://www.preissersolutions.com/contact", "https://preissersolutions.com/contact"],
  ["https://www.preissersolutions.com/services/local-seo", "https://preissersolutions.com/services/local-seo"],
  ["https://preisser-solutions.pages.dev/about", "https://preissersolutions.com/about"],
  ["https://preisser-solutions.pages.dev/sitemap.xml", "https://preissersolutions.com/sitemap.xml"],
  ["https://www.preissertech.com/contact.html", "https://preissersolutions.com/contact"],
];
for (const [from, to] of pageCases) {
  await check(`GET ${from} -> 301 ${to}`, async () => {
    const res = await onRequest(ctx(get(from)));
    assert.equal(res.status, 301, `expected 301, got ${res.status}`);
    assert.equal(res.headers.get("location"), to);
    assert.equal(nextCalled, 0);
  });
}
await check("a path merely CONTAINING 'api' still redirects (/apiary)", async () => {
  const res = await onRequest(ctx(get("https://www.preissersolutions.com/apiary")));
  assert.equal(res.status, 301);
  assert.equal(res.headers.get("location"), "https://preissersolutions.com/apiary");
});
await check("legacy host /api/ is NOT exempted (preissertech.com still 301s)", async () => {
  const res = await onRequest(ctx(get("https://preissertech.com/api/contact")));
  assert.equal(res.status, 301);
});
await check("robots.txt on www still served, not redirected", async () => {
  const res = await onRequest(ctx(get("https://www.preissersolutions.com/robots.txt")));
  assert.equal(res.status, 200);
});


console.log("\n=== VIDEO BYTE RANGES (iPhone Safari needs 206) ===");
// The real failure, 2026-11-01: the preview answered `Range: bytes=0-1023` on
// /images/showcase/hg-oil-hero-phone-b58f82bb.mp4 with 200 and all 753213 bytes.
const clip = new Uint8Array(1000).map((_, i) => i % 251);
const vctx = (request, body = clip, type = "video/mp4") => ({
  request,
  env: {},
  next: async () => new Response(body, { status: 200, headers: { "content-type": type, "cache-control": "public, max-age=2592000" } }),
});
const V = "https://preissersolutions.com/images/showcase/hg-oil-hero-phone-b58f82bb.mp4";
await check("GET mp4 Range bytes=0-1 -> 206, 2 bytes, Content-Range", async () => {
  const res = await onRequest(vctx(get(V, { range: "bytes=0-1" })));
  assert.equal(res.status, 206);
  assert.equal(res.headers.get("content-range"), "bytes 0-1/1000");
  assert.equal(res.headers.get("content-length"), "2");
  assert.equal(res.headers.get("content-type"), "video/mp4");
  assert.equal(res.headers.get("cache-control"), "public, max-age=2592000");
  assert.deepEqual([...new Uint8Array(await res.arrayBuffer())], [0, 1]);
});
await check("GET webm Range bytes=990- -> 206, the last 10 bytes", async () => {
  const res = await onRequest(vctx(get(V.replace(".mp4", ".webm"), { range: "bytes=990-" }), clip, "video/webm"));
  assert.equal(res.status, 206);
  assert.equal(res.headers.get("content-range"), "bytes 990-999/1000");
  assert.deepEqual([...new Uint8Array(await res.arrayBuffer())], [...clip.slice(990)]);
});
await check("GET mp4 Range bytes=-4 (suffix) -> 206, the last 4 bytes", async () => {
  const res = await onRequest(vctx(get(V, { range: "bytes=-4" })));
  assert.equal(res.status, 206);
  assert.equal(res.headers.get("content-range"), "bytes 996-999/1000");
});
await check("GET mp4 Range past the end -> 416", async () => {
  const res = await onRequest(vctx(get(V, { range: "bytes=5000-" })));
  assert.equal(res.status, 416);
  assert.equal(res.headers.get("content-range"), "bytes */1000");
});
await check("GET mp4 without Range -> 200 whole, Accept-Ranges: bytes", async () => {
  const res = await onRequest(vctx(get(V)));
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("accept-ranges"), "bytes");
  assert.equal((await res.arrayBuffer()).byteLength, 1000);
});
await check("GET webp with Range -> untouched (no slicing outside video)", async () => {
  const res = await onRequest(vctx(get(V.replace(".mp4", ".webp"), { range: "bytes=0-1" }), clip, "image/webp"));
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("content-range"), null);
  assert.equal((await res.arrayBuffer()).byteLength, 1000);
});

console.log(`\n===== ${pass} passed, ${fail} failed =====`);
process.exit(fail === 0 ? 0 : 1);
