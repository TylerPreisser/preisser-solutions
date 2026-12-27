import { useCallback, useEffect, useRef, useState, type ReactElement } from "react";

/**
 * MarCommand Live Stage (CAP-011 / DEC-046).
 *
 * Dynamically lazy-loaded ONLY when Card 5 ("AI and Search Engine Visibility.")
 * is approached or opened. Imports GSAP core (`import("gsap")`) ONLY on the
 * animated path and never on initial `/` load, reduced motion, or Save-Data.
 *
 * Markup ships in its finished end state so reduced-motion, Save-Data, and
 * JS-failed visitors always see a clean, complete diagram with zero overlap.
 */

type Variant = "wide" | "narrow";

interface DialGeom {
  readonly cy: number;
  readonly r: number;
  readonly arcR: number;
  readonly needleLen: number;
  readonly labelFont: number;
  readonly valueFont: number;
}
interface TileGeom {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
}
interface PillGeom {
  readonly x: number;
  readonly w: number;
  readonly h: number;
  readonly font: number;
}
interface StageGeom {
  readonly w: number;
  readonly h: number;
  readonly pad: { readonly x: number; readonly y: number; readonly r: number };
  readonly cardSize: number;
  readonly cardRadius: number;
  readonly logoPx: number;
  readonly capFont: number;
  readonly dial: DialGeom;
  readonly tile: TileGeom;
  readonly pill: PillGeom;
}
interface Channel {
  readonly id: string;
  readonly name: string;
  readonly x: number;
  readonly y: number;
}
interface Dial {
  readonly id: string;
  readonly x: number;
  readonly label: string;
  readonly value: string;
  readonly v: number;
}
interface Waypoint {
  readonly x: string;
  readonly y: string;
}

const WIDE: StageGeom = {
  w: 1200,
  h: 680,
  pad: { x: 600, y: 340, r: 52 },
  cardSize: 112,
  cardRadius: 22,
  logoPx: 54,
  capFont: 14,
  dial: { cy: 430, r: 46, arcR: 36, needleLen: 30, labelFont: 15, valueFont: 17 },
  tile: { x: 100, y: 350, w: 200, h: 195 },
  pill: { x: 120, w: 160, h: 30, font: 15 },
};

const NARROW: StageGeom = {
  w: 390,
  h: 620,
  pad: { x: 195, y: 310, r: 42 },
  cardSize: 84,
  cardRadius: 16,
  logoPx: 38,
  capFont: 15,
  dial: { cy: 300, r: 36, arcR: 27, needleLen: 22, labelFont: 16, valueFont: 19 },
  tile: { x: 40, y: 400, w: 274, h: 157 },
  pill: { x: 58, w: 238, h: 30, font: 17 },
};

const NARROW_TRANSFORM = "translate(386.129 0) scale(1.0967742)";

const CARDS_WIDE: readonly Channel[] = [
  { id: "facebook", name: "Facebook", x: 180, y: 120 },
  { id: "instagram", name: "Instagram", x: 600, y: 120 },
  { id: "google_ads", name: "Google Ads", x: 1020, y: 120 },
  { id: "tiktok", name: "TikTok", x: 180, y: 560 },
  { id: "direct_mail", name: "Direct mail", x: 600, y: 560 },
  { id: "google_lsa", name: "Local Services", x: 1020, y: 560 },
];

const CARDS_NARROW: readonly Channel[] = [
  { id: "facebook", name: "Facebook", x: 95, y: 90 },
  { id: "instagram", name: "Instagram", x: 295, y: 90 },
  { id: "google_ads", name: "Google Ads", x: 95, y: 310 },
  { id: "tiktok", name: "TikTok", x: 295, y: 310 },
  { id: "direct_mail", name: "Direct mail", x: 95, y: 530 },
  { id: "google_lsa", name: "Local Services", x: 295, y: 530 },
];

const SPOKES_WIDE: Readonly<Record<string, string>> = {
  facebook: "M548,340 H180 V176",
  instagram: "M600,288 V176",
  google_ads: "M652,340 H800 V220 H964 V176",
  tiktok: "M548,340 H180 V504",
  direct_mail: "M600,392 V504",
  google_lsa: "M652,340 H1020 V504",
};

const SPOKES_NARROW: Readonly<Record<string, string>> = {
  facebook: "M153,310 V90 H137",
  instagram: "M237,310 V90 H253",
  google_ads: "M195,310 H137",
  tiktok: "M237,310 H253",
  direct_mail: "M153,310 V530 H137",
  google_lsa: "M237,310 V530 H253",
};

const BUS_WIDE = "M964,176 V220 H900 V270 H375 V470 H300";
const RISERS_WIDE = [
  "M375,442 H435",
  "M570,270 V442 H615",
  "M750,270 V442 H795",
  "M890,270 V442 H975",
] as const;

const BUS_NARROW = "M195,112 H110 V240 H356";
const RISERS_NARROW = [
  "M110,240 H42 V310 H69",
  "M151,240 V310 H164",
  "M245,240 V310 H258",
  "M356,240 V470 H314",
] as const;
const HUB_LINK_NARROW = "M195,268 V240";

const DIALS_WIDE: readonly Dial[] = [
  { id: "budget", x: 480, label: "Daily budget", value: "$2,850", v: 0.63 },
  { id: "demographic", x: 660, label: "Demographic", value: "Age 45+", v: 0.62 },
  { id: "radius", x: 840, label: "Radius", value: "25 mi", v: 0.38 },
  { id: "schedule", x: 1020, label: "Ad schedule", value: "6am-9pm", v: 0.62 },
];

const DIALS_NARROW: readonly Dial[] = [
  { id: "budget", x: 104, label: "Budget", value: "$2,850", v: 0.63 },
  { id: "demographic", x: 198, label: "Demographic", value: "Age 45+", v: 0.62 },
  { id: "radius", x: 292, label: "Radius", value: "40 mi", v: 0.58 },
];

const GAUGE_SWEEP = 270;
const GAUGE_START = 135;
const arcDash = (v: number) => ((v * GAUGE_SWEEP) / 360) * 100;
const needleAngle = (v: number) => GAUGE_START + v * GAUGE_SWEEP;

const PILLS = [
  { id: "kw-1", text: "hvac repair" },
  { id: "kw-2", text: "furnace tune-up" },
] as const;

