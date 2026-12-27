// FarmBooks' showcase: Website, Bills walkthrough, and Impact.
// Impact figures are sourced via compile-time fact<>() / figure<>() oracle guards.
import type { ShowcaseClient } from "@/types/showcase";
import { fact, figure, impactBeat } from "../impact";
import { BILLS_NARRATION } from "../scenes/farmbooks-bills";

export const impact = impactBeat("farmbooks", {
  tab: "Impact",
  caption: "What FarmBooks does with every bill, and what the bookkeeper used to do by hand.",
  kicker: "What changed",
  big: [
    {
      oldWay: fact<"Client's words, Aug 3 2026">("Each bill printed and keyed in by hand"),
      now: figure<"Published on this site">("101", "bills read and booked without retyping a line"),
    },
    { now: figure<"Published on this site">("893", "bill lines sorted into tax categories") },
  ],
  rows: [{ now: figure<"Published on this site">("0", "Bill lines left uncategorized") }],
  text: "FarmBooks reads every bill, checks it against its printed total and sorts each line into its tax category.",
  narration:
    "What changed for FarmBooks. The bookkeeper used to print each bill and key it into a workbook by hand. Now every bill is read, checked against its printed total to the cent and sorted into its Schedule F tax category, and no line is left uncategorized.",
});

const FB_PHONE_BANDS = [
  [23, 43], [228, 240], [260, 351], [386, 402], [413, 430], [441, 460], [469, 486], [524, 588],
  [549, 569], [596, 651], [620, 632], [674, 691], [844, 855], [874, 905], [907, 938], [965, 979],
  [991, 1009], [1016, 1030], [1042, 1060], [1067, 1085], [1093, 1107], [1194, 1217], [1243, 1253],
  [1273, 1291], [1297, 1315], [1321, 1335], [1345, 1359], [1401, 1416], [1428, 1442], [1454, 1468],
  [1481, 1495], [1524, 1541], [1571, 1585], [1591, 1600], [1669, 1679], [1714, 1727], [1736, 1753],
  [1758, 1771], [1780, 1797], [1834, 1848], [1861, 1875], [1904, 1916], [2019, 2029], [2056, 2081],
  [2105, 2119], [2124, 2138], [2219, 2242], [2244, 2263], [2293, 2303], [2324, 2342], [2348, 2362],
  [2372, 2390], [2396, 2414], [2420, 2438], [2479, 2493], [2560, 2570], [2605, 2618], [2627, 2640],
  [2649, 2662], [2705, 2720], [2723, 2737], [2745, 2759], [2763, 2774], [2858, 2868], [2891, 2902],
  [2928, 2942], [2946, 2957], [3041, 3060], [3090, 3100], [3121, 3135], [3145, 3159], [3169, 3183],
  [3193, 3210], [3243, 3253], [3266, 3280], [3318, 3328], [3342, 3356], [3382, 3393], [3462, 3472],
  [3507, 3524], [3529, 3546], [3581, 3594], [3611, 3622], [3631, 3640], [3739, 3749], [3767, 3783],
  [3788, 3803], [3814, 3827], [3836, 3851], [3859, 3872], [3891, 3909],
] as const;

const FB_DESK_BANDS = [
  [31, 53], [308, 319], [342, 490], [530, 551], [561, 582], [592, 608], [653, 711], [674, 693],
  [737, 752], [1012, 1023], [1045, 1089], [1092, 1127], [1173, 1192], [1201, 1220], [1229, 1248],
  [1257, 1272], [1382, 1408], [1439, 1449], [1470, 1590], [1629, 1644], [1652, 1668], [1675, 1721],
  [1739, 1751], [1753, 1768], [1798, 1809], [1816, 1827], [1935, 1961], [1992, 2002], [2024, 2098],
  [2100, 2120], [2126, 2140], [2151, 2177], [2181, 2192], [2200, 2233], [2238, 2249], [2258, 2267],
  [2394, 2414], [2451, 2461], [2480, 2496], [2501, 2587], [2595, 2621], [2625, 2663], [2703, 2713],
  [2726, 2739], [2745, 2756], [2784, 2795],
] as const;

const client: ShowcaseClient = {
  slug: "farmbooks",
  name: "FarmBooks",
  short: "FarmBooks",
  live: { url: "https://farm-books.com", label: "farm-books.com" },
  theme: {
    ground: "#F2F0EB",
    groundDeep: "#E9E4D8",
    card: "#FFFDF8",
    ink: "#1D1A15",
    inkSoft: "#5A5246",
    accent: "#C9971F",
    accentText: "#7A5810",
    chart1: "#C9971F",
    chart2: "#2F7D3B",
    display: "fraunces",
    body: "figtree",
    mark: { kind: "letters", text: "FB" },
  },
  beats: [
    {
      kind: "website",
      live: { src: "https://farm-books.com/", origins: ["https://farm-books.com", "https://www.farm-books.com"], frame: "handshake", revealMs: 800 },
      tab: "Website",
      caption: "farm-books.com walks a farmer through the mistakes that hide on a bill.",
      desk: {
        first: { src: "/images/showcase/farmbooks-site-desk-live-319d3561.webp", width: 1220, height: 715, edge: "#ede0bc", captured: "Captured Nov 22, 2026" },
        firstAt: [{ src: "/images/showcase/farmbooks-site-tablet-live-ffff55cb.webp", width: 794, height: 981, edge: "#f3f1eb", captured: "Captured Nov 22, 2026" }],
        stops: [
          { y: 0, holdMs: 2000, avoid: FB_DESK_BANDS },
          { y: 1000, holdMs: 2800, keep: [1005, 1830], avoid: FB_DESK_BANDS },
          { y: 1925, holdMs: 3000, keep: [1930, 2800], avoid: FB_DESK_BANDS },
        ],
      },
      phone: {
        first: { src: "/images/showcase/farmbooks-site-phone-live-e92c206b.webp", width: 376, height: 675, edge: "#ece1c0", captured: "Captured Nov 22, 2026" },
        firstAt: [{ src: "/images/showcase/farmbooks-site-phone320-live-a157738d.webp", width: 294, height: 369, edge: "#f6f0e0", captured: "Captured Nov 22, 2026" }],
        stops: [
          { y: 0, holdMs: 1400, keep: [200, 590], avoid: FB_PHONE_BANDS },
          { y: 836, holdMs: 1600, keep: [840, 1110], avoid: FB_PHONE_BANDS },
          { y: 1500, holdMs: 2400, keep: [1660, 1920], avoid: FB_PHONE_BANDS },
          { y: 2210, holdMs: 1600, keep: [2215, 2496], avoid: FB_PHONE_BANDS },
          { y: 3035, holdMs: 2200, toEnd: true, keep: [3040, 3396], avoid: FB_PHONE_BANDS },
        ],
      },
    },
    {
      kind: "scene",
      tab: "Bills",
      caption: "A farm bill is snapped, read, sorted by category, split by field and booked, then summed up.",
      scene: "farmbooks-bills",
      narration: BILLS_NARRATION,
    },
    impact,
  ],
};

export default client;
