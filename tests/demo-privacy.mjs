#!/usr/bin/env node
/**
 * Client-privacy guard for the built site (dist/). Run after `npm run build`.
 * keeps: no client name on the owner's deny list (kept outside this public repo) reaches a page or a demo picture
 *
 *   node tests/demo-privacy.mjs              scan dist/
 *   node tests/demo-privacy.mjs --self-test  plant faults; prove every guard fires
 *
 * Exit codes: 0 clean, 1 violations, 2 configuration error (fail-closed).
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SELF = fileURLToPath(import.meta.url);
const VERIF_DIR = path.dirname(SELF);
const APP_ROOT = path.resolve(VERIF_DIR, "..");

const req = createRequire(import.meta.url);
const { chromium } = req("playwright");

const OUT = path.resolve(process.env.PS_OUT_DIR || path.join(APP_ROOT, "dist"));
const DENY_PATH =
  process.env.PS_DEMO_DENYLIST ||
  path.join(os.homedir(), ".config", "preisser", "demo-denylist.txt");
const INVENTED_DIR = path.join(APP_ROOT, "src", "data", "demos", "invented");
const COMMON_PATH = path.join(VERIF_DIR, "demo-privacy", "common-words.txt");
const MANIFESTS_DIR = path.resolve(
  process.env.PS_PRIVACY_MANIFESTS_DIR || path.join(VERIF_DIR, "demo-privacy", "manifests")
);
const PREVIEWS_PATH = path.join(APP_ROOT, "src", "data", "showcase", "scenes", "walk-posters.ts");

const DEFAULT_SOURCE_ROOTS = [
  path.join(APP_ROOT, "src", "data", "demos"),
  path.join(APP_ROOT, "src", "data", "showcase"),
  path.join(APP_ROOT, "src", "components", "demo-stage"),
  path.join(APP_ROOT, "src", "styles", "demo-stage"),
];

const LABELS = ["Demonstration data", "Recreation · demonstration data"];
const FILE_TLDS = [
  "pdf",
  "xlsx",
  "xls",
  "csv",
  "png",
  "jpg",
  "jpeg",
  "webp",
  "svg",
  "txt",
  "docx",
  "json",
  "zip",
];
const STILL_DIRS = {
  "images/showcase/duffer": "duffer-golf",
  "images/showcase/nwks": "nwks-encounter",
};
const STILL_EXT = /\.(webp|png|jpe?g|avif)$/i;
const RESERVED_VAR =
  /^--(color|theme|font|shadow|radius|tw|container|nav|ease|section|spacing|text|breakpoint)-/;
const SITE_LEAK_GUARDS = [
  { name: "C3 Studio mention", re: /\bC3\s+Studio\b/i },
  {
    name: "Retracted FarmBooks dual-read / $92.57 claim",
    re: /two independent reads|OCR\/layout|OCR alone|\$92\.57|two-way SharePoint sync/i,
  },
  {
    name: "Anonymized client name leak (Sunrise)",
    re: /\bsunrise\b/i,
  },
];
const FORBIDDEN_LOGO_FILENAMES = ["astrus-logo", "sunrise-transportation-logo"];

class ConfigError extends Error {}

const mask = (t) => (t.length <= 2 ? "**" : `${t[0]}${"*".repeat(t.length - 2)}${t[t.length - 1]}`);
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const phraseRe = (p, flags) =>
  new RegExp(
    `(?<![\\p{L}\\p{N}])${escapeRe(p.normalize("NFKC").trim()).replace(/\s+/g, "\\s+")}(?![\\p{L}\\p{N}])`,
    flags
  );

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
    throw new ConfigError(
      `deny list missing at ${DENY_PATH} (set PS_DEMO_DENYLIST). Failing closed, CAP-018.`
    );
  }
  const entries = parseDenyList(fs.readFileSync(DENY_PATH, "utf8"));
  if (entries.length === 0) {
    throw new ConfigError(`deny list at ${DENY_PATH} has no entries. Failing closed.`);
  }
  return entries;
}

async function loadPreviews() {
  if (!fs.existsSync(PREVIEWS_PATH)) return {};
  const mod = await import(pathToFileURL(PREVIEWS_PATH).href);
  return Object.fromEntries(
    Object.entries(mod.WALK_POSTERS ?? {}).map(([still, uri]) => [uri, still])
  );
}

async function loadRegistry() {
  if (!fs.existsSync(INVENTED_DIR)) {
    throw new ConfigError(`registry directory missing: ${INVENTED_DIR}`);
  }
  const files = fs
    .readdirSync(INVENTED_DIR)
    .filter((n) => n.endsWith(".ts"))
    .sort();
  if (files.length === 0) {
    throw new ConfigError(`registry directory empty: ${INVENTED_DIR}`);
  }
  const sets = [];
  for (const f of files) {
    const mod = await import(pathToFileURL(path.join(INVENTED_DIR, f)).href);
    if (!mod.invented || typeof mod.invented.scope !== "string") {
      throw new ConfigError(`${f} does not export \`invented\` with a scope`);
    }
    // Enforce RFC 2606 *.example on every registered domain in invented/*.ts
    for (const d of mod.invented.domains ?? []) {
      if (typeof d.domain !== "string" || !d.domain.toLowerCase().endsWith(".example")) {
        throw new ConfigError(`${f} registers non-.example domain: ${JSON.stringify(d.domain)}`);
      }
    }
    sets.push(mod.invented);
  }
  return sets;
}

function loadCommon() {
  if (!fs.existsSync(COMMON_PATH)) {
    throw new ConfigError(`common-word list missing: ${COMMON_PATH}`);
  }
  const words = fs
    .readFileSync(COMMON_PATH, "utf8")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"));
  if (words.length === 0) {
    throw new ConfigError(`common-word list is empty: ${COMMON_PATH}`);
  }
  return words;
}

function cfgFor(slug, sets, common, deny, stills = [], previews = {}) {
  const use = sets.filter((s) => s.scope === "_shared" || s.scope === slug);
  const cfg = {
    phrases: [],
    domains: [],
    assets: [],
    stills,
    previews,
    words: [...common],
    labels: LABELS,
    fileTlds: FILE_TLDS,
  };
  for (const s of use) {
    for (const p of s.people) {
      cfg.phrases.push(`${p.first} ${p.last}`, p.first, p.last, ...(p.aliases ?? []));
    }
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

/* Runs INSIDE Chromium page (javaScriptEnabled: false). Must stay self-contained. */
function checkDocument(cfg) {
  const V = [];
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const norm = (s) =>
    s
      .normalize("NFKC")
      .replace(/[‘’]/g, "'")
      .replace(/\s+/g, " ")
      .trim();
  const wordRe = (p) =>
    new RegExp(
      `(?<![\\p{L}\\p{N}])${esc(norm(p)).replace(/ /g, "\\s+")}(?![\\p{L}\\p{N}])`,
      "giu"
    );
  const maskTerm = (t) =>
    t.length <= 2 ? "**" : `${t[0]}${"*".repeat(t.length - 2)}${t[t.length - 1]}`;
  const phraseRes = [...new Set(cfg.phrases)]
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)
    .map(wordRe);
  const denyRes = cfg.deny.map((d) => ({
    line: d.line,
    masked: maskTerm(d.term),
    re: wordRe(d.term),
  }));
  const words = new Set(cfg.words.map((w) => w.toLowerCase().replace(/\.$/, "")));
  const ATTRS = [
    "alt",
    "aria-label",
    "aria-description",
    "title",
    "placeholder",
    "value",
    "content",
    "label",
    "href",
    "src",
    "srcset",
    "action",
    "xlink:href",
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
        if (
          a === "src" &&
          v &&
          cfg.previews[v.trim()] &&
          cfg.stills.includes(cfg.previews[v.trim()])
        ) {
          continue;
        }
        if (v && norm(v)) out.push({ text: norm(v), at: `${at(el)}[${a}]` });
      }
    }
    return out;
  };

  const stageId = (st) =>
    st.getAttribute("data-demo-stage") ?? st.getAttribute("data-fact-stage") ?? "(unnamed)";
  const stages = [...document.querySelectorAll("[data-demo-stage], [data-fact-stage]")];
  for (const st of stages) {
    const id = stageId(st) || "(unnamed)";
    const fact = !st.hasAttribute("data-demo-stage");
    const ownOf = (sel) =>
      [...st.querySelectorAll(sel)].filter(
        (e) => e.closest("[data-demo-stage], [data-fact-stage]") === st
      );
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
      const src =
        img.getAttribute("src") || img.getAttribute("srcset") || img.getAttribute("href") || "";
      const p = src.trim().split(/[\s?#]/)[0];
      const preview = cfg.previews[src.trim()];
      if (
        p &&
        !cfg.assets.includes(p) &&
        !cfg.stills.includes(p) &&
        !(preview && cfg.stills.includes(preview))
      ) {
        V.push({
          rule: "asset",
          stage: id,
          detail: `${p} is not a registered demo asset or a still with a words manifest`,
        });
      }
    }
    for (const u of units(st)) {
      for (const m of u.text.matchAll(/(?<!\d)(?:\d[ -]?){8,}\d(?!\d)/g)) {
        V.push({ rule: "routing", stage: id, detail: `${JSON.stringify(m[0])} in ${u.at}` });
      }
      for (const d of denyRes) {
        d.re.lastIndex = 0;
        if (d.re.test(u.text)) {
          V.push({
            rule: "deny",
            stage: id,
            detail: `deny-list line ${d.line} (${d.masked}) in ${u.at}`,
          });
        }
      }
      const domRe =
        /\b[\w.+-]+@([a-z0-9-]+(?:\.[a-z0-9-]+)+)\b|\b((?:[a-z0-9-]+\.)+([a-z]{2,}))\b/gi;
      const localParts = [];
      for (const m of u.text.matchAll(domRe)) {
        const isEmail = Boolean(m[1]);
        const d = (m[1] || m[2] || "").toLowerCase();
        const isFilename = !isEmail && cfg.fileTlds.includes(d.split(".").pop());
        if (!isFilename && (!d.endsWith(".example") || !cfg.domains.includes(d))) {
          V.push({ rule: "domain", stage: id, detail: `${JSON.stringify(m[0])} in ${u.at}` });
        }
        const atPos = m[0].indexOf("@");
        const local = atPos >= 0 ? m[0].slice(0, atPos) : m[0].replace(/\.[a-z0-9]+$/i, "");
        localParts.push(local.replace(/[._-]/g, " "));
      }
      let t = u.text.replace(domRe, " ");
      if (localParts.length) t += " " + localParts.join(" ");
      for (const re of phraseRes) t = t.replace(re, " ");
      for (const m of t.matchAll(/\p{L}[\p{L}\p{N}'.-]*/gu)) {
        for (const part of m[0].split("-")) {
          const core = part.replace(/'s$/i, "").replace(/[.']+$/g, "");
          if (!core || !/^\p{Lu}/u.test(core) || words.has(core.toLowerCase())) continue;
          V.push({
            rule: "token",
            stage: id,
            detail: `${JSON.stringify(core)} in ${u.at}: "${u.text.slice(0, 90)}"`,
          });
        }
      }
    }
  }

  const skipOutside = (el) =>
    Boolean(
      el.closest("[data-demo-stage], style, template, script:not([type='application/ld+json'])")
    );
  for (const u of units(document.documentElement, skipOutside)) {
    if (/\$\s?\d|\bUSD\s?\d|\d\s?USD\b|\d\s?dollars?\b/i.test(u.text)) {
      V.push({
        rule: "dollar-outside",
        stage: null,
        detail: `${JSON.stringify(u.text.slice(0, 90))} in ${u.at}`,
      });
    }
  }
  return { violations: V, stages: stages.map(stageId) };
}

function* walk(dir) {
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) {
    throw new ConfigError(`directory missing or not a directory: ${dir}. Failing closed, CAP-018.`);
  }
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else yield p;
  }
}