const ELARA_MARKS = {
  wide: {
    pad: { x: "50%", y: "50%" },
  },
  narrow: {
    pad: { x: "50%", y: "50%" },
  },
} as const;

const W_PAD: Waypoint = { x: "50%", y: "50%" };
const W_RAILH: Waypoint = { x: "66.6667%", y: "50%" };
const W_RAILV: Waypoint = { x: "66.6667%", y: "32.3529%" };
const W_TAP: Waypoint = { x: "77.6667%", y: "32.3529%" };
const W_BUSTOP: Waypoint = { x: "75%", y: "32.3529%" };
const W_TRUNKR: Waypoint = { x: "75%", y: "39.7059%" };
const W_TRUNKL: Waypoint = { x: "31.25%", y: "39.7059%" };
const W_DROP: Waypoint = { x: "31.25%", y: "65%" };
const W_DIAL: Waypoint = { x: "33.75%", y: "65%" };
const W_TILEL: Waypoint = { x: "31.25%", y: "69.1176%" };
const W_KEYS: Waypoint = { x: "28.125%", y: "69.1176%" };

const N_PAD: Waypoint = { x: "50%", y: "50%" };
const N_TAP: Waypoint = { x: "41.0256%", y: "50%" };
const N_LINKTOP: Waypoint = { x: "50%", y: "38.7097%" };
const N_TRUNKL: Waypoint = { x: "10.7692%", y: "38.7097%" };
const N_DROP: Waypoint = { x: "10.7692%", y: "50%" };
const N_DIAL: Waypoint = { x: "13.3333%", y: "50%" };
const N_TRUNKR: Waypoint = { x: "91.2821%", y: "38.7097%" };
const N_TILER: Waypoint = { x: "91.2821%", y: "75.8065%" };
const N_KEYS: Waypoint = { x: "88.7179%", y: "75.8065%" };
const N_BUSL: Waypoint = { x: "28.2051%", y: "38.7097%" };
const N_CARDL: Waypoint = { x: "28.2051%", y: "18.0645%" };
const N_CLOSE: Waypoint = { x: "35.8974%", y: "18.0645%" };
const N_TAPTT: Waypoint = { x: "58.9744%", y: "50%" };
const N_RISER2: Waypoint = { x: "62.8205%", y: "38.7097%" };
const N_DIALRAD: Waypoint = { x: "62.8205%", y: "50%" };

const ROUTES = {
  wide: {
    walk1: [W_PAD, W_RAILH, W_RAILV, W_TAP],
    walk2: [W_TAP, W_BUSTOP, W_TRUNKR, W_TRUNKL, W_DROP, W_DIAL],
    walk3: [W_DIAL, W_DROP, W_TILEL, W_KEYS],
    walk4: [W_KEYS, W_TILEL, W_TRUNKL, W_TRUNKR, W_BUSTOP, W_TAP],
    walk5: [W_TAP, W_RAILV, W_RAILH, W_PAD],
  },
  narrow: {
    walk1: [N_PAD, N_TAP],
    walk2: [N_CARDL, N_BUSL, N_TRUNKL, N_DROP, N_DIAL],
    walk3: [N_DIAL, N_DROP, N_TRUNKL, N_TRUNKR, N_TILER, N_KEYS],
    walk4: [N_KEYS, N_TILER, N_TRUNKR, N_BUSL, N_CARDL, N_CLOSE],
    walk5: [N_CLOSE, N_CARDL, N_BUSL, N_LINKTOP, N_PAD],
    walk6: [N_PAD, N_TAPTT],
    walk7: [N_CARDL, N_BUSL, N_RISER2, N_DIALRAD],
    walk8: [N_DIALRAD, N_RISER2, N_LINKTOP, N_PAD],
  },
} as const;

const FRAME = {
  idle: 0,
  reach: 1,
  gripA: 2,
  gripB: 3,
  walk: [4, 5, 6, 7],
} as const;

const BUDGET = { from: 2400, to: 2850, vFrom: 0.42, vTo: 0.63 } as const;
const RADIUS = { from: 25, to: 40, vFrom: 0.38, vTo: 0.58 } as const;

const BEATS = {
  wide: {
    walk1: 1.6,
    tap: 0.35,
    light: 0.15,
    room: 0.9,
    walk2: 1.4,
    grip: 1.8,
    walk3: 1.3,
    face: 0.5,
    pocket: 0.6,
    walk4: 1.6,
    fold: 1.0,
    walk5: 1.5,
    rest: 1.4,
    cardMove: 0.5,
  },
  narrow: {
    walk1: 1.2,
    tap: 0.35,
    light: 0.15,
    room: 0.7,
    walk2: 1.0,
    grip: 1.4,
    walk3: 0.9,
    face: 0.4,
    pocket: 0.6,
    walk4: 1.1,
    fold: 0.9,
    walk5: 1.1,
    rest: 1.0,
    cardMove: 1.0,
    walk6: 1.2,
    walk7: 1.0,
    grip2: 1.3,
    walk8: 1.0,
  },
} as const;

const NARROW_ROOM_RIDE_FRACTION = 0.6;
const money = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;

function ChannelLogo({ id }: { id: string }): ReactElement | null {
  switch (id) {
    case "facebook":
      return (
        <>
          <circle cx="12" cy="12" r="12" fill="#1877F2" />
          <path
            fill="#fff"
            d="M13.4 23.9V14.6h3l.5-3.3h-3.5V9.3c0-1 .5-1.7 1.8-1.7H17V4.6c-.3 0-1.4-.2-2.7-.2-2.7 0-4.4 1.7-4.4 4.6v2.3H7v3.3h2.9v9.3z"
          />
        </>
      );
    case "instagram":
      return (
        <g fill="none" stroke="#E1306C" strokeWidth="2">
          <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
          <circle cx="12" cy="12" r="4.4" />
          <circle cx="17.5" cy="6.5" r="1.3" fill="#E1306C" stroke="none" />
        </g>
      );
    case "google_ads":
      return (
        <>
          <path d="M6 17.2 12 6.8" stroke="#FBBC04" strokeWidth="6" strokeLinecap="round" />
          <path d="M12 6.8 18 17.2" stroke="#4285F4" strokeWidth="6" strokeLinecap="round" />
          <circle cx="6" cy="17.2" r="3" fill="#34A853" />
        </>
      );
    case "tiktok":
      return (
        <path
          className="mc-logo--tiktok"
          d="M13 2h3.4a5.8 5.8 0 0 0 5.8 5.8v3.3a9 9 0 0 1-5.2-1.7v6.6a6.3 6.3 0 1 1-6.3-6.3c.35 0 .7.03 1.03.09v3.4a2.9 2.9 0 1 0 2.07 2.78z"
          fill="#000"
        />
      );
    case "direct_mail":
      return (
        <g className="mc-logo--mail" fill="none" stroke="#28303A" strokeWidth="2" strokeLinejoin="round">
          <rect x="2.5" y="6.5" width="19" height="11" rx="1.5" />
          <path d="M3.2 7.4 12 13.4l8.8-6" />
        </g>
      );
    case "google_lsa":
      return (
        <>
          <path
            d="M12 2l8.5 3.2v6.3c0 5.3-3.6 9.1-8.5 10.5C7.1 20.6 3.5 16.8 3.5 11.5V5.2z"
            fill="#34A853"
          />
          <path
            d="M7.8 12.2l3 3 5.4-5.6"
            fill="none"
            stroke="#fff"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      );
    default:
      return null;
  }
}

