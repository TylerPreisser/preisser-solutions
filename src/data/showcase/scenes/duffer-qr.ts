// Duffer's QR story, at the head of its Impact tab: a golfer at a partner shop's counter
// scans the Duffer display with a phone, and the scan lands at the top of the Command Center's
// live feed, credited to the shop and its code.
// DEMONSTRATION DATA: invented partner shops and displays only.
import type { DufferQrData } from "@/types/showcase";

export const DUFFER_QR: DufferQrData = {
  course: "Sumac Hollow",
  code: "SUMAC",
  display: "Display 4",
};

/** The rows already in the feed when the new scan lands (invented partners). */
export const QR_FEED_EARLIER = [
  { what: "Page view", where: "Lone Cottonwood", detail: "Display 9 \u00b7 Brannick, KS", when: "4 min ago" },
  { what: "Scan", where: "Wheatgrass Pines", detail: "Display 11 \u00b7 Osgood Bend, KS", when: "9 min ago" },
  { what: "Scan", where: "Lone Cottonwood", detail: "Display 9 \u00b7 Brannick, KS", when: "16 min ago" },
] as const;

/** Story beats, ms from the tab showing: the hand rises, the code is read, the scan travels and lands. */
export const QR_T = {
  up: 150,
  locked: 1150,
  scanned: 1450,
  wire: 2000,
  feed: 2750,
  credited: 3350,
  /** The story has come to rest: everything it showed stays on screen together. */
  rest: 4200,
} as const;
