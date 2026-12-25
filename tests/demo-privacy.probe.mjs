#!/usr/bin/env node
/**
 * tests/demo-privacy.probe.mjs — the Proof Stage privacy guard (ADR-0016 §5).
 *
 * Reads the BUILT export and builds nothing. Run after `npm run build`.
 *   node tests/demo-privacy.probe.mjs              scan out/
 *   node tests/demo-privacy.probe.mjs --self-test  plant bad strings in synthetic pages; must go red on each
 *
 * An ALLOWLIST, not a ban list. Inside every [data-demo-stage], each
 * capitalised word must be an invented name (src/data/demos/invented/*.ts,
 * the page's own scope plus _shared), an approved entity, a registered
 * vocabulary word, or a common word (tests/demo-privacy/common-words.txt).
 * Rules:
 *   token          a capitalised word that is none of the above
 *   routing        a run of 9+ digits (single spaces or dashes allowed) in a stage
 *   domain         a domain or email in a stage that is not a registered *.example domain
 *   asset          an image in a stage that is not a registered /images/demos/ asset
 *   label          a stage without exactly one label from the closed vocabulary,
 *                  or a fact stage that carries one
 *   narration      a stage without a narration paragraph of 80+ characters
 *   heading        an h1 or h2 inside a stage (ADR-0016 §6)
 *   dollar-outside a "$<digit>" amount on a case-study page OUTSIDE every stage,
 *                  including <title>, <meta> and JSON-LD (ADR-0016 §4)
 *   deny           a PRIVATE deny-list term in a stage or in stage source files
 *   deny-site      a "site:" deny-list term anywhere in out/
 *   css-namespace  a stage stylesheet declaring a site or Tailwind variable, or @theme
 *   still-manifest a captured still (an image under a STILL_DIRS folder of out/) with no
 *                  `<still>.words.json` beside it, or one whose manifest is empty or names
 *                  another scope (design-spec-r2 §7.2 #18)
 *   still-*        every line of a still's words manifest gets the stage rules above
 *                  (still-token, still-deny, still-domain, still-routing): the probe cannot
 *                  read pixels, so the capture script writes down the text it drew
 *
 * A FACT stage ([data-fact-stage], the showcase's Impact tab, ADR-0022 §3) is
 * real copy, not demonstration data: it gets every rule above except that it
 * must carry NO label, and a dollar amount inside it counts as outside.
 *
 * Deny list: PS_DEMO_DENYLIST, default ~/.config/preisser/demo-denylist.txt.
 * Missing or empty = exit 2. Hits print masked.
 * Exit codes: 0 clean, 1 violations, 2 configuration error.
 */
import { createRequire } from "node:module";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const req = createRequire(import.meta.url);
const { chromium } = req("playwright");

const SELF = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(SELF), "..");
const OUT = path.resolve(process.env.PS_OUT_DIR || path.join(ROOT, "out"));
const DENY_PATH = process.env.PS_DEMO_DENYLIST || path.join(os.homedir(), ".config", "preisser", "demo-denylist.txt");
const INVENTED_DIR = path.join(ROOT, "src", "data", "demos", "invented");
const COMMON_PATH = path.join(ROOT, "tests", "demo-privacy", "common-words.txt");
// Each walkthrough's first still as a tiny inline preview (scripts/stills-posters.mjs), drawn under the still while it
// downloads. A preview is a downscale of one manifested still and shows nothing that still does not.
const PREVIEWS_PATH = path.join(ROOT, "src", "data", "showcase", "scenes", "walk-posters.ts");
// Overridable so the self-test can plant a temp source root without touching
// the real repo (review-F.md MEDIUM 4).
const SOURCE_ROOTS = process.env.PS_SOURCE_ROOTS
  ? process.env.PS_SOURCE_ROOTS.split(path.delimiter).filter(Boolean)
  : // src/data/showcase whole: the scenes AND the client files, whose Impact copy is
    // real and public (review-code-security M1: the clients were not scanned).
    [path.join(ROOT, "src", "data", "demos"), path.join(ROOT, "src", "data", "showcase"), path.join(ROOT, "src", "components", "case-study", "DemoStage")];
const LABELS = ["Demonstration data", "Recreation · demonstration data"];
const FILE_TLDS = ["pdf", "xlsx", "xls", "csv", "png", "jpg", "jpeg", "webp", "svg", "txt", "docx", "json", "zip"];
/**
 * Folders of captured product stills (out/-relative) and the invented scope their words answer to.
 * Every image in one needs `<name>.words.json` beside it: { still, scope, lines: [...] }, written
 * by the capture script from the text drawn inside the shot (scripts/capture-*.mjs).
 */
const STILL_DIRS = { "images/showcase/duffer": "duffer-golf", "images/showcase/nwks": "nwks-encounter" };
const STILL_EXT = /\.(webp|png|jpe?g|avif)$/i;
const RESERVED_VAR = /^--(color|theme|font|shadow|radius|tw|container|nav|ease|section|spacing|text|breakpoint)-/;

class ConfigError extends Error {}

const mask = (t) => (t.length <= 2 ? "**" : `${t[0]}${"*".repeat(t.length - 2)}${t[t.length - 1]}`);
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const phraseRe = (p, flags) =>
  new RegExp(`(?<![\\p{L}\\p{N}])${escapeRe(p.normalize("NFKC").trim()).replace(/\s+/g, "\\s+")}(?![\\p{L}\\p{N}])`, flags);

export function parseDenyList(text) {
  const entries = [];
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim();
    if (!line || line.startsWith("#")) return;
    const site = line.startsWith("site:");
    const term = (site ? line.slice(5) : line).trim();
    if (term) entries.push({ line: i + 1, term, site });
  });
  return entries;
}

