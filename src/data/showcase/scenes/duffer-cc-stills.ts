// Duffer Golf Command Center stills rendered on invented test fixtures.
// Rects are still css px: desk stills are a 1440 x 900 window.
export const DUFFER_CC_SHOTS = {
  dashboard: {
    desk: {
      src: "/images/showcase/duffer/dashboard.webp",
      width: 2880,
      height: 1800,
      bytes: 128806,
      css: { w: 1440, h: 900 },
    },
    targets: {
      scans: { x: 656, y: 231, w: 146, h: 36 },
    },
  },
  "feed-before": {
    desk: {
      src: "/images/showcase/duffer/feed-before.webp",
      width: 2880,
      height: 1800,
      bytes: 151734,
      css: { w: 1440, h: 900 },
    },
    targets: {
      row: { x: 947, y: 74, w: 445, h: 56 },
    },
  },
  feed: {
    desk: {
      src: "/images/showcase/duffer/feed.webp",
      width: 2880,
      height: 1800,
      bytes: 151734,
      css: { w: 1440, h: 900 },
    },
    targets: {
      row: { x: 947, y: 74, w: 445, h: 56 },
    },
  },
  qr: {
    desk: {
      src: "/images/showcase/duffer/qr.webp",
      width: 2880,
      height: 1800,
      bytes: 111284,
      css: { w: 1440, h: 900 },
    },
    targets: {
      row: { x: 356, y: 740, w: 156, h: 17 },
    },
  },
  partners: {
    desk: {
      src: "/images/showcase/duffer/partners.webp",
      width: 2880,
      height: 1800,
      bytes: 132186,
      css: { w: 1440, h: 900 },
    },
    targets: {
      course: { x: 269, y: 577, w: 167, h: 17 },
    },
  },
  partner: {
    desk: {
      src: "/images/showcase/duffer/partner.webp",
      width: 2880,
      height: 1800,
      bytes: 128248,
      css: { w: 1440, h: 900 },
    },
    targets: {
      scans: { x: 963, y: 585, w: 102, h: 20 },
    },
  },
  orders: {
    desk: {
      src: "/images/showcase/duffer/orders.webp",
      width: 2880,
      height: 1800,
      bytes: 178924,
      css: { w: 1440, h: 900 },
    },
    targets: {
      owed: { x: 980, y: 637, w: 181, h: 20 },
    },
  },
  commissions: {
    desk: {
      src: "/images/showcase/duffer/commissions.webp",
      width: 2880,
      height: 1800,
      bytes: 180822,
      css: { w: 1440, h: 900 },
    },
    targets: {
      pay: { x: 1052, y: 266, w: 129, h: 36 },
      check: { x: 963, y: 534, w: 413, h: 40 },
    },
  },
} as const;