function ChannelCard({
  channel,
  size,
  radius,
  logoPx,
  capFont,
  lit,
  variant,
}: {
  channel: Channel;
  size: number;
  radius: number;
  logoPx: number;
  capFont: number;
  lit: boolean;
  variant: Variant;
}): ReactElement {
  const half = size / 2;
  const logoScale = logoPx / 24;
  return (
    <g
      className={`mc-card${lit ? " mc-card--lit" : ""}`}
      data-mc-card={`${variant}-${channel.id}`}
      style={lit ? undefined : { opacity: 0 }}
    >
      <rect
        className="mc-card__face"
        x={channel.x - half}
        y={channel.y - half}
        width={size}
        height={size}
        rx={radius}
      />
      <g
        transform={`translate(${channel.x - logoPx / 2} ${channel.y - logoPx / 2}) scale(${logoScale})`}
      >
        <ChannelLogo id={channel.id} />
      </g>
      <text
        className="mc-card__cap"
        x={channel.x}
        y={channel.y + half + capFont + 6}
        fontSize={capFont}
      >
        {channel.name}
      </text>
    </g>
  );
}

function DialGroup({
  labelAbove = false,
  dial,
  geom,
  variant,
}: {
  dial: Dial;
  geom: DialGeom;
  labelAbove?: boolean;
  variant: Variant;
}): ReactElement {
  const { cy, r, arcR, needleLen, labelFont, valueFont } = geom;
  return (
    <g className="mc-dial" data-mc-dial={`${variant}-${dial.id}`}>
      <circle className="mc-dial__body" cx={dial.x} cy={cy} r={r} />
      <circle
        className="mc-dial__arc"
        data-mc-arc={`${variant}-${dial.id}`}
        cx={dial.x}
        cy={cy}
        r={arcR}
        pathLength={100}
        style={{ ["--mc-arc" as string]: arcDash(dial.v) }}
        transform={`rotate(135 ${dial.x} ${cy})`}
      />
      <line
        className="mc-dial__needle"
        data-mc-needle={`${variant}-${dial.id}`}
        x1={dial.x}
        y1={cy}
        x2={dial.x + needleLen}
        y2={cy}
        transform={`rotate(${needleAngle(dial.v)} ${dial.x} ${cy})`}
      />
      <text
        className="mc-dial__label"
        x={dial.x}
        y={labelAbove ? cy - r - labelFont - valueFont - 16 : cy + r + labelFont + 8}
        fontSize={labelFont}
      >
        {dial.label}
      </text>
      <text
        className="mc-dial__value"
        data-mc-value={`${variant}-${dial.id}`}
        x={dial.x}
        y={labelAbove ? cy - r - valueFont - 8 : cy + r + labelFont + valueFont + 14}
        fontSize={valueFont}
      >
        {dial.value}
      </text>
    </g>
  );
}

function KeywordTile({
  tile,
  pill,
  variant,
}: {
  tile: TileGeom;
  pill: PillGeom;
  variant: Variant;
}): ReactElement {
  const titleFont = variant === "wide" ? 14 : 16;
  const rowGap = pill.h + 10;
  const row0 = tile.y + titleFont + 18;
  return (
    <g className="mc-tile" data-mc-tile={variant}>
      <rect className="mc-tile__box" x={tile.x} y={tile.y} width={tile.w} height={tile.h} rx={12} />
      <text className="mc-tile__title" x={pill.x} y={tile.y + titleFont + 8} fontSize={titleFont}>
        KEYWORDS
      </text>

      {PILLS.map((p, i) => (
        <g className="mc-pill" key={p.id} data-mc-pill={`${variant}-${p.id}`}>
          <rect
            className="mc-pill__box"
            x={pill.x}
            y={row0 + i * rowGap}
            width={pill.w}
            height={pill.h}
            rx={pill.h / 2}
          />
          <text
            className="mc-pill__text"
            x={pill.x + 14}
            y={row0 + i * rowGap + pill.h / 2 + pill.font * 0.35}
            fontSize={pill.font}
          >
            {p.text}
          </text>
        </g>
      ))}

      <g className="mc-pill" data-mc-pill={`${variant}-kw-old`} style={{ opacity: 0 }}>
        <rect
          className="mc-pill__box"
          x={pill.x}
          y={row0 + 2 * rowGap}
          width={pill.w}
          height={pill.h}
          rx={pill.h / 2}
        />
        <text
          className="mc-pill__text"
          x={pill.x + 14}
          y={row0 + 2 * rowGap + pill.h / 2 + pill.font * 0.35}
          fontSize={pill.font}
        >
          duct cleaning
        </text>
      </g>

      <g className="mc-pill mc-pill--new" data-mc-pill={`${variant}-kw-new`}>
        <rect
          className="mc-pill__box"
          x={pill.x}
          y={row0 + 2 * rowGap}
          width={pill.w}
          height={pill.h}
          rx={pill.h / 2}
        />
        <text
          className="mc-pill__text"
          x={pill.x + 14}
          y={row0 + 2 * rowGap + pill.h / 2 + pill.font * 0.35}
          fontSize={pill.font}
        >
          heat pump
        </text>
      </g>
    </g>
  );
}