function loadDenyList() {
  if (!fs.existsSync(DENY_PATH)) {
    throw new ConfigError(`deny list missing at ${DENY_PATH} (set PS_DEMO_DENYLIST). Failing closed, ADR-0016 §5.`);
  }
  const entries = parseDenyList(fs.readFileSync(DENY_PATH, "utf8"));
  if (entries.length === 0) throw new ConfigError(`deny list at ${DENY_PATH} has no entries. Failing closed.`);
  return entries;
}

/** The inline previews: data URI -> the still it was made from. */
async function loadPreviews() {
  if (!fs.existsSync(PREVIEWS_PATH)) return {};
  const mod = await import(pathToFileURL(PREVIEWS_PATH).href);
  return Object.fromEntries(Object.entries(mod.WALK_POSTERS ?? {}).map(([still, uri]) => [uri, still]));
}

async function loadRegistry() {
  if (!fs.existsSync(INVENTED_DIR)) throw new ConfigError(`registry directory missing: ${INVENTED_DIR}`);
  const sets = [];
  for (const f of fs.readdirSync(INVENTED_DIR).filter((n) => n.endsWith(".ts")).sort()) {
    const mod = await import(pathToFileURL(path.join(INVENTED_DIR, f)).href);
    if (!mod.invented || typeof mod.invented.scope !== "string") {
      throw new ConfigError(`${f} does not export \`invented\` with a scope`);
    }
    sets.push(mod.invented);
  }
  return sets;
}

function loadCommon() {
  if (!fs.existsSync(COMMON_PATH)) throw new ConfigError(`common-word list missing: ${COMMON_PATH}`);
  return fs.readFileSync(COMMON_PATH, "utf8").split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
}

/** What one page may show: _shared plus the page's own scope. */
function cfgFor(slug, sets, common, deny, stills = [], previews = {}) {
  const use = sets.filter((s) => s.scope === "_shared" || s.scope === slug);
  // `stills`: captured stills that carry a words manifest; a stage may draw them (§7.2 #18).
  // `previews`: inline data-URI previews, each mapped to the still it was made from; one may be drawn only when that
  // still is itself a manifested still (any other inline image is an unregistered asset).
  const cfg = { phrases: [], domains: [], assets: [], stills, previews, words: [...common], labels: LABELS, fileTlds: FILE_TLDS };
  for (const s of use) {
    for (const p of s.people) cfg.phrases.push(`${p.first} ${p.last}`, p.first, p.last, ...(p.aliases ?? []));
    for (const b of s.businesses) cfg.phrases.push(b.name, ...(b.aliases ?? []));
    for (const t of s.towns) cfg.phrases.push(t.name);
    for (const a of s.approved) cfg.phrases.push(a.name);
    for (const d of s.domains) cfg.domains.push(d.domain.toLowerCase());
    for (const a of s.assets) cfg.assets.push(a.path);
    cfg.words.push(...s.vocabulary);
  }
  cfg.deny = deny.map((d) => ({ line: d.line, term: d.term }));
  return cfg;
}

/* Runs INSIDE the page (page.evaluate); the page's own scripts are disabled.
   Self-contained on purpose: closures do not cross into the page. */
