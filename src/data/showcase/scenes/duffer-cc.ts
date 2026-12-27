// Duffer Golf "Command Center": captured stills clicked through like a screen recording.
// Rendered on invented test fixtures only: no real partner course, dealer, person or amount.
import type { CursorTarget, Still, StillsWalkthroughData } from "@/types/showcase";
import { DUFFER_CC_SHOTS as S } from "./duffer-cc-stills";

type Shot = { desk: { src: string; width: number; height: number; css: { w: number; h: number } } };

export type Rect = {
  x: number;
  y: number;
  w: number;
  h: number;
  grow?: number;
  above?: number;
  left?: number;
  place?: "centre";
  pass?: true;
};

/** What a walkthrough needs beyond the shared data shape: overlay boxes, step captions, framings. */
export interface WalkCue {
  at: number;
  still: number;
  step: number;
  cursor?: CursorTarget;
  closeCursor?: CursorTarget | readonly CursorTarget[];
  fadeMs?: number;
  overlay?: "feed-row" | "pin-drag";
  cam?: Rect;
  close?: readonly (readonly Rect[])[];
}

export interface WalkData extends StillsWalkthroughData {
  cues: readonly WalkCue[];
  captions: readonly string[];
  deskAspect: { w: number; h: number };
  feedRow?: { still: number; desk: Rect; phone?: Rect };
  pinDrag?: {
    still: number;
    from: Rect;
    to: Rect;
    initials: string;
    look: { bg: string; border: string; color: string; bed: string };
  };
  solids?: Readonly<Record<string, readonly Rect[]>>;
  phoneUsesDesk?: boolean;
  phoneSkip?: { from: number; to: number };
}

const still = (id: keyof typeof S, alt: string): Still => {
  const s = S[id] as Shot;
  const desk = { src: s.desk.src, width: s.desk.css.w, height: s.desk.css.h };
  return { id, desk, phone: desk, alt };
};

const at = (r: Rect | undefined, click = false): CursorTarget | undefined =>
  r ? { x: Math.round(r.x + Math.min(r.w, 140) / 2), y: Math.round(r.y + r.h / 2), click } : undefined;

const T = (id: keyof typeof S, k: string): Rect | undefined => (S[id].targets as Record<string, Rect>)[k];

const ORDER = ["dashboard", "feed-before", "feed", "qr", "partners", "partner", "orders", "commissions"] as const;
const I = Object.fromEntries(ORDER.map((id, i) => [id, i])) as Record<(typeof ORDER)[number], number>;

const CAM = {
  dashboard: { x: 230, y: 80, w: 1170, h: 600 },
  feed: { x: 640, y: 20, w: 760, h: 420 },
  qr: { x: 230, y: 380, w: 1170, h: 520 },
  partners: { x: 230, y: 120, w: 1170, h: 560 },
  partner: { x: 230, y: 20, w: 1170, h: 600 },
  orders: { x: 240, y: 30, w: 1160, h: 640 },
  commissions: { x: 230, y: 30, w: 1170, h: 600 },
};

type Units = readonly (readonly Rect[])[];
const R = (x: number, y: number, w: number, h: number): Rect => ({ x, y, w, h });

const CL: Record<string, Units> = {
  kpiA: [
    [{ ...R(257, 179, 562, 307), left: 30 }],
    [{ ...R(257, 179, 370, 307), left: 30 }],
    [{ ...R(257, 179, 178, 307), left: 30 }],
    [{ ...R(257, 179, 178, 147), left: 30, above: 14 }],
  ],
  kpiB: [
    [{ ...R(257, 179, 562, 307), left: 30 }],
    [{ ...R(257, 338, 370, 400), left: 30 }],
    [{ ...R(257, 506, 290, 220), left: 30 }],
  ],
  feed: [
    [{ ...R(947, 25, 446, 600), left: 17 }],
    [{ ...R(947, 25, 446, 330), left: 17 }],
    [{ ...R(955, 75, 430, 260), left: 8 }],
    [R(1085, 75, 300, 250)],
  ],
  nav: [[R(8, 175, 208, 452)], [R(8, 320, 208, 230)]],
  qr: [[R(257, 578, 790, 320)], [R(257, 578, 300, 300)]],
  partners: [[R(257, 360, 660, 320)], [R(262, 360, 225, 310)]],
  partner: [
    [R(947, 417, 446, 270), R(947, 133, 446, 262)],
    [R(960, 417, 420, 270)],
    [{ ...R(590, 195, 325, 230), above: 12 }],
  ],
  orders: [
    [R(380, 100, 850, 590)],
    [R(478, 100, 370, 590)],
    [R(478, 100, 370, 300)],
    [R(620, 100, 225, 300)],
  ],
  pay: [
    [R(947, 100, 446, 487)],
    [{ ...R(961, 100, 418, 487), place: "centre" }],
    [R(955, 155, 300, 280)],
  ],
  paid: [
    [R(947, 100, 446, 487)],
    [{ ...R(961, 100, 418, 487), place: "centre" }],
    [R(955, 315, 430, 272)],
    [R(955, 100, 300, 330)],
  ],
};

const NAV = { partners: 336, orders: 450, commissions: 488, qr: 526 };
const nav = (y: number, click = false): CursorTarget => ({ x: 64, y: Math.round(y + 8), click });
const NAV_DESK: Rect = { x: 0, y: 160, w: 930, h: 600 };
const dot = (x: number, y: number, click = false): CursorTarget => ({ x, y, click });
const CHECK: CursorTarget = at(T("commissions", "check"), true) ?? dot(1100, 545, true);

