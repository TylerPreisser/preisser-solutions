#!/usr/bin/env node
/**
 * Runs `next build`, and runs it again when it dies in the Google Fonts download.
 *
 * Why this exists (2026-12-21): `next/font/google` fetches the font CSS from
 * fonts.googleapis.com during every build. That day Google answered some of
 * those requests with font URLs of the form
 * `https://fonts.gstatic.com/l/font?kit=...` instead of `...woff2`. Next 15.5
 * takes the file extension from the URL
 * (node_modules/next/dist/compiled/@next/font/dist/google/loader.js:122) and
 * throws `TypeError: Cannot read properties of null (reading '1')`, reported as
 * "An error occurred in `next/font`". Measured from one machine: 2 of 20
 * answers for Inter, 1 of 20 for JetBrains Mono; an hour later 0 of 160. It
 * failed three production deploys of a green commit and one gate on a cloud
 * machine, each on a tree that built fine on the next try.
 *
 * So: a build that fails with that message is tried again, up to three times in
 * all. Any other failure ends at once with the build's own exit code, and so
 * does a third font failure. Nothing here hides a real error: the build's output
 * goes straight through.
 *
 * The lasting fix is to stop fetching at build time (next/font/local with the
 * font files in the repo). Until then this keeps a third party's bad minute
 * from deciding whether the site can ship.
 */
import { spawn } from "node:child_process";
import { createRequire } from "node:module";

const ATTEMPTS = 3;
const PAUSE_MS = 5000;
const FONT_FAILURE = "An error occurred in `next/font`";

const nextBin = createRequire(import.meta.url).resolve("next/dist/bin/next");

function buildOnce() {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [nextBin, "build"], { stdio: ["inherit", "pipe", "pipe"] });
    let sawFontFailure = false;
    let tail = "";
    const watch = (stream, out) => {
      stream.on("data", (chunk) => {
        out.write(chunk);
        // The message can straddle two chunks: keep the end of the last one.
        const text = tail + chunk.toString("utf8");
        if (text.includes(FONT_FAILURE)) sawFontFailure = true;
        tail = text.slice(-FONT_FAILURE.length);
      });
    };
    watch(child.stdout, process.stdout);
    watch(child.stderr, process.stderr);
    child.on("error", (error) => {
      console.error(`[build-next] could not start next build: ${error.message}`);
      resolve({ code: 1, sawFontFailure: false });
    });
    child.on("close", (code, signal) => resolve({ code: code ?? (signal ? 1 : 0), sawFontFailure }));
  });
}

for (let attempt = 1; ; attempt += 1) {
  const { code, sawFontFailure } = await buildOnce();
  if (code === 0) process.exit(0);
  if (!sawFontFailure || attempt === ATTEMPTS) {
    if (sawFontFailure) {
      console.error(`[build-next] next build failed in the Google Fonts download ${ATTEMPTS} times; giving up.`);
    }
    process.exit(code);
  }
  console.error(
    `[build-next] next build failed in the Google Fonts download (attempt ${attempt} of ${ATTEMPTS}); trying again in ${PAUSE_MS / 1000}s.`,
  );
  await new Promise((r) => setTimeout(r, PAUSE_MS));
}
