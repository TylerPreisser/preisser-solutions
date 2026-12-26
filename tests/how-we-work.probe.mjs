/**
 * Browser probe for the "How We Work" section directly below the hero (ADR-0026).
 *
 * It drives the REAL built page and asserts what the owner asked for on 2026-11-21:
 * "Make it jusy the three with no description then scroll reactive that shows
 * description for the 1st then the 2nd then the 3rd. Each should glow as u go."
 *
 * And: "it has to stay flawless but it also needs to bet the smoothest possible
 * scroll reactive."
 *
 * So: the section arrives as the three lines and nothing else; while the reader
 * scrolls, the block holds still, a light travels down the lines, each line turns
 * the primary blue with a glow in turn, and that line's explanation (his words,
 * verbatim) is the only one showing; a last beat shows the relationship sentence;
 * scrolling back up undoes it. The change is SCRUBBED by the scroll (many
 * in-between values, never a jump, never two texts at once), and when the reader
 * stops part way it SETTLES on a clean beat. On every size the lines and the
 * showing text fit on one screen. With no JavaScript, and on a screen too short
 * to pin a block on, everything is simply laid out to read.
 *
 * The motion's arithmetic is proved at every scroll position, frame rate and kind
 * of scrolling by tests/how-we-work-motion.probe.mjs, with no browser. This file
 * proves the other half: that a real browser lays it out and paints what that
 * arithmetic says.
 *
 *   PS_TEST_BASE_URL=http://127.0.0.1:4321 node tests/how-we-work.probe.mjs
 */
import { createRequire } from "node:module";
import assert from "node:assert/strict";

const req = createRequire(import.meta.url);
const { chromium } = req("playwright");

const ORIGIN = (process.env.PS_TEST_BASE_URL || "http://127.0.0.1:3000").replace(/\/+$/, "");
const ALLOWED_ORIGIN = new URL(ORIGIN).origin;
const HOME = `${ORIGIN}/`;

// The owner's copy, verbatim (ADR-0026). A change here is a change to his words.
const LINES = ["Get to know your business.", "Build a custom solution.", "Stand behind it."];
const BODIES = [
  "We sit down with you to learn how we can add value for your business and what your goals are.",
  "World-class custom software at Fortune 500 grade, engineered for your business alone. It runs on a global edge network spanning 300+ cities, with AES-256 encryption, post-quantum secured connections and multi-factor sign-in, and the most advanced AI models wired directly into your data.",
  "We support and stand by every solution we build. If a bug turns up, we fix it. When you want it to do more, we expand it. As your business grows, your software grows with it.",
];
const BELIEF =
  "We believe in building long-term relationships with all of our clients, because we want your success to be our success.";
const CLOSING = 3;

