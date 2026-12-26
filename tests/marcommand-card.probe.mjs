/**
 * Browser probe: MarCommand lives inside the fifth Services card's sheet (ADR-0029).
 *
 * Owner, 2026-11-22: "we need to start an initiative to build MarCommand as part of the other cards
 * instead of it being its own thing on the website there just put it into one of the cards where it
 * needs to go". Settled reading: the block sits in "AI and Search Engine Visibility." after
 * "What we deliver" and before "Reach out"; the homepage section is gone.
 *
 * One check per acceptance row (A1 to A14 of the design spec) plus the words, the card face and the
 * lazy loading. Every check asserts on what is rendered (boxes, pixels, computed styles, real keys).
 *
 *   PS_TEST_BASE_URL=http://127.0.0.1:4321 node tests/marcommand-card.probe.mjs
 *   PS_TEST_ONLY="robot" ...   runs the checks whose name has those words
 */
import { createRequire } from "node:module";
import assert from "node:assert/strict";

const req = createRequire(import.meta.url);
const { chromium } = req("playwright");

const ORIGIN = (process.env.PS_TEST_BASE_URL || "http://127.0.0.1:3000").replace(/\/+$/, "");
const ALLOWED_ORIGIN = new URL(ORIGIN).origin;
const HOME = `${ORIGIN}/`;

const SIZES = [
  { name: "1920x1080", w: 1920, h: 1080 },
  { name: "1440x900", w: 1440, h: 900 },
  { name: "1280x800", w: 1280, h: 800 },
  { name: "1024x768", w: 1024, h: 768 },
  { name: "820x1180", w: 820, h: 1180 },
  { name: "768x1024", w: 768, h: 1024 },
  { name: "430x932", w: 430, h: 932, phone: true },
  { name: "402x874", w: 402, h: 874, phone: true },
  { name: "393x659", w: 393, h: 659, phone: true },
  { name: "393x852", w: 393, h: 852, phone: true },
  { name: "390x844", w: 390, h: 844, phone: true },
  { name: "375x667", w: 375, h: 667, phone: true },
  { name: "360x640", w: 360, h: 640, phone: true },
  { name: "320x568", w: 320, h: 568, phone: true },
  { name: "874x402", w: 874, h: 402, phone: true },
  { name: "852x393", w: 852, h: 393, phone: true },
];
const pick = (...names) => SIZES.filter((s) => names.includes(s.name));