const isClientFile = (f) => /[\\/]src[\\/]data[\\/]showcase[\\/]clients[\\/][^\\/]+\.ts$/.test(f);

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
    : DEFAULT_SOURCE_ROOTS;
  if (roots.length === 0) {
    throw new ConfigError("source root list is empty. Failing closed, CAP-018.");
  }
  return roots;
}

function sourceChecks(deny) {
  const V = [];
  const res = deny.map((d) => ({ ...d, re: phraseRe(d.term, "iu") }));
  for (const root of resolveSourceRoots()) {
    if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
      throw new ConfigError(`source root missing or not a directory: ${root}. Failing closed.`);
    }
    let scanned = 0;
    for (const f of walk(root)) {
      if (!/\.(tsx?|css|json|md)$/.test(f)) continue;
      scanned += 1;
      const raw = fs.readFileSync(f, "utf8");
      const rel = path.relative(APP_ROOT, f);
      const text = isClientFile(f) ? withoutOwnIdentity(raw) : raw;
      for (const d of res) {
        if (d.re.test(text)) {
          V.push({
            rule: "deny",
            stage: null,
            detail: `deny-list line ${d.line} (${mask(d.term)}) in ${rel}`,
          });
        }
      }
      if (f.endsWith(".css")) {
        const code = text.replace(/\/\*[\s\S]*?\*\//g, "");
        if (/@theme\b/.test(code)) {
          V.push({ rule: "css-namespace", stage: null, detail: `${rel} contains @theme` });
        }
        for (const m of code.matchAll(/(--[a-z0-9-]+)\s*:/gi)) {
          if (RESERVED_VAR.test(m[1])) {
            V.push({ rule: "css-namespace", stage: null, detail: `${rel} declares ${m[1]}` });
          }
        }
      }
    }
    if (scanned === 0) {
      throw new ConfigError(
        `source root yielded 0 scannable files (.ts/.tsx/.css/.json/.md): ${root}. Failing closed.`
      );
    }
  }
  return V;
}