function checkDocument(cfg) {
  const V = [];
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const norm = (s) => s.normalize("NFKC").replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim();
  const wordRe = (p) => new RegExp(`(?<![\\p{L}\\p{N}])${esc(norm(p)).replace(/ /g, "\\s+")}(?![\\p{L}\\p{N}])`, "giu");
  const maskTerm = (t) => (t.length <= 2 ? "**" : `${t[0]}${"*".repeat(t.length - 2)}${t[t.length - 1]}`);
  const phraseRes = [...new Set(cfg.phrases)].filter(Boolean).sort((a, b) => b.length - a.length).map(wordRe);
  const denyRes = cfg.deny.map((d) => ({ line: d.line, masked: maskTerm(d.term), re: wordRe(d.term) }));
  const words = new Set(cfg.words.map((w) => w.toLowerCase().replace(/\.$/, "")));
  // href/src/srcset/action/xlink:href: a link target or a file reference must
  // be readable by the domain and deny rules, not just visible prose (HIGH 2).
  const ATTRS = [
    "alt", "aria-label", "aria-description", "title", "placeholder", "value", "content", "label",
    "href", "src", "srcset", "action", "xlink:href",
  ];
  const at = (el) => {
    const beat = el.closest("[data-beat]")?.getAttribute("data-beat");
    return `${el.tagName.toLowerCase()}${beat ? ` in beat ${beat}` : ""}`;
  };
  const units = (root, skip) => {
    const out = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const p = n.parentElement;
      if (!p || (skip && skip(p))) continue;
      const t = norm(n.nodeValue || "");
      if (t) out.push({ text: t, at: at(p) });
    }
    for (const el of [root, ...root.querySelectorAll("*")]) {
      if (skip && skip(el)) continue;
      for (const a of ATTRS) {
        const v = el.getAttribute(a);
        // (A manifested still's own preview is checked as that still: its base64 is not words.)
        if (a === "src" && v && cfg.previews[v.trim()] && cfg.stills.includes(cfg.previews[v.trim()])) continue;
        if (v && norm(v)) out.push({ text: norm(v), at: `${at(el)}[${a}]` });
      }
    }
    return out;
  };

  const stageId = (st) => st.getAttribute("data-demo-stage") ?? st.getAttribute("data-fact-stage") ?? "(unnamed)";
  const stages = [...document.querySelectorAll("[data-demo-stage], [data-fact-stage]")];
  for (const st of stages) {
    const id = stageId(st) || "(unnamed)";
    const fact = !st.hasAttribute("data-demo-stage");
    // A stage's own label and narration: a demo stage nested inside another (Duffer's QR story in
    // its Impact fact stage) answers for its own, and is checked as a stage of its own.
    const ownOf = (sel) => [...st.querySelectorAll(sel)].filter((e) => e.closest("[data-demo-stage], [data-fact-stage]") === st);
    const labels = ownOf("[data-demo-label]").map((e) => norm(e.textContent || ""));
    if (fact ? labels.length !== 0 : labels.length !== 1 || !cfg.labels.includes(labels[0])) {
      V.push({ rule: "label", stage: id, detail: `labels found: ${JSON.stringify(labels)}` });
    }
    const narration = ownOf("[data-demo-narration]")[0];
    if (!narration || norm(narration.textContent || "").length < 80) {
      V.push({ rule: "narration", stage: id, detail: "missing, or under 80 characters" });
    }
    for (const h of st.querySelectorAll("h1, h2")) {
      V.push({ rule: "heading", stage: id, detail: `<${h.tagName.toLowerCase()}> inside a stage` });
    }
    for (const img of st.querySelectorAll("img, source, image")) {
      const src = img.getAttribute("src") || img.getAttribute("srcset") || img.getAttribute("href") || "";
      const p = src.trim().split(/[\s?#]/)[0];
      const preview = cfg.previews[src.trim()];
      if (p && !cfg.assets.includes(p) && !cfg.stills.includes(p) && !(preview && cfg.stills.includes(preview))) V.push({ rule: "asset", stage: id, detail: `${p} is not a registered demo asset or a still with a words manifest` });
    }
    for (const u of units(st)) {
      for (const m of u.text.matchAll(/(?<!\d)(?:\d[ -]?){8,}\d(?!\d)/g)) {
        V.push({ rule: "routing", stage: id, detail: `${JSON.stringify(m[0])} in ${u.at}` });
      }

      // Deny check runs on the RAW text, before any domain/filename stripping,
      // so a denied real name riding inside a filename, an email local part or
      // a link target (now read via ATTRS) is still caught (review-F.md HIGH 2).
      for (const d of denyRes) {
        d.re.lastIndex = 0;
        if (d.re.test(u.text)) V.push({ rule: "deny", stage: id, detail: `deny-list line ${d.line} (${d.masked}) in ${u.at}` });
      }

      const domRe = /\b[\w.+-]+@([a-z0-9-]+(?:\.[a-z0-9-]+)+)\b|\b((?:[a-z0-9-]+\.)+([a-z]{2,}))\b/gi;
      const localParts = [];
      for (const m of u.text.matchAll(domRe)) {
        const isEmail = Boolean(m[1]);
        const d = (m[1] || m[2] || "").toLowerCase();
        const isFilename = !isEmail && cfg.fileTlds.includes(d.split(".").pop());
        if (!isFilename && !cfg.domains.includes(d)) {
          V.push({ rule: "domain", stage: id, detail: `${JSON.stringify(m[0])} in ${u.at}` });
        }
        // The local part (an email's name before "@", or a filename's stem
        // before its extension) still needs the same token scan as ordinary
        // prose: a real surname must not escape by riding inside either shape.
        const at = m[0].indexOf("@");
        const local = at >= 0 ? m[0].slice(0, at) : m[0].replace(/\.[a-z0-9]+$/i, "");
        localParts.push(local.replace(/[._-]/g, " "));
      }
      let t = u.text.replace(domRe, " ");
      if (localParts.length) t += " " + localParts.join(" ");
      for (const re of phraseRes) t = t.replace(re, " ");
      for (const m of t.matchAll(/\p{L}[\p{L}\p{N}'.-]*/gu)) {
        for (const part of m[0].split("-")) {
          const core = part.replace(/'s$/i, "").replace(/[.']+$/g, "");
          if (!core || !/^\p{Lu}/u.test(core) || words.has(core.toLowerCase())) continue;
          V.push({ rule: "token", stage: id, detail: `${JSON.stringify(core)} in ${u.at}: "${u.text.slice(0, 90)}"` });
        }
      }
    }
  }

  const skipOutside = (el) => Boolean(el.closest("[data-demo-stage], style, template, script:not([type='application/ld+json'])"));
  for (const u of units(document.documentElement, skipOutside)) {
    if (/\$\s?\d|\bUSD\s?\d|\d\s?USD\b|\d\s?dollars?\b/i.test(u.text)) {
      V.push({ rule: "dollar-outside", stage: null, detail: `${JSON.stringify(u.text.slice(0, 90))} in ${u.at}` });
    }
  }
  return { violations: V, stages: stages.map(stageId) };
}

function* walk(dir) {
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) {
    throw new ConfigError(`directory missing or not a directory: ${dir}. Failing closed, ADR-0016 §5.`);
  }
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else yield p;
  }
}

/** A showcase client file (src/data/showcase/clients/<slug>.ts): it must name its own client. */
const isClientFile = (f) => /[\\/]src[\\/]data[\\/]showcase[\\/]clients[\\/][^\\/]+\.ts$/.test(f);

/**
 * A client file names its own client by design: the window's title (`name`,
 * `short`) and the live site it frames (URLs, `label`). Those strings, and only
 * those, are removed before the deny check, so a deny-listed staff name or
 * any other term anywhere else in the file (the Impact copy, a comment) still
 * goes red.
 */
function withoutOwnIdentity(text) {
  const own = new Set();
  for (const m of text.matchAll(/^ {2}(?:name|short): "([^"]+)"/gm)) own.add(m[1]);
  for (const m of text.matchAll(/https?:\/\/([a-z0-9.-]+)/gi)) {
    own.add(m[1]);
    own.add(m[1].replace(/^www\./i, ""));
  }
  for (const m of text.matchAll(/\blabel: "([a-z0-9-]+(?:\.[a-z0-9-]+)+)"/gi)) own.add(m[1]);
  let out = text;
  for (const o of [...own].sort((x, y) => y.length - x.length)) out = out.split(o).join(" ");
  return out;
}

function resolveSourceRoots() {
  const env = process.env.PS_SOURCE_ROOTS;
  const roots = env
    ? env
        .split(new RegExp(`[${escapeRe(path.delimiter)},]`))
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => path.resolve(s))
    : SOURCE_ROOTS;
  if (roots.length === 0) {
    throw new ConfigError("source root list (SOURCE_ROOTS / PS_SOURCE_ROOTS) is empty. Failing closed, ADR-0016 §5.");
  }
  return roots;
}

