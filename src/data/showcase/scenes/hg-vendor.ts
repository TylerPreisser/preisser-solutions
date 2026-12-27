// src/data/showcase/scenes/hg-vendor.ts: HG Oil "Vendor Insurance" (Round 2).
// Pure data: no React. A certificate arrives, four checks tick green, "Good to go",
// and it files itself to the vendor's folder. No email chase and no gap step.
// Every vendor, agency, person, town and domain below is 100% invented RFC 2606 demonstration data.

/** The vendor whose certificate arrives (invented demonstration entity). */
export const VENDOR = "Prairie Dog Pumping, LLC";
const VENDOR_SHORT = "Prairie Dog Pumping";

/** The file the certificate arrived as. */
export const VENDOR_FILE = `${VENDOR_SHORT} COI 2026-27.pdf`;
export const ACORD_ALT = `ACORD 25 certificate of liability insurance for ${VENDOR}, demonstration data`;

export type CheckKey = "type" | "dates" | "limits" | "holder";

/** The four checks, in order. `value` is the desk line; `short` the phone line (one line at 390). */
export const CHECKS: readonly { key: CheckKey; label: string; value: string; short: string }[] = [
  { key: "type", label: "Coverage type", value: "General liability \u00b7 Auto \u00b7 Umbrella \u00b7 Workers' comp", short: "Liability \u00b7 Auto \u00b7 Umbrella \u00b7 Comp" },
  { key: "dates", label: "Effective dates", value: "10/12/2026 to 10/12/2027 \u00b7 in force today", short: "10/12/2026 to 10/12/2027" },
  { key: "limits", label: "Limits", value: "$1M each occurrence \u00b7 $2M aggregate", short: "$1M each \u00b7 $2M total" },
  { key: "holder", label: "Certificate holder", value: "HG Oil Holdings, LLC", short: "HG Oil Holdings, LLC" },
];

/** The vendor files the certificate lands in (invented vendors; the open one is the certificate's). */
export const FILES: readonly { name: string; count: number; open?: boolean }[] = [
  { name: "Chalk Bluff Hot Oil", count: 2 },
  { name: "Ironweed Water Hauling", count: 2 },
  { name: VENDOR, count: 3, open: true },
  { name: "Quarry Hill Welding", count: 2 },
  { name: "Red Cedar Roustabout", count: 2 },
];

export const FILED = {
  heading: `Filed to ${VENDOR_SHORT}`,
  headingPhone: "Vendor files",
  title: "Certificate 2026-27",
  sub: "Expires 10/12/2027 \u00b7 checked just now",
  status: "Covered",
} as const;

/* The clock (ms from the beat's start) */

export type StepId = "arrives" | "checks" | "good" | "filed";

/** The four steps and where each starts; a step ends where the next starts. */
export const STEPS: readonly { id: StepId; title: string; at: number; caption: string }[] = [
  { id: "arrives", title: "Arrives", at: 0, caption: "A vendor's certificate of insurance arrives." },
  { id: "checks", title: "Checks", at: 1200, caption: "It checks the coverage, the dates, the limits and the holder." },
  { id: "good", title: "Good to go", at: 5600, caption: "Every check passes: good to go." },
  { id: "filed", title: "Filed", at: 7400, caption: "Filed to the vendor's folder, with its expiry date on record." },
];

export const VENDOR_TOTAL_MS = 13000;

export const T = {
  /** The vendor column fades in (40 ms stagger per row). */
  sideIn: 200,
  scanFrom: 1200,
  scanTo: 2600,
  /** Check i starts at checkAt[i]: its box draws and its icon spins. */
  checkAt: [2700, 3450, 4200, 4950] as const,
  /** After its start: the row ticks and the box turns green... */
  tickAfter: 420,
  /** ...and the box fades out (only the current box is ever on the page). */
  boxOffAfter: 920,
  verdict: 5600,
  filed: 7400,
  fly: 7600,
  flyMs: 700,
  open: 8300,
} as const;

/** Every moment the picture changes, in order: the scene re-renders only at these. */
export const CUES: readonly number[] = [
  ...new Set([
    0,
    T.sideIn,
    T.scanFrom,
    T.scanTo,
    ...T.checkAt.flatMap((a) => [a, a + T.tickAfter, a + T.boxOffAfter]),
    T.verdict,
    T.filed,
    T.fly,
    T.open,
    VENDOR_TOTAL_MS,
  ]),
].sort((a, b) => a - b);