// Never skip: a probe pointed at nothing must not pass as a probe that passed.
try {
  const res = await fetch(HOME, { signal: AbortSignal.timeout(45000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
} catch (error) {
  console.error(`\nFAIL  no server at ${HOME} (${error.message})\n      PS_TEST_BASE_URL=http://127.0.0.1:<port> node tests/how-we-work.probe.mjs\n`);
  process.exit(1);
}

const browser = await chromium.launch();

// The first page a fresh headless Chromium opens can stall for a minute or more before it paints (its
// main thread waits on the GPU process starting, measured on this machine on production and on the
// build alike), which used to time out whichever check ran first. Open one throwaway page and wait
// for it before any check starts.
{
  const warm = await browser.newContext();
  await warm.route((url) => url.origin !== ALLOWED_ORIGIN, (route) => route.abort());
  const wp = await warm.newPage();
  await wp.goto(HOME, { waitUntil: "load" });
  await wp.waitForFunction(() => {
    const el = document.querySelector("#how-we-work");
    return !!el && Object.keys(el).some((k) => k.startsWith("__react"));
  }, null, { timeout: 300000 });
  await warm.close();
}
let pass = 0;
let fail = 0;

// PS_TEST_ONLY=<words from a check's name> runs just the checks whose name has those words, for
// working on one of them. The gate runs them all.
const ONLY = (process.env.PS_TEST_ONLY || "").toLowerCase();
// PS_TEST_PART=i/n runs every n-th check, starting at the i-th. The gate runs the n parts side by side (each check
// opens its own context, none reads another's state); together they are every check, each exactly once.
const PART = (process.env.PS_TEST_PART || "").match(/^(\d+)\/(\d+)$/);
let seen = 0;

async function check(name, contextOptions, fn) {
  if (ONLY && !name.toLowerCase().includes(ONLY)) return;
  seen += 1;
  if (PART && (seen - 1) % Number(PART[2]) !== Number(PART[1]) - 1) return;
  const context = await browser.newContext(contextOptions);
  await context.route((url) => url.origin !== ALLOWED_ORIGIN, (route) => route.abort());
  const page = await context.newPage();
  try {
    await page.goto(HOME, { waitUntil: "load" });
    if (contextOptions.javaScriptEnabled !== false) {
      // Paint is not hydration: wait until React owns the section.
      await page.waitForFunction(() => {
        const el = document.querySelector("#how-we-work");
        return !!el && Object.keys(el).some((k) => k.startsWith("__react"));
      }, null, { timeout: 120000 });
      // The site sets `scroll-behavior: smooth` on <html>; a smooth scroll is still moving when the
      // next step measures. Scroll instantly instead.
      await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
    }
    await fn(page);
    pass += 1;
    console.log(`  PASS  ${name}`);
  } catch (error) {
    fail += 1;
    console.log(`  FAIL  ${name}\n        ${String(error.message).split("\n").slice(0, 4).join(" | ")}`);
  } finally {
    await context.close();
  }
}

/** Where the track is and how long each beat is, from the page's own geometry. */
async function track(page) {
  return page.evaluate(() => {
    const section = document.querySelector("#how-we-work");
    const pin = section.querySelector(".ps-how__pin");
    const top = section.getBoundingClientRect().top + window.scrollY;
    const travel = section.offsetHeight - pin.offsetHeight;
    return { top, travel, beat: travel / 4, lead: window.innerHeight * 0.18, vh: window.innerHeight, position: getComputedStyle(pin).position };
  });
}

async function scrollTo(page, y) {
  await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
  // 140ms until the reader counts as stopped, then the picture eases to rest. The section says when
  // it is still moving (data-moving), so this waits for the fact instead of guessing a time.
  // Frames, not a fixed time: on a busy machine the scroll may not have been delivered to the page
  // 260ms later, and a read before the section has even started moving proves nothing.
  await page.evaluate(() => new Promise((done) => {
    let left = 4;
    const next = () => (left-- > 0 ? requestAnimationFrame(next) : done());
    next();
  }));
  await page.waitForFunction(() => !document.querySelector("#how-we-work").hasAttribute("data-moving"), null, { timeout: 12000 });
}

async function read(page) {
  return page.evaluate(() => {
    const section = document.querySelector("#how-we-work");
    const hero = document.querySelector(".ps-hero");
    let next = hero.nextElementSibling;
    while (next && (next.tagName !== "SECTION" || next.getBoundingClientRect().height === 0)) next = next.nextElementSibling;
    const box = section.querySelector(".ps-container");
    const pad = parseFloat(getComputedStyle(box).paddingRight);
    const boxRect = box.getBoundingClientRect();
    const text = (el) => el.innerText.replace(/\s+/g, " ").trim();
    const steps = [...section.querySelectorAll(".ps-how__step")].map((el) => {
      const r = el.getBoundingClientRect();
      return { opacity: parseFloat(getComputedStyle(el).opacity), top: r.top, bottom: r.bottom, text: text(el.querySelector(".ps-how__body, .ps-how__belief")) };
    });
    const headline = section.querySelector(".ps-how__headline").getBoundingClientRect();
    return {
      nextSectionId: next ? next.id : null,
      step: section.getAttribute("data-step"),
      sectionHeight: section.offsetHeight,
      pageOverflow: document.documentElement.scrollWidth - window.innerWidth,
      contentLeft: boxRect.left + pad,
      contentRight: boxRect.right - pad,
      headlineTop: headline.top,
      headlineBottom: headline.bottom,
      navBottom: document.querySelector("header").getBoundingClientRect().bottom,
      eyebrowBottom: section.querySelector(".ps-how__eyebrow").getBoundingClientRect().bottom,
      belief: (() => {
        const el = section.querySelector(".ps-how__belief");
        const step = el.closest(".ps-how__step");
        const r = el.getBoundingClientRect();
        return { align: getComputedStyle(el).textAlign, left: r.left, right: r.right, stepTransform: getComputedStyle(step).transform };
      })(),
      vh: window.innerHeight,
      lines: [...section.querySelectorAll(".ps-how__line")].map((el) => {
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        const glow = getComputedStyle(el, "::after");
        const fill = el.querySelector(".ps-how__fill");
        const fillIn = el.querySelector(".ps-how__fill-in");
        // The blue words are drawn inside a window (the band). How much of the line that window is
        // NOT over: 0 when it covers the whole line, 1 when it is clear of it.
        const win = fill ? fill.getBoundingClientRect() : null;
        const over = win ? Math.max(0, Math.min(win.bottom, r.bottom) - Math.max(win.top, r.top)) / r.height : 0;
        const off = 1 - over;
        return {
          text: text(el.querySelector(".ps-how__ink")), left: r.left, right: r.right, top: r.top, bottom: r.bottom, height: r.height, fontSize: parseFloat(cs.fontSize),
          // How much of the line the light covers, the colour of the lit words, and the words underneath.
          lit: parseFloat(glow.opacity), band: off, litColor: fillIn ? getComputedStyle(fillIn).color : "", glow: glow.textShadow !== "none",
          litText: fillIn ? getComputedStyle(fillIn, "::after").content.replace(/^"|"$/g, "").replace(/" \/ ""$/, "") : "",
          ink: parseFloat(getComputedStyle(el.querySelector(".ps-how__ink")).opacity),
          opacity: parseFloat(cs.opacity), transform: cs.transform,
        };
      }),
      light: (() => {
        const el = section.querySelector(".ps-how__light");
        const r = el.getBoundingClientRect();
        return { opacity: parseFloat(getComputedStyle(el).opacity), centre: r.top + r.height / 2 };
      })(),
      steps,
      heroFontSize: parseFloat(getComputedStyle(document.querySelector(".ps-hero-headline")).fontSize),
      primary: (() => {
        const probe = document.createElement("span");
        probe.style.color = "var(--color-primary)";
        document.body.appendChild(probe);
        const c = getComputedStyle(probe).color;
        probe.remove();
        return c;
      })(),
    };
  });
}

function assertLayout(s, label) {
  assert.equal(s.nextSectionId, "how-we-work", `${label}: the section right after the hero is not #how-we-work`);
  assert.deepEqual(s.lines.map((l) => l.text), LINES, `${label}: the three lines are not the owner's words`);
  assert.ok(s.pageOverflow <= 0, `${label}: the page scrolls sideways by ${s.pageOverflow}px`);
  s.lines.forEach((line, i) => {
    assert.ok(line.height < line.fontSize * 1.6, `${label}: line ${i + 1} wrapped onto more than one line`);
    assert.ok(line.left >= s.contentLeft - 0.5, `${label}: line ${i + 1} runs off the left of the content box`);
    assert.ok(Math.abs(line.right - s.contentRight) <= 1, `${label}: line ${i + 1} is not flush right`);
  });
}

/** The whole story, top to bottom and back, on one screen size. */
async function story(page, label) {
  const t = await track(page);
  assert.equal(t.position, "sticky", `${label}: the block is not pinned`);
  assert.ok(t.travel > t.vh, `${label}: the track gives only ${Math.round(t.travel)}px of scrolling for four beats`);

  // Arriving: the three lines and nothing else.
  await scrollTo(page, t.top - t.vh * 0.55);
  const arriving = await read(page);
  assertLayout(arriving, label);
  assert.equal(arriving.step, null, `${label}: a beat is already showing while the section is still arriving`);
  assert.ok(arriving.steps.every((s) => s.opacity < 0.01), `${label}: text is showing under the three lines before any scrolling`);
  assert.ok(arriving.lines.every((l) => l.lit < 0.01 && l.ink > 0.99), `${label}: a line is lit or stepped back before any scrolling`);
  assert.ok(arriving.light.opacity < 0.01, `${label}: the light is on before any scrolling`);

  // Each line in turn.
  let pinnedTop = null;
  for (let i = 0; i < 3; i += 1) {
    await scrollTo(page, t.top - t.lead + t.beat * (i + 0.5));
    const s = await read(page);
    assert.equal(s.step, String(i), `${label}: beat ${i + 1} did not select line ${i + 1}`);
    s.lines.forEach((line, k) => {
      if (k === i) {
        assert.ok(line.lit > 0.99, `${label}: line ${k + 1} is not lit on its beat (${line.lit})`);
        assert.ok(line.band < 0.01, `${label}: the band of light is ${(line.band * 100).toFixed(0)}% of a line off line ${k + 1} on its beat`);
        assert.equal(line.litColor, s.primary, `${label}: line ${k + 1} is not lit in the primary blue`);
        assert.ok(line.litText.startsWith(LINES[k]), `${label}: the lit copy of line ${k + 1} reads "${line.litText}"`);
        assert.ok(line.glow, `${label}: line ${k + 1} does not glow on its beat`);
      } else {
        assert.ok(line.lit < 0.01, `${label}: line ${k + 1} is lit on line ${i + 1}'s beat (${line.lit})`);
        assert.ok(line.band > 0.99, `${label}: part of line ${k + 1} is still blue on line ${i + 1}'s beat`);
        assert.ok(line.ink <= 0.6, `${label}: line ${k + 1} did not step back on line ${i + 1}'s beat`);
      }
    });
    assert.ok(s.light.opacity > 0.9, `${label}: the light is not on for line ${i + 1}`);
    assert.ok(s.light.centre > s.lines[i].top && s.light.centre < s.lines[i].bottom, `${label}: the light is not on line ${i + 1}`);
    s.steps.forEach((st, k) => {
      if (k === i) assert.ok(st.opacity > 0.99, `${label}: explanation ${k + 1} is not showing on its beat`);
      else assert.ok(st.opacity < 0.01, `${label}: explanation or sentence ${k + 1} is showing on line ${i + 1}'s beat`);
    });
    assert.equal(s.steps[i].text, BODIES[i], `${label}: explanation ${i + 1} is not the owner's copy`);
    // Held still, clear of the header, and all of it on screen.
    if (pinnedTop === null) pinnedTop = s.headlineTop;
    assert.ok(Math.abs(s.headlineTop - pinnedTop) <= 1, `${label}: the lines moved ${Math.round(s.headlineTop - pinnedTop)}px between beats`);
    assert.ok(s.headlineTop >= s.navBottom, `${label}: the lines sit under the header`);
    assert.ok(s.steps[i].bottom <= s.vh, `${label}: explanation ${i + 1} runs ${Math.round(s.steps[i].bottom - s.vh)}px off the bottom of the screen`);
    assertLayout(s, `${label} beat ${i + 1}`);
  }

  // The last beat (ADR-0032): the relationship sentence alone, where the lines were. No light, the lines gone.
  await scrollTo(page, t.top - t.lead + t.beat * 3.5);
  const closing = await read(page);
  assert.equal(closing.step, String(CLOSING), `${label}: the last beat was not reached`);
  assert.ok(closing.steps[CLOSING].opacity > 0.99, `${label}: the relationship sentence is not showing on the last beat`);
  assert.equal(closing.steps[CLOSING].text, BELIEF, `${label}: the relationship sentence is not the owner's copy`);
  assert.ok(closing.steps.slice(0, 3).every((s) => s.opacity < 0.01), `${label}: an explanation is still showing on the last beat`);
  assert.ok(closing.lines.every((l) => l.lit < 0.001 && l.band > 0.999), `${label}: a line is still lit on the last beat (${closing.lines.map((l) => l.lit).join(", ")})`);
  assert.ok(closing.light.opacity < 0.001, `${label}: the light is still on (${closing.light.opacity}) on the last beat`);
  assert.ok(closing.lines.every((l) => l.opacity < 0.001), `${label}: a line still shows on the last beat (${closing.lines.map((l) => l.opacity).join(", ")})`);
  assert.ok(Math.abs(closing.headlineTop - pinnedTop) <= 1, `${label}: the block moved on the last beat`);
  assert.ok(closing.steps[CLOSING].bottom <= closing.vh, `${label}: the relationship sentence runs off the bottom of the screen`);
  assert.ok(closing.steps[CLOSING].top >= closing.eyebrowBottom, `${label}: the relationship sentence runs up into the label`);

  // Smooth: going from line 1 to line 2 a little at a time, the picture passes through many in-between
  // values (it is scrubbed, not switched), line 2 only ever gets brighter on the way, and no two texts
  // are ever on screen together.
  await scrollTo(page, t.top - t.lead + t.beat * 0.5);
  const samples = await page.evaluate(async ({ from, to }) => {
    const section = document.querySelector("#how-we-work");
    const lines = [...section.querySelectorAll(".ps-how__line")];
    const texts = [...section.querySelectorAll(".ps-how__step")];
    const frame = () => new Promise((r) => requestAnimationFrame(() => r()));
    const out = [];
    for (let i = 1; i <= 60; i += 1) {
      window.scrollTo({ top: from + ((to - from) * i) / 60, behavior: "instant" });
      await frame();
      await frame();
      out.push({
        lit: lines.map((l) => parseFloat(getComputedStyle(l, "::after").opacity)),
        text: texts.map((e) => parseFloat(getComputedStyle(e).opacity)),
      });
    }
    return out;
  }, { from: t.top - t.lead + t.beat * 0.5, to: t.top - t.lead + t.beat * 1.5 });
  const between = new Set(samples.map((x) => x.lit[1]).filter((v) => v > 0.03 && v < 0.97).map((v) => v.toFixed(2)));
  assert.ok(between.size >= 6, `${label}: line 2 lit up in ${between.size} in-between steps; it is switching, not following the scroll`);
  for (let i = 1; i < samples.length; i += 1) {
    assert.ok(samples[i].lit[1] >= samples[i - 1].lit[1] - 0.001, `${label}: line 2 flickered on the way up (${samples[i - 1].lit[1]} then ${samples[i].lit[1]})`);
    assert.ok(Math.abs(samples[i].lit[1] - samples[i - 1].lit[1]) < 0.34, `${label}: line 2 jumped by ${Math.abs(samples[i].lit[1] - samples[i - 1].lit[1]).toFixed(2)} in one frame`);
  }
  samples.forEach((x, i) => {
    assert.ok(x.text.filter((v) => v > 0.05).length <= 1, `${label}: two texts are on screen together at sample ${i} (${x.text.join(", ")})`);
  });

  // Flawless at rest: stop exactly on the boundary between two lines and the picture settles on one
  // clean beat by itself, without the page moving.
  const boundary = t.top - t.lead + t.beat * 1.0;
  await scrollTo(page, boundary);
  const settled = await read(page);
  assert.ok(settled.lines.every((l) => l.lit < 0.01 || l.lit > 0.99), `${label}: a line is half lit at rest (${settled.lines.map((l) => l.lit).join(", ")})`);
  assert.equal(settled.lines.filter((l) => l.lit > 0.99).length, 1, `${label}: not exactly one line is lit at rest`);
  assert.ok(settled.steps.every((s) => s.opacity < 0.01 || s.opacity > 0.99), `${label}: a text is half faded at rest (${settled.steps.map((s) => s.opacity).join(", ")})`);
  assert.equal(settled.steps.filter((s) => s.opacity > 0.99).length, 1, `${label}: not exactly one text is showing at rest`);
  assert.ok(Math.abs((await page.evaluate(() => window.scrollY)) - boundary) <= 1, `${label}: settling moved the page`);

  // Scrolling back up undoes it.
  await scrollTo(page, t.top - t.lead + t.beat * 0.5);
  assert.equal((await read(page)).step, "0", `${label}: scrolling back up did not return to line 1`);
  await scrollTo(page, t.top - t.vh * 0.55);
  const back = await read(page);
  assert.equal(back.step, null, `${label}: scrolling back above the section left a beat showing`);
  assert.ok(back.steps.every((s) => s.opacity < 0.01), `${label}: text is still showing after scrolling back above the section`);

  // And the page carries on to Services after the track.
  await scrollTo(page, t.top + t.travel + t.vh);
  const services = await page.evaluate(() => {
    const el = document.querySelector(".ps-services-header h2");
    return el ? el.getBoundingClientRect().top : null;
  });
  assert.ok(services !== null && services < t.vh, `${label}: Services is not on screen one screen after the track ends`);
  return arriving;
}

await check("desktop: three lines alone, then each lights up with its explanation as the page scrolls",
  { viewport: { width: 1440, height: 900 } },
  async (page) => {
    const s = await story(page, "1440");
    // The hero's own type, at the hero's own size on a desktop.
    assert.ok(Math.abs(s.lines[0].fontSize - s.heroFontSize) <= 0.5, `1440: headline is ${s.lines[0].fontSize}px, the hero's is ${s.heroFontSize}px`);
  });

// Safari's toolbar slides away (or back) and the window's inner height changes by about 190px while the page
// itself scrolls by one pixel. Before this fix the beat position was worked out from window.innerHeight, so that
// alone moved it about a tenth of a beat: a reader resting near the end of the first line was carried on to
// the second line, and one resting near its start was sent back above the section, with no scroll at all.
for (const [label, ctx, at, to] of [
  ["toolbar sliding away (659 to 852 inner height)", { viewport: { width: 393, height: 659 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true }, 0.64, 852],
  ["toolbar coming back (852 to 659 inner height)", { viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true }, 0.25, 659],
]) {
  await check(`a phone's ${label} with a 1px scroll: the picture stays exactly where it is`, ctx, async (page) => {
    const t = await track(page);
    // Placed from the block's own height (100svh), which the toolbar does not change.
    const svh = await page.evaluate(() => document.querySelector("#how-we-work .ps-how__pin").getBoundingClientRect().height);
    const y = t.top - svh * 0.18 + t.beat * at;
    await scrollTo(page, y - t.beat * 0.3);
    await scrollTo(page, y);
    const before = await read(page);
    assert.equal(before.step, "0", `${label}: not resting on the first line to begin with`);
    await page.evaluate(async (h) => {
      const real = Object.getOwnPropertyDescriptor(Window.prototype, "innerHeight") || Object.getOwnPropertyDescriptor(window, "innerHeight");
      const from = window.innerHeight;
      for (let i = 1; i <= 4; i += 1) {
        const v = Math.round(from + ((h - from) * i) / 4);
        Object.defineProperty(window, "innerHeight", { configurable: true, get: () => v });
        window.dispatchEvent(new Event("resize"));
        await new Promise((r) => requestAnimationFrame(() => r()));
      }
      void real;
      // A real toolbar slides because the page is being scrolled: away on the way down, back on the way up.
      // One pixel of that scroll, so the section reads the reader's position again as it would on a phone.
      window.scrollBy({ top: h > from ? 1 : -1, behavior: "instant" });
    }, to);
    await page.evaluate(() => new Promise((done) => { let n = 8; const f = () => (n-- > 0 ? requestAnimationFrame(f) : done()); f(); }));
    await page.waitForTimeout(400);
    await page.waitForFunction(() => !document.querySelector("#how-we-work").hasAttribute("data-moving"), null, { timeout: 12000 });
    const after = await read(page);
    assert.equal(after.step, before.step, `${label}: the beat changed from ${before.step} to ${after.step} on a 1px scroll`);
    after.lines.forEach((l, k) => assert.ok(Math.abs(l.lit - before.lines[k].lit) < 0.01, `${label}: line ${k + 1}'s light moved from ${before.lines[k].lit} to ${l.lit} on a 1px scroll`));
    after.steps.forEach((st, k) => assert.ok(Math.abs(st.opacity - before.steps[k].opacity) < 0.01, `${label}: text ${k + 1} went from ${before.steps[k].opacity} to ${st.opacity} on a 1px scroll`));
  });
}

await check("phone: the same story, and everything fits on one screen",
  { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true },
  async (page) => {
    await story(page, "390");
  });

await browser.close();
console.log(`\n${pass} passed, ${fail} failed${PART ? ` (part ${PART[1]} of ${PART[2]}: ${pass + fail} of ${seen} checks)` : ""}`);
process.exit(fail ? 1 : 0);