function siteChecks(deny) {
  const site = deny.filter((d) => d.site).map((d) => ({ ...d, re: phraseRe(d.term, "iu") }));
  const V = [];
  const checkForbiddenLogoFile = (rootLabel, relPath) => {
    const lower = relPath.toLowerCase();
    for (const stem of FORBIDDEN_LOGO_FILENAMES) {
      if (lower.includes(stem)) {
        V.push({
          rule: "anonymized-logo",
          stage: null,
          detail: `forbidden anonymized client logo file in ${rootLabel}/${relPath}`,
        });
      }
    }
  };
  const publicDir = path.join(APP_ROOT, "public");
  if (!process.env.PS_OUT_DIR && fs.existsSync(publicDir)) {
    for (const f of walk(publicDir)) {
      checkForbiddenLogoFile("public", path.relative(publicDir, f));
    }
  }
  for (const f of walk(OUT)) {
    const rel = path.relative(OUT, f);
    checkForbiddenLogoFile("dist", rel);
    if (f.endsWith(".words.json")) {
      V.push({
        rule: "words-in-dist",
        stage: null,
        detail: `privacy manifest leaked into dist/: ${rel}`,
      });
      continue;
    }
    if (!/\.(html|txt|js|css|json|xml|webmanifest|md)$/.test(f)) continue;
    const text = fs.readFileSync(f, "utf8");
    for (const stem of FORBIDDEN_LOGO_FILENAMES) {
      if (text.toLowerCase().includes(stem)) {
        V.push({
          rule: "anonymized-logo",
          stage: null,
          detail: `forbidden anonymized client logo reference (${stem}) in dist/${rel}`,
        });
      }
    }
    for (const d of site) {
      if (d.re.test(text)) {
        V.push({
          rule: "deny-site",
          stage: null,
          detail: `deny-list line ${d.line} (${mask(d.term)}) in dist/${rel}`,
        });
      }
    }
    for (const g of SITE_LEAK_GUARDS) {
      if (g.re.test(text)) {
        V.push({
          rule: "site-leak",
          stage: null,
          detail: `${g.name} found in dist/${rel}`,
        });
      }
    }
  }
  return V;
}

