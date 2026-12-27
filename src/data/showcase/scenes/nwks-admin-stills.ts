// NWKS Encounter admin stills rendered on invented Fall 2026 demonstration seed.
// Rects are still css px: desk stills are a 1440 x 900 window.
export const NWKS_ADMIN_SHOTS = {
  dashboard: {
    desk: {
      src: "/images/showcase/nwks/dashboard.webp",
      width: 2880,
      height: 1800,
      bytes: 148576,
      css: { w: 1440, h: 900 },
    },
    targets: {
      firstTimers: { x: 664, y: 254, w: 139, h: 36 },
    },
  },
  "cabins-before": {
    desk: {
      src: "/images/showcase/nwks/cabins-before.webp",
      width: 2880,
      height: 1800,
      bytes: 174662,
      css: { w: 1440, h: 900 },
    },
    targets: {
      rerun: { x: 248, y: 85, w: 233, h: 35 },
    },
  },
  cabins: {
    desk: {
      src: "/images/showcase/nwks/cabins.webp",
      width: 2880,
      height: 1800,
      bytes: 161172,
      css: { w: 1440, h: 900 },
    },
    targets: {},
  },
  drag: {
    id: "pin-7",
    initials: "NF",
    from: { x: 316, y: 222, w: 19, h: 19 },
    to: { x: 316, y: 505, w: 19, h: 19 },
    look: {
      bg: "rgb(229, 231, 235)",
      border: "rgb(229, 231, 235)",
      color: "rgb(55, 65, 81)",
      font: "8.61753px",
      bed: "rgb(240, 236, 226)",
    },
    landed: { x: 316, y: 424 },
  },
  "cabins-moved": {
    desk: {
      src: "/images/showcase/nwks/cabins-moved.webp",
      width: 2880,
      height: 1800,
      bytes: 161404,
      css: { w: 1440, h: 900 },
    },
    targets: {},
  },
  attendees: {
    desk: {
      src: "/images/showcase/nwks/attendees.webp",
      width: 2880,
      height: 1800,
      bytes: 192890,
      css: { w: 1440, h: 900 },
    },
    targets: {
      notPaid: { x: 915, y: 142, w: 110, h: 38 },
    },
  },
  "attendees-unpaid": {
    desk: {
      src: "/images/showcase/nwks/attendees-unpaid.webp",
      width: 2880,
      height: 1800,
      bytes: 191804,
      css: { w: 1440, h: 900 },
    },
    targets: {},
  },
  badges: {
    desk: {
      src: "/images/showcase/nwks/badges.webp",
      width: 2880,
      height: 1800,
      bytes: 175774,
      css: { w: 1440, h: 900 },
    },
    targets: {
      sheet: { x: 265, y: 314, w: 534, h: 24 },
    },
  },
  labels: {
    desk: {
      src: "/images/showcase/nwks/labels.webp",
      width: 2880,
      height: 1800,
      bytes: 145756,
      css: { w: 1440, h: 900 },
    },
    targets: {
      labels: { x: 1022, y: 156, w: 378, h: 80 },
    },
  },
} as const;