function sourceChecks(deny) {
  const V = [];
  const res = deny.map((d) => ({ ...d, re: phraseRe(d.term, "iu") }));
  for (const root of resolveSourceRoots()) {
    if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
      throw new ConfigError(`source root missing or not a directory: ${root}. Failing closed, ADR-0016 §5.`);
    }
    let scanned = 0;
    for (const f of walk(root)) {
      if (!/\.(tsx?|css|json|md)$/.test(f)) continue;
      scanned += 1;
      const raw = fs.readFileSync(f, "utf8");
      const rel = path.relative(ROOT, f);
      const text = isClientFile(f) ? withoutOwnIdentity(raw) : raw;
      for (const d of res) if (d.re.test(text)) V.push({ rule: "deny", stage: null, detail: `deny-list line ${d.line} (${mask(d.term)}) in ${rel}` });
      if (f.endsWith(".css")) {
        // Comments may name the rule ("never @theme"); only code counts.
        const code = text.replace(/\/\*[\s\S]*?\*\//g, "");
        if (/@theme\b/.test(code)) V.push({ rule: "css-namespace", stage: null, detail: `${rel} contains @theme` });
        for (const m of code.matchAll(/(--[a-z0-9-]+)\s*:/gi)) {
          if (RESERVED_VAR.test(m[1])) V.push({ rule: "css-namespace", stage: null, detail: `${rel} declares ${m[1]}` });
        }
      }
    }
    if (scanned === 0) {
      throw new ConfigError(`source root yielded 0 scannable files (.ts/.tsx/.css/.json/.md): ${root}. Failing closed, ADR-0016 §5.`);
    }
  }
  return V;
}

function siteChecks(deny) {
  const site = deny.filter((d) => d.site).map((d) => ({ ...d, re: phraseRe(d.term, "iu") }));
  const V = [];
  if (site.length === 0) return V;
  for (const f of walk(OUT)) {
    if (!/\.(html|txt|js|css|json|xml|webmanifest)$/.test(f)) continue;
    const text = fs.readFileSync(f, "utf8");
    for (const d of site) {
      if (d.re.test(text)) V.push({ rule: "deny-site", stage: null, detail: `deny-list line ${d.line} (${mask(d.term)}) in ${path.relative(ROOT, f)}` });
    }
  }
  return V;
}

/** The captured stills under out/: each needs a words manifest, and its words pass the stage rules. */
function stillFiles() {
  const out = [];
  for (const [dir, scope] of Object.entries(STILL_DIRS)) {
    const abs = path.join(OUT, dir);
    if (!fs.existsSync(abs)) continue;
    for (const f of fs.readdirSync(abs).filter((n) => STILL_EXT.test(n)).sort()) {
      out.push({ url: `/${dir}/${f}`, file: path.join(abs, f), words: path.join(abs, f.replace(STILL_EXT, ".words.json")), scope });
    }
  }
  return out;
}

/** Still URLs whose manifest exists and parses: the only stills a stage may draw. */
function manifestedStills() {
  return stillFiles()
    .filter((s) => {
      try {
        return Array.isArray(JSON.parse(fs.readFileSync(s.words, "utf8")).lines);
      } catch {
        return false;
      }
    })
    .map((s) => s.url);
}

const escHtml = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

async function stillChecks(page, sets, common, deny) {
  const V = [];
  const files = stillFiles();
  for (const s of files) {
    const at = s.url;
    let m;
    try {
      m = JSON.parse(fs.readFileSync(s.words, "utf8"));
    } catch {
      V.push({ rule: "still-manifest", stage: null, detail: `${at} has no readable ${path.basename(s.words)} beside it` });
      continue;
    }
    if (!Array.isArray(m.lines) || m.lines.length === 0 || m.scope !== s.scope) {
      V.push({ rule: "still-manifest", stage: null, detail: `${at}: manifest has no lines, or scope ${JSON.stringify(m.scope)} is not ${s.scope}` });
      continue;
    }
    // The words go through the same in-page rules a stage's own text does, as one synthetic stage.
    const html =
      `<!doctype html><html><body><figure data-demo-stage="still"><span data-demo-label>${LABELS[0]}</span>` +
      `<p data-demo-narration>The words a captured still draws, written down by its capture script so this probe can read them.</p>` +
      m.lines.map((l) => `<p>${escHtml(l)}</p>`).join("") +
      `</figure></body></html>`;
    const res = await checkHtml(page, html, cfgFor(s.scope, sets, common, deny));
    for (const v of res.violations) V.push({ page: at, rule: `still-${v.rule}`, stage: null, detail: v.detail });
  }
  return { V, count: files.length };
}

async function checkHtml(page, html, cfg) {
  await page.setContent(html, { waitUntil: "domcontentloaded" });
  return page.evaluate(checkDocument, cfg);
}

async function newPage(browser) {
  const context = await browser.newContext({ javaScriptEnabled: false });
  await context.route("**/*", (r) => r.abort());
  return { context, page: await context.newPage() };
}

function report(V, summary) {
  for (const v of V) console.log(`  FAIL  [${v.rule}] ${v.page ?? ""}${v.stage ? ` stage=${v.stage}` : ""}  ${v.detail}`);
  console.log(V.length ? `\nFAIL  ${V.length} violation(s). ${summary}` : `PASS  ${summary}`);
}

const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".woff2": "font/woff2", ".txt": "text/plain" };

/**
 * Serves out/ at http://probe.local, opens the home page at a desktop and a
 * phone width, clicks every showcase card ([aria-haspopup=dialog] toggles) and
 * returns each window's HTML, with the client slug read from the stages.
 */