/**
 * Resolves a still's off-public words manifest under tests/demo-privacy/manifests/.
 * Example: images/showcase/duffer/dashboard.webp -> <MANIFESTS_DIR>/showcase/duffer/dashboard.words.json
 */
function manifestPathForStill(dir, filename) {
  const relSubdir = dir.replace(/^images\//, "");
  return path.join(MANIFESTS_DIR, relSubdir, filename.replace(STILL_EXT, ".words.json"));
}

function stillFiles() {
  const out = [];
  for (const [dir, scope] of Object.entries(STILL_DIRS)) {
    const abs = path.join(OUT, dir);
    if (!fs.existsSync(abs)) continue;
    for (const f of fs
      .readdirSync(abs)
      .filter((n) => STILL_EXT.test(n))
      .sort()) {
      out.push({
        url: `/${dir}/${f}`,
        file: path.join(abs, f),
        words: manifestPathForStill(dir, f),
        scope,
      });
    }
  }
  return out;
}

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

const escHtml = (t) =>
  String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

async function stillChecks(page, sets, common, deny) {
  const V = [];
  const files = stillFiles();
  for (const s of files) {
    const at = s.url;
    let m;
    try {
      m = JSON.parse(fs.readFileSync(s.words, "utf8"));
    } catch {
      V.push({
        rule: "still-manifest",
        stage: null,
        detail: `${at} has no readable manifest at ${path.relative(APP_ROOT, s.words)}`,
      });
      continue;
    }
    if (!Array.isArray(m.lines) || m.lines.length === 0 || m.scope !== s.scope) {
      V.push({
        rule: "still-manifest",
        stage: null,
        detail: `${at}: manifest has no lines, or scope ${JSON.stringify(m.scope)} is not ${s.scope}`,
      });
      continue;
    }
    const html =
      `<!doctype html><html><body><figure data-demo-stage="still"><span data-demo-label>${LABELS[0]}</span>` +
      `<p data-demo-narration>The words a captured still draws, written down by its capture script so this probe can read them.</p>` +
      m.lines.map((l) => `<p>${escHtml(l)}</p>`).join("") +
      `</figure></body></html>`;
    const res = await checkHtml(page, html, cfgFor(s.scope, sets, common, deny));
    for (const v of res.violations) {
      V.push({ page: at, rule: `still-${v.rule}`, stage: null, detail: v.detail });
    }
  }

  // Also scan any off-public word-list raster manifests (e.g. demos/hg-oil/acord25-prairie-dog.words.json)
  const hgAcordManifest = path.join(MANIFESTS_DIR, "demos", "hg-oil", "acord25-prairie-dog.words.json");
  let extraManifestCount = 0;
  if (fs.existsSync(hgAcordManifest)) {
    extraManifestCount += 1;
    let m;
    try {
      m = JSON.parse(fs.readFileSync(hgAcordManifest, "utf8"));
    } catch {
      V.push({
        rule: "still-manifest",
        stage: null,
        detail: `unreadable manifest: ${path.relative(APP_ROOT, hgAcordManifest)}`,
      });
    }
    if (m && (!Array.isArray(m.words) || m.words.length === 0)) {
      V.push({
        rule: "still-manifest",
        stage: null,
        detail: `empty words array in ${path.relative(APP_ROOT, hgAcordManifest)}`,
      });
    } else if (m) {
      const joined = m.words.join(" ");
      for (const d of deny) {
        if (phraseRe(d.term, "iu").test(joined)) {
          V.push({
            page: "/images/demos/hg-oil/acord25-prairie-dog.png",
            rule: "still-deny",
            stage: null,
            detail: `deny-list line ${d.line} (${mask(d.term)}) in acord25-prairie-dog.words.json`,
          });
        }
      }
      for (const word of m.words) {
        for (const routingMatch of String(word).matchAll(/(?<!\d)(?:\d[ -]?){8,}\d(?!\d)/g)) {
          V.push({
            page: "/images/demos/hg-oil/acord25-prairie-dog.png",
            rule: "still-routing",
            stage: null,
            detail: `${JSON.stringify(routingMatch[0])} in acord25-prairie-dog.words.json`,
          });
        }
      }
    }
  }

  return { V, count: files.length + extraManifestCount };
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
  for (const v of V) {
    console.log(
      `  FAIL  [${v.rule}] ${v.page ?? ""}${v.stage ? ` stage=${v.stage}` : ""}  ${v.detail}`
    );
  }
  console.log(V.length ? `\nFAIL  ${V.length} violation(s). ${summary}` : `PASS  ${summary}`);
}

const MIME = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".woff2": "font/woff2",
  ".txt": "text/plain",
};