function MarCommandLiveStage(): ReactElement {
  return (
    <svg
      className="mc-stage__svg"
      viewBox="0 0 1200 680"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      role="presentation"
      focusable="false"
    >
      {/* WIDE */}
      <g className="mc-stage__wide">
        {CARDS_WIDE.map((c) => (
          <path
            key={`sw-${c.id}`}
            className="mc-rail"
            data-mc-spoke={`wide-${c.id}`}
            d={SPOKES_WIDE[c.id]}
            style={{ opacity: 0 }}
          />
        ))}
        <path
          className="mc-rail mc-rail--live"
          data-mc-liverail="wide"
          d={SPOKES_WIDE.google_ads}
          pathLength={100}
          strokeDasharray={100}
          strokeDashoffset={0}
          style={{ opacity: 0 }}
        />
        <g className="mc-pad" data-mc-pad="wide" style={{ opacity: 0 }}>
          <circle className="mc-pad__fill" cx={WIDE.pad.x} cy={WIDE.pad.y} r={WIDE.pad.r} />
          <circle className="mc-pad__ring" cx={WIDE.pad.x} cy={WIDE.pad.y} r={WIDE.pad.r} />
        </g>
        <g data-mc-room="wide">
          <path
            className="mc-wire"
            data-mc-wire="wide-bus"
            d={BUS_WIDE}
            pathLength={100}
            strokeDasharray={100}
            strokeDashoffset={0}
          />
          {RISERS_WIDE.map((d, i) => (
            <path
              key={`rw-${i}`}
              className="mc-wire"
              data-mc-wire={`wide-riser-${i}`}
              d={d}
              pathLength={100}
              strokeDasharray={100}
              strokeDashoffset={0}
            />
          ))}
        </g>
        {CARDS_WIDE.map((c) => (
          <ChannelCard
            key={`cw-${c.id}`}
            channel={c}
            size={WIDE.cardSize}
            radius={WIDE.cardRadius}
            logoPx={WIDE.logoPx}
            capFont={WIDE.capFont}
            lit={c.id === "google_ads"}
            variant="wide"
          />
        ))}
        <KeywordTile tile={WIDE.tile} pill={WIDE.pill} variant="wide" />
        {DIALS_WIDE.map((d) => (
          <DialGroup key={`dw-${d.id}`} dial={d} geom={WIDE.dial} variant="wide" />
        ))}
      </g>

      {/* NARROW */}
      <g className="mc-stage__narrow" transform={NARROW_TRANSFORM}>
        {CARDS_NARROW.map((c) => (
          <path
            key={`sn-${c.id}`}
            className="mc-rail mc-hub-off"
            data-mc-spoke={`narrow-${c.id}`}
            d={SPOKES_NARROW[c.id]}
          />
        ))}
        <path className="mc-rail mc-hub-off" data-mc-hublink="narrow" d={HUB_LINK_NARROW} />
        <path
          className="mc-rail mc-rail--live mc-hub-off"
          data-mc-liverail="narrow"
          d={SPOKES_NARROW.google_ads}
          pathLength={100}
          strokeDasharray={100}
          strokeDashoffset={0}
        />
        <path
          className="mc-rail mc-rail--live mc-hub-off"
          data-mc-liverail2="narrow"
          d={SPOKES_NARROW.tiktok}
          pathLength={100}
          strokeDasharray={100}
          strokeDashoffset={0}
        />
        <g className="mc-pad mc-hub-off" data-mc-pad="narrow">
          <circle className="mc-pad__fill" cx={NARROW.pad.x} cy={NARROW.pad.y} r={NARROW.pad.r} />
          <circle className="mc-pad__ring" cx={NARROW.pad.x} cy={NARROW.pad.y} r={NARROW.pad.r} />
        </g>
        <g data-mc-room="narrow">
          <path
            className="mc-wire"
            data-mc-wire="narrow-bus"
            d={BUS_NARROW}
            pathLength={100}
            strokeDasharray={100}
            strokeDashoffset={0}
          />
          {RISERS_NARROW.map((d, i) => (
            <path
              key={`rn-${i}`}
              className="mc-wire"
              data-mc-wire={`narrow-riser-${i}`}
              d={d}
              pathLength={100}
              strokeDasharray={100}
              strokeDashoffset={0}
            />
          ))}
        </g>
        {CARDS_NARROW.map((c) => {
          const lit = c.id === "google_ads";
          const moved = lit ? { x: 195, y: 70 } : c;
          return (
            <ChannelCard
              key={`cn-${c.id}`}
              channel={{ ...c, x: moved.x, y: moved.y }}
              size={NARROW.cardSize}
              radius={NARROW.cardRadius}
              logoPx={NARROW.logoPx}
              capFont={NARROW.capFont}
              lit={lit}
              variant="narrow"
            />
          );
        })}
        <KeywordTile tile={NARROW.tile} pill={NARROW.pill} variant="narrow" />
        {DIALS_NARROW.map((d) => (
          <DialGroup key={`dn-${d.id}`} dial={d} geom={NARROW.dial} variant="narrow" />
        ))}
      </g>
    </svg>
  );
}

