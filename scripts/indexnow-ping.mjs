#!/usr/bin/env node
/**
 * Standalone post-deploy IndexNow ping script (NEVER invoked during npm run build).
 * Reads canonical URLs directly from dist/sitemap.xml so redirected sources and
 * cross-canonical aliases are never submitted.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP_ROOT = path.resolve(__dirname, "..");
const SITEMAP_PATH = path.join(APP_ROOT, "dist", "sitemap.xml");

const KEY = "cd9d2166e08f09a44331c911b5dace2d";
const HOST = "preissersolutions.com";
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;

if (!fs.existsSync(SITEMAP_PATH)) {
  console.error(
    `[indexnow] ${SITEMAP_PATH} not found. Run \`npm run build\` first.`
  );
  process.exit(1);
}

const URL_LIST = [
  ...new Set(
    [...fs.readFileSync(SITEMAP_PATH, "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map(
      (m) => m[1].trim()
    )
  ),
];

if (URL_LIST.length === 0) {
  console.error(
    "[indexnow] dist/sitemap.xml contained no <loc> entries; refusing to submit an empty list."
  );
  process.exit(1);
}

const payload = {
  host: HOST,
  key: KEY,
  keyLocation: KEY_LOCATION,
  urlList: URL_LIST,
};

console.log(`Submitting ${URL_LIST.length} URLs to IndexNow for ${HOST}...`);

const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: {
    "Content-Type": "application/json; charset=utf-8",
  },
  body: JSON.stringify(payload),
});

if (response.ok) {
  console.log(`Success: ${response.status} ${response.statusText}`);
} else {
  const body = await response.text().catch(() => "");
  console.error(`Error: ${response.status} ${response.statusText}`);
  if (body) console.error(`Response: ${body}`);
  process.exit(1);
}