/**
 * Serves dist/ at http://probe.local, opens the homepage at 1440px and 390px
 * (reduced motion), hydrates WorkCarousel, clicks all 5 showcase cards, visits
 * every tab, and extracts each dialog's rendered HTML for static scanning.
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
      return r.fulfill({
        status: 200,
        body: fs.readFileSync(f),
        contentType: MIME[path.extname(f)] || "application/octet-stream",
      });
    });
    const page = await context.newPage();
    await page.goto("http://probe.local/", { waitUntil: "load" });
    // Scroll #case-studies into view so Astro's client:visible island hydrates WorkCarousel
    await page.evaluate(() => {
      document.getElementById("case-studies")?.scrollIntoView({ behavior: "instant", block: "center" });
    });
    const toggles = page.locator("article [aria-haspopup='dialog']");
    await page.waitForFunction(
      () => {
        const el = document.querySelector("article [aria-haspopup='dialog']");
        return !!el && Object.keys(el).some((k) => k.startsWith("__react"));
      },
      null,
      { timeout: 60000 }
    );
    const n = await toggles.count();
    cards = Math.max(cards, n);
    for (let i = 0; i < n; i++) {
      const t = toggles.nth(i);
      await t.evaluate((el) => el.closest("article")?.scrollIntoView({ block: "center" }));
      await t.evaluate((el) => el.click());
      const dlg = page.locator("[role=dialog] .sc-beat").first();
      await dlg.waitFor({ state: "attached", timeout: 15000 });
      await page.waitForFunction(
        () =>
          document.querySelectorAll(".sc-root:not([data-shell]) [role=dialog] [role=tab]").length >
            0 && !document.querySelector(".sc-root[data-shell]"),
        null,
        { timeout: 15000 }
      );
      const tabs = page.locator("[role=dialog] [role=tab]");
      const tabCount = await tabs.count();
      for (let k = 0; k < tabCount; k++) {
        await tabs.nth(k).evaluate((el) => el.click());
        await page.waitForTimeout(150);
      }
      await page.waitForFunction(
        () =>
          document.querySelectorAll("[role=dialog] [data-demo-stage], [role=dialog] [data-fact-stage]")
            .length > 0,
        null,
        { timeout: 15000 }
      );
      await page.waitForTimeout(350);
      const html = await page.evaluate(
        () => `<!doctype html><html><body>${document.querySelector("[role=dialog]").outerHTML}</body></html>`
      );
      const slug = await page.evaluate(() => {
        const st = document.querySelector(
          "[role=dialog] [data-demo-stage], [role=dialog] [data-fact-stage]"
        );
        return (
          st?.getAttribute("data-demo-stage") ?? st?.getAttribute("data-fact-stage") ?? ""
        ).replace(/-(funnel|ai|ai-work|scene|impact)$/, "");
      });
      docs.push({ slug, width, html });
      await page.keyboard.press("Escape");
      await page.waitForFunction(() => !document.querySelector("[role=dialog] .sc-beat"), null, {
        timeout: 5000,
      });
    }
    await context.close();
  }
  return { cards, docs };
}

async function main() {
  const dir = path.join(OUT, "case-studies");
  if (!fs.existsSync(dir)) {
    throw new ConfigError(
      `no built export at ${dir}. Run \`npm run build\` in app/ first; this probe builds nothing.`
    );
  }
  const deny = loadDenyList();
  const sets = await loadRegistry();
  const common = loadCommon();
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".html"))
    .map((f) => path.join(dir, f));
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
      const res = await checkHtml(
        page,
        fs.readFileSync(f, "utf8"),
        cfgFor(slug, sets, common, deny, stills, previews)
      );
      stageCount += res.stages.length;
      const route = `/${path.relative(OUT, f).replace(/\.html$/, "")}`;
      for (const v of res.violations) V.push({ page: route, ...v });
    }

    if (!process.env.PS_OUT_DIR) {
      const shown = await showcaseStages(browser);
      if (shown.cards === 0) {
        throw new ConfigError("the built home page has no showcase card to open");
      }
      for (const s of shown.docs) {
        const res = await checkHtml(
          page,
          s.html,
          cfgFor(s.slug, sets, common, deny, stills, previews)
        );
        stageCount += res.stages.length;
        if (res.stages.length === 0) {
          V.push({
            page: `/ (${s.slug}, ${s.width}px)`,
            rule: "label",
            stage: null,
            detail: "the showcase window drew no stage",
          });
        }
        for (const v of res.violations) {
          V.push({ page: `/ (${s.slug}, ${s.width}px)`, ...v });
        }
      }
      showcaseSummary = `, ${shown.cards} showcase windows`;
    }
    await context.close();
  } finally {
    await browser.close();
  }

  V.push(...sourceChecks(deny), ...siteChecks(deny));
  report(
    V,
    `${files.length} pages${showcaseSummary}, ${stageCount} stages, ${stillCount} privacy manifests, ${deny.length} deny entries, ${sets.length} invented registry sets`
  );
  return V.length ? 1 : 0;
}

/* -------------------------------------------------------------------------- */
/* --self-test: prove every guard catches planted faults                      */
/* -------------------------------------------------------------------------- */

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