export function MarCommandStage(): ReactElement {
  const rootRef = useRef<HTMLDivElement>(null);
  const [motion, setMotion] = useState(false);
  const [paused, setPaused] = useState(false);
  const [pending, setPending] = useState(() => {
    if (typeof window === "undefined") return false;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    const c = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    return !c?.saveData;
  });

  const toggleRef = useRef<(() => void) | null>(null);
  const onToggle = useCallback(() => {
    toggleRef.current?.();
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) return;

    let cancelled = false;
    let cleanup: (() => void) | null = null;

    import("gsap")
      .then((mod) => {
        const gsap = mod.gsap ?? mod.default;
        if (cancelled || !rootRef.current) return;
        const el = rootRef.current;

        const q = <T extends Element>(sel: string) => el.querySelector<T>(sel);
        const qa = <T extends Element>(sel: string) => Array.from(el.querySelectorAll<T>(sel));

        const anchor = q<HTMLElement>(".mc-elara-anchor");
        const sprite = q<HTMLElement>(".mc-elara");
        if (!anchor || !sprite) {
          setPending(false);
          return;
        }

        const setFrame = (n: number) => sprite.style.setProperty("--mc-frame", String(n));
        const setFlip = (n: number) => sprite.style.setProperty("--mc-flip", String(n));
        const num = (v: string) => parseFloat(v);

        const walk = (
          tl: gsap.core.Timeline,
          route: readonly Waypoint[],
          dur: number,
          at: number,
          aspect: number
        ) => {
          const legs: number[] = [];
          for (let i = 1; i < route.length; i += 1) {
            const dx = (num(route[i].x) - num(route[i - 1].x)) * aspect;
            const dy = num(route[i].y) - num(route[i - 1].y);
            legs.push(Math.abs(dx) + Math.abs(dy));
          }
          const total = legs.reduce((a, b) => a + b, 0) || 1;

          let cursor = at;
          for (let i = 1; i < route.length; i += 1) {
            const legDur = (legs[i - 1] / total) * dur;
            if (legDur > 0) {
              tl.to(
                anchor,
                {
                  "--mc-x": route[i].x,
                  "--mc-y": route[i].y,
                  duration: legDur,
                  ease:
                    route.length === 2
                      ? "power1.inOut"
                      : i === 1
                        ? "power1.in"
                        : i === route.length - 1
                          ? "power1.out"
                          : "none",
                },
                cursor
              );
            }
            cursor += legDur;
          }

          tl.set(sprite, { "--mc-bob": "0px" }, at);
          const steps = Math.max(1, Math.round(dur / 0.11));
          const step = dur / steps;
          for (let i = 0; i < steps; i += 1) {
            const f = FRAME.walk[i % FRAME.walk.length];
            tl.call(() => setFrame(f), undefined, at + i * step);
          }
          tl.call(() => setFrame(FRAME.idle), undefined, at + dur);
        };

        const build = (variant: Variant) => {
          const B = BEATS[variant];
          const M = ELARA_MARKS[variant];
          const R = ROUTES[variant];
          const aspect = variant === "wide" ? 1200 / 680 : 390 / 620;

          const liveRail = q<SVGPathElement>(`[data-mc-liverail="${variant}"]`);
          const wires = qa<SVGPathElement>(`[data-mc-wire^="${variant}-"]`);
          const cards = qa<SVGGElement>(`[data-mc-card^="${variant}-"]`);
          const litCard = q<SVGGElement>(`[data-mc-card="${variant}-google_ads"]`);
          const pad = q<SVGGElement>(`[data-mc-pad="${variant}"]`);
          const spokes = qa<SVGPathElement>(`[data-mc-spoke^="${variant}-"]`);
          const hubLink = q<SVGPathElement>(`[data-mc-hublink="${variant}"]`);
          const liveSpoke = q<SVGPathElement>(`[data-mc-spoke="${variant}-google_ads"]`);

          const hubFurniture = [
            ...cards.filter((c) => c !== litCard),
            ...spokes.filter((sp) => sp !== liveSpoke),
          ];
          const hubPath = [
            ...(liveSpoke ? [liveSpoke] : []),
            ...(liveRail ? [liveRail] : []),
            ...(pad ? [pad] : []),
            ...(hubLink ? [hubLink] : []),
          ];
          const hubLayer = [...hubFurniture, ...hubPath];

          const litCard2 = q<SVGGElement>(`[data-mc-card="${variant}-tiktok"]`);
          const liveRail2 = q<SVGPathElement>(`[data-mc-liverail2="${variant}"]`);
          const liveSpoke2 = q<SVGPathElement>(`[data-mc-spoke="${variant}-tiktok"]`);

          const hubFurniture2 = [
            ...cards.filter((c) => c !== litCard2),
            ...spokes.filter((sp) => sp !== liveSpoke2),
          ];
          const hubPath2 = [
            ...(liveSpoke2 ? [liveSpoke2] : []),
            ...(liveRail2 ? [liveRail2] : []),
            ...(pad ? [pad] : []),
            ...(hubLink ? [hubLink] : []),
          ];

          const dials = qa<SVGGElement>(`[data-mc-dial^="${variant}-"]`);
          const tile = q<SVGGElement>(`[data-mc-tile="${variant}"]`);
          const arc = q<SVGCircleElement>(`[data-mc-arc="${variant}-budget"]`);
          const needle = q<SVGLineElement>(`[data-mc-needle="${variant}-budget"]`);
          const readout = q<SVGTextElement>(`[data-mc-value="${variant}-budget"]`);
          const arcRad = q<SVGCircleElement>(`[data-mc-arc="${variant}-radius"]`);
          const needleRad = q<SVGLineElement>(`[data-mc-needle="${variant}-radius"]`);
          const readoutRad = q<SVGTextElement>(`[data-mc-value="${variant}-radius"]`);
          const pillOld = q<SVGGElement>(`[data-mc-pill="${variant}-kw-old"]`);
          const pillNew = q<SVGGElement>(`[data-mc-pill="${variant}-kw-new"]`);

          const controls = tile ? [tile, ...dials] : dials;

          const tl = gsap.timeline({
            repeat: -1,
            repeatDelay: 0.8,
            paused: true,
          });

          // t = 0: wind back from static finished end state to start state
          tl.set(anchor, { "--mc-x": M.pad.x, "--mc-y": M.pad.y }, 0);
          tl.set(sprite, { "--mc-flip": 1, "--mc-bob": "0px" }, 0);
          tl.call(() => setFrame(FRAME.idle), undefined, 0);
          tl.set(liveRail, { strokeDashoffset: 100 }, 0);
          tl.set(wires, { strokeDashoffset: 100 }, 0);
          tl.set(controls, { opacity: 0, scale: 0.92, transformOrigin: "center" }, 0);
          tl.set(hubLayer, { opacity: 1 }, 0);
          tl.set(arc, { "--mc-arc": arcDash(BUDGET.vFrom) }, 0);
          tl.set(pillOld, { opacity: 1, scale: 1 }, 0);
          tl.set(pillNew, { opacity: 0 }, 0);

          tl.set(liveRail2, { strokeDashoffset: 100, opacity: 1 }, 0);
          tl.set(litCard2, { x: 0, y: 0 }, 0);
          tl.call(() => litCard2?.classList.remove("mc-card--lit"), undefined, 0);
          tl.set(arcRad, { "--mc-arc": arcDash(RADIUS.vFrom) }, 0);
          if (needleRad) {
            const nx0 = needleRad.getAttribute("x1");
            const ny0 = needleRad.getAttribute("y1");
            tl.call(
              () =>
                needleRad.setAttribute(
                  "transform",
                  `rotate(${needleAngle(RADIUS.vFrom)} ${nx0} ${ny0})`
                ),
              undefined,
              0
            );
          }
          if (readoutRad) {
            tl.call(() => {
              readoutRad.textContent = `${RADIUS.from} mi`;
            }, undefined, 0);
          }
          tl.call(
            () => {
              litCard?.classList.remove("mc-card--lit");
              if (needle) {
                needle.setAttribute(
                  "transform",
                  `rotate(${needleAngle(BUDGET.vFrom)} ${needle.getAttribute("x1")} ${needle.getAttribute("y1")})`
                );
              }
              if (readout) readout.textContent = money(BUDGET.from);
            },
            undefined,
            0
          );
          if (variant === "narrow") {
            tl.set(litCard, { x: -100, y: 240 }, 0);
          } else {
            tl.set(litCard, { x: 0, y: 0 }, 0);
          }

          let t = 0;

          // 1. Walk pad -> Google Ads card
          walk(tl, R.walk1, B.walk1, t, aspect);
          tl.to(liveRail, { strokeDashoffset: 0, duration: B.walk1, ease: "power1.inOut" }, t);
          if (variant === "narrow") tl.call(() => setFlip(-1), undefined, t);
          t += B.walk1;

          // 2. Tap
          tl.call(() => setFrame(FRAME.reach), undefined, t);
          t += B.tap;

          // 3. Light & coupled ride
          tl.call(() => litCard?.classList.add("mc-card--lit"), undefined, t);
          const tLight = t;
          tl.to(hubLayer, { opacity: 0, duration: B.light, ease: "none" }, tLight);

          if (variant === "narrow") {
            const RIDE_FROM_X = 41.0256;
            const RIDE_TO_X = 28.2051;
            const RIDE_FROM_Y = 50;
            const RIDE_TO_Y = 18.0645;

            const climb = { v: 0 };
            tl.to(
              climb,
              {
                v: 1,
                duration: B.cardMove * 0.55,
                ease: "power2.in",
                onUpdate: () => {
                  const p = climb.v;
                  gsap.set(litCard, { y: 240 * (1 - p) });
                  gsap.set(anchor, {
                    "--mc-y": `${RIDE_FROM_Y - (RIDE_FROM_Y - RIDE_TO_Y) * p}%`,
                  });
                },
              },
              t
            );

            const stepOff = { v: 0 };
            tl.call(() => setFrame(FRAME.idle), undefined, t + B.cardMove * 0.45);
            tl.to(
              stepOff,
              {
                v: 1,
                duration: B.cardMove * 0.55,
                ease: "power2.out",
                onUpdate: () => {
                  const p = stepOff.v;
                  gsap.set(litCard, { x: -100 * (1 - p) });
                  gsap.set(anchor, {
                    "--mc-x": `${RIDE_FROM_X - (RIDE_FROM_X - RIDE_TO_X) * p}%`,
                  });
                },
              },
              t + B.cardMove * 0.45
            );
            tl.to(
              sprite,
              {
                "--mc-bob": "-3px",
                duration: 0.17,
                repeat: Math.max(1, Math.round((B.cardMove * 0.55) / 0.17) - 1),
                yoyo: true,
                ease: "steps(1)",
              },
              t + B.cardMove * 0.45
            );
            tl.set(sprite, { "--mc-bob": "0px" }, t + B.cardMove);
            t += B.cardMove;
          } else if (B.cardMove > 0) {
            const TAP = R.walk1[R.walk1.length - 1];
            const tapY = num(TAP.y);
            const LIFT = 26;
            const liftPct = (LIFT / 680) * 100;
            const ride = { v: 0 };
            tl.to(
              ride,
              {
                v: 1,
                duration: B.cardMove,
                ease: "power2.out",
                onUpdate: () => {
                  gsap.set(litCard, { y: -LIFT * ride.v });
                  gsap.set(anchor, { "--mc-y": `${tapY - liftPct * ride.v}%` });
                },
              },
              t
            );
            t += B.cardMove;
            tl.to(anchor, { "--mc-y": TAP.y, duration: B.cardMove * 0.6, ease: "power1.inOut" }, t);
            t += B.cardMove * 0.6;
          }

          // 4. Room draws outward from card
          const tRoom =
            variant === "wide" ? tLight : tLight + B.cardMove * NARROW_ROOM_RIDE_FRACTION;
          tl.to(wires, { strokeDashoffset: 0, duration: B.room, ease: "power3.out" }, tRoom);
          tl.to(
            controls,
            { opacity: 1, scale: 1, duration: B.room, stagger: 0.06, ease: "power3.out" },
            tRoom
          );
          t =
            variant === "wide"
              ? tLight + Math.max(B.room, B.cardMove * 1.6)
              : tLight +
                Math.max(B.cardMove * NARROW_ROOM_RIDE_FRACTION + B.room, B.cardMove);

          // 5. Walk to Daily budget dial
          tl.call(() => {
            setFrame(FRAME.idle);
            setFlip(-1);
          }, undefined, t);
          tl.call(() => setFlip(1), undefined, t + B.walk2 * 0.95);
          walk(tl, R.walk2, B.walk2, t, aspect);
          t += B.walk2;

          // 6. Grip and turn budget dial
          const gripSteps = Math.floor(B.grip / 0.16);
          for (let i = 0; i < gripSteps; i += 1) {
            const f = i % 2 === 0 ? FRAME.gripA : FRAME.gripB;
            tl.call(() => setFrame(f), undefined, t + i * 0.16);
          }
          tl.to(arc, { "--mc-arc": arcDash(BUDGET.vTo), duration: B.grip, ease: "power2.inOut" }, t);
          if (needle) {
            const nx = needle.getAttribute("x1");
            const ny = needle.getAttribute("y1");
            const spin = { a: needleAngle(BUDGET.vFrom) };
            tl.to(
              spin,
              {
                a: needleAngle(BUDGET.vTo),
                duration: B.grip,
                ease: "power2.inOut",
                onUpdate: () => {
                  needle.setAttribute("transform", `rotate(${spin.a} ${nx} ${ny})`);
                },
              },
              t
            );
          }
          if (readout) {
            const counter = { v: BUDGET.from };
            tl.to(
              counter,
              {
                v: BUDGET.to,
                duration: B.grip,
                ease: "none",
                onUpdate: () => {
                  readout.textContent = money(counter.v);
                },
              },
              t
            );
          }
          t += B.grip;

          // 7. Walk to keywords
          tl.call(() => setFrame(FRAME.idle), undefined, t);
          walk(tl, R.walk3, B.walk3, t, aspect);
          t += B.walk3;

          // 8. Face left
          tl.call(() => {
            setFlip(-1);
            setFrame(FRAME.reach);
          }, undefined, t);
          t += B.face;

          // 9. Keyword swap
          tl.to(
            pillOld,
            {
              x: 60,
              y: -40,
              scale: 0.2,
              opacity: 0,
              transformOrigin: "center",
              duration: B.pocket,
              ease: "power1.in",
            },
            t
          );
          tl.fromTo(
            pillNew,
            { x: 70, y: -46, scale: 0.2, opacity: 0, transformOrigin: "center" },
            { x: 0, y: 0, scale: 1, opacity: 1, duration: B.pocket, ease: "power2.out" },
            t + 0.12
          );
          t += B.pocket;

          // 10. Walk back to card
          tl.call(() => {
            setFlip(1);
            setFrame(FRAME.idle);
          }, undefined, t);
          walk(tl, R.walk4, B.walk4, t, aspect);
          t += B.walk4;

          // 11. Closing tap
          tl.call(() => setFrame(FRAME.reach), undefined, t);
          t += B.tap;

          // 12. Fold room
          tl.to(
            [...controls].reverse(),
            { opacity: 0, scale: 0.92, duration: B.fold, stagger: 0.05, ease: "power2.in" },
            t
          );
          tl.call(() => litCard?.classList.remove("mc-card--lit"), undefined, t + B.fold * 0.8);
          t += B.fold;

          // 13. Walk home
          tl.call(() => setFrame(FRAME.idle), undefined, t);
          walk(tl, R.walk5, B.walk5, t, aspect);
          tl.to(
            hubPath.filter((node) => node !== pad),
            { opacity: 1, duration: B.walk5 * 0.25, ease: "none" },
            t
          );
          tl.to(
            [...hubFurniture, ...(pad ? [pad] : [])],
            { opacity: 1, duration: B.walk5 * 0.38, ease: "power2.in" },
            t + B.walk5 * 0.62
          );
          tl.to(wires, { strokeDashoffset: 100, duration: B.walk5, ease: "power2.in" }, t);
          tl.to(liveRail, { strokeDashoffset: 100, duration: B.walk5, ease: "power1.inOut" }, t);
          if (variant === "narrow") {
            tl.to(litCard, { y: 240, duration: B.walk5 * 0.55, ease: "power2.in" }, t);
            tl.to(
              litCard,
              { x: -100, duration: B.walk5 * 0.55, ease: "power2.out" },
              t + B.walk5 * 0.45
            );
          }
          t += B.walk5;

          // 15-22. Second arc (TikTok, portrait only)
          if (variant === "narrow") {
            const NB = BEATS.narrow;
            const NR = ROUTES.narrow;

            tl.call(() => {
              setFrame(FRAME.idle);
              setFlip(1);
            }, undefined, t);
            walk(tl, NR.walk6, NB.walk6, t, aspect);
            tl.to(liveRail2, { strokeDashoffset: 0, duration: NB.walk6, ease: "power1.inOut" }, t);
            t += NB.walk6;

            tl.call(() => setFrame(FRAME.reach), undefined, t);
            t += NB.tap;

            tl.call(() => litCard2?.classList.add("mc-card--lit"), undefined, t);
            const tLight2 = t;
            tl.to([...hubFurniture2, ...hubPath2], { opacity: 0, duration: NB.light, ease: "none" }, tLight2);

            const climb2 = { v: 0 };
            tl.to(
              climb2,
              {
                v: 1,
                duration: NB.cardMove * 0.55,
                ease: "power2.in",
                onUpdate: () => {
                  const p = climb2.v;
                  gsap.set(litCard2, { y: -240 * p });
                  gsap.set(anchor, { "--mc-y": `${50 - (50 - 18.0645) * p}%` });
                },
              },
              t
            );
            tl.call(() => {
              setFrame(FRAME.idle);
              setFlip(-1);
            }, undefined, t + NB.cardMove * 0.45);

            const stepOff2 = { v: 0 };
            tl.to(
              stepOff2,
              {
                v: 1,
                duration: NB.cardMove * 0.55,
                ease: "power2.out",
                onUpdate: () => {
                  const p = stepOff2.v;
                  gsap.set(litCard2, { x: -100 * p });
                  gsap.set(anchor, { "--mc-x": `${58.9744 - (58.9744 - 28.2051) * p}%` });
                },
              },
              t + NB.cardMove * 0.45
            );
            tl.to(
              sprite,
              {
                "--mc-bob": "-3px",
                duration: 0.17,
                repeat: Math.max(1, Math.round((NB.cardMove * 0.55) / 0.17) - 1),
                yoyo: true,
                ease: "steps(1)",
              },
              t + NB.cardMove * 0.45
            );
            tl.set(sprite, { "--mc-bob": "0px" }, t + NB.cardMove);
            t += NB.cardMove;

            const tRoom2 = tLight2 + NB.cardMove * NARROW_ROOM_RIDE_FRACTION;
            tl.to(wires, { strokeDashoffset: 0, duration: NB.room, ease: "power3.out" }, tRoom2);
            tl.to(
              controls,
              { opacity: 1, scale: 1, duration: NB.room, stagger: 0.06, ease: "power3.out" },
              tRoom2
            );
            t =
              tLight2 +
              Math.max(NB.cardMove * NARROW_ROOM_RIDE_FRACTION + NB.room, NB.cardMove);

            tl.call(() => {
              setFrame(FRAME.idle);
              setFlip(1);
            }, undefined, t);
            walk(tl, NR.walk7, NB.walk7, t, aspect);
            t += NB.walk7;

            const gripSteps2 = Math.floor(NB.grip2 / 0.16);
            for (let i = 0; i < gripSteps2; i += 1) {
              const f = i % 2 === 0 ? FRAME.gripA : FRAME.gripB;
              tl.call(() => setFrame(f), undefined, t + i * 0.16);
            }
            tl.to(
              arcRad,
              { "--mc-arc": arcDash(RADIUS.vTo), duration: NB.grip2, ease: "power2.inOut" },
              t
            );
            if (needleRad) {
              const nx = needleRad.getAttribute("x1");
              const ny = needleRad.getAttribute("y1");
              const spin2 = { a: needleAngle(RADIUS.vFrom) };
              tl.to(
                spin2,
                {
                  a: needleAngle(RADIUS.vTo),
                  duration: NB.grip2,
                  ease: "power2.inOut",
                  onUpdate: () => {
                    needleRad.setAttribute("transform", `rotate(${spin2.a} ${nx} ${ny})`);
                  },
                },
                t
              );
            }
            if (readoutRad) {
              const counter2 = { v: RADIUS.from };
              tl.to(
                counter2,
                {
                  v: RADIUS.to,
                  duration: NB.grip2,
                  ease: "none",
                  onUpdate: () => {
                    readoutRad.textContent = `${Math.round(counter2.v)} mi`;
                  },
                },
                t
              );
            }
            t += NB.grip2;

            tl.to(
              [...controls].reverse(),
              { opacity: 0, scale: 0.92, duration: NB.fold, stagger: 0.05, ease: "power2.in" },
              t
            );
            tl.call(() => litCard2?.classList.remove("mc-card--lit"), undefined, t + NB.fold * 0.8);
            t += NB.fold;

            tl.call(() => setFrame(FRAME.idle), undefined, t);
            walk(tl, NR.walk8, NB.walk8, t, aspect);
            tl.to(hubPath2, { opacity: 1, duration: NB.walk8 * 0.3, ease: "none" }, t);
            tl.to(
              [...hubFurniture2, ...(pad ? [pad] : [])],
              { opacity: 1, duration: NB.walk8 * 0.4, ease: "power2.in" },
              t + NB.walk8 * 0.55
            );
            tl.to(wires, { strokeDashoffset: 100, duration: NB.walk8, ease: "power2.in" }, t);
            tl.to(liveRail2, { strokeDashoffset: 100, duration: NB.walk8, ease: "power1.inOut" }, t);
            tl.to(litCard2, { y: 0, duration: NB.walk8 * 0.55, ease: "power2.in" }, t);
            tl.to(
              litCard2,
              { x: 0, duration: NB.walk8 * 0.55, ease: "power2.out" },
              t + NB.walk8 * 0.45
            );
            t += NB.walk8;
          }

          // Rest on pad
          tl.to({}, { duration: B.rest }, t);
          return tl;
        };

        const mm = gsap.matchMedia();
        let active: gsap.core.Timeline | null = null;
        let userPaused = false;
        let inView = false;
        let hidden = document.visibilityState === "hidden";

        const sync = () => {
          if (!active) return;
          if (inView && !userPaused && !hidden) active.play();
          else active.pause();
        };

        const register = (variant: Variant) => {
          const tl = build(variant);
          active = tl;
          tl.time(0.001, false);
          tl.time(0, true);
          setMotion(true);
          setPending(false);
          sync();
          return () => {
            tl.kill();
            if (active === tl) active = null;
          };
        };

        mm.add("(min-width: 769px)", () => register("wide"));
        mm.add("(max-width: 768px)", () => register("narrow"));

        const stageEl = q<HTMLElement>(".mc-stage");
        const scroller = el.closest<HTMLElement>(".ps-dialog-panel");
        const io =
          stageEl && "IntersectionObserver" in window
            ? new IntersectionObserver(
                (entries) => {
                  const last = entries[entries.length - 1];
                  const stageH = last.boundingClientRect.height;
                  const need = Math.min(stageH * 0.5, 48);
                  inView = last.isIntersecting && last.intersectionRect.height >= need - 1;
                  sync();
                },
                {
                  root: scroller,
                  threshold: Array.from({ length: 21 }, (_, i) => i / 20),
                }
              )
            : null;
        if (io && stageEl) io.observe(stageEl);
        else inView = true;

        const onVisibility = () => {
          hidden = document.visibilityState === "hidden";
          sync();
        };
        document.addEventListener("visibilitychange", onVisibility);

        toggleRef.current = () => {
          userPaused = !userPaused;
          setPaused(userPaused);
          sync();
        };

        cleanup = () => {
          document.removeEventListener("visibilitychange", onVisibility);
          toggleRef.current = null;
          active?.kill();
          active = null;
          mm.revert();
          io?.disconnect();
        };
      })
      .catch((err) => {
        setPending(false);
        console.error(
          "[marcommand-stage] GSAP chunk failed to load; leaving static end-state",
          err
        );
      });

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return (
    <div ref={rootRef} className="mc-sheet__stagewrap" data-pending={pending ? "" : undefined}>
      <div className="mc-live__stage-card mc-sheet__stage">
        <div className={pending ? "mc-stage mc-stage--loading" : "mc-stage"}>
          <MarCommandLiveStage />
          <div className="mc-elara-anchor" aria-hidden="true">
            <div className="mc-elara" />
          </div>
        </div>

        {motion && (
          <button
            type="button"
            className="mc-live__pause"
            onClick={onToggle}
            aria-label={paused ? "Play animation" : "Pause animation"}
          >
            {paused ? (
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M6 4l10 6-10 6V4z" fill="currentColor" />
              </svg>
            ) : (
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <rect x="5" y="4" width="3.5" height="12" rx="1" fill="currentColor" />
                <rect x="11.5" y="4" width="3.5" height="12" rx="1" fill="currentColor" />
              </svg>
            )}
          </button>
        )}
      </div>

      <p className="ps-visually-hidden mc-live__sr mc-live__sr--wide">
        MarCommand is a marketing channel optimization platform. This animation shows the agent at
        work: it walks to the Google Ads channel, opens its control panel, and adjusts the real
        controls that platform offers: daily budget, audience demographic, targeting radius, ad
        schedule and the keyword list. The figures shown are a demonstration.
      </p>
      <p className="ps-visually-hidden mc-live__sr mc-live__sr--narrow">
        MarCommand is a marketing channel optimization platform. This animation shows the agent at
        work on a switchboard of six advertising channels. It walks to the Google Ads card, taps it,
        and rides up with the card as it lifts, then walks back down to the control panel below and
        turns the daily budget dial from $2,400 up to $2,850. It swaps the keyword duct cleaning for
        heat pump, closes the panel, and then repeats the whole sequence on a second channel,
        TikTok, where it widens the targeting radius from 25 to 40 miles. The panel also shows an
        audience demographic dial reading age 45 and over. The figures shown are a demonstration.
      </p>
    </div>
  );
}

export default MarCommandStage;