async function showcaseStages(browser) {
  const docs = [];
  let cards = 0;
  for (const width of [1440, 390]) {
    const context = await browser.newContext({
      viewport: { width, height: width > 900 ? 900 : 844 },
      reducedMotion: "reduce",
      hasTouch: width < 900,
      isMobile: width < 900,
    });
    await context.route("**/*", (r) => {
      const u = new URL(r.request().url());
      if (u.host !== "probe.local") return r.abort();
      let f = path.join(OUT, decodeURIComponent(u.pathname));
      if (!f.startsWith(OUT)) return r.abort();
      if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
      else if (!fs.existsSync(f) && fs.existsSync(`${f}.html`)) f = `${f}.html`;
      if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: "" });
      return r.fulfill({ status: 200, body: fs.readFileSync(f), contentType: MIME[path.extname(f)] || "application/octet-stream" });
    });
    const page = await context.newPage();
    await page.goto("http://probe.local/", { waitUntil: "load" });
    const toggles = page.locator("article [aria-haspopup='dialog']");
    // The first page in a fresh browser can hold its main thread for 15-38 s on a loaded machine (one long task
    // after load; the showcase bench measured the same), and every evaluate below waits for it: wait for the cards
    // to be hydrated first, with room, as tests/showcase-window.probe.mjs does.
    await page.waitForFunction(() => {
      const el = document.querySelector("article [aria-haspopup='dialog']");
      return !!el && Object.keys(el).some((k) => k.startsWith("__react"));
    }, null, { timeout: 90000 });
    const n = await toggles.count();
    cards = Math.max(cards, n);
    for (let i = 0; i < n; i++) {
      const t = toggles.nth(i);
      await t.evaluate((el) => el.closest("article").scrollIntoView({ block: "center" }));
      await t.evaluate((el) => el.click());
      const dlg = page.locator("[role=dialog] .sc-beat").first();
      await dlg.waitFor({ state: "attached", timeout: 15000 });
      // A tap before the window's code and data arrive opens the home page's loading shell first (one beat, no
      // tabs); the real window takes its place once they are here. Visit the REAL window's tabs, so wait for them.
      await page.waitForFunction(() => document.querySelectorAll(".sc-root:not([data-shell]) [role=dialog] [role=tab]").length > 0 && !document.querySelector(".sc-root[data-shell]"), null, { timeout: 15000 });
      // A window builds each tab the first time it is shown (ShowcaseLayer's `built` set), so visit every
      // tab the way a visitor would; once built a tab stays drawn, and the scan below sees all of them.
      const tabs = page.locator("[role=dialog] [role=tab]");
      const tabCount = await tabs.count();
      for (let k = 0; k < tabCount; k++) {
        await tabs.nth(k).evaluate((el) => el.click());
        await page.waitForTimeout(150);
      }
      // Wait for the stages' end state.
      await page.waitForFunction(() => document.querySelectorAll("[role=dialog] [data-demo-stage], [role=dialog] [data-fact-stage]").length > 0, null, { timeout: 15000 });
      await page.waitForTimeout(400);
      const html = await page.evaluate(() => `<!doctype html><html><body>${document.querySelector("[role=dialog]").outerHTML}</body></html>`);
      const slug = await page.evaluate(() => {
        const st = document.querySelector("[role=dialog] [data-demo-stage], [role=dialog] [data-fact-stage]");
        return (st?.getAttribute("data-demo-stage") ?? st?.getAttribute("data-fact-stage") ?? "").replace(/-(funnel|ai|ai-work|scene|impact)$/, "");
      });
      docs.push({ slug, width, html });
      await page.keyboard.press("Escape");
      await page.waitForFunction(() => !document.querySelector("[role=dialog] .sc-beat"), null, { timeout: 5000 });
    }
    await context.close();
  }
  return { cards, docs };
}

async function main() {
  const dir = path.join(OUT, "case-studies");
  if (!fs.existsSync(dir)) throw new ConfigError(`no built export at ${dir}. Run \`npm run build\` first; this probe builds nothing.`);
  const deny = loadDenyList();
  const sets = await loadRegistry();
  const common = loadCommon();
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".html")).map((f) => path.join(dir, f));
  const hub = path.join(OUT, "case-studies.html");
  if (fs.existsSync(hub)) files.push(hub);
  if (files.length === 0) throw new ConfigError(`no case-study pages in ${dir}`);
  const browser = await chromium.launch();
  const V = [];
  let stageCount = 0;
  let showcaseSummary = "";
  const stills = manifestedStills();
  const previews = await loadPreviews();
  let stillCount = 0;
  try {
    const { context, page } = await newPage(browser);
    const sc = await stillChecks(page, sets, common, deny);
    V.push(...sc.V);
    stillCount = sc.count;
    for (const f of files) {
      const slug = path.basename(f, ".html");
      const res = await checkHtml(page, fs.readFileSync(f, "utf8"), cfgFor(slug, sets, common, deny, stills, previews));
      stageCount += res.stages.length;
      const route = `/${path.relative(OUT, f).replace(/\.html$/, "")}`;
      for (const v of res.violations) V.push({ page: route, ...v });
    }
    // The home page's product showcases (ADR-0020) render their stages only
    // after a click, from a lazy chunk, so the static scan above cannot see
    // them. Open every showcase card on the built home page and scan what the
    // window draws, under reduced motion so every beat sits at its end state.
    if (!process.env.PS_OUT_DIR) {
      const shown = await showcaseStages(browser);
      if (shown.cards === 0) throw new ConfigError("the built home page has no showcase card to open");
      for (const s of shown.docs) {
        const res = await checkHtml(page, s.html, cfgFor(s.slug, sets, common, deny, stills, previews));
        stageCount += res.stages.length;
        if (res.stages.length === 0) V.push({ page: `/ (${s.slug}, ${s.width}px)`, rule: "label", stage: null, detail: "the showcase window drew no stage" });
        for (const v of res.violations) V.push({ page: `/ (${s.slug}, ${s.width}px)`, ...v });
      }
      showcaseSummary = `, ${shown.cards} showcase windows`;
    }
    await context.close();
  } finally {
    await browser.close();
  }
  V.push(...sourceChecks(deny), ...siteChecks(deny));
  report(V, `${files.length} pages${showcaseSummary}, ${stageCount} stages, ${stillCount} captured stills, ${deny.length} deny entries, ${sets.length} registry sets`);
  return V.length ? 1 : 0;
}