const PAGE_STAGE = (label, narration) =>
  `<!doctype html><html><head><title>Self test</title></head><body><main><p>Outside copy.</p>` +
  `<figure data-demo-stage="kit"><figcaption><h3>A stage</h3>${label}</figcaption>` +
  `${narration}<div data-beat="b1"><p>Paid.</p></div></figure></main></body></html>`;

const NARR = `<p data-demo-narration hidden>What we automated for a client, in plain words: the steps the engine takes and what each one replaced.</p>`;
const FACT = (inStage, label = "", narration = NARR) =>
  `<!doctype html><html><head><title>Self test</title></head><body><main><p>Outside copy.</p>` +
  `<section data-fact-stage="kit-impact">${narration}${label}<h3>What we automated</h3><p>${inStage}</p></section></main></body></html>`;

const CASES = [
  {
    name: "clean control",
    html: PAGE("Harlan Feed Co. paid INV-2031 for $1,250.00. Dale Whitcomb approved it. billing@harlanfeed.example"),
    expect: [],
  },
  { name: "unregistered name", html: PAGE("Zorbanek paid the invoice."), expect: ["token"] },
  { name: "routing-shaped number", html: PAGE("Routing 123 456 789"), expect: ["routing"] },
  {
    name: "amount outside the stage",
    html: PAGE("Paid.", `<meta name="description" content="Saved $4,200 a month">`),
    expect: ["dollar-outside"],
  },
  {
    name: "amount in JSON-LD",
    html: PAGE("Paid.", `<script type="application/ld+json">{"description":"Saved $4,200"}</script>`),
    expect: ["dollar-outside"],
  },
  {
    name: "unregistered domain",
    html: PAGE("Mail billing@harlanfeed-billing.example"),
    expect: ["domain"],
  },
  {
    name: "non-RFC2606 domain",
    html: PAGE("Mail billing@realcompany.org"),
    expect: ["domain"],
  },
  {
    name: "deny-list term",
    html: PAGE("Qzxplanted paid."),
    deny: ["Qzxplanted"],
    expect: ["deny", "token"],
  },
  { name: "heading inside a stage", html: PAGE("<h2>Paid</h2>"), expect: ["heading"] },
  {
    name: "filename carries a deny term",
    html: PAGE("See attached Whitcomb.pdf for the account."),
    deny: ["Whitcomb"],
    expect: ["deny"],
  },
  {
    name: "email local part carries a deny term",
    html: PAGE("See whitcomb@harlanfeed.example for the account."),
    deny: ["Whitcomb"],
    expect: ["deny"],
  },
  {
    name: "href to unregistered admin domain",
    html: PAGE('See <a href="https://realadmin.example.org">the admin panel</a>.'),
    deny: ["realadmin.example.org"],
    expect: ["deny", "domain"],
  },
  {
    name: "no label at all",
    html: PAGE_STAGE(
      "",
      `<p data-demo-narration>This stage shows a deposit tied to an invoice, one step at a time, on invented data. Nothing on it is real. The data is a demonstration.</p>`
    ),
    expect: ["label"],
  },
  {
    name: "wrong label text",
    html: PAGE_STAGE(
      `<span data-demo-label>wrong label</span>`,
      `<p data-demo-narration>This stage shows a deposit tied to an invoice, one step at a time, on invented data. Nothing on it is real. The data is a demonstration.</p>`
    ),
    expect: ["label"],
  },
  {
    name: "narration too short",
    html: PAGE_STAGE(
      `<span data-demo-label>Demonstration data</span>`,
      `<p data-demo-narration>not enough words here.</p>`
    ),
    expect: ["narration"],
  },
  { name: "fact stage clean control", html: FACT("Harlan Feed Co. reads every bill."), expect: [] },
  {
    name: "fact stage carrying a demo label",
    html: FACT("Harlan Feed Co. reads every bill.", "<span data-demo-label>Demonstration data</span>"),
    expect: ["label"],
  },
  {
    name: "fact stage with a dollar amount",
    html: FACT("Harlan Feed Co. saved $4,200 a month."),
    expect: ["dollar-outside"],
  },
  {
    name: "unregistered image asset",
    html: PAGE('<img src="/images/demos/unregistered.jpg" alt="a screen">'),
    expect: ["asset"],
  },
  {
    name: "still with a words manifest",
    html: PAGE('<img src="/images/showcase/duffer/ok.webp" alt="">'),
    stills: ["/images/showcase/duffer/ok.webp"],
    expect: [],
  },
  {
    name: "still without a words manifest",
    html: PAGE('<img src="/images/showcase/duffer/bare.webp" alt="">'),
    expect: ["asset"],
  },
  {
    name: "manifested still preview",
    html: PAGE('<img src="data:image/webp;base64,UklGRkpQR1BWSUVX" alt="">'),
    stills: ["/images/showcase/duffer/ok.webp"],
    previews: { "data:image/webp;base64,UklGRkpQR1BWSUVX": "/images/showcase/duffer/ok.webp" },
    expect: [],
  },
  {
    name: "unregistered inline image",
    html: PAGE('<img src="data:image/webp;base64,UklGRkpQR1BWSUVX" alt="">'),
    stills: ["/images/showcase/duffer/ok.webp"],
    expect: ["asset", "token"],
  },
];

