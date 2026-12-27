// HG Oil Holdings' showcase: Website, Vendor Insurance, and Impact.
// Vendor insurance is AI at work; the saltwater close is automation (no model in it).
// Hold live vendor counts behind HG_PUBLISH_VENDOR_COUNTS = false until owner approves.
import type { ImpactStat, SceneBeat, ShowcaseClient } from "@/types/showcase";
import { figure, impactBeat } from "../impact";

const vendor: SceneBeat = {
  kind: "scene",
  tab: "Vendor Insurance",
  caption: "A vendor's certificate arrives, every check ticks green, and it files itself to the vendor.",
  scene: "hg-vendor",
  narration:
    "Vendor insurance on demonstration data: a certificate of insurance arrives, the engine reads the coverage type, the effective dates, the limits and the certificate holder, marks it good to go, and files it to the vendor's folder.",
};

const HG_PUBLISH_VENDOR_COUNTS = false;

const vendorCertificates = () =>
  ({
    before: figure<"Owner, Oct 23 2026">("80", "vendor certificates on file, checked and current"),
    now: figure<"Measured live, Oct 27 2026">("155", "vendor certificates on file, checked and current"),
  }) as const satisfies ImpactStat;

const closeSeconds = {
  now: figure<"Measured live, Sep 17 2026">("70", "the longest the engine took to run a whole month-end close"),
  unit: "s",
} as const satisfies ImpactStat;

const handTyped = {
  before: figure<"How it is built">("74", "hand-typed totals in the close workbook"),
  now: figure<"How it is built">("0", "hand-typed totals in the close workbook"),
} as const satisfies ImpactStat;

export const impact = impactBeat("hg-oil", {
  tab: "Impact",
  caption: "What the month-end close and vendor insurance engines do now, and what they replaced.",
  kicker: "What changed",
  big: HG_PUBLISH_VENDOR_COUNTS ? [vendorCertificates(), handTyped, closeSeconds] : [handTyped, closeSeconds],
  rows: [
    { now: figure<"Measured live, Oct 23 2026">("258", "Insurance emails handled for you in the first 8 days") },
    { now: figure<"How it is built">("17", "Owner statements produced every close") },
  ],
  text: "The engine runs the month-end close and handles vendor insurance emails, and a person signs off on the result.",
  narration:
    "What changed for HG Oil Holdings. The handwritten totals in the close workbook are gone, and the engine runs a whole month-end close in moments. Vendor insurance emails go out and are handled by the engine, and a person signs off instead of typing.",
});

const client: ShowcaseClient = {
  slug: "hg-oil",
  name: "HG Oil Holdings",
  short: "HG Oil",
  live: { url: "https://hgoilholdings.com", label: "hgoilholdings.com" },
  theme: {
    ground: "#F4F6F9",
    groundDeep: "#E6EBF2",
    card: "#FFFFFF",
    ink: "#0A1628",
    inkSoft: "#475569",
    accent: "#003A89",
    accentText: "#003A89",
    chart1: "#003A89",
    chart2: "#C2652E",
    display: "inter",
    body: "inter",
    mark: { kind: "letters", text: "HG" },
  },
  beats: [
    {
      kind: "website",
      live: { src: "https://www.hgoilholdings.com/", origins: ["https://www.hgoilholdings.com", "https://hgoilholdings.com"], frame: "handshake", revealMs: 350 },
      tab: "Website",
      caption: "HG Oil's site opens on a pumpjack working at dusk.",
      desk: {
        first: { src: "/images/showcase/hg-oil-site-desk-live-325b9f88.webp", width: 1220, height: 715, edge: "#060606", captured: "Captured Nov 22, 2026" },
        firstAt: [{ src: "/images/showcase/hg-oil-site-tablet-live-df1a38a9.webp", width: 794, height: 981, edge: "#050605", captured: "Captured Nov 22, 2026" }],
        stops: [{ y: 0, holdMs: 4000 }],
      },
      phone: {
        first: { src: "/images/showcase/hg-oil-site-phone-live-20c51093.webp", width: 376, height: 675, edge: "#050505", captured: "Captured Nov 22, 2026" },
        firstAt: [{ src: "/images/showcase/hg-oil-site-phone320-live-685f6cf5.webp", width: 294, height: 369, edge: "#060605", captured: "Captured Nov 22, 2026" }],
        stops: [{ y: 0, holdMs: 4000 }],
      },
    },
    vendor,
    impact,
  ],
};

export default client;