/* ---------------------------------------------------------------- self-test */

const SELF_SET = {
  scope: "_self",
  people: [{ id: "p", first: "Dale", last: "Whitcomb", checked: "self-test fixture" }],
  businesses: [{ id: "b", name: "Harlan Feed Co.", checked: "self-test fixture" }],
  towns: [],
  domains: [{ id: "d", domain: "harlanfeed.example" }],
  vocabulary: [],
  approved: [],
  assets: [],
};

const PAGE = (inStage, head = "") =>
  `<!doctype html><html><head><title>Self test</title>${head}</head><body><main><p>Outside copy.</p>` +
  `<figure data-demo-stage="kit"><figcaption><h3>A stage</h3><span data-demo-label>Demonstration data</span></figcaption>` +
  `<p data-demo-narration>This stage shows a deposit tied to an invoice, one step at a time, on invented data. ` +
  `Nothing on it is real. The data is a demonstration.</p><div data-beat="b1"><p>${inStage}</p></div></figure></main></body></html>`;

/** Full control over the label and narration, for review-F.md MEDIUM 4's label/narration cases. */
const PAGE_STAGE = (label, narration) =>
  `<!doctype html><html><head><title>Self test</title></head><body><main><p>Outside copy.</p>` +
  `<figure data-demo-stage="kit"><figcaption><h3>A stage</h3>${label}</figcaption>` +
  `${narration}<div data-beat="b1"><p>Paid.</p></div></figure></main></body></html>`;

/** A fact stage (the showcase's Impact tab): real copy, no label. */
const NARR = `<p data-demo-narration hidden>What we automated for a client, in plain words: the steps the engine takes and what each one replaced.</p>`;
const FACT = (inStage, label = "", narration = NARR) =>
  `<!doctype html><html><head><title>Self test</title></head><body><main><p>Outside copy.</p>` +
  `<section data-fact-stage="kit-impact">${narration}${label}<h3>What we automated</h3><p>${inStage}</p></section></main></body></html>`;