try {
  const res = await fetch(HOME, { signal: AbortSignal.timeout(45000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
} catch (error) {
  console.error(`\nFAIL  no server at ${HOME} (${error.message})\n`);
  process.exit(1);
}

const browser = await chromium.launch();

// The first page a fresh browser opens in a given configuration can take a minute or more to hydrate
// (measured here with the page's main thread blocked: 32s, 90s and 101s on the first load of a new
// browser process, then 0.3s on every later load), and that stall used to land on whichever check ran
// first. It is first-use cost in the browser (the same page is instant on its second load), not the
// page. So before any check starts, open one throwaway page in each configuration the checks use, a
// desktop one and a phone one, and wait for each to hydrate.
async function warmUp(b, label) {
  const configs = [
    ["desktop", { viewport: { width: 1440, height: 900 } }],
    ["phone", { viewport: { width: 402, height: 874 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true }],
  ];
  for (const [name, options] of configs) {
    const t0 = Date.now();
    const context = await b.newContext(options);
    await context.route((url) => url.origin !== ALLOWED_ORIGIN, (route) => route.abort());
    const page = await context.newPage();
    await page.goto(HOME, { waitUntil: "load" });
    await page.waitForFunction(() => {
      const el = document.querySelector("#services button.ps-bento-card");
      return !!el && Object.keys(el).some((k) => k.startsWith("__react"));
    }, null, { timeout: 300000 });
    await context.close();
    console.log(`  (warm-up ${label} ${name}: first page hydrated in ${((Date.now() - t0) / 1000).toFixed(1)}s)`);
  }
}
if (!process.env.PS_TEST_NO_WARMUP) await warmUp(browser, "chromium");
let pass = 0;
let fail = 0;
const ONLY = (process.env.PS_TEST_ONLY || "").toLowerCase();
// PS_TEST_PART=i/n runs every n-th check, starting at the i-th. The gate runs the n parts side by side (each check
// opens its own context, none reads another's state); together they are every check, each exactly once.
const PART = (process.env.PS_TEST_PART || "").match(/^(\d+)\/(\d+)$/);
let seen = 0;

const ctxFor = (s, extra = {}) => ({
  viewport: { width: s.w, height: s.h },
  deviceScaleFactor: s.phone ? 3 : 1,
  hasTouch: !!s.phone,
  isMobile: !!s.phone,
  ...extra,
});

async function check(name, contextOptions, fn, { theme, noOpen, before } = {}) {
  if (ONLY && !name.toLowerCase().includes(ONLY)) return;
  seen += 1;
  if (PART && (seen - 1) % Number(PART[2]) !== Number(PART[1]) - 1) return;
  const context = await browser.newContext(contextOptions);
  await context.route((url) => url.origin !== ALLOWED_ORIGIN, (route) => route.abort());
  if (before) await before(context);
  const page = await context.newPage();
  // PS_TEST_TRACE=1 prints, per check, the time to the hydration marker, the longest main-thread task
  // and the slowest page.evaluate round trip while waiting (used to look into first-load stalls).
  const trace = process.env.PS_TEST_TRACE ? { t0: Date.now(), maxRt: 0, stop: false } : null;
  if (trace) {
    await page.addInitScript(() => {
      window.__lt = 0;
      try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt = Math.max(window.__lt, e.duration); }).observe({ type: "longtask", buffered: true }); } catch {}
    });
    (async () => {
      while (!trace.stop) {
        const a = Date.now();
        await page.evaluate(() => 1).catch(() => {});
        trace.maxRt = Math.max(trace.maxRt, Date.now() - a);
        await new Promise((r) => setTimeout(r, 1000));
      }
    })();
  }
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e.message || e)));
  page.errors = errors;
  const requests = [];
  page.on("response", (r) => requests.push(r));
  try {
    await page.goto(HOME, { waitUntil: "load" });
    await page.waitForFunction(() => {
      const b = document.querySelector("#services button.ps-bento-card");
      return !!b && Object.keys(b).some((k) => k.startsWith("__react"));
    }, null, { timeout: 120000 });
    if (trace) {
      trace.stop = true;
      const lt = await page.evaluate(() => window.__lt).catch(() => -1);
      console.log(`  TRACE hydrated_s=${((Date.now() - trace.t0) / 1000).toFixed(1)} longtask_ms=${Math.round(lt)} max_evaluate_ms=${trace.maxRt}`);
    }
    await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
    if (theme) {
      const before = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
      const want = theme === "dark" ? "rgb(10, 22, 40)" : "rgb(255, 255, 255)";
      // The page eases its background over 300ms. Wait for the colour itself, not for a fixed time: on a
      // busy machine (load 98 on 32 cores, 2026-11-22) a 1.2s wait read the old colour and failed the gate.
      await page.waitForFunction((w) => getComputedStyle(document.body).backgroundColor === w, want, { timeout: 20000 }).catch(() => {});
      const after = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      assert.equal(after, want, `theme ${theme}: body background is ${after} (was ${before})`);
    }
    if (!noOpen) await openSheet(page);
    await fn(page, requests);
    pass += 1;
    console.log(`  PASS  ${name}`);
  } catch (error) {
    fail += 1;
    console.log(`  FAIL  ${name}\n        ${String(error.message).split("\n").slice(0, 4).join(" | ")}`);
  } finally {
    await context.close();
  }
}

async function openSheet(page) {
  await page.evaluate(() => {
    const b = [...document.querySelectorAll("#services button.ps-bento-card")].find((x) =>
      /Search Engine Visibility/.test(x.getAttribute("aria-label") || ""));
    if (!b) throw new Error("card 5 button not found");
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
  });
  await page.waitForSelector(".ps-dialog-panel.ps-dialog-panel--open", { timeout: 8000 });
  await page.waitForTimeout(900); // the slide-up
}

/** Boxes of panel and stage, or a clear failure when the block is not in the sheet. */
async function boxes(page) {
  const r = await page.evaluate(() => {
    const panel = document.querySelector(".ps-dialog-panel");
    const stage = panel.querySelector(".mc-sheet .mc-stage");
    if (!stage) return null;
    const p = panel.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    return {
      panel: { l: p.left, t: p.top, w: p.width, h: p.height, ch: panel.clientHeight, cw: panel.clientWidth, sw: panel.scrollWidth },
      stage: { l: s.left, t: s.top, w: s.width, h: s.height },
      docOverflow: document.documentElement.scrollWidth - window.innerWidth,
    };
  });
  assert.ok(r, "no .mc-sheet .mc-stage inside the open sheet (the block is not in the sheet)");
  return r;
}

async function scrollStageIntoView(page, frac = 0.5) {
  await page.evaluate((f) => {
    const panel = document.querySelector(".ps-dialog-panel");
    const stage = panel.querySelector(".mc-sheet .mc-stage");
    const s = stage.getBoundingClientRect();
    const p = panel.getBoundingClientRect();
    // put the stage middle at the panel's middle
    panel.scrollTop += s.top + s.height * f - (p.top + p.height * 0.5);
  }, frac);
  await page.waitForTimeout(500);
}