async function runSelfTest() {
  const common = loadCommon();
  let bad = 0;
  const say = (ok, name, got) => {
    if (!ok) bad += 1;
    console.log(
      `  ${ok ? "PASS" : "FAIL"}  self-test: ${name}${got !== undefined ? `  -> [${got.join(", ")}]` : ""}`
    );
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

  // Fail-closed config checks (must exit 2)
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
      ["missing export exits 2", { PS_OUT_DIR: path.join(tmp, "absent-out"), PS_DEMO_DENYLIST: validDeny }],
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
      const r = spawnSync(process.execPath, [SELF], {
        env: { ...process.env, ...env },
        encoding: "utf8",
      });
      const stderrOk = !stderrRe || stderrRe.test(r.stderr || "");
      say(r.status === 2 && stderrOk, `${name} (got ${r.status})`);
    }
  } finally {
    fs.rmSync(emptySrc, { recursive: true, force: true });
    fs.rmSync(tmp, { recursive: true, force: true });
  }

  // Filesystem-level rules: deny-site, site-leak, words-in-dist, css-namespace, source deny, still manifests
  const fsTmp = fs.mkdtempSync(path.join(os.tmpdir(), "demo-privacy-fs-"));
  try {
    fs.mkdirSync(path.join(fsTmp, "case-studies"));
    fs.writeFileSync(path.join(fsTmp, "case-studies", "x.html"), PAGE("Paid."));
    fs.writeFileSync(path.join(fsTmp, "leaked.txt"), "SelfTestSiteTerm appears here.\n");
    fs.writeFileSync(path.join(fsTmp, "retracted.txt"), "C3 Studio and $92.57 leaked.\n");
    fs.writeFileSync(
      path.join(fsTmp, "leaked-sunrise.html"),
      '<!doctype html><html><head><script type="application/ld+json">{"text":"Sunrise scope"}</script></head><body><p>Sunrise scope</p></body></html>'
    );
    fs.writeFileSync(path.join(fsTmp, "accidental.words.json"), "{}");
    fs.writeFileSync(path.join(fsTmp, "astrus-logo.png"), "PNG");

    const srcTmp = path.join(fsTmp, "fake-source");
    fs.mkdirSync(srcTmp);
    fs.writeFileSync(
      path.join(srcTmp, "bad.css"),
      "/* planted css-namespace test */\n.foo { --color-primary: #000; }\n@theme { }\n"
    );
    fs.writeFileSync(path.join(srcTmp, "bad.ts"), "// SelfTestSourceTerm should never appear\n");

    const clientDir = path.join(srcTmp, "src", "data", "showcase", "clients");
    fs.mkdirSync(clientDir, { recursive: true });
    fs.writeFileSync(
      path.join(clientDir, "planted.ts"),
      'const client = {\n  name: "SelfTestClientName",\n  closing: "Ask SelfTestStaffName for the files.",\n};\n'
    );

    const stillDir = path.join(fsTmp, "images", "showcase", "duffer");
    fs.mkdirSync(stillDir, { recursive: true });
    for (const n of ["ok", "named", "bare"]) {
      fs.writeFileSync(path.join(stillDir, `${n}.webp`), "RIFF0000WEBP");
    }
    const manifestsTmp = path.join(fsTmp, "manifests", "showcase", "duffer");
    fs.mkdirSync(manifestsTmp, { recursive: true });
    const words = (lines) => JSON.stringify({ still: "x.webp", scope: "duffer-golf", lines });
    fs.writeFileSync(
      path.join(manifestsTmp, "ok.words.json"),
      words(["Sumac Hollow Golf Club", "Scans today", "14"])
    );
    fs.writeFileSync(
      path.join(manifestsTmp, "named.words.json"),
      words(["Sumac Hollow Golf Club", "Contact: Hal Selfteststillsurname"])
    );

    const fsDeny = path.join(fsTmp, "deny.txt");
    fs.writeFileSync(
      fsDeny,
      "SelfTestSourceTerm\nsite:SelfTestSiteTerm\nSelfTestClientName\nSelfTestStaffName\nSelfTestStillSurname\n"
    );

    const fsRun = spawnSync(process.execPath, [SELF], {
      env: {
        ...process.env,
        PS_OUT_DIR: fsTmp,
        PS_DEMO_DENYLIST: fsDeny,
        PS_SOURCE_ROOTS: srcTmp,
        PS_PRIVACY_MANIFESTS_DIR: path.join(fsTmp, "manifests"),
      },
      encoding: "utf8",
    });
    const fsOut = `${fsRun.stdout}\n${fsRun.stderr}`;
    const fired = (rule) => new RegExp(`\\[${rule}\\]`).test(fsOut);

    say(fsRun.status === 1, `planted filesystem-level run exits 1 (got ${fsRun.status})`);
    say(fired("deny-site"), "  deny-site rule fired");
    say(fired("site-leak"), "  site-leak rule fired (C3 Studio / retracted FarmBooks)");
    say(
      /\[site-leak\].*Anonymized client name leak \(Sunrise\) found in dist\/leaked-sunrise\.html/.test(
        fsOut
      ),
      "  site-leak rule fired (Sunrise anonymized client leak in HTML/JSON-LD)"
    );
    say(fired("anonymized-logo"), "  anonymized-logo rule fired (astrus-logo / sunrise-transportation-logo)");
    say(fired("words-in-dist"), "  words-in-dist rule fired");
    say(fired("css-namespace"), "  css-namespace rule fired");
    say(fired("deny"), "  source-file deny rule fired");
    say(/deny-list line 4 \(\S+\) in \S*planted\.ts/.test(fsOut), "  deny-listed staff in client file is red");
    say(!/deny-list line 3 \(\S+\) in \S*planted\.ts/.test(fsOut), "  client file own name is allowed");
    say(/\[still-deny\] \/images\/showcase\/duffer\/named\.webp/.test(fsOut), "  deny-listed surname in still manifest is red");
    say(/\[still-manifest\] .*\/images\/showcase\/duffer\/bare\.webp/.test(fsOut), "  still with missing manifest is red");
    say(!/\/images\/showcase\/duffer\/ok\.webp/.test(fsOut), "  clean still stays green");
  } finally {
    fs.rmSync(fsTmp, { recursive: true, force: true });
  }

  console.log(
    bad
      ? `\nFAIL  self-test: ${bad} case(s) did not behave`
      : "PASS  self-test: every planted fault went red, clean controls stayed green"
  );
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