const CASES = [
  { name: "clean control", html: PAGE("Harlan Feed Co. paid INV-2031 for $1,250.00. Dale Whitcomb approved it. billing@harlanfeed.example"), expect: [] },
  { name: "unregistered name", html: PAGE("Zorbanek paid the invoice."), expect: ["token"] },
  { name: "routing-shaped number", html: PAGE("Routing 123 456 789"), expect: ["routing"] },
  { name: "amount outside the stage", html: PAGE("Paid.", `<meta name="description" content="Saved $4,200 a month">`), expect: ["dollar-outside"] },
  { name: "amount in JSON-LD", html: PAGE("Paid.", `<script type="application/ld+json">{"description":"Saved $4,200"}</script>`), expect: ["dollar-outside"] },
  // review-F2.md LOW B: was "billing@harlanfeed.com", which resolves to a real,
  // registered third-party domain (dig: A 15.197.225.128 / 3.33.251.168) --
  // wrong to have in this public repo even as a self-test fixture. The
  // "domain" rule matches on the EXACT registered string (cfg.domains,
  // populated from `domains` below), not on TLD reservedness -- see the
  // ".example.org" cases further down, which still expect "domain" because
  // they are not the literal registered "harlanfeed.example" string. So a
  // second, unregistered ".example" address exercises the same code path
  // with zero real-world resolution risk (RFC 2606).
  { name: "similar but unregistered domain", html: PAGE("Mail billing@harlanfeed-billing.example"), expect: ["domain"] },
  { name: "deny-list term", html: PAGE("Qzxplanted paid."), deny: ["Qzxplanted"], expect: ["deny", "token"] },
  { name: "heading inside a stage", html: PAGE("<h2>Paid</h2>"), expect: ["heading"] },
  { name: "RSC references are not amounts", html: PAGE("Paid.", `<script>self.__next_f.push([1,"$L3 $1 $undefined"])</script>`), expect: [] },
  // review-F.md HIGH 2: a denied real name must not escape by riding inside a
  // filename, an email local part, or a link target (href was unread before).
  { name: "filename carries a deny term", html: PAGE("See attached Whitcomb.pdf for the account."), deny: ["Whitcomb"], expect: ["deny"] },
  { name: "hyphenated filename carries a deny term", html: PAGE("See whitcomb-march.pdf, attached."), deny: ["Whitcomb"], expect: ["deny"] },
  { name: "capitalised filename, no deny entry", html: PAGE("Attached: Zorbanek.pdf"), expect: ["token"] },
  {
    name: "email local part carries a deny term (registered domain)",
    html: PAGE("See whitcomb@harlanfeed.example for the account."),
    deny: ["Whitcomb"],
    expect: ["deny"],
  },
  {
    name: "href to an unregistered admin domain",
    html: PAGE('See <a href="https://realadmin.example.org">the admin panel</a>.'),
    deny: ["realadmin.example.org"],
    expect: ["deny", "domain"],
  },
  {
    name: "mailto href to a real person",
    html: PAGE('<a href="mailto:whitcomb@realclient.example.org">Email</a>'),
    deny: ["Whitcomb"],
    expect: ["deny", "domain"],
  },
  // review-F.md MEDIUM 4: label, narration and asset must each be shown red once.
  { name: "no label at all", html: PAGE_STAGE("", `<p data-demo-narration>This stage shows a deposit tied to an invoice, one step at a time, on invented data. Nothing on it is real. The data is a demonstration.</p>`), expect: ["label"] },
  { name: "wrong label text", html: PAGE_STAGE(`<span data-demo-label>wrong label</span>`, `<p data-demo-narration>This stage shows a deposit tied to an invoice, one step at a time, on invented data. Nothing on it is real. The data is a demonstration.</p>`), expect: ["label"] },
  { name: "two labels", html: PAGE_STAGE(`<span data-demo-label>Demonstration data</span><span data-demo-label>Demonstration data</span>`, `<p data-demo-narration>This stage shows a deposit tied to an invoice, one step at a time, on invented data. Nothing on it is real. The data is a demonstration.</p>`), expect: ["label"] },
  { name: "narration missing", html: PAGE_STAGE(`<span data-demo-label>Demonstration data</span>`, ""), expect: ["narration"] },
  { name: "narration too short", html: PAGE_STAGE(`<span data-demo-label>Demonstration data</span>`, `<p data-demo-narration>not enough words here.</p>`), expect: ["narration"] },
  // The fact stage (ADR-0022 §3): same scan, no label, $ counts as outside.
  { name: "fact stage clean control", html: FACT("Harlan Feed Co. reads every bill."), expect: [] },
  { name: "fact stage: unregistered name", html: FACT("Zorbanek reads every bill."), expect: ["token"] },
  { name: "fact stage carrying a demo label", html: FACT("Harlan Feed Co. reads every bill.", "<span data-demo-label>Demonstration data</span>"), expect: ["label"] },
  { name: "fact stage without narration", html: FACT("Harlan Feed Co. reads every bill.", "", ""), expect: ["narration"] },
  { name: "fact stage with a dollar amount", html: FACT("Harlan Feed Co. saved $4,200 a month."), expect: ["dollar-outside"] },
  { name: "unregistered image asset", html: PAGE('<img src="/images/demos/unregistered.jpg" alt="a screen">'), expect: ["asset"] },
  // Duffer's QR story: a demo stage (its own label, narration, amounts) nested in the Impact fact stage.
  {
    name: "demo stage nested in a fact stage",
    html: FACT(`Harlan Feed Co. reads every bill.</p><div data-demo-stage="kit-qr"><span data-demo-label>Demonstration data</span><p data-demo-narration>This stage shows a deposit tied to an invoice, one step at a time, on invented data. Nothing on it is real. The data is a demonstration.</p><p>Paid $400 to Harlan Feed Co.</p></div><p>`),
    expect: [],
  },
  {
    name: "nested demo stage without its own label",
    html: FACT(`Harlan Feed Co. reads every bill.</p><div data-demo-stage="kit-qr"><p data-demo-narration>This stage shows a deposit tied to an invoice, one step at a time, on invented data. Nothing on it is real. The data is a demonstration.</p><p>Paid.</p></div><p>`),
    expect: ["label"],
  },
  // §7.2 #18: a captured still may sit in a stage only when it carries a words manifest.
  { name: "still with a words manifest", html: PAGE('<img src="/images/showcase/duffer/ok.webp" alt="">'), stills: ["/images/showcase/duffer/ok.webp"], expect: [] },
  { name: "still without a words manifest", html: PAGE('<img src="/images/showcase/duffer/bare.webp" alt="">'), expect: ["asset"] },
  // An inline preview passes only as the generated preview of a manifested still.
  { name: "a manifested still's preview", html: PAGE('<img src="data:image/webp;base64,UklGRkpQR1BWSUVX" alt="">'), stills: ["/images/showcase/duffer/ok.webp"], previews: { "data:image/webp;base64,UklGRkpQR1BWSUVX": "/images/showcase/duffer/ok.webp" }, expect: [] },
  { name: "a preview of a still without a manifest", html: PAGE('<img src="data:image/webp;base64,UklGRkpQR1BWSUVX" alt="">'), previews: { "data:image/webp;base64,UklGRkpQR1BWSUVX": "/images/showcase/duffer/bare.webp" }, expect: ["asset", "token"] },
  { name: "an unregistered inline image", html: PAGE('<img src="data:image/webp;base64,UklGRkpQR1BWSUVX" alt="">'), stills: ["/images/showcase/duffer/ok.webp"], expect: ["asset", "token"] },
];