export const DUFFER_CC: WalkData = {
  stills: [
    still("dashboard", "The Command Center dashboard on demonstration data: partners, displays, scans today, visitors, leads and buy clicks."),
    still("feed-before", "The dashboard's Live feed on demonstration data: scans, page views and leads as they arrive from course displays."),
    still("feed", "The Live feed with a new scan at the top: a display at a partner course, its town, the phone it came from."),
    still("qr", "QR Codes on demonstration data: every display, the course that holds it, and its scans in the last seven and thirty days."),
    still("partners", "Partners on demonstration data: each course with its display, status, scans and leads."),
    still("partner", "One partner course's record on demonstration data: contact, referral code, payout preference by check, and its scans."),
    still("orders", "Orders on demonstration data: each sale, the course whose referral code it carried, and the commission it earned."),
    still("commissions", "Commissions on demonstration data: owed by course, a Record payout button, and a payout paid by check."),
  ],
  steps: ["Dashboard", "Live feed", "Displays", "Partners", "Orders", "Commissions"],
  captions: [
    "Today's scans, visitors, leads and buy clicks across every partner course.",
    "A golfer scans a course's display, and the scan lands in the live feed.",
    "Every display, the course that holds it, and how often it is scanned.",
    "Each partner course: its display, its scans and leads, and how it is paid.",
    "A sale made with a course's referral code earns that course its commission.",
    "What is owed to each course, and every payout recorded when the check goes out.",
  ],
  cues: [
    { at: 0, still: I.dashboard, step: 0, cam: CAM.dashboard, close: CL.kpiA },
    { at: 900, still: I.dashboard, step: 0, cursor: dot(300, 246), closeCursor: [dot(690, 252), dot(520, 252), dot(330, 252)] },
    { at: 2400, still: I.dashboard, step: 0, cursor: at(T("dashboard", "scans"), true), closeCursor: [dot(690, 252), dot(470, 650), dot(420, 650)], close: CL.kpiB },
    { at: 4200, still: I["feed-before"], step: 1, cam: CAM.feed, close: CL.feed, cursor: dot(1110, 93) },
    { at: 6200, still: I.feed, step: 1, cam: CAM.feed, close: CL.feed, overlay: "feed-row", fadeMs: 280 },
    { at: 9500, still: I.feed, step: 1, cursor: nav(NAV.qr), cam: NAV_DESK, close: CL.nav },
    { at: 10500, still: I.feed, step: 1, cursor: nav(NAV.qr, true) },
    { at: 11400, still: I.qr, step: 2, cam: CAM.qr, close: CL.qr, cursor: at(T("qr", "row")) },
    { at: 12800, still: I.qr, step: 2, cursor: at(T("qr", "row"), true) },
    { at: 14500, still: I.qr, step: 2, cursor: dot(900, 748), closeCursor: dot(380, 760) },
    { at: 17000, still: I.qr, step: 2, cursor: nav(NAV.partners), cam: NAV_DESK, close: CL.nav },
    { at: 18000, still: I.qr, step: 2, cursor: nav(NAV.partners, true) },
    { at: 18900, still: I.partners, step: 3, cam: CAM.partners, close: CL.partners, cursor: at(T("partners", "course")) },
    { at: 20400, still: I.partners, step: 3, cursor: at(T("partners", "course"), true) },
    { at: 21300, still: I.partner, step: 3, cam: CAM.partner, close: CL.partner, cursor: at(T("partner", "scans")), closeCursor: [dot(1350, 565), dot(1350, 565), dot(660, 242)] },
    { at: 24000, still: I.partner, step: 3, cursor: nav(NAV.orders), cam: NAV_DESK, close: CL.nav },
    { at: 25000, still: I.partner, step: 3, cursor: nav(NAV.orders, true) },
    { at: 25900, still: I.orders, step: 4, cam: CAM.orders, close: CL.orders, cursor: dot(340, 586), closeCursor: dot(760, 170) },
    { at: 28000, still: I.orders, step: 4, cursor: at(T("orders", "owed")), closeCursor: dot(760, 231) },
    { at: 30000, still: I.orders, step: 4, cursor: nav(NAV.commissions), cam: NAV_DESK, close: CL.nav },
    { at: 31000, still: I.orders, step: 4, cursor: nav(NAV.commissions, true) },
    { at: 31900, still: I.commissions, step: 5, cam: CAM.commissions, close: CL.pay, cursor: at(T("commissions", "pay")) },
    { at: 33800, still: I.commissions, step: 5, cursor: at(T("commissions", "pay"), true) },
    { at: 35200, still: I.commissions, step: 5, close: CL.paid, cursor: at(T("commissions", "check"), true), closeCursor: [CHECK, CHECK, CHECK, dot(1116, 284, true)] },
  ],
  totalMs: 38500,
  manifest: ORDER.map((id) => S[id].desk.src.replace(/\.webp$/, ".words.json")),
  deskAspect: { w: 1440, h: 900 },
  feedRow: { still: I.feed, desk: T("feed", "row")! },
  solids: {
    partners: [R(273, 302, 288, 40), R(573, 302, 160, 40), R(745, 302, 144, 40), R(901, 302, 176, 40)],
    partner: [
      ...[222, 301, 381, 460, 540, 619, 699].flatMap((y) => [R(273, y, 310, 40), R(599, y, 310, 40)]),
      R(273, 778, 310, 40),
      R(273, 857, 636, 43),
    ],
    commissions: [R(273, 190, 288, 40)],
  },
  phoneUsesDesk: true,
};
