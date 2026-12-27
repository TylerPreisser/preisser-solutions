// Rendered supplier invoice for the FarmBooks "Bills" scene (invented demonstration data)
// and the native-px boxes (css px at 816 wide) of what the scene points at on it.

export const BILL_IMG = {
  src: "/images/demos/farmbooks/prairie-general-49813-1b819e77.png",
  thumb: "/images/demos/farmbooks/prairie-general-49813-thumb-1b819e77.webp",
  /** css px; the PNG is 1.5x (1224 x 1386). */
  w: 816,
  h: 924,
} as const;

export type BillRegion = readonly [x: number, y: number, w: number, h: number];

export const BILL_REGIONS = {
  vendor: [42, 38, 406, 114],
  invoice: [611, 79, 162, 28],
  date: [611, 107, 162, 28],
  line1: [43, 340, 731, 53],
  fld1: [125, 368, 314, 17],
  line2: [43, 393, 731, 53],
  fld2: [125, 421, 314, 17],
  line3: [43, 446, 731, 34],
  line4: [43, 480, 731, 53],
  fld4: [125, 508, 314, 17],
  total: [506, 766, 268, 84],
} as const satisfies Record<string, BillRegion>;

/** What the paper prints; farmbooks-bills.ts verifies agreement at load time. */
export const BILL_PRINTED = {
  vendor: "Prairie General Farm Supply",
  invoice: "49813",
  date: "09/15/2024",
  total: "700.50",
  amounts: ["320.00", "215.00", "98.50", "67.00"],
  fields: ["EAST HALF", "NORTH 80", "", "EAST HALF"],
} as const;
