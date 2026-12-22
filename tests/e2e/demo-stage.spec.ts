import { test, expect, type Browser, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { ORIGIN, OUT_DIR, serveOut } from "./lib/serve-out";
import { VIEWPORTS, vpName, type Vp } from "./lib/viewports";
import {
  aimAtNextStep,
  armEverything,
  contrast,
  endStateViolations,
  installRevealRecorder,
  overflowViolations,
  parseRgb,
  revealInBand,
  renderedStageIds,
  stepBarOcclusion,
  tapViolations,
  themeReadout,
  tourPanelGeometry,
  trackEndStateViolations,
  type RevealRecord,
} from "./lib/checks";

/** One file per stage lane: tests/e2e/stages/<slug>.json = { route, stages }. */
interface Manifest {
  route: string;
  stages: string[];
}
const MANIFESTS: Manifest[] = (() => {
  const dir = path.resolve("tests/e2e/stages");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")) as Manifest);
})();

const SHOTS = path.resolve("test-results/demo-stage-shots");
const GROUND = { dark: [10, 22, 40], light: [255, 255, 255] } as const; // --theme-section-alt, globals.css:155, :215
/** A replayed capture's moves (tests/e2e/regression/tour-guard-delayed-pagedown.json). */
type Replay = { keyAfterStep: number; keyDelayMs: number; beforeStepPx: number; visitorScrollPx: number; afterStepScrollMs: number };
const byName = (w: number, h: number) => VIEWPORTS.find((v) => v.w === w && v.h === h) as Vp;

async function open(browser: Browser, browserName: string, vp: Vp, o: { js?: boolean; reduced?: boolean } = {}) {
  const tablet = !vp.phone && vp.w < 1024;
  const context = await browser.newContext({
    viewport: { width: vp.w, height: vp.h },
    deviceScaleFactor: vp.phone ? 3 : tablet ? 2 : 1,
    hasTouch: vp.phone || tablet,
    isMobile: vp.phone && browserName !== "firefox", // Firefox does not support isMobile
    javaScriptEnabled: o.js ?? true,
    reducedMotion: o.reduced ? "reduce" : "no-preference",
  });
  await serveOut(context);
  return { context, page: await context.newPage() };
}

async function hydrated(page: Page) {
  await page.waitForFunction(
    () => document.querySelectorAll("[data-track]").length > 0 && document.querySelectorAll("[data-track]:not([data-track-js])").length === 0,
  );
}

/** Post-load, never addInitScript: layout.tsx overwrites an init-script theme (CLAUDE.md trap). */
async function setTheme(page: Page, theme: "dark" | "light") {
  await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
  await expect
    .poll(async () => {
      const r = await page.evaluate(themeReadout);
      return r.section ? parseRgb(r.section) : null;
    }, { message: `section ground did not become ${theme}` })
    .toEqual([...GROUND[theme]]);
}

/**
 * Screenshots here are EVIDENCE, never the assertion: every call site captures
 * only after its own real checks (renderedStageIds/endStateViolations/
 * overflowViolations/contrast) already passed. A real six-tab stage stacks
 * to ~11,880 CSS px without JS (review-NW.md, PR #12 `b8a5aab`); at
 * deviceScaleFactor 3 (phone contexts, `open()` above) that is ~35,600
 * device px, past Firefox's own 32,767px screenshot ceiling
 * ("Cannot take screenshot larger than 32767") even though nothing is wrong
 * with the page. `scale: "css"` renders one image pixel per CSS pixel,
 * ignoring deviceScaleFactor, which stays under the ceiling for any
 * page this site would ever ship; fall back to it instead of failing a test
 * whose checks already passed. If even that throws, log and move on rather
 * than lose the whole test to a screenshot.
 */
async function shot(page: Page, slug: string, engine: string, vp: Vp, theme: string, mode: string) {
  const file = path.join(SHOTS, slug, engine, `${vpName(vp)}-${theme}-${mode}.png`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const target = page.locator("[data-demo-section]");
  try {
    await target.screenshot({ path: file, animations: "disabled" });
  } catch (err) {
    const msg = (err as Error).message.split("\n")[0];
    console.warn(`[demo-stage.spec] ${engine} ${vpName(vp)} ${theme}/${mode}: full-resolution screenshot failed (${msg}); retrying at scale:"css"`);
    try {
      await target.screenshot({ path: file, animations: "disabled", scale: "css" });
    } catch (err2) {
      console.warn(`[demo-stage.spec] ${engine} ${vpName(vp)} ${theme}/${mode}: screenshot skipped entirely (${(err2 as Error).message.split("\n")[0]})`);
    }
  }
}

/**
 * Plays a track through the way a reader does. Scrolls its top a safe
 * distance ABOVE the engine's entry line (`scrollIntoViewIfNeeded()` is a
 * no-op when a track is already partly visible just below the fold, which
 * left it sitting at "paused" forever, review-F.md HIGH 1), then, while it
 * has not reached "end", brings each step it is HOLDING for into view
 * (lane F7 item A: autoplay waits until the reader can see the step, so a
 * track taller than the screen no longer finishes with nobody looking).
 */
async function readTrack(t: ReturnType<Page["locator"]>): Promise<void> {
  await installRecorder(t.page());
  let nudge = 0;
  await expect
    .poll(
      async () => {
        const state = await t.getAttribute("data-track-state");
        if (state !== "end") await t.evaluate(aimAtNextStep, nudge++);
        return state;
      },
      { timeout: 60_000, intervals: [400], message: "the track never finished while its steps were brought into view" },
    )
    .toBe("end");
}

async function settleTrack(t: ReturnType<Page["locator"]>): Promise<void> {
  await t.evaluate((el) => window.scrollBy({ top: el.getBoundingClientRect().top - window.innerHeight * 0.3, behavior: "instant" }));
  await readTrack(t);
}

/**
 * Brings every VISIBLE track on the page to "end", one at a time, and
 * reports how many started below the fold. Used by both the motion test and
 * the Back/Next test, so the latter's whole-page endStateViolations() check
 * never sees another track still armed and pending off screen (HIGH 1's
 * second defect: it scoped nothing and checked the whole page after playing
 * only the one track under test).
 */
async function settleVisibleTracks(page: Page): Promise<{ total: number; armedBelowFold: number }> {
  const tracks = page.locator("[data-demo-stage] [data-track]");
  let armedBelowFold = 0;
  const total = await tracks.count();
  for (let i = 0; i < total; i += 1) {
    const t = tracks.nth(i);
    if (!(await t.isVisible())) continue;
    if ((await t.getAttribute("data-track-state")) === "paused") armedBelowFold += 1;
    await settleTrack(t);
  }
  return { total, armedBelowFold };
}

/**
 * Installs the reveal recorder (lib/checks.ts) and, for it to call at each
 * tab panel's step 1, `tourPanelGeometry`. Both run in the page.
 */
async function installRecorder(page: Page) {
  await page.evaluate(`window.__tourPanelGeometry = ${tourPanelGeometry.toString()}`);
  await page.evaluate(installRevealRecorder);
}

test("every built stage route is declared in tests/e2e/stages, and every declared route is built", () => {
  const dir = path.join(OUT_DIR, "case-studies");
  expect(fs.existsSync(dir), `no export at ${dir}; run npm run build first`).toBe(true);
  const htmlBySlug = new Map<string, string>();
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".html"))) {
    htmlBySlug.set(f.slice(0, -".html".length), fs.readFileSync(path.join(dir, f), "utf8"));
  }
  const built = [...htmlBySlug.entries()]
    .filter(([, html]) => html.includes("data-demo-section"))
    .map(([slug]) => `/case-studies/${slug}`)
    .sort();
  expect(built).toEqual(MANIFESTS.map((m) => m.route).sort());

  // Non-vacuous even at zero manifests (review-F.md HIGH 1): assert the built
  // stage COUNT per route matches the manifest's declared count, not just the
  // route set, and print how many stages this run actually exercised — so a
  // gate with zero real stages is visibly a no-op, not silently identical to
  // a passing one.
  let exercised = 0;
  for (const m of MANIFESTS) {
    const slug = m.route.split("/").pop() as string;
    const html = htmlBySlug.get(slug) ?? "";
    const rendered = (html.match(/data-demo-stage="/g) ?? []).length;
    expect(rendered, `${m.route}: built page has ${rendered} [data-demo-stage] element(s), manifest declares ${m.stages.length}`).toBe(
      m.stages.length,
    );
    exercised += rendered;
  }
  console.log(`Proof Stage gate: ${MANIFESTS.length} route(s) declared, ${exercised} stage(s) exercised`);
});

for (const m of MANIFESTS) {
  const slug = m.route.split("/").pop() as string;

  test.describe(m.route, () => {
    for (const vp of VIEWPORTS) {
      test(`${vpName(vp)} without JavaScript: end frame, no overflow, both themes`, async ({ browser, browserName }) => {
        const { context, page } = await open(browser, browserName, vp, { js: false });
        try {
          await page.goto(`${ORIGIN}${m.route}`, { waitUntil: "load" });
          expect(await page.evaluate(renderedStageIds)).toEqual({ expected: m.stages, rendered: m.stages });
          expect(await page.evaluate(endStateViolations)).toEqual([]);
          expect(await page.evaluate(overflowViolations)).toEqual([]);
          for (const theme of ["dark", "light"] as const) {
            await setTheme(page, theme);
            await shot(page, slug, browserName, vp, theme, "nojs");
          }
        } finally {
          await context.close();
        }
      });

      test(`${vpName(vp)} reduced motion: end frame, no overflow, 44px targets, measured mat in both themes`, async ({ browser, browserName }) => {
        const { context, page } = await open(browser, browserName, vp, { reduced: true });
        try {
          await page.goto(`${ORIGIN}${m.route}`, { waitUntil: "load" });
          await hydrated(page);
          await page.locator("[data-demo-section]").scrollIntoViewIfNeeded();
          const states = await page.locator("[data-track]").evaluateAll((els) => els.map((e) => e.getAttribute("data-track-state")));
          expect(states.filter((s) => s !== "end"), "a track armed under reduced motion").toEqual([]);
          expect(await page.evaluate(endStateViolations)).toEqual([]);
          expect(await page.evaluate(overflowViolations)).toEqual([]);
          if (vp.phone) expect(await page.evaluate(tapViolations)).toEqual([]);
          for (const theme of ["dark", "light"] as const) {
            await setTheme(page, theme);
            const r = await page.evaluate(themeReadout);
            expect(contrast(r.matEdge, r.section), `${theme}: mat edge vs page`).toBeGreaterThanOrEqual(3);
            if (r.screenEdge) expect(contrast(r.screenEdge, r.mat), `${theme}: screen edge vs mat`).toBeGreaterThanOrEqual(3);
            await shot(page, slug, browserName, vp, theme, "rest");
          }
        } finally {
          await context.close();
        }
      });
    }

    for (const vp of [byName(390, 844), byName(1440, 900)]) {
      test(`${vpName(vp)} with motion: every visible track plays once, ends, and disarms`, async ({ browser, browserName }) => {
        test.setTimeout(180_000);
        const { context, page } = await open(browser, browserName, vp);
        try {
          await page.goto(`${ORIGIN}${m.route}`, { waitUntil: "load" });
          await hydrated(page);
          const { armedBelowFold } = await settleVisibleTracks(page);
          expect(armedBelowFold, "no track armed below the fold: motion was never exercised").toBeGreaterThan(0);
          expect(await page.evaluate(endStateViolations)).toEqual([]);
        } finally {
          await context.close();
        }
      });

      test(`${vpName(vp)} Back, Next and Replay step the same timeline`, async ({ browser, browserName }) => {
        test.setTimeout(120_000);
        const { context, page } = await open(browser, browserName, vp);
        try {
          await page.goto(`${ORIGIN}${m.route}`, { waitUntil: "load" });
          await hydrated(page);
          // Settle EVERY visible track to "end" first, not just the one under
          // test: otherwise a second track still armed and pending below the
          // fold makes a whole-page endStateViolations() check red for a
          // reason unrelated to Back/Next/Replay (review-F.md HIGH 1).
          await settleVisibleTracks(page);
          const t = page.locator("[data-demo-stage] [data-track]:visible").first();
          await expect(t).toHaveAttribute("data-track-state", "end", { timeout: 5_000 });
          const n = Number(await t.getAttribute("data-track-n"));
          await t.getByRole("button", { name: "Back", exact: true }).click();
          await expect(t).toHaveAttribute("data-track-step", String(n - 1));
          await expect
            .poll(() =>
              t.evaluate((root) =>
                Array.from(root.querySelectorAll("[data-pending]")).some((el) => {
                  const cs = getComputedStyle(el);
                  return el.getClientRects().length > 0 && (Number(cs.opacity) < 1 || cs.clipPath !== "none");
                }),
              ),
            { message: "Back changed the step but hid nothing: the last step has no visible [data-stage-step]" })
            .toBe(true);
          // Back scrolls the window to the step it re-hid (smooth, plus the
          // settle loop's re-scrolls). Click Next only once the page is still:
          // under a loaded gate that scroll outlasted Playwright's stability
          // check, the click landed off the button and the step stayed at n-1
          // (ci-local bb2fc58, Firefox 1440x900: "paused", data-track-step=3 of 4).
          let lastY = Number.NaN;
          await expect
            .poll(
              async () => {
                const y = await page.evaluate(() => window.scrollY);
                const still = y === lastY;
                lastY = y;
                return still;
              },
              { timeout: 10_000, intervals: [150], message: "Back's scroll never came to rest" },
            )
            .toBe(true);
          await t.getByRole("button", { name: "Next", exact: true }).click();
          await expect(t).toHaveAttribute("data-track-step", String(n));
          await expect(t).toHaveAttribute("data-track-state", "end", { timeout: 5_000 });
          await t.getByRole("button", { name: "Replay", exact: true }).click();
          await expect(t).toHaveAttribute("data-track-state", "playing");
          await readTrack(t);
          // Scoped to the INTERACTED track's own subtree, not the whole page:
          // useStageTimeline arms every below-the-fold track at mount by
          // design, so an adjacent track the test never scrolled to is
          // correctly still armed and pending here, which a page-wide check
          // would misreport as a violation (review-F.md HIGH 1 follow-up;
          // Lane FB's diagnosis on a 4-track stage). Whole-page end-state
          // coverage belongs to the "every visible track plays once, ends,
          // and disarms" test above, which scrolls and settles each in turn.
          // Asked until it holds, for at most 3 s, not once: ci-local 3a7a7d5 (WebKit 1440x900, farmbooks, a
          // 16-CPU machine running six workers) read "end" and, in the next call, one "read" card still at the
          // pending ghost's 0.28. A card that RESTS hidden still fails here, with the same detail, 3 s later.
          await expect
            .poll(() => t.evaluate(trackEndStateViolations), { timeout: 3_000, intervals: [100, 250, 500], message: "the replayed track reads \"end\" but is not at its end frame" })
            .toEqual([]);
        } finally {
          await context.close();
        }
      });
    }

    // Every tour stop, not the first three; with motion at two phones and a
    // desk width, and once under reduced motion at the phone width
    // (review-F4.md: Firefox + reduced motion landed the panel 140px under
    // the pinned bar while every with-motion run passed).
    //
    // Measured by the in-page reveal recorder (lib/checks.ts), not by polling
    // after the fact: the tour now also scrolls each STEP clear (lane F7 item
    // B), so "where the panel landed" only exists at the moment its step 1
    // reveals -- the engine holds that tick until the panel scroll has come
    // to rest -- and "where each step landed" once the window is still again.
    for (const { vp, reduced } of [
      { vp: byName(320, 568), reduced: false },
      { vp: byName(390, 844), reduced: false },
      { vp: byName(1440, 900), reduced: false },
      { vp: byName(390, 844), reduced: true },
    ]) {
      const mode = reduced ? " reduced motion:" : "";
      test(`${vpName(vp)}${mode} "Take the tour" pins the bar, lands every panel just under it, keeps the active tab in view, and scrolls every step clear`, async ({
        browser,
        browserName,
      }) => {
        test.setTimeout(300_000);
        const { context, page } = await open(browser, browserName, vp, { reduced });
        try {
          await page.goto(`${ORIGIN}${m.route}`, { waitUntil: "load" });
          await hydrated(page);
          const tabbed = page.locator(".demo-tabs").first();
          if ((await tabbed.count()) === 0) {
            test.skip(true, `${m.route}: no tabbed screen (ADR-0017) on this route`);
          }
          const tabs = await tabbed.getByRole("tab").evaluateAll((els) => els.map((e) => ({ label: e.textContent ?? "", panel: e.getAttribute("aria-controls") ?? "" })));
          expect(tabs.length, `${m.route}: a tabbed screen with fewer than two tabs has no tour to check`).toBeGreaterThan(1);
          await installRecorder(page);
          // Start from the top of the page, and fire a real DOM click
          // (`el.click()`) rather than Playwright's `.click()`: the latter
          // auto-scrolls its target into view as part of its own
          // actionability wait, which would scroll the bar into a
          // reasonable position by itself and mask a broken fix underneath
          // (review-NW.md B3 measured scrollY stuck at an ARBITRARY position
          // for the whole tour -- wherever a real click happened to leave it).
          await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
          const tourBtn = tabbed.locator(".demo-tabs__tour");
          await tourBtn.evaluate((el) => (el as HTMLButtonElement).click());
          await expect(tourBtn).toHaveAttribute("aria-pressed", "true");
          await expect(tourBtn, "the tour never finished").toHaveAttribute("aria-pressed", "false", { timeout: 240_000 });
          await page.waitForTimeout(1_000); // the last step's landing record
          const recs = (await page.evaluate(() => (window as unknown as { __reveals: RevealRecord[] }).__reveals)).filter((r) => r.touring);

          // 1. Arrival: every stop's panel landed under the pinned bar, with
          // its tab in view, at the moment its first step revealed.
          const arrivals = tabs.map(({ label, panel }) => ({ label, rec: recs.find((r) => r.arrival && r.track.endsWith(`#${panel}`)) }));
          for (const [stop, { label, rec }] of arrivals.entries()) {
            const at = `stop ${stop} (${label})`;
            expect(rec?.arrival, `${m.route} ${vpName(vp)} ${at}: no step-1 reveal recorded for this panel`).toBeTruthy();
            const geo = rec!.arrival!;
            // ABSOLUTE placement first (review-F4.md MEDIUM): relative checks
            // alone passed while the whole tabbed screen rested half-way down
            // the screen (panel top 443 of 844, the bar never pinned). The
            // bar's top sits at the header's edge: pinned there by
            // `position: sticky; top: var(--nav-height)` below 1024px, and
            // placed there by TabPanel's own margin (bar-to-panel distance
            // + header) on desktop, where the bar is static.
            expect(
              Math.abs(geo.bar.top - geo.nav),
              `${at}: bar top ${geo.bar.top.toFixed(1)} is not at the header's edge (${geo.nav}) -- the tour did not bring the bar up`,
            ).toBeLessThanOrEqual(1);
            expect(geo.panelTop, `${at}: panel top ${geo.panelTop.toFixed(1)} is not in the top third of the viewport (${geo.viewportH}px)`).toBeLessThan(
              geo.viewportH / 3,
            );
            if (geo.sticky) {
              // Phone/tablet: the panel starts just under the pinned bar
              // (the tour-caption row is hidden under the bar there, see
              // lib/checks.ts `tourPanelGeometry`).
              expect(geo.panelTop, `${at}: panel top ${geo.panelTop.toFixed(1)} is under the pinned bar (bottom ${geo.bar.bottom.toFixed(1)})`).toBeGreaterThanOrEqual(
                geo.bar.bottom - 1,
              );
              expect(
                geo.panelTop,
                `${at}: panel top ${geo.panelTop.toFixed(1)} is more than 8px below the bar's bottom (${geo.bar.bottom.toFixed(1)})`,
              ).toBeLessThanOrEqual(geo.bar.bottom + 8);
            } else {
              // Desktop: the bar is static and the tour-caption row sits
              // between it and the panel, a real `.demo-beat { gap: 14px }`
              // away (measured 14.0px, 1440x900), so the tolerance is taken
              // from the caption row's bottom (`floor`) with +16, not +8.
              expect(geo.panelTop, `${at}: panel top ${geo.panelTop.toFixed(1)} is above the bar/caption row (${geo.floor.toFixed(1)})`).toBeGreaterThanOrEqual(
                geo.floor - 2,
              );
              expect(
                geo.panelTop,
                `${at}: panel top ${geo.panelTop.toFixed(1)} is more than 16px below the bar/caption row (${geo.floor.toFixed(1)})`,
              ).toBeLessThanOrEqual(geo.floor + 16);
            }
            // The active tab's box is inside the bar, and inside the tab
            // list's own horizontal scroller (not clipped by it) -- read
            // where it RESTS (`arrivalRest`), once the list's own smooth
            // scroll has finished too.
            const rest = rec!.arrivalRest;
            expect(rest, `${at}: the step-1 reveal never came to rest`).toBeTruthy();
            const { tab, list, bar } = rest!;
            expect(tab.top, `${at}: active tab top ${tab.top} above the bar (${bar.top})`).toBeGreaterThanOrEqual(bar.top - 1);
            expect(tab.bottom, `${at}: active tab bottom ${tab.bottom} below the bar (${bar.bottom})`).toBeLessThanOrEqual(bar.bottom + 1);
            expect(tab.left, `${at}: active tab left ${tab.left} is left of the tab list's own scroller (${list.left})`).toBeGreaterThanOrEqual(list.left - 1);
            expect(tab.right, `${at}: active tab right ${tab.right} is right of the tab list's own scroller (${list.right})`).toBeLessThanOrEqual(list.right + 1);
          }

          // 2. Every step of every stop (lane F7 item B, NWKS B3: the phone
          // tour played steps 2+ behind the control bar): once the page is
          // still, the element the step scrolled to sits between the pinned
          // tab bar and the pinned control bar. Only where both are pinned
          // (below 1024px); on desktop neither bar can cover a step. An
          // element TALLER than that band (the Attendees roster, 1011px at
          // 390x844) cannot fit, so it must start under the tab bar and fill
          // the band down to the control bar -- its top is what the reader
          // reads first.
          const stepped = recs.filter((r) => r.landed && r.landed.band.bar && r.landed.band.tabBar && r.landed.target);
          if (vp.w < 1024) {
            const perStop = new Map<string, string[]>();
            for (const r of stepped) {
              const l = r.landed!;
              const t = l.target!;
              const below = l.band.bar!.top - t.bottom;
              const under = t.top - l.band.tabBar!.bottom;
              const tall = t.bottom - t.top > l.band.bar!.top - l.band.tabBar!.bottom;
              const line = `s${r.step} ${tall ? "tall " : ""}${below.toFixed(1)}/${under.toFixed(1)}`;
              perStop.set(r.track, [...(perStop.get(r.track) ?? []), line]);
              expect(under, `${r.track} step ${r.step}: top ${t.top.toFixed(1)} is under the tab bar (bottom ${l.band.tabBar!.bottom.toFixed(1)})`).toBeGreaterThanOrEqual(-1);
              if (tall) {
                expect(below, `${r.track} step ${r.step}: a ${(t.bottom - t.top).toFixed(0)}px element ends ${below.toFixed(1)}px above the control bar, leaving the band part empty`).toBeLessThanOrEqual(1);
              } else {
                expect(below, `${r.track} step ${r.step}: bottom ${t.bottom.toFixed(1)} is under the control bar (top ${l.band.bar!.top.toFixed(1)})`).toBeGreaterThanOrEqual(-1);
              }
            }
            for (const [track, lines] of perStop) console.log(`[tour-steps] ${browserName} ${vpName(vp)}${mode} ${track}: ${lines.join(" | ")}  (px above control bar / px below tab bar)`);
            const reached = new Set(stepped.map((r) => r.track));
            expect(reached.size, `only ${reached.size} of ${tabs.length} tour stops recorded a landed step`).toBe(tabs.length);
          }
        } finally {
          await context.close();
        }
      });
    }

    for (const vp of [byName(390, 844)]) {
      test(`${vpName(vp)} a visitor's own scroll of more than 300px takes the page back from the tour`, async ({ browser, browserName }) => {
        test.setTimeout(120_000);
        const { context, page } = await open(browser, browserName, vp);
        try {
          await page.goto(`${ORIGIN}${m.route}`, { waitUntil: "load" });
          await hydrated(page);
          const tabbed = page.locator(".demo-tabs").first();
          if ((await tabbed.count()) === 0) {
            test.skip(true, `${m.route}: no tabbed screen (ADR-0017) on this route`);
          }
          await installRecorder(page);
          await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
          const tourBtn = tabbed.locator(".demo-tabs__tour");
          await tourBtn.evaluate((el) => (el as HTMLButtonElement).click());
          // Step 1 of the first stop has revealed and the page is at rest.
          await expect
            .poll(() => page.evaluate(() => (window as unknown as { __reveals: RevealRecord[] }).__reveals.some((r) => r.touring && r.landed)), {
              timeout: 30_000,
              message: "the tour never revealed and landed a step",
            })
            .toBe(true);
          await page.waitForTimeout(400); // past the tour's own-scroll window
          const y0 = await page.evaluate(() => window.scrollY);
          // A REAL input, as the kit counts only a scroll that follows the
          // visitor's own wheel/touch/key/pointer (layout-driven scroll
          // anchoring moves the window too, with no input). Mobile WebKit has
          // no mouse wheel in Playwright; it takes PageDown (~800px, smooth).
          // DOWN, not up: the guard is direction-agnostic (TabbedScreen.tsx,
          // Math.abs against the tour's base), and when the tour's first stop
          // lands near the top of the page there is under 300px to scroll UP
          // (measured 79-92px on the failing runs), so an upward scroll could
          // not exercise the guard at all. A case-study page always has room below.
          if (browserName === "webkit") {
            await page.keyboard.press("PageDown");
          } else {
            await page.mouse.move(vp.w / 2, vp.h / 2);
            await page.mouse.wheel(0, 400);
          }
          await page.waitForTimeout(300); // a smooth key scroll has started
          let lastY = Number.NaN;
          let reached = y0;
          // Wait for the distance first, then for rest. One unchanged pair of
          // samples is NOT rest: on a loaded gate machine a smooth scroll stalls
          // for a frame or two mid-flight, and the old single-pair check stopped
          // measuring at 238px of an ~800px PageDown (gate 7ccdd7b, 2026-11-04;
          // reproduced 3 of 6 under a 50% CPU cap at 148/160/50px).
          await expect
            .poll(
              async () => {
                reached = Math.max(reached, await page.evaluate(() => window.scrollY));
                return reached - y0;
              },
              { timeout: 10_000, intervals: [100], message: "the visitor's scroll did not move the page more than 300px" },
            )
            .toBeGreaterThan(300);
          let stillReads = 0;
          await expect
            .poll(
              async () => {
                const y = await page.evaluate(() => window.scrollY);
                reached = Math.max(reached, y);
                stillReads = y === lastY ? stillReads + 1 : 0;
                lastY = y;
                return stillReads;
              },
              { timeout: 10_000, intervals: [150], message: "the visitor's scroll never came to rest" },
            )
            .toBeGreaterThanOrEqual(3);
          expect(reached - y0, "the visitor's scroll did not move the page more than 300px").toBeGreaterThan(300);
          const y1 = reached;
          // Three step holds: without the guard, every followed step of the
          // stop scrolls the page back down to itself.
          await page.waitForTimeout(6_000);
          expect(await tourBtn.getAttribute("aria-pressed"), "the tour stopped instead of letting go of the scroll").toBe("true");
          const y2 = await page.evaluate(() => window.scrollY);
          expect(Math.abs(y2 - y1), `the tour moved the page ${(y2 - y1).toFixed(0)}px after the visitor scrolled 400px`).toBeLessThanOrEqual(1);
        } finally {
          await context.close();
        }
      });
    }

    // The same rule DURING the tour's own scroll. A visitor who scrolls while
    // the tour is still carrying the page (its smooth scroll in flight, or the
    // landing watch holding it) used to be invisible to the guard: every scroll
    // event in that window counted as the tour's, the hold's release re-based
    // on the visitor's position, and the landing watch re-issued its scroll
    // when the page came to rest short -- so the tour pulled the visitor back
    // (gate log 616bd4e: "the tour moved the page -173px after the visitor
    // scrolled 400px"). Here the visitor scrolls ~250ms into the tour's first
    // panel scroll, from the top of the page, so the scroll is certainly still
    // the tour's own when the visitor's lands.
    for (const vp of [byName(390, 844)]) {
      test(`${vpName(vp)} a visitor's scroll during the tour's own scroll also takes the page back`, async ({ browser, browserName }) => {
        test.setTimeout(120_000);
        const { context, page } = await open(browser, browserName, vp);
        try {
          await page.goto(`${ORIGIN}${m.route}`, { waitUntil: "load" });
          await hydrated(page);
          const tabbed = page.locator(".demo-tabs").first();
          if ((await tabbed.count()) === 0) {
            test.skip(true, `${m.route}: no tabbed screen (ADR-0017) on this route`);
          }
          await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
          const tourBtn = tabbed.locator(".demo-tabs__tour");
          await tourBtn.evaluate((el) => (el as HTMLButtonElement).click());
          // The tour's own panel scroll has started and is still travelling.
          await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5_000, intervals: [25] }).toBeGreaterThan(0);
          await page.waitForTimeout(150);
          const y0 = await page.evaluate(() => window.scrollY);
          if (browserName === "webkit") {
            await page.keyboard.press("PageDown");
          } else {
            await page.mouse.move(vp.w / 2, vp.h / 2);
            await page.mouse.wheel(0, 400);
          }
          const pressed = Date.now();
          // Wait for the page to come to rest after the visitor's scroll: first
          // for the scroll itself, then for rest. WebKit applied a PageDown
          // pressed just after the tour's panel landed up to ~650ms late; the
          // rest check alone then read the page still BEFORE the visitor's
          // scroll and charged the visitor's own 675px to the tour (trace
          // 2026-11-26, tests/e2e/regression/tour-guard-delayed-pagedown.json).
          // So wait until the visitor's scroll has moved the page past 300px
          // (measured: webkit 675-904, chromium 8164-8253, firefox 1987-2474),
          // or USER_INPUT_MS (1500ms, TabbedScreen.tsx) has passed since the
          // press: after that the kit no longer counts movement as the
          // visitor's, and WebKit can swallow a PageDown pressed during the
          // tour's smooth scroll altogether (237px, all the tour's own).
          let reached = y0;
          await expect
            .poll(
              async () => {
                reached = Math.max(reached, await page.evaluate(() => window.scrollY));
                return reached - y0 > 300 || Date.now() - pressed >= 1500;
              },
              { timeout: 10_000, intervals: [100], message: "the visitor's scroll neither moved the page nor timed out" },
            )
            .toBe(true);
          let lastY = Number.NaN;
          await expect
            .poll(
              async () => {
                const y = await page.evaluate(() => window.scrollY);
                const still = y === lastY;
                lastY = y;
                return still;
              },
              { timeout: 8_000, intervals: [400], message: "the page never came to rest" },
            )
            .toBe(true);
          const y1 = await page.evaluate(() => window.scrollY);
          // Three step holds plus the landing watch's whole ceiling: without the
          // fix the watch re-issues its scroll, or a followed step scrolls the
          // page back down to itself.
          await page.waitForTimeout(6_000);
          expect(await tourBtn.getAttribute("aria-pressed"), "the tour stopped instead of letting go of the scroll").toBe("true");
          const y2 = await page.evaluate(() => window.scrollY);
          expect(Math.abs(y2 - y1), `the tour moved the page ${(y2 - y1).toFixed(0)}px after the visitor scrolled during its own scroll`).toBeLessThanOrEqual(1);
        } finally {
          await context.close();
        }
      });
    }

    // The captured orders that broke the rule above, replayed every run
    // (tests/e2e/regression/tour-guard-delayed-pagedown.json). The visitor
    // presses a scroll key while the tour follows; the tour's next step then
    // opens its own scroll window, and the visitor's movement arrives inside
    // it: all of it ("delayed"), or the rest of it after a first piece and a
    // stall ("stalled"). It is still the visitor's: the tour lets go. A
    // synthetic key moves nothing itself, so the replay moves the page the
    // captured distances at those points, the same way in every engine.
    const replays = (
      JSON.parse(fs.readFileSync(path.resolve("tests/e2e/regression/tour-guard-delayed-pagedown.json"), "utf8")) as {
        cases: Array<{ name: string; replay: Replay }>;
      }
    ).cases;
    for (const vp of [byName(390, 844)]) for (const rc of replays) {
      test(`${vpName(vp)} a visitor's scroll that lands inside the tour's next own scroll still takes the page back (replayed capture: ${rc.name})`, async ({ browser, browserName }) => {
        test.setTimeout(120_000);
        const { context, page } = await open(browser, browserName, vp);
        try {
          // The replay stages the captured order with page timers. On a loaded machine a timer can fire late and the
          // movement lands outside the step's window: that run never tested the guard, so it is staged again on a fresh
          // load (up to 3 times). The order itself is still asserted below; only a miss on every attempt fails.
          let r = { keyAt: 0, stepAt: 0, arrivedAt: 0 };
          const tabbed = page.locator(".demo-tabs").first();
          const tourBtn = tabbed.locator(".demo-tabs__tour");
          for (let attempt = 1; attempt <= 3; attempt += 1) {
            await page.goto(`${ORIGIN}${m.route}`, { waitUntil: "load" });
            await hydrated(page);
            if ((await tabbed.count()) === 0) {
              test.skip(true, `${m.route}: no tabbed screen (ADR-0017) on this route`);
            }
            await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
            await page.evaluate((p: Replay) => {
              type Seen = { keyAt: number | null; firstAt: number | null; stepAt: number | null; movedAt: number | null; arrivedAt: number | null; steps: number };
              const w = window as unknown as { __replay: Seen; __replayGo: () => void };
              const r: Seen = { keyAt: null, firstAt: null, stepAt: null, movedAt: null, arrivedAt: null, steps: 0 };
              w.__replay = r;
              const press = () => {
                document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "PageDown", bubbles: true }));
                r.keyAt = performance.now();
                if (p.beforeStepPx > 0) {
                  window.scrollBy({ top: p.beforeStepPx, behavior: "instant" });
                  r.firstAt = performance.now();
                }
              };
              // The key: keyAfterStep 0 = as the tour's first followed step
              // reveals, after the panel's own scroll has landed and been let go
              // (the tour reveals a followed step only then) and BEFORE that
              // step's own scroll opens its window (React runs the step's scroll
              // effect in a later task than the reveal's DOM change); or
              // keyDelayMs after the tour's step keyAfterStep scrolled, its own
              // window long over.
              w.__replayGo = () => {
                if (p.keyAfterStep !== 0) return;
                const panel = document.querySelector<HTMLElement>('.demo-tabs [role="tabpanel"]:not([hidden])');
                if (!panel) return;
                const mo = new MutationObserver((recs) => {
                  const revealed = recs.some((m) => m.target instanceof HTMLElement && m.target.matches("[data-stage-step]") && !m.target.hasAttribute("data-pending"));
                  if (!revealed || r.keyAt !== null) return;
                  mo.disconnect();
                  press();
                });
                mo.observe(panel, { subtree: true, attributes: true, attributeFilter: ["data-pending"] });
              };
              // The tour's next followed step after the key opens its own window,
              // and the visitor's movement arrives afterStepScrollMs into it.
              const orig = Element.prototype.scrollIntoView;
              Element.prototype.scrollIntoView = function (this: Element, arg?: boolean | ScrollIntoViewOptions) {
                orig.call(this, arg);
                if (!this.matches("[data-stage-step]")) return;
                r.steps += 1;
                if (r.keyAt === null) {
                  if (p.keyAfterStep > 0 && r.steps === p.keyAfterStep) window.setTimeout(press, p.keyDelayMs);
                  return;
                }
                if (r.stepAt !== null) return;
                r.stepAt = performance.now();
                window.setTimeout(() => {
                  window.addEventListener(
                    "scroll",
                    () => {
                      r.arrivedAt = performance.now();
                    },
                    { once: true, passive: true },
                  );
                  window.scrollBy({ top: p.visitorScrollPx, behavior: "instant" });
                  r.movedAt = performance.now();
                }, p.afterStepScrollMs);
              };
            }, rc.replay);
            await tourBtn.evaluate((el) => {
              (el as HTMLButtonElement).click();
              (window as unknown as { __replayGo: () => void }).__replayGo();
            });
            await expect
              .poll(() => page.evaluate(() => (window as unknown as { __replay: { arrivedAt: number | null } }).__replay.arrivedAt !== null), {
                timeout: 15_000,
                message: "the replay never reached the captured order (key, then the tour's step scroll, then the visitor's movement)",
              })
              .toBe(true);
            r = await page.evaluate(() => (window as unknown as { __replay: { keyAt: number; stepAt: number; arrivedAt: number } }).__replay);
            // The captured order: the key BEFORE the step's own scroll, the movement's
            // scroll event inside that step's window (OWN_SCROLL_START_MS, 400ms) and
            // within USER_INPUT_MS (1500ms) of the key, the visitor's by the kit's own rule.
            const staged = r.keyAt < r.stepAt && r.arrivedAt - r.stepAt < 400 && r.arrivedAt - r.keyAt <= 1500;
            if (staged) break;
            console.log(`[replay] ${browserName} ${rc.name}: attempt ${attempt} missed the captured order (movement ${(r.arrivedAt - r.stepAt).toFixed(0)}ms into the window), staging again`);
          }
          console.log(`[replay] ${browserName} ${rc.name}: key ${(r.stepAt - r.keyAt).toFixed(0)}ms before the step's scroll, movement ${(r.arrivedAt - r.stepAt).toFixed(0)}ms into its window, ${(r.arrivedAt - r.keyAt).toFixed(0)}ms after the key`);
          expect(r.keyAt, "the replayed key did not come before the tour's step scroll").toBeLessThan(r.stepAt);
          expect(r.arrivedAt - r.stepAt, "the replayed movement landed outside the step's own-scroll window").toBeLessThan(400);
          expect(r.arrivedAt - r.keyAt, "the replayed movement came too long after the key to be the visitor's").toBeLessThanOrEqual(1500);
          let lastY = Number.NaN;
          await expect
            .poll(
              async () => {
                const y = await page.evaluate(() => window.scrollY);
                const still = y === lastY;
                lastY = y;
                return still;
              },
              { timeout: 8_000, intervals: [400], message: "the page never came to rest" },
            )
            .toBe(true);
          const y1 = await page.evaluate(() => window.scrollY);
          await page.waitForTimeout(6_000);
          expect(await tourBtn.getAttribute("aria-pressed"), "the tour stopped instead of letting go of the scroll").toBe("true");
          const y2 = await page.evaluate(() => window.scrollY);
          expect(Math.abs(y2 - y1), `the tour moved the page ${(y2 - y1).toFixed(0)}px after the visitor's scroll landed inside its own`).toBeLessThanOrEqual(1);
        } finally {
          await context.close();
        }
      });
    }

    // The other side of that rule: an input that moves nothing (here Escape)
    // during the tour's own scroll is NOT the visitor taking the page, so the
    // tour keeps carrying it to its later steps (review of 34b7c52: every
    // keydown used to count, Tab and the tab list's arrows included).
    for (const vp of [byName(390, 844)]) {
      test(`${vpName(vp)} a key that does not scroll, during the tour's own scroll, leaves the page with the tour`, async ({ browser, browserName }) => {
        test.setTimeout(120_000);
        const { context, page } = await open(browser, browserName, vp);
        try {
          await page.goto(`${ORIGIN}${m.route}`, { waitUntil: "load" });
          await hydrated(page);
          const tabbed = page.locator(".demo-tabs").first();
          if ((await tabbed.count()) === 0) {
            test.skip(true, `${m.route}: no tabbed screen (ADR-0017) on this route`);
          }
          await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
          const tourBtn = tabbed.locator(".demo-tabs__tour");
          await tourBtn.evaluate((el) => (el as HTMLButtonElement).click());
          await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5_000, intervals: [25] }).toBeGreaterThan(0);
          await page.waitForTimeout(150);
          await page.keyboard.press("Escape");
          // Let the tour's in-flight scroll finish first: its own motion is not
          // evidence either way. Only a LATER step's scroll shows the tour kept
          // the page.
          let lastY = Number.NaN;
          await expect
            .poll(
              async () => {
                const y = await page.evaluate(() => window.scrollY);
                const still = y === lastY;
                lastY = y;
                return still;
              },
              { timeout: 8_000, intervals: [400], message: "the page never came to rest" },
            )
            .toBe(true);
          const y1 = await page.evaluate(() => window.scrollY);
          // The same window in which the visitor-scroll spec above holds the
          // page still: here the tour must still be moving it.
          await page.waitForTimeout(6_000);
          expect(await tourBtn.getAttribute("aria-pressed"), "the tour stopped").toBe("true");
          const y2 = await page.evaluate(() => window.scrollY);
          expect(Math.abs(y2 - y1), "the tour let go of the page on a key that scrolls nothing").toBeGreaterThan(1);
        } finally {
          await context.close();
        }
      });
    }

    // Lane F7 item A (final-BO.md B1 autoplay): a reader scrolling through
    // the stage at reading speed, no taps. Every step autoplay reveals must
    // be inside the band the reader can see AT THE MOMENT IT REVEALS -- below
    // the header and anything pinned over it, above the phone control bar --
    // or, for a step taller than that band, fill it. And autoplay itself
    // never scrolls: no scroll call reaches the window from the kit. Speed:
    // PS_READ_SPEED px/s (default 250 in the gate; the lane's proof ran 100).
    for (const vp of [byName(320, 568), byName(375, 667), byName(393, 659), byName(390, 844)]) {
      test(`${vpName(vp)} autoplay never reveals a step the reader cannot see, scrolling at reading speed`, async ({ browser, browserName }) => {
        const speed = Number(process.env.PS_READ_SPEED ?? 250);
        test.setTimeout(240_000);
        const { context, page } = await open(browser, browserName, vp);
        try {
          await page.goto(`${ORIGIN}${m.route}`, { waitUntil: "load" });
          await hydrated(page);
          await installRecorder(page);
          const run = await page.evaluate(async (speed) => {
            const calls: string[] = [];
            const scrollTo = window.scrollTo.bind(window);
            const wrap = <T extends object>(obj: T, key: string, name: string) => {
              const o = (obj as Record<string, unknown>)[key] as (...a: unknown[]) => unknown;
              (obj as Record<string, unknown>)[key] = function (this: unknown, ...a: unknown[]) {
                calls.push(`${name} ${JSON.stringify(a[0] ?? null)}`);
                return o.apply(this, a);
              };
            };
            wrap(window, "scrollTo", "window.scrollTo");
            wrap(window, "scrollBy", "window.scrollBy");
            wrap(window, "scroll", "window.scroll");
            wrap(Element.prototype, "scrollIntoView", "scrollIntoView");
            const stage = document.querySelector("[data-demo-stage]") as HTMLElement;
            const r = stage.getBoundingClientRect();
            const from = Math.max(0, window.scrollY + r.top - window.innerHeight);
            const to = window.scrollY + r.bottom;
            scrollTo({ top: from, behavior: "instant" });
            await new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
            const t0 = performance.now();
            await new Promise<void>((res) => {
              const frame = () => {
                const y = from + ((performance.now() - t0) / 1000) * speed;
                if (y >= to) return res();
                scrollTo({ top: y, behavior: "instant" });
                requestAnimationFrame(frame);
              };
              requestAnimationFrame(frame);
            });
            await new Promise((res) => setTimeout(res, 500));
            return { calls, from: Math.round(from), to: Math.round(to), secs: Math.round((performance.now() - t0) / 100) / 10 };
          }, speed);
          const recs = await page.evaluate(() => (window as unknown as { __reveals: RevealRecord[] }).__reveals);
          console.log(
            `[read] ${m.route} ${browserName} ${vpName(vp)} ${speed}px/s ${run.from}->${run.to} in ${run.secs}s: ${recs.length} reveals, ${run.calls.length} kit scroll calls`,
          );
          for (const r of recs) {
            const v = revealInBand(r);
            const gs = r.groups
              .map((g) => `${g.host ? `on ${g.host} ` : ""}union ${g.union.top.toFixed(1)}..${g.union.bottom.toFixed(1)} band ${g.band.top.toFixed(1)}..${g.band.bottom.toFixed(1)} [${g.band.coveredBy}]`)
              .join(" + ");
            console.log(
              `[reveal] ${m.route} ${browserName} ${vpName(vp)} ${r.track} s${r.step} ${r.els.length}el ${gs} ${v.fits ? "fits" : "taller"} ${v.ok ? "OK" : "OUT"}`,
            );
          }
          expect(run.calls, "autoplay scrolled the window").toEqual([]);
          expect(recs.length, "no step revealed while the reader scrolled the stage: nothing was exercised").toBeGreaterThan(0);
          const out = recs
            .filter((r) => !revealInBand(r).ok)
            .map((r) => `${r.track} step ${r.step}: ${r.groups.map((g) => `union ${g.union.top.toFixed(1)}..${g.union.bottom.toFixed(1)}, band ${g.band.top.toFixed(1)}..${g.band.bottom.toFixed(1)}`).join(" + ")}`);
          expect(out, "revealed outside the band the reader can see").toEqual([]);
        } finally {
          await context.close();
        }
      });
    }

    for (const vp of [byName(320, 568), byName(375, 667), byName(393, 659), byName(390, 844)]) {
      test(`${vpName(vp)} a step landing stays clear of the sticky phone control bar`, async ({ browser, browserName }) => {
        test.setTimeout(60_000);
        const { context, page } = await open(browser, browserName, vp);
        try {
          await page.goto(`${ORIGIN}${m.route}`, { waitUntil: "load" });
          await hydrated(page);
          const t = page.locator("[data-demo-stage] [data-track]:visible").first();
          if ((await t.count()) === 0) {
            test.skip(true, `${m.route}: no visible track on this route`);
          }
          // Scroll ONLY this one track to a natural viewing position and
          // wait for it to finish its own entry autoplay (settleTrack, not
          // settleVisibleTracks): settling every visible track in turn would
          // leave the window wherever the LAST one settled, which can be far
          // past THIS track -- off screen above, not below the bar -- and
          // silently defeats the whole check.
          await settleTrack(t);
          const n = Number(await t.getAttribute("data-track-n"));
          if (n < 1) {
            test.skip(true, `${m.route}: track has no steps`);
          }
          // Rewind to step 0 (Back is a no-op once there), then step forward
          // one at a time with Next -- the same control a real visitor uses,
          // and what autoplay does on its own -- checking after every landing
          // that the newly revealed row clears the sticky bar (critic-BO.md
          // B1: "a step that reveals an element below the fold lands UNDER
          // the sticky phone control bar").
          // Real DOM clicks (`el.click()`), not Playwright's `.click()`: the
          // latter auto-scrolls its target into view as part of its own
          // actionability wait, which would bring the row above the bar by
          // itself and mask a broken fix underneath (same trap as the
          // tour-scroll test above, review-NW.md B3).
          for (let i = 0; i < n; i++) {
            await t.getByRole("button", { name: "Back", exact: true }).evaluate((el) => (el as HTMLButtonElement).click());
          }
          await expect(t).toHaveAttribute("data-track-step", "0");
          for (let i = 0; i < n; i++) {
            await t.getByRole("button", { name: "Next", exact: true }).evaluate((el) => (el as HTMLButtonElement).click());
            await expect(t).toHaveAttribute("data-track-step", String(i + 1));
            // Let the fix's own smooth scroll settle before measuring (same
            // stability poll as the tour-scroll test above).
            await page.waitForTimeout(200);
            let lastY = -1;
            await expect
              .poll(
                async () => {
                  const y = await page.evaluate(() => window.scrollY);
                  const stable = y === lastY;
                  lastY = y;
                  return stable;
                },
                { timeout: 5_000, message: "the page never stopped scrolling" },
              )
              .toBe(true);
            let geo = await t.evaluate(stepBarOcclusion);
            if (geo === null) continue; // no sticky bar at this width/track (e.g. a beat with no reachable [data-stage-step] yet)
            // The kit corrects a short landing within its settle window
            // (useStageTimeline.ts SETTLE_WINDOW_MS, a late layout shift on a
            // cold first load): if the first read is short, wait that window
            // out once and read again. Still a real assertion: the second
            // read must clear the bar by the designed 8px.
            if (-geo.occludedPx < 8) {
              await page.waitForTimeout(1_600);
              geo = await t.evaluate(stepBarOcclusion);
              if (geo === null) continue;
            }
            // Designed clearance, not flush: the kit lands a tapped step's
            // bottom BAR_CLEARANCE_PX (8px) above the bar's top. A flush
            // landing let rounding tip tall FarmBooks cards up to 2px under
            // the bar (fb-stage-gatefix-20260929.md), so "<= 1px under" was
            // the wrong bar to clear.
            const clearance = -geo.occludedPx;
            console.log(`[clearance] ${m.route} ${browserName} ${vpName(vp)} step ${i + 1}: ${clearance.toFixed(2)}px (row bottom ${geo.elBottom.toFixed(2)}, bar top ${geo.barTop.toFixed(2)})`);
            expect(
              clearance,
              `step ${i + 1}: revealed row bottom ${geo.elBottom.toFixed(1)} is only ${clearance.toFixed(1)}px above the bar top (${geo.barTop.toFixed(1)}); the design is at least 8px`,
            ).toBeGreaterThanOrEqual(8);
          }
        } finally {
          await context.close();
        }
      });
    }

    test("the guards can fail: armed steps, an invisible ancestor, an over-wide child, an invisible inner scene element, an invisible graphic inside a screen body", async ({
      browser,
      browserName,
    }) => {
      const { context, page } = await open(browser, browserName, byName(390, 844), { js: false });
      const url = `${ORIGIN}${m.route}`;
      try {
        await page.goto(url);
        expect(await page.evaluate(armEverything), "no [data-stage-step] to arm").toBeGreaterThan(0);
        const armed = await page.evaluate(endStateViolations);
        expect(armed.some((v) => v.rule === "opacity" || v.rule === "clip-path"), "armed CSS was not seen by computed style").toBe(true);

        await page.goto(url);
        await page.evaluate(() => {
          (document.querySelector("[data-demo-section]") as HTMLElement).style.opacity = "0";
        });
        expect((await page.evaluate(endStateViolations)).some((v) => v.rule === "opacity")).toBe(true);

        await page.goto(url);
        await page.evaluate(() => {
          const d = document.createElement("div");
          d.style.width = "2000px";
          d.style.height = "10px";
          document.querySelector(".demo-stage__beats")?.appendChild(d);
        });
        expect((await page.evaluate(overflowViolations)).length).toBeGreaterThan(0);

        // review-F.md MEDIUM 3: an inner scene element that carries no
        // data-stage-* attribute at all (e.g. a Framer motion.div left at its
        // opacity:0 initial state) must still be caught by the whole-stage walk.
        await page.goto(url);
        await page.evaluate(() => {
          const d = document.createElement("div");
          d.textContent = "planted invisible scene content";
          d.style.opacity = "0";
          document.querySelector("[data-demo-stage]")?.appendChild(d);
        });
        expect((await page.evaluate(endStateViolations)).some((v) => v.rule === "opacity")).toBe(true);

        // review-F2.md MEDIUM A: ProductScreen.tsx puts aria-hidden="true" on
        // the WHOLE non-scroller screen body, so the decorative-graphic
        // exemption must not follow "any aria-hidden ancestor" -- it is
        // scoped to the kit's own .demo-screen__chrome only. A textless
        // graphic resting at opacity 0 inside the screen BODY (not the
        // chrome) must still go red.
        await page.goto(url);
        const plantedSvg = await page.evaluate(() => {
          const body = document.querySelector(".demo-screen__body");
          if (!body) return false;
          const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          svg.setAttribute("width", "40");
          svg.setAttribute("height", "40");
          svg.setAttribute("style", "opacity:0");
          body.appendChild(svg);
          return true;
        });
        expect(plantedSvg, "no [data-demo-stage] .demo-screen__body on this page to plant into").toBe(true);
        expect((await page.evaluate(endStateViolations)).some((v) => v.rule === "opacity")).toBe(true);
      } finally {
        await context.close();
      }
    });
  });
}