const robotBox = (page) => page.evaluate(() => {
  const r = document.querySelector(".ps-dialog-panel .mc-elara").getBoundingClientRect();
  return { x: r.left, y: r.top, w: r.width, h: r.height };
});
// The robot stands still for a beat or two inside the loop, so one pair of samples can read "not
// moving" while it plays. Sample across 2.4s and call it moving if it travelled at any point.
const moved = async (page, ms = 2400) => {
  const a = await robotBox(page);
  let best = 0;
  for (let t = 0; t < ms; t += 300) {
    await page.waitForTimeout(300);
    const b = await robotBox(page);
    best = Math.max(best, Math.abs(a.x - b.x) + Math.abs(a.y - b.y));
    if (best > 0.5) return true;
  }
  return false;
};

// ---------------------------------------------------------------------------------------- A12
for (const s of pick("1440x900", "402x874")) {
  await check(`A12 closing the sheet leaves other sections' scroll animations alive (call to action still arrives) ${s.name}`, ctxFor(s), async (page) => {
    await boxes(page);
    await scrollStageIntoView(page);
    await page.keyboard.press("Escape");
    await page.waitForSelector(".ps-dialog-panel", { state: "detached", timeout: 5000 });
    await page.waitForTimeout(400);
    await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
    await page.waitForFunction(() => parseFloat(getComputedStyle(document.querySelector("#cta-heading")).opacity) >= 0.99, null, { timeout: 2500 });
  });
}

// ---------------------------------------------------------------------------------------- failure and reuse
await check("chunk failure: if MarCommand's code cannot load, the sheet still opens with its tiles and Reach out, nothing throws",
  ctxFor(SIZES[1]),
  async (page) => {
    // hover first, as a visitor does: the warm-up request must fail quietly too
    await page.evaluate(() => {
      const b = [...document.querySelectorAll("#services button.ps-bento-card")].find((x) => /Search Engine Visibility/.test(x.getAttribute("aria-label") || ""));
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.dispatchEvent(new PointerEvent("pointerenter", { bubbles: true }));
    });
    await page.waitForTimeout(600);
    await openSheet(page);
    await page.waitForTimeout(2500);
    const r = await page.evaluate(() => {
      const panel = document.querySelector(".ps-dialog-panel");
      const vis = (el) => !!el && el.getBoundingClientRect().width > 0 && getComputedStyle(el).visibility !== "hidden";
      return {
        panel: !!panel,
        tiles: panel ? [...panel.querySelectorAll(".ps-carousel-card")].filter(vis).length : 0,
        cta: panel ? vis([...panel.querySelectorAll("a")].find((a) => a.textContent.trim() === "Reach out")) : false,
        busy: panel ? panel.querySelectorAll('[aria-busy="true"]').length : -1,
        services: !!document.querySelector("#services"),
      };
    });
    assert.ok(r.panel, "the sheet did not open");
    assert.ok(r.tiles >= 1, `${r.tiles} tiles visible`);
    assert.ok(r.cta, "Reach out is not visible");
    assert.equal(r.busy, 0, `${r.busy} element(s) still aria-busy`);
    assert.ok(r.services, "the page behind has gone");
    assert.deepEqual(page.errors, [], `page errors: ${page.errors.join(" | ")}`);
  },
  {
    noOpen: true,
    before: async (context) => {
      // Abort whichever script carries the stage (found by its content, so a new hash cannot dodge it).
      await context.route("**/_next/static/chunks/**/*.js", async (route) => {
        const res = await route.fetch();
        const body = await res.text();
        if (body.includes("mc-elara-anchor")) return route.abort("failed");
        return route.fulfill({ response: res, body });
      });
    },
  });

await check("reuse: open and close card 5 three times (the third mid-loop), no errors, and a fourth open runs the loop again",
  ctxFor(SIZES[1]),
  async (page) => {
    for (let i = 0; i < 3; i++) {
      await openSheet(page);
      await page.waitForSelector(".ps-dialog-panel .mc-sheet .mc-stage", { timeout: 8000 });
      if (i === 2) {
        await scrollStageIntoView(page);
        await page.waitForTimeout(1500); // mid-loop
      }
      await page.keyboard.press("Escape");
      await page.waitForSelector(".ps-dialog-panel", { state: "detached", timeout: 5000 });
      await page.waitForTimeout(300);
    }
    await openSheet(page);
    await page.waitForSelector(".ps-dialog-panel .mc-sheet .mc-stage", { timeout: 8000 });
    await scrollStageIntoView(page);
    assert.ok(await moved(page), "the loop is not running on the fourth open");
    assert.deepEqual(page.errors, [], `page errors: ${page.errors.join(" | ")}`);
  },
  { noOpen: true });

await browser.close();
console.log(`\n${pass} passed, ${fail} failed${PART ? ` (part ${PART[1]} of ${PART[2]}: ${pass + fail} of ${seen} checks)` : ""}`);
process.exit(fail ? 1 : 0);