async function runSelfTest() {
  const common = loadCommon();
  let bad = 0;
  const say = (ok, name, got) => {
    if (!ok) bad += 1;
    console.log(`  ${ok ? "PASS" : "FAIL"}  self-test: ${name}${got !== undefined ? `  -> [${got.join(", ")}]` : ""}`);
  };
  const browser = await chromium.launch();
  try {
    const { context, page } = await newPage(browser);
    for (const c of CASES) {
      const deny = (c.deny ?? []).map((term, i) => ({ line: i + 1, term, site: false }));
      const cfg = cfgFor("_self", [SELF_SET], common, deny, c.stills ?? [], c.previews ?? {});
      const { violations } = await checkHtml(page, c.html, cfg);
      const got = [...new Set(violations.map((v) => v.rule))].sort();
      say(JSON.stringify(got) === JSON.stringify([...c.expect].sort()), c.name, got);
    }
    await context.close();
  } finally {
    await browser.close();
  }

  // Fail-closed: a missing or empty deny list, missing export, or missing/empty source root is exit 2.
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "demo-privacy-"));
  const emptySrc = fs.mkdtempSync(path.join(os.tmpdir(), "demo-privacy-empty-src-"));
  try {
    fs.mkdirSync(path.join(tmp, "case-studies"));
    fs.writeFileSync(path.join(tmp, "case-studies", "x.html"), PAGE("Paid."));
    const empty = path.join(tmp, "empty.txt");
    fs.writeFileSync(empty, "# no entries\n");
    const validDeny = path.join(tmp, "deny.txt");
    fs.writeFileSync(validDeny, "SelfTestSourceTerm\n");
    const runs = [
      ["missing deny list exits 2", { PS_OUT_DIR: tmp, PS_DEMO_DENYLIST: path.join(tmp, "absent.txt") }],
      ["empty deny list exits 2", { PS_OUT_DIR: tmp, PS_DEMO_DENYLIST: empty }],
      ["missing export exits 2", { PS_OUT_DIR: path.join(tmp, "absent-out"), PS_DEMO_DENYLIST: empty }],
      [
        "missing source root exits 2",
        { PS_OUT_DIR: tmp, PS_DEMO_DENYLIST: validDeny, PS_SOURCE_ROOTS: "/tmp/nonexistent-ps-source-root-xyz" },
        /source root/i,
      ],
      [
        "empty source root exits 2",
        { PS_OUT_DIR: tmp, PS_DEMO_DENYLIST: validDeny, PS_SOURCE_ROOTS: emptySrc },
        /source root/i,
      ],
    ];
    for (const [name, env, stderrRe] of runs) {
      const r = spawnSync(process.execPath, [SELF], { env: { ...process.env, ...env }, encoding: "utf8" });
      const stderrOk = !stderrRe || stderrRe.test(r.stderr || "");
      say(r.status === 2 && stderrOk, `${name} (got ${r.status}${stderrOk ? "" : `, stderr=${JSON.stringify((r.stderr || "").trim().slice(0, 120))}`})`);
    }
  } finally {
    fs.rmSync(emptySrc, { recursive: true, force: true });
    fs.rmSync(tmp, { recursive: true, force: true });
  }

  // review-F.md MEDIUM 4: deny-site, css-namespace and the source-file deny
  // check (sourceChecks) are not exercised by checkDocument at all — they read
  // the filesystem directly. Spawn the real probe (not --self-test) against a
  // planted temp export and a planted temp source root (PS_SOURCE_ROOTS), and
  // confirm each rule fires at least once.
  const fsTmp = fs.mkdtempSync(path.join(os.tmpdir(), "demo-privacy-fs-"));
  fs.mkdirSync(path.join(fsTmp, "case-studies"));
  fs.writeFileSync(path.join(fsTmp, "case-studies", "x.html"), PAGE("Paid."));
  fs.writeFileSync(path.join(fsTmp, "leaked.txt"), "SelfTestSiteTerm appears in a served file.\n");
  const srcTmp = path.join(fsTmp, "fake-source");
  fs.mkdirSync(srcTmp);
  fs.writeFileSync(srcTmp + "/bad.css", "/* planted css-namespace test file */\n.foo { --color-primary: #000; }\n@theme { }\n");
  fs.writeFileSync(srcTmp + "/bad.ts", "// SelfTestSourceTerm should never be committed here\n");
  // A showcase client file may name its own client (line 3 of the deny list
  // below, as its `name`), but a deny-listed name in its copy (line 4) is red.
  const clientDir = path.join(srcTmp, "src", "data", "showcase", "clients");
  fs.mkdirSync(clientDir, { recursive: true });
  fs.writeFileSync(
    path.join(clientDir, "planted.ts"),
    'const client = {\n  name: "SelfTestClientName",\n  closing: "Ask SelfTestStaffName for the files.",\n};\n',
  );
  // §7.2 #18: three planted stills. ok = clean words; named = a deny-listed surname in its words
  // (line 5 below); bare = no words file at all. Only named and bare may go red.
  const stillDir = path.join(fsTmp, "images", "showcase", "duffer");
  fs.mkdirSync(stillDir, { recursive: true });
  for (const n of ["ok", "named", "bare"]) fs.writeFileSync(path.join(stillDir, `${n}.webp`), "RIFF0000WEBP");
  const words = (lines) => JSON.stringify({ still: "x.webp", scope: "duffer-golf", lines });
  fs.writeFileSync(path.join(stillDir, "ok.words.json"), words(["Sumac Hollow Golf Club", "Scans today", "14"]));
  fs.writeFileSync(path.join(stillDir, "named.words.json"), words(["Sumac Hollow Golf Club", "Contact: Hal Selfteststillsurname"]));
  const fsDeny = path.join(fsTmp, "deny.txt");
  fs.writeFileSync(fsDeny, "SelfTestSourceTerm\nsite:SelfTestSiteTerm\nSelfTestClientName\nSelfTestStaffName\nSelfTestStillSurname\n");
  const fsRun = spawnSync(process.execPath, [SELF], {
    env: { ...process.env, PS_OUT_DIR: fsTmp, PS_DEMO_DENYLIST: fsDeny, PS_SOURCE_ROOTS: srcTmp },
    encoding: "utf8",
  });
  const fsOut = `${fsRun.stdout}\n${fsRun.stderr}`;
  const fired = (rule) => new RegExp(`\\[${rule}\\]`).test(fsOut);
  say(fsRun.status === 1, `planted filesystem-level run exits 1 (got ${fsRun.status})`);
  say(fired("deny-site"), "  deny-site rule fired");
  say(fired("css-namespace"), "  css-namespace rule fired");
  say(fired("deny"), "  source-file deny rule fired (sourceChecks)");
  say(/deny-list line 4 \(\S+\) in \S*planted\.ts/.test(fsOut), "  a deny-listed name in a client file's copy is red");
  say(!/deny-list line 3 \(\S+\) in \S*planted\.ts/.test(fsOut), "  the client file's own name is not");
  say(/\[still-deny\] \/images\/showcase\/duffer\/named\.webp/.test(fsOut), "  a deny-listed surname in a still's words manifest is red");
  say(/\[still-manifest\] .*\/images\/showcase\/duffer\/bare\.webp/.test(fsOut), "  a still with no words manifest is red");
  say(!/\/images\/showcase\/duffer\/ok\.webp/.test(fsOut), "  a still with clean words is not");
  fs.rmSync(fsTmp, { recursive: true, force: true });

  console.log(bad ? `\nFAIL  self-test: ${bad} case(s) did not behave` : "PASS  self-test: every planted string went red, the clean control stayed green");
  return bad ? 1 : 0;
}

try {
  process.exitCode = process.argv.includes("--self-test") ? await runSelfTest() : await main();
} catch (e) {
  if (e instanceof ConfigError) {
    console.error(`CONFIG  ${e.message}`);
    process.exitCode = 2;
  } else {
    console.error(e);
    process.exitCode = 1;
  }
}
