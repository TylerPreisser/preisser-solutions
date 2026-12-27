import React, {
  Fragment,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactElement,
} from "react";
import type { PillarVariant } from "@/data/pillars";

type CssVars = React.CSSProperties & Record<string, string | number>;

/* ═════════════════════════════════════════════════════════════
   CARD 1: Business Software (DashboardVisualA)
   ═════════════════════════════════════════════════════════════ */

const C1X_REVEAL_MIN_VISIBLE = 0.5;
const C1X_BOX_WAIT_MAX = 1500;

function usePsC1xReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.closest(".ps-dialog-visual-art")) return;
    if (el.getBoundingClientRect().top <= window.innerHeight * 0.9) return;

    el.classList.add("ps-c1x-armed");
    void el.offsetWidth;

    let released = false;
    let disarmed = false;
    let poll = 0;
    let disarmTimer = 0;
    let boxRevealed = false;
    let visibleSeen = false;
    let boxWaitTimer = 0;
    let observer: IntersectionObserver | null = null;

    const visibleFraction = () => {
      const r = el.getBoundingClientRect();
      if (r.height <= 0) return 0;
      const shown = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
      return Math.max(0, shown) / r.height;
    };
    const visibleEnough = () => visibleFraction() >= C1X_REVEAL_MIN_VISIBLE;

    const box = el.closest<HTMLElement>(".ps-bento-card");
    let boxMo: MutationObserver | null = null;
    const boxSettled = () =>
      !!box && box.style.opacity === "1" && box.style.transform === "";

    function stopWatchingBox() {
      window.clearTimeout(boxWaitTimer);
      if (boxMo) {
        boxMo.disconnect();
        boxMo = null;
      }
      if (box) box.removeEventListener("ps-interior-reveal", onBoxRevealed);
    }

    function disarm() {
      if (disarmed) return;
      disarmed = true;
      window.clearTimeout(disarmTimer);
      stopWatchingBox();
      el!.removeEventListener("transitionend", onTransitionEnd);
      el!.classList.remove("ps-c1x-armed", "ps-c1x-go");
    }

    function onTransitionEnd() {
      if (!released) return;
      if (typeof el!.getAnimations !== "function") return;
      if (el!.getAnimations({ subtree: true }).some((a) => a.playState === "running")) {
        return;
      }
      disarm();
    }

    function release() {
      if (released) return;
      released = true;
      window.clearTimeout(poll);
      observer?.disconnect();
      stopWatchingBox();
      el!.addEventListener("transitionend", onTransitionEnd);
      el!.classList.add("ps-c1x-go");
      disarmTimer = window.setTimeout(disarm, 1300);
    }

    function maybeRelease() {
      if (released) return;
      if (!boxRevealed || !visibleSeen) return;
      release();
    }

    function onBoxRevealed() {
      if (boxRevealed) return;
      boxRevealed = true;
      stopWatchingBox();
      maybeRelease();
    }

    function onBoxStyle() {
      if (boxSettled()) onBoxRevealed();
    }

    function noteVisible() {
      if (visibleSeen) return;
      visibleSeen = true;
      if (!boxRevealed) {
        boxWaitTimer = window.setTimeout(onBoxRevealed, C1X_BOX_WAIT_MAX);
      }
      maybeRelease();
    }

    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.intersectionRatio >= C1X_REVEAL_MIN_VISIBLE) noteVisible();
        });
      },
      { threshold: C1X_REVEAL_MIN_VISIBLE }
    );
    observer.observe(el);

    const settle = () => {
      if (released) return;
      if (visibleEnough()) noteVisible();
      if (released) return;
      poll = window.setTimeout(settle, 250);
    };
    poll = window.setTimeout(settle, 1200);

    const onScroll = () => {
      if (released) return;
      if (visibleEnough()) noteVisible();
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    if (!box) {
      boxRevealed = true;
    } else if (box.dataset.psReveal === "done" || boxSettled()) {
      onBoxRevealed();
    } else {
      box.addEventListener("ps-interior-reveal", onBoxRevealed);
      boxMo = new MutationObserver(onBoxStyle);
      boxMo.observe(box, { attributes: true, attributeFilter: ["style"] });
    }

    return () => {
      window.clearTimeout(poll);
      window.clearTimeout(disarmTimer);
      window.removeEventListener("scroll", onScroll);
      el.removeEventListener("transitionend", onTransitionEnd);
      stopWatchingBox();
      observer?.disconnect();
      el.classList.remove("ps-c1x-armed", "ps-c1x-go");
    };
  }, []);

  return ref;
}

const TREND_PTS: ReadonlyArray<readonly [number, number]> = [
  [0, 99],
  [33, 79],
  [66, 85],
  [99, 62],
  [132, 68],
  [165, 46],
  [198, 52],
  [231, 32],
  [264, 40],
  [297, 22],
  [330, 28],
  [363, 14],
  [394, 7],
];
const TREND_LINE = TREND_PTS.map((p, i) => `${i ? "L" : "M"} ${p[0]} ${p[1]}`).join(" ");
const TREND_AREA = `${TREND_LINE} L 400 7 L 400 110 L 0 110 Z`;
const TREND_END_PCT = `${((7 / 110) * 100).toFixed(2)}%`;
const TREND_END_X_PCT = `${(((400 - 394) / 400) * 100).toFixed(2)}%`;
const COLS = [38, 56, 46, 88, 64, 74] as const;
const COL_ACCENT = 3;

export function DashboardVisualA(): ReactElement {
  const root = usePsC1xReveal<HTMLDivElement>();
  return (
    <div className="ps-c1x-root ps-c1a-root" aria-hidden="true" ref={root}>
      <div className="ps-c1a-grid">
        <div className="ps-c1a-head" style={{ "--i": 0 } as CssVars}>
          <span className="ps-c1x-k">Jobs per week</span>
        </div>

        <div className="ps-c1x-panel ps-c1a-trend" style={{ "--i": 1 } as CssVars}>
          <div className="ps-c1x-trend">
            <svg
              className="ps-c1x-trend__svg"
              viewBox="0 0 400 110"
              preserveAspectRatio="none"
              focusable="false"
            >
              <g className="ps-c1x-grid">
                <line x1="0" y1="28" x2="400" y2="28" vectorEffect="non-scaling-stroke" />
                <line x1="0" y1="62" x2="400" y2="62" vectorEffect="non-scaling-stroke" />
                <line x1="0" y1="96" x2="400" y2="96" vectorEffect="non-scaling-stroke" />
              </g>
              <path className="ps-c1x-trend__area" d={TREND_AREA} />
              <path
                className="ps-c1x-trend__line"
                d={TREND_LINE}
                fill="none"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            <span
              className="ps-c1x-trend__end"
              style={{ "--end-y": TREND_END_PCT, "--end-x": TREND_END_X_PCT } as CssVars}
            />
          </div>
        </div>

        <div
          className="ps-c1x-panel ps-c1x-panel--lit ps-c1a-cols"
          style={{ "--i": 2 } as CssVars}
        >
          <span className="ps-c1x-k">By service</span>
          <div className="ps-c1x-cols">
            {COLS.map((h, n) => (
              <span
                key={n}
                className={"ps-c1x-col" + (n === COL_ACCENT ? " ps-c1x-col--accent" : "")}
                style={{ "--h": `${h}%` } as CssVars}
              />
            ))}
          </div>
        </div>

        <div className="ps-c1x-panel ps-c1a-say" style={{ "--i": 3 } as CssVars}>
          <p className="ps-c1x-say">Your whole business on one screen.</p>
        </div>
      </div>
    </div>
  );
}

/* ═════════════════════════════════════════════════════════════
   CARD 2: Business Automation (AutoFlowCarousel + C2FlowGraph)
   ═════════════════════════════════════════════════════════════ */

const C2CAR_INTERVAL_MS = 5000;
const C2CAR_RESUME_MS = 7000;
const C2CAR_DRAG_PX = 10;

const C2G_VB_W = 400;
const C2G_VB_Y = 12;
const C2G_VB_H = 314;
const C2G_S = 56;
const C2G_HALF = C2G_S / 2;
const C2G_R = +(C2G_S * 0.161).toFixed(2);
const C2G_ICON = +(C2G_S * 0.4).toFixed(2);
const C2G_PORT = +(C2G_S * 0.075).toFixed(2);
const C2G_SHY = 5;
const C2G_LBL_DY = 16;
const C2G_LOOP_FLOOR = 306;
const C2G_LOOP_UPX = 100;
const C2G_LOOP_DOWNX = 380;
const C2G_LOOP_R = 16;
const C2G_COL = { t: 52, p: 146, b: 244, out: 336 } as const;
const C2G_ROW = { t: 62, p: 108, b: 154, ok: 108, r: 244 } as const;
const C2G_B_OUT_HI = C2G_ROW.b - 12;
const C2G_B_OUT_LO = C2G_ROW.b + 12;
const C2G_B_IN_FWD = C2G_ROW.b;
const C2G_P_IN_RET = C2G_ROW.p + 13;

function c2gEdge(x1: number, y1: number, x2: number, y2: number): string {
  const ex = x2 - C2G_SHY;
  const dx = ex - x1;
  if (Math.abs(y2 - y1) < 0.01) return `M${x1} ${y1} L${ex} ${y2}`;
  return `M${x1} ${y1} C${x1 + 0.5 * dx} ${y1} ${ex - 0.58 * dx} ${y2} ${ex} ${y2}`;
}

function c2gLoop(
  fromX: number,
  fromY: number,
  downX: number,
  floorY: number,
  upX: number,
  toY: number,
  toX: number
): string {
  const r = C2G_LOOP_R;
  return [
    `M${fromX} ${fromY}`,
    `H${downX - r}`,
    `A${r} ${r} 0 0 1 ${downX} ${fromY + r}`,
    `V${floorY - r}`,
    `A${r} ${r} 0 0 1 ${downX - r} ${floorY}`,
    `H${upX + r}`,
    `A${r} ${r} 0 0 1 ${upX} ${floorY - r}`,
    `V${toY + r}`,
    `A${r} ${r} 0 0 1 ${upX + r} ${toY}`,
    `H${toX - C2G_SHY}`,
  ].join(" ");
}

const C2G_GLYPH: Readonly<Record<string, React.ReactNode>> = {
  doc: (
    <>
      <path d="M6 3h8l4 4v14H6z" />
      <path d="M14 3v4h4" />
      <path d="M9 13h6M9 17h4" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7v5l4 2" />
    </>
  ),
  mail: (
    <>
      <rect x="3.5" y="6" width="17" height="12" rx="2" />
      <path d="M4 7.5l8 6 8-6" />
    </>
  ),
  fork: (
    <>
      <path d="M4 12h5" />
      <path d="M9 12c4 0 3-6 7-6M9 12c4 0 3 6 7 6" />
      <circle cx="18.5" cy="6" r="1.6" />
      <circle cx="18.5" cy="18" r="1.6" />
    </>
  ),
  check: <path d="M5 12.5l5 5L19 7" />,
  list: <path d="M5 8h14M5 12.5h14M5 17h9" />,
  again: (
    <>
      <path d="M19 12a7 7 0 1 1-2.5-5.4" />
      <path d="M19.5 3.5V7h-3.5" />
    </>
  ),
  person: (
    <>
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5.5 20c0-4 3-6.5 6.5-6.5S18.5 16 18.5 20" />
    </>
  ),
};

interface C2GNode {
  readonly slot: "trigger" | "step" | "branch" | "ok" | "retry";
  readonly glyph: keyof typeof C2G_GLYPH;
  readonly label: string;
}

interface C2GSpec {
  readonly id: "get-paid" | "entered-once" | "after-hours" | "bill-ledger" | "renewal";
  readonly nodes: readonly C2GNode[];
}

const C2G_SPECS: readonly C2GSpec[] = [
  {
    id: "get-paid",
    nodes: [
      { slot: "trigger", glyph: "doc", label: "Invoice sent" },
      { slot: "step", glyph: "clock", label: "Due date" },
      { slot: "branch", glyph: "fork", label: "Paid?" },
      { slot: "ok", glyph: "check", label: "Settled" },
      { slot: "retry", glyph: "mail", label: "Reminded" },
    ],
  },
  {
    id: "entered-once",
    nodes: [
      { slot: "trigger", glyph: "check", label: "Deal won" },
      { slot: "step", glyph: "list", label: "Carried over" },
      { slot: "branch", glyph: "fork", label: "In sync?" },
      { slot: "ok", glyph: "check", label: "Entered once" },
      { slot: "retry", glyph: "again", label: "Re-sent" },
    ],
  },
  {
    id: "after-hours",
    nodes: [
      { slot: "trigger", glyph: "mail", label: "Inquiry lands" },
      { slot: "step", glyph: "list", label: "Triaged" },
      { slot: "branch", glyph: "fork", label: "Answered?" },
      { slot: "ok", glyph: "check", label: "Booked in" },
      { slot: "retry", glyph: "person", label: "Escalated" },
    ],
  },
  {
    id: "bill-ledger",
    nodes: [
      { slot: "trigger", glyph: "doc", label: "Bill lands" },
      { slot: "step", glyph: "list", label: "Categorized" },
      { slot: "branch", glyph: "fork", label: "Matches?" },
      { slot: "ok", glyph: "check", label: "Reconciled" },
      { slot: "retry", glyph: "person", label: "Flagged" },
    ],
  },
  {
    id: "renewal",
    nodes: [
      { slot: "trigger", glyph: "clock", label: "Plan expiring" },
      { slot: "step", glyph: "mail", label: "Renewal sent" },
      { slot: "branch", glyph: "fork", label: "Renewed?" },
      { slot: "ok", glyph: "check", label: "Plan kept" },
      { slot: "retry", glyph: "person", label: "Followed up" },
    ],
  },
];

const C2G_POS: Readonly<Record<C2GNode["slot"], { readonly x: number; readonly y: number }>> = {
  trigger: { x: C2G_COL.t, y: C2G_ROW.t },
  step: { x: C2G_COL.p, y: C2G_ROW.p },
  branch: { x: C2G_COL.b, y: C2G_ROW.b },
  ok: { x: C2G_COL.out, y: C2G_ROW.ok },
  retry: { x: C2G_COL.out, y: C2G_ROW.r },
};

function C2GNodeG({ n }: { n: C2GNode }): ReactElement {
  const { x, y } = C2G_POS[n.slot];
  const L = x - C2G_HALF;
  const T = y - C2G_HALF;
  const isTrig = n.slot === "trigger";
  const isOk = n.slot === "ok";
  const s = C2G_ICON / 24;
  return (
    <g className="ps-c2g-n">
      {isTrig ? (
        <path
          className="ps-c2g-box"
          d={`M${L + C2G_HALF} ${T} H${L + C2G_S - C2G_R} a${C2G_R} ${C2G_R} 0 0 1 ${C2G_R} ${C2G_R} V${T + C2G_S - C2G_R} a${C2G_R} ${C2G_R} 0 0 1 ${-C2G_R} ${C2G_R} H${L + C2G_HALF} a${C2G_HALF} ${C2G_HALF} 0 0 1 0 ${-C2G_S} Z`}
        />
      ) : (
        <rect
          className={"ps-c2g-box" + (isOk ? " ps-c2g-box--ok" : "")}
          x={L}
          y={T}
          width={C2G_S}
          height={C2G_S}
          rx={C2G_R}
        />
      )}
      {isTrig && (
        <path
          className="ps-c2g-bolt"
          d={`M${L - 13} ${y - 1} l7 -9 -1.5 7 h6 l-8.5 10 2 -8 Z`}
        />
      )}
      <g
        className={"ps-c2g-ico" + (isOk ? " ps-c2g-ico--ok" : "")}
        transform={`translate(${x - C2G_ICON / 2} ${y - C2G_ICON / 2}) scale(${s})`}
      >
        {C2G_GLYPH[n.glyph]}
      </g>
      {!isTrig && (
        <g className="ps-c2g-in">
          <path className="ps-c2g-tick" d={`M${L} ${y - 4.2} V${y + 4.2}`} />
          <path
            className="ps-c2g-arrow"
            d={`M${L - 4.6} ${y - 3.2} L${L - 0.6} ${y} L${L - 4.6} ${y + 3.2} Z`}
          />
        </g>
      )}
      {n.slot === "step" && (
        <g className="ps-c2g-in">
          <path
            className="ps-c2g-tick"
            d={`M${L} ${C2G_P_IN_RET - 4.2} V${C2G_P_IN_RET + 4.2}`}
          />
          <path
            className="ps-c2g-arrow"
            d={`M${L - 4.6} ${C2G_P_IN_RET - 3.2} L${L - 0.6} ${C2G_P_IN_RET} L${L - 4.6} ${C2G_P_IN_RET + 3.2} Z`}
          />
        </g>
      )}
      {n.slot === "branch" ? (
        <>
          <circle className="ps-c2g-port" cx={L + C2G_S} cy={C2G_B_OUT_HI} r={C2G_PORT} />
          <circle className="ps-c2g-port" cx={L + C2G_S} cy={C2G_B_OUT_LO} r={C2G_PORT} />
        </>
      ) : n.slot === "ok" ? null : (
        <circle className="ps-c2g-port" cx={L + C2G_S} cy={y} r={C2G_PORT} />
      )}
      <text
        className={"ps-c2g-lbl" + (isOk ? " ps-c2g-lbl--ok" : "")}
        x={x}
        y={T + C2G_S + C2G_LBL_DY}
        textAnchor="middle"
      >
        {n.label}
      </text>
    </g>
  );
}

function C2FlowGraph({ spec }: { spec: C2GSpec }): ReactElement {
  const P = C2G_POS;
  const eT = c2gEdge(P.trigger.x + C2G_HALF, P.trigger.y, P.step.x - C2G_HALF, P.step.y);
  const eP = c2gEdge(P.step.x + C2G_HALF, P.step.y, P.branch.x - C2G_HALF, C2G_B_IN_FWD);
  const eOk = c2gEdge(P.branch.x + C2G_HALF, C2G_B_OUT_HI, P.ok.x - C2G_HALF, P.ok.y);
  const eRe = c2gEdge(P.branch.x + C2G_HALF, C2G_B_OUT_LO, P.retry.x - C2G_HALF, P.retry.y);
  const eLoop = c2gLoop(
    P.retry.x + C2G_HALF,
    P.retry.y,
    C2G_LOOP_DOWNX,
    C2G_LOOP_FLOOR,
    C2G_LOOP_UPX,
    C2G_P_IN_RET,
    P.step.x - C2G_HALF
  );

  return (
    <div className="ps-c2g-root" data-c2g={spec.id} aria-hidden="true">
      <svg
        className="ps-c2g-svg"
        viewBox={`0 ${C2G_VB_Y} ${C2G_VB_W} ${C2G_VB_H}`}
        preserveAspectRatio="xMidYMid meet"
        focusable="false"
        aria-hidden="true"
      >
        <g className="ps-c2g-edges" fill="none">
          <path className="ps-c2g-e" d={eT} />
          <path className="ps-c2g-e" d={eP} />
          <path className="ps-c2g-e ps-c2g-e--ok" d={eOk} />
          <path className="ps-c2g-e" d={eRe} />
          <path className="ps-c2g-e ps-c2g-e--loop" d={eLoop} />
        </g>
        <g className="ps-c2g-nodes">
          {spec.nodes.map((n) => (
            <C2GNodeG key={n.slot} n={n} />
          ))}
        </g>
      </svg>
      <div className="ps-c2g-veil" />
    </div>
  );
}

export function AutoFlowCarousel({ start = 0 }: { start?: number } = {}): ReactElement {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const indexRef = useRef(start);
  const resumeRef = useRef<number | null>(null);
  const dragRef = useRef({ x: 0, y: 0, swiped: false });
  const dirRef = useRef(1);

  const [reduced, setReduced] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [held, setHeld] = useState(false);
  const [gated, setGated] = useState(true);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const target: HTMLElement = el.closest<HTMLElement>(".ps-bento-card") ?? el;
    const onIn = () => setFocused(true);
    const onOut = () => setFocused(false);
    target.addEventListener("focusin", onIn);
    target.addEventListener("focusout", onOut);
    return () => {
      target.removeEventListener("focusin", onIn);
      target.removeEventListener("focusout", onOut);
    };
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const place = () => {
      const w = track.clientWidth;
      if (!w) return;
      const left = indexRef.current * w;
      if (Math.abs(track.scrollLeft - left) > 1) track.scrollLeft = left;
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(track);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const inDialog = !!el.closest(".ps-dialog-visual-art");
    let onScreen = false;
    const covered = () => !inDialog && !!document.querySelector(".ps-dialog-visual-art");
    const sync = () =>
      setGated(!(onScreen && document.visibilityState === "visible" && !covered()));

    const io = new IntersectionObserver(
      (entries) => {
        onScreen = entries.some((e) => e.isIntersecting);
        sync();
      },
      { threshold: 0.2 }
    );
    io.observe(el);

    const mo = new MutationObserver(sync);
    mo.observe(document.body, { childList: true });
    document.addEventListener("visibilitychange", sync);

    return () => {
      io.disconnect();
      mo.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  useEffect(() => {
    if (reduced || hovered || focused || held || gated) return;
    const id = window.setInterval(() => {
      const track = trackRef.current;
      if (!track) return;
      const w = track.clientWidth;
      if (!w) return;
      const last = C2G_SPECS.length - 1;
      const cur = Math.min(last, Math.max(0, Math.round(track.scrollLeft / w)));
      if (cur >= last) dirRef.current = -1;
      else if (cur <= 0) dirRef.current = 1;
      const next = Math.min(last, Math.max(0, cur + dirRef.current));
      indexRef.current = next;
      track.scrollTo({ left: next * w, behavior: "smooth" });
    }, C2CAR_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [reduced, hovered, focused, held, gated]);

  useEffect(
    () => () => {
      if (resumeRef.current !== null) window.clearTimeout(resumeRef.current);
    },
    []
  );

  function hold() {
    setHeld(true);
    if (resumeRef.current !== null) window.clearTimeout(resumeRef.current);
    resumeRef.current = window.setTimeout(() => setHeld(false), C2CAR_RESUME_MS);
  }

  function handleScroll() {
    const track = trackRef.current;
    if (!track) return;
    const w = track.clientWidth;
    if (!w) return;
    const i = Math.round(track.scrollLeft / w);
    indexRef.current = Math.min(C2G_SPECS.length - 1, Math.max(0, i));
  }

  return (
    <div
      className="ps-c2car"
      ref={rootRef}
      aria-hidden="true"
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setHovered(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") setHovered(false);
      }}
      onPointerDown={hold}
      onWheel={hold}
      onTouchStart={(e) => {
        const t = e.touches[0];
        dragRef.current = { x: t.clientX, y: t.clientY, swiped: false };
        hold();
      }}
      onTouchMove={(e) => {
        const t = e.touches[0];
        const dx = Math.abs(t.clientX - dragRef.current.x);
        const dy = Math.abs(t.clientY - dragRef.current.y);
        if (dx > C2CAR_DRAG_PX && dx > dy) dragRef.current.swiped = true;
      }}
      onClickCapture={(e) => {
        if (!dragRef.current.swiped) return;
        dragRef.current.swiped = false;
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      <div className="ps-c2car-track" ref={trackRef} onScroll={handleScroll} tabIndex={-1}>
        {C2G_SPECS.map((spec) => (
          <div className="ps-c2car-slide" key={spec.id}>
            <C2FlowGraph spec={spec} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ═════════════════════════════════════════════════════════════
   CARD 3: AI Integration (AutomationVisualScene)
   ═════════════════════════════════════════════════════════════ */

function useMarkId(): string {
  return useId().replace(/[^a-zA-Z0-9]/g, "");
}

function MarkDefs({ p }: { p: string }): ReactElement {
  return (
    <>
      <linearGradient id={p + "wall"} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="var(--c3-vaultcap)" />
        <stop offset="3%" stopColor="var(--c3-vault2)" />
        <stop offset="32%" stopColor="var(--c3-vault)" />
        <stop offset="58%" stopColor="var(--c3-vault)" />
        <stop offset="88%" stopColor="var(--c3-vaultdk)" />
        <stop offset="100%" stopColor="var(--c3-vaultedge)" />
      </linearGradient>
      <linearGradient id={p + "lit"} x1="0.08" y1="0" x2="0.92" y2="1">
        <stop offset="0%" stopColor="var(--c3-vaultcap)" />
        <stop offset="52%" stopColor="var(--c3-vault2)" />
        <stop offset="100%" stopColor="var(--c3-vault)" />
      </linearGradient>
      <linearGradient id={p + "dim"} x1="0" y1="0" x2="0.9" y2="1">
        <stop offset="0%" stopColor="var(--c3-portdark)" />
        <stop offset="100%" stopColor="var(--c3-vaultdk)" />
      </linearGradient>
      <radialGradient id={p + "cast"} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stopColor="var(--c3-cast)" />
        <stop offset="55%" stopColor="var(--c3-cast)" />
        <stop offset="100%" stopColor="var(--c3-veil0)" />
      </radialGradient>
      <radialGradient id={p + "spill"} cx="0.34" cy="0.5" r="0.62">
        <stop offset="0%" stopColor="var(--theme-accent-text)" stopOpacity="0.6" />
        <stop offset="52%" stopColor="var(--theme-accent-text)" stopOpacity="0.18" />
        <stop offset="100%" stopColor="var(--theme-accent-text)" stopOpacity="0" />
      </radialGradient>
    </>
  );
}

export function C3Database({ className }: { className?: string }): ReactElement {
  const uid = useMarkId();
  const p = "ps-c3-" + uid + "-";
  return (
    <svg
      className={"ps-c3-m ps-c3-m-db" + (className ? " " + className : "")}
      viewBox="0 0 96 110"
      role="presentation"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <MarkDefs p={p} />
      </defs>
      <ellipse cx="48" cy="100" rx="45" ry="8" fill={"url(#" + p + "cast)"} />
      <path d="M9 78 L9 92 A39 10.5 0 0 0 87 92 L87 78 Z" fill={"url(#" + p + "wall)"} />
      <ellipse cx="48" cy="78" rx="39" ry="10.5" fill={"url(#" + p + "dim)"} />
      <path d="M14 52 L14 78 A34 9 0 0 0 82 78 L82 52 Z" fill={"url(#" + p + "wall)"} />
      <ellipse cx="48" cy="52" rx="34" ry="9" fill={"url(#" + p + "dim)"} />
      <path d="M14 16 L14 52 A34 9 0 0 0 82 52 L82 16 Z" fill={"url(#" + p + "wall)"} />
      <ellipse cx="48" cy="16" rx="34" ry="9" fill={"url(#" + p + "lit)"} />
      <ellipse cx="48" cy="16" rx="34" ry="9" fill="none" stroke="var(--c3-vaultcap)" strokeWidth="1.7" />
      <path d="M14 52 A34 9 0 0 0 82 52" fill="none" stroke="var(--c3-portdark)" strokeWidth="3.5" opacity="0.72" />
      <path d="M14 54.5 A34 9 0 0 0 82 54.5" fill="none" stroke="var(--c3-vaultcap)" strokeWidth="1.6" opacity="0.26" />
      <path d="M14 78 A34 9 0 0 0 82 78" fill="none" stroke="var(--c3-portdark)" strokeWidth="3.5" opacity="0.72" />
      <path d="M9 80.5 A39 10.5 0 0 0 87 80.5" fill="none" stroke="var(--c3-vaultcap)" strokeWidth="1.6" opacity="0.26" />
      <rect x="40" y="27" width="32" height="11" rx="5.5" fill="var(--c3-portdark)" />
      <rect x="43" y="30" width="17" height="5" rx="2.5" fill="var(--theme-accent-text)" />
      <rect x="40" y="37.4" width="32" height="1.4" rx="0.7" fill="var(--c3-vaultcap)" opacity="0.55" />
    </svg>
  );
}

export function C3Bead({ className }: { className?: string }): ReactElement {
  const uid = useMarkId();
  const p = "ps-c3-" + uid + "-";
  const SHAPE =
    "M54 17 C54 25.5 45.5 31.5 34 31.5 C21 31.5 8 25.5 1.5 17 C8 8.5 21 2.5 34 2.5 C45.5 2.5 54 8.5 54 17 Z";
  return (
    <svg
      className={"ps-c3-m ps-c3-m-bead" + (className ? " " + className : "")}
      viewBox="0 0 56 34"
      role="presentation"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={p + "core"} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="var(--theme-accent-text)" stopOpacity="0" />
          <stop offset="34%" stopColor="var(--theme-accent-text)" stopOpacity="0.5" />
          <stop offset="72%" stopColor="var(--theme-accent-text)" stopOpacity="1" />
          <stop offset="100%" stopColor="var(--theme-accent-text)" stopOpacity="1" />
        </linearGradient>
        <radialGradient id={p + "halo"} cx="0.62" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="var(--theme-accent-text)" stopOpacity="0.34" />
          <stop offset="100%" stopColor="var(--theme-accent-text)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="35" cy="17" rx="21" ry="16" fill={"url(#" + p + "halo)"} />
      <path d={SHAPE} fill={"url(#" + p + "core)"} />
      <ellipse cx="41" cy="10.8" rx="6.4" ry="2.9" fill="var(--color-white, #fff)" opacity="0.3" />
    </svg>
  );
}

interface C3SPair {
  readonly q: string;
  readonly a: ReadonlyArray<{ readonly t: string; readonly em?: boolean }>;
  readonly unit: readonly [string, string];
  readonly rows: ReadonlyArray<{ readonly lab: string; readonly fig: string; readonly v: number }>;
}

const C3S_PAIRS: readonly C3SPair[] = [
  {
    q: "why is our ROI down this month?",
    a: [
      { t: "Our marketing ad spend increased by " },
      { t: "30%", em: true },
      { t: " this month and our sales only increased by " },
      { t: "1%", em: true },
      { t: "." },
    ],
    unit: ["%", "%"],
    rows: [
      { lab: "Ad spend", fig: "+30%", v: 30 },
      { lab: "Sales", fig: "+1%", v: 1 },
    ],
  },
  {
    q: "why is cash tight if sales are up?",
    a: [
      { t: "Sales rose " },
      { t: "9%", em: true },
      { t: " this quarter but customers are paying invoices " },
      { t: "14 days", em: true },
      { t: " later." },
    ],
    unit: ["%", "days"],
    rows: [
      { lab: "Sales", fig: "+9%", v: 9 },
      { lab: "Invoices paid", fig: "+14 days", v: 14 },
    ],
  },
  {
    q: "why are our margins shrinking?",
    a: [
      { t: "Material costs rose " },
      { t: "11%", em: true },
      { t: " this quarter and our prices only rose " },
      { t: "2%", em: true },
      { t: "." },
    ],
    unit: ["%", "%"],
    rows: [
      { lab: "Material costs", fig: "+11%", v: 11 },
      { lab: "Prices", fig: "+2%", v: 2 },
    ],
  },
  {
    q: "why are we losing customers?",
    a: [
      { t: "Our support response time rose " },
      { t: "40%", em: true },
      { t: " and repeat orders fell " },
      { t: "12%", em: true },
      { t: "." },
    ],
    unit: ["%", "%"],
    rows: [
      { lab: "Response time", fig: "+40%", v: 40 },
      { lab: "Repeat orders", fig: "-12%", v: 12 },
    ],
  },
  {
    q: "why are jobs finishing late?",
    a: [
      { t: "Job volume rose " },
      { t: "22%", em: true },
      { t: " this quarter and our billable hours only rose " },
      { t: "4%", em: true },
      { t: "." },
    ],
    unit: ["%", "%"],
    rows: [
      { lab: "Job volume", fig: "+22%", v: 22 },
      { lab: "Billable hours", fig: "+4%", v: 4 },
    ],
  },
];

const c3sHasBars = (p: C3SPair) => p.unit[0] === p.unit[1];
const c3sNeg = (r: { readonly fig: string }) => r.fig.trim().startsWith("-");
const C3S_THOUGHT = "Reading all business data: this month vs last, and vs year to date.";
const C3S_CALC = "Calculating… running algorithms";

const C3S_TIMELINE: ReadonlyArray<{ readonly beat: string; readonly ms: number }> = [
  { beat: "b0", ms: 400 },
  { beat: "t1", ms: 1600 },
  { beat: "b1", ms: 620 },
  { beat: "t2", ms: 480 },
  { beat: "b2", ms: 2200 },
  { beat: "t3", ms: 520 },
  { beat: "b3a", ms: 260 },
  { beat: "b3b", ms: 520 },
  { beat: "b3c", ms: 260 },
  { beat: "b3d", ms: 400 },
  { beat: "t4", ms: 260 },
  { beat: "b4", ms: 1200 },
  { beat: "t5", ms: 940 },
  { beat: "b5", ms: 6300 },
  { beat: "t6", ms: 640 },
];

const C3S_HOLD_REST = 1400;
const C3S_T0 = 460;
const C3S_SEAM = 800;
const C3S_SNAP = 200;

function usePsC3Scene(
  pairCount: number,
  ask: () => void,
  commit: () => void,
  resync: () => void
) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === "undefined" || !window.matchMedia) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const inDialog = !!el.closest(".ps-dialog-visual-art");

    let timer = 0;
    let settle = 0;
    let step = -1;
    let live = false;
    let onScreen = false;
    let short = false;
    let seam = false;
    let paused = false;
    let pending: (() => void) | null = null;

    const at = (ms: number, fn: () => void) => {
      timer = window.setTimeout(() => {
        timer = 0;
        if (paused) {
          pending = fn;
          return;
        }
        fn();
      }, ms);
    };

    const clear = () => {
      window.clearTimeout(timer);
      window.clearTimeout(settle);
      timer = 0;
      settle = 0;
      pending = null;
    };

    const tick = () => {
      step += 1;
      if (step >= C3S_TIMELINE.length) step = 0;
      const s = C3S_TIMELINE[step];
      el.setAttribute("data-beat", s.beat);
      if (s.beat === "b0") ask();
      else if (s.beat === "b2") commit();
      at(step === 0 && seam ? s.ms + C3S_SEAM : s.ms, tick);
      if (step === 0) seam = false;
    };

    const start = () => {
      if (live) return;
      live = true;
      clear();
      el.classList.add("ps-c3s-run");
      el.setAttribute("data-beat", "rest");
      at(C3S_HOLD_REST, () => {
        el.setAttribute("data-beat", "t0");
        at(C3S_T0, () => {
          step = -1;
          tick();
        });
      });
    };

    const halt = () => {
      if (!live) return;
      live = false;
      clear();
      resync();
      el.setAttribute("data-beat", "rest");
      settle = window.setTimeout(() => {
        el.classList.remove("ps-c3s-run");
        el.removeAttribute("data-beat");
      }, C3S_SNAP);
    };

    const covered = () => !inDialog && !!document.querySelector(".ps-dialog-visual-art");

    const sync = () => {
      const ok =
        !mq.matches &&
        !short &&
        onScreen &&
        document.visibilityState === "visible" &&
        !covered();
      if (ok) start();
      else halt();
    };

    const sizeCheck = () => {
      const next = inDialog && el.clientHeight <= 320;
      if (next !== short) {
        short = next;
        sync();
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        onScreen = entries.some((e) => e.isIntersecting);
        sync();
      },
      { threshold: 0.2 }
    );
    io.observe(el);

    const ro = new ResizeObserver(sizeCheck);
    ro.observe(el);

    const mo = new MutationObserver(sync);
    mo.observe(document.body, { childList: true });

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") paused = true;
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      paused = false;
      const resume = pending;
      pending = null;
      if (resume && live) resume();
    };
    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointerleave", onLeave);

    document.addEventListener("visibilitychange", sync);
    mq.addEventListener("change", sync);
    short = inDialog && el.clientHeight <= 320;

    return () => {
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", sync);
      mq.removeEventListener("change", sync);
      clear();
      el.classList.remove("ps-c3s-run");
      el.removeAttribute("data-beat");
    };
  }, [pairCount, ask, commit, resync]);

  return ref;
}

function C3SSend(): ReactElement {
  return (
    <span className="ps-c3s-send">
      <svg viewBox="0 0 12 12" role="presentation" aria-hidden="true" focusable="false">
        <path
          d="M6 10.2 L6 2.6 M2.7 5.9 L6 2.4 L9.3 5.9"
          fill="none"
          stroke="var(--color-white, #ffffff)"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function AutomationVisualScene(): ReactElement {
  const [pair, setPair] = useState(0);
  const [ahead, setAhead] = useState(false);
  const ask = useCallback(() => setAhead(true), []);
  const commit = useCallback(() => {
    setPair((p) => (p + 1) % C3S_PAIRS.length);
    setAhead(false);
  }, []);
  const resync = useCallback(() => setAhead(false), []);
  const root = usePsC3Scene(C3S_PAIRS.length, ask, commit, resync);
  const data = C3S_PAIRS[pair] ?? C3S_PAIRS[0];
  const qData = C3S_PAIRS[ahead ? (pair + 1) % C3S_PAIRS.length : pair] ?? data;
  const bars = c3sHasBars(data);
  const barMax = Math.max(...data.rows.map((r) => r.v));
  const signed = data.rows.some(c3sNeg);

  useEffect(() => {
    const el = root.current;
    if (!el) return;

    const measure = () => {
      const wrap = el.querySelector(".ps-c3s-wrap");
      const qt = el.querySelector(".ps-c3s-qtext");
      const wire = el.querySelector(".ps-c3s-wire");
      const send = el.querySelector(".ps-c3s-send");
      const agent = el.querySelector(".ps-c3s-agent");
      if (!wrap || !qt || !wire || !send || !agent) return;

      const w = wrap.getBoundingClientRect();
      const s = send.getBoundingClientRect();
      const a = agent.getBoundingClientRect();

      el.style.setProperty("--c3s-qw", qt.getBoundingClientRect().width.toFixed(2) + "px");
      el.style.setProperty("--c3s-wire-len", wire.getBoundingClientRect().width.toFixed(2) + "px");
      el.style.setProperty("--c3s-steps", "steps(" + Math.max(1, qData.q.length) + ", end)");

      const sx = s.left + s.width / 2 - w.left;
      const sy = s.top + s.height / 2 - w.top;
      const ax = a.left + a.width * 0.8432 - w.left;
      const ay = a.top + a.height * 0.5949 - w.top;
      el.style.setProperty("--c3s-blob-x", sx.toFixed(2) + "px");
      el.style.setProperty("--c3s-blob-y", sy.toFixed(2) + "px");
      el.style.setProperty("--c3s-blob-dx", (ax - sx).toFixed(2) + "px");
      el.style.setProperty("--c3s-blob-dy", (ay - sy).toFixed(2) + "px");
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [qData.q, root]);

  return (
    <div className="ps-c3s-root ps-c3-k-root" ref={root} aria-hidden="true">
      <div className="ps-c3s-wrap">
        <div className="ps-c3s-marks">
          <div className="ps-c3s-db">
            <span className="ps-c3s-mark">
              <C3Database />
              <span className="ps-c3s-lit">
                <C3Database />
              </span>
            </span>
            <span className="ps-c3s-dblabel">Database</span>
          </div>

          <div className="ps-c3s-wire">
            <span className="ps-c3s-wire__out" />
            <span className="ps-c3s-wire__back" />
            <span className="ps-c3s-packet" />
          </div>

          <div className="ps-c3s-agent">
            <span className="ps-c3s-mark ps-c3s-mark--elara">
              <span className="ps-c3s-elara" />
              <span className="ps-c3s-lit">
                <span className="ps-c3s-elara" />
              </span>
            </span>
            <span className="ps-c3s-aglabel">AI Agent</span>
          </div>
        </div>

        <div className="ps-c3s-stage">
          <div className="ps-c3s-leader" />

          <div className="ps-c3s-panel">
            <div className="ps-c3s-slot ps-c3s-slot--thought">
              <p className="ps-c3s-thought">{C3S_THOUGHT}</p>
            </div>
            <div className="ps-c3s-slot ps-c3s-slot--calc">
              <p className="ps-c3s-calc">
                {C3S_CALC}
                <i className="ps-c3s-calc__caret" />
              </p>
            </div>
            <div className="ps-c3s-slot ps-c3s-slot--ans">
              <div className="ps-c3s-ans">
                <p className="ps-c3s-ans__line">
                  {data.a.map((seg, i) =>
                    seg.em ? <b key={i}>{seg.t}</b> : <span key={i}>{seg.t}</span>
                  )}
                </p>
                <div className={"ps-c3s-bars" + (signed ? " ps-c3s-bars--signed" : "")}>
                  {data.rows.map((r, i) => (
                    <Fragment key={r.lab}>
                      <span className="ps-c3s-bars__lab">{r.lab}</span>
                      {bars ? (
                        <span className="ps-c3s-bars__track">
                          <i
                            className={
                              "ps-c3s-bars__fill ps-c3s-bars__fill--" +
                              (i === 0 ? "a" : "b") +
                              (c3sNeg(r) ? " ps-c3s-bars__fill--neg" : "")
                            }
                            style={{ width: (r.v / barMax) * (signed ? 50 : 100) + "%" }}
                          />
                        </span>
                      ) : (
                        <span className="ps-c3s-bars__nobar" />
                      )}
                      <span className="ps-c3s-bars__fig">{r.fig}</span>
                    </Fragment>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="ps-c3s-stagefoot" />
        </div>

        <div className="ps-c3s-input">
          <div className="ps-c3s-pill">
            <span className="ps-c3s-ghost">Ask anything&#8230;</span>
            <span className="ps-c3s-qwrap">
              <span className="ps-c3s-qtext">{qData.q}</span>
              <span className="ps-c3s-caret" />
            </span>
            <C3SSend />
          </div>
        </div>

        <span className="ps-c3s-blob">
          <span className="ps-c3s-blob__in">
            <C3Bead />
          </span>
        </span>
        <span className="ps-c3s-splash" aria-hidden="true" />
      </div>
    </div>
  );
}

/* ═════════════════════════════════════════════════════════════
   CARD 4: Websites (WebsiteVisual)
   ═════════════════════════════════════════════════════════════ */

export function WebsiteVisual(): ReactElement {
  return (
    <div className="ps-visual-website" aria-hidden="true">
      <div className="ps-wb-browser ps-rv-i" style={{ "--i": 0 } as CssVars}>
        <div className="ps-browser-chrome">
          <div className="ps-browser-dots">
            <span style={{ background: "#FF5F57" }} />
            <span style={{ background: "#FEBC2E" }} />
            <span style={{ background: "#28C840" }} />
          </div>
          <div className="ps-browser-url">
            <span className="ps-browser-url-lock">
              <svg width="8" height="9" viewBox="0 0 8 9" fill="none">
                <rect x="1" y="4" width="6" height="4" rx="1" fill="#94A3B8" />
                <path
                  d="M2.5 4V2.5a1.5 1.5 0 013 0V4"
                  stroke="#94A3B8"
                  strokeWidth="1"
                  fill="none"
                />
              </svg>
            </span>
            yourcompany.com
          </div>
        </div>
        <div className="ps-site-layout">
          <div className="ps-site-nav">
            <div className="ps-site-nav-logo" />
            <div className="ps-site-nav-dots">
              <span />
              <span />
              <span />
            </div>
          </div>
          <div className="ps-site-hero">
            <div className="ps-site-hero-heading" />
            <div className="ps-site-hero-sub" />
            <div className="ps-site-hero-sub ps-site-hero-sub--short" />
          </div>
          <div className="ps-site-cards">
            <div className="ps-site-card">
              <div className="ps-site-card-icon" />
              <div className="ps-site-card-line" />
              <div className="ps-site-card-line ps-site-card-line--short" />
            </div>
            <div className="ps-site-card">
              <div className="ps-site-card-icon" style={{ background: "rgba(99,91,255,0.5)" }} />
              <div className="ps-site-card-line" />
              <div className="ps-site-card-line ps-site-card-line--short" />
            </div>
            <div className="ps-site-card">
              <div className="ps-site-card-icon" style={{ background: "rgba(128,233,255,0.4)" }} />
              <div className="ps-site-card-line" />
              <div className="ps-site-card-line ps-site-card-line--short" />
            </div>
          </div>
        </div>
      </div>

      <div className="ps-phone ps-rv-i" style={{ "--i": 1 } as CssVars}>
        <div className="ps-phone-body">
          <div className="ps-phone-island" />
          <div className="ps-phone-screen">
            <div className="ps-phone-header">
              <div className="ps-phone-header-bar" />
              <div className="ps-phone-header-dot" />
            </div>
            <div className="ps-phone-content">
              <div className="ps-phone-content-block ps-phone-block--blue" />
              <div className="ps-phone-content-block ps-phone-block--gray" />
              <div className="ps-phone-content-block ps-phone-block--blue" />
              <div className="ps-phone-list">
                <div className="ps-phone-list-item">
                  <div className="ps-phone-list-dot" style={{ background: "#1590FF" }} />
                  <div className="ps-phone-list-lines">
                    <span />
                    <span />
                  </div>
                </div>
                <div className="ps-phone-list-item">
                  <div className="ps-phone-list-dot" style={{ background: "#8B5CF6" }} />
                  <div className="ps-phone-list-lines">
                    <span />
                    <span />
                  </div>
                </div>
                <div className="ps-phone-list-item">
                  <div className="ps-phone-list-dot" style={{ background: "#00D4AA" }} />
                  <div className="ps-phone-list-lines">
                    <span />
                    <span />
                  </div>
                </div>
              </div>
            </div>
            <div className="ps-phone-tabs">
              <div className="ps-phone-tab ps-phone-tab--active" />
              <div className="ps-phone-tab" />
              <div className="ps-phone-tab" />
              <div className="ps-phone-tab" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═════════════════════════════════════════════════════════════
   CARD 5: AI and Search Engine Visibility (SearchVisualA)
   ═════════════════════════════════════════════════════════════ */

const C5R_QUERY_A = "who insures oil field crews";
const C5R_QUERY_B = "who hauls oversized loads";
const C5R_QUERY_C = "who services rooftop units";
const C5R_QUERY = C5R_QUERY_A;
const C5R_BIZ = "Your Business";
const C5R_OTHER = "Other Business";
const C5R_LOOP_QUERIES = [C5R_QUERY_A, C5R_QUERY_B, C5R_QUERY_C] as const;

const C5R_T = {
  settle: 450,
  firstDwell: 2600,
  back: 22,
  gap: 240,
  type: 40,
  space: 80,
  submit: 320,
  loading: 520,
  rowDur: 260,
  rowStep: 70,
  dwell: 2200,
} as const;

const C5R_REDUCE_MQ = "(prefers-reduced-motion: reduce)";

function useSearchLoop(rootRef: React.RefObject<HTMLDivElement | null>) {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia(C5R_REDUCE_MQ);
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof window === "undefined") return;
    if (reduced || window.matchMedia(C5R_REDUCE_MQ).matches) return;

    const q = root.querySelector<HTMLElement>(".ps-c5r-q");
    const results = root.querySelector<HTMLElement>(".ps-c5r-results");
    if (!q || !results) return;

    const rows = Array.from(results.querySelectorAll<HTMLElement>(".ps-c5r-row"));
    if (rows.length === 0) return;

    let disposed = false;
    let armed = false;
    const timers = new Set<number>();
    const holds = new Set<string>();
    let pend: { fn: () => void; ms: number; at: number; id: number } | null = null;

    const armPend = () => {
      if (disposed || !pend || pend.id) return;
      const step = pend;
      step.at = performance.now();
      const id = window.setTimeout(() => {
        timers.delete(id);
        if (disposed || pend !== step) return;
        pend = null;
        step.fn();
      }, step.ms);
      step.id = id;
      timers.add(id);
    };

    const after = (ms: number, fn: () => void) => {
      pend = { fn, ms, at: 0, id: 0 };
      if (holds.size === 0) armPend();
    };

    const freeze = () => {
      if (!pend || !pend.id) return;
      window.clearTimeout(pend.id);
      timers.delete(pend.id);
      pend.ms = Math.max(0, pend.ms - (performance.now() - pend.at));
      pend.id = 0;
    };

    const setHold = (reason: string, on: boolean) => {
      const before = holds.size > 0;
      if (on) holds.add(reason);
      else holds.delete(reason);
      const now = holds.size > 0;
      if (now === before) return;
      root.classList.toggle("ps-c5r-hold", now);
      if (now) freeze();
      else armPend();
    };

    const beat = (name: string) => {
      root.dataset.c5rBeat = name;
    };

    const visibleRows = () =>
      rows.filter((r) => window.getComputedStyle(r).display !== "none").length;

    let qi = 0;

    const erase = () => {
      const t = q.textContent ?? "";
      if (t.length === 0) {
        beat("empty");
        after(C5R_T.gap, startType);
        return;
      }
      q.textContent = t.slice(0, -1);
      after(C5R_T.back, erase);
    };

    const startCycle = () => {
      beat("erasing");
      erase();
    };

    const typeNext = (i: number) => {
      const target = C5R_LOOP_QUERIES[qi];
      if (i >= target.length) {
        beat("submitted");
        after(C5R_T.submit, load);
        return;
      }
      q.textContent = target.slice(0, i + 1);
      after(C5R_T.type + (target[i] === " " ? C5R_T.space : 0), () => typeNext(i + 1));
    };

    const startType = () => {
      qi = (qi + 1) % C5R_LOOP_QUERIES.length;
      beat("typing");
      typeNext(0);
    };

    const load = () => {
      beat("loading");
      after(C5R_T.loading, resolveRows);
    };

    const resolveRows = () => {
      beat("resolving");
      const n = Math.max(1, visibleRows());
      after(C5R_T.rowDur + (n - 1) * C5R_T.rowStep, dwell);
    };

    const dwell = () => {
      beat("dwell");
      after(C5R_T.dwell, startCycle);
    };

    const start = () => {
      if (armed || disposed) return;
      armed = true;
      root.classList.add("ps-c5r-run");
      beat("dwell");
      after(C5R_T.firstDwell, startCycle);
    };

    const box = root.closest<HTMLElement>(".ps-bento-card");
    const boxSettled = () =>
      !!box && box.style.opacity === "1" && box.style.transform === "";
    let mo: MutationObserver | null = null;

    const stopWatchingBox = () => {
      if (mo) {
        mo.disconnect();
        mo = null;
      }
      if (box) box.removeEventListener("ps-interior-reveal", onRevealed);
    };

    function onRevealed() {
      if (disposed || armed || pend) return;
      stopWatchingBox();
      after(C5R_T.settle, start);
    }

    const onBoxStyle = () => {
      if (disposed || armed || !boxSettled()) return;
      onRevealed();
    };

    const io = new IntersectionObserver(
      (entries) => {
        const e = entries[entries.length - 1];
        if (!e) return;
        setHold("offscreen", !e.isIntersecting);
        if (e.isIntersecting && !box) onRevealed();
      },
      { threshold: 0.25 }
    );

    const inDialog = !box;
    const sheetOpen = () => document.body.dataset.psDialog === "open";
    const syncCovered = () => {
      if (inDialog) return;
      setHold("covered", sheetOpen());
    };
    const sheetMo = new MutationObserver(syncCovered);

    const hoverTarget: HTMLElement = box ?? root;
    const onEnter = () => setHold("hover", true);
    const onLeave = () => setHold("hover", false);
    const onFocusIn = () => setHold("focus", true);
    const onFocusOut = () => setHold("focus", false);
    const onVis = () => setHold("hidden", document.visibilityState === "hidden");

    holds.add("offscreen");
    root.classList.add("ps-c5r-hold");

    io.observe(root);
    hoverTarget.addEventListener("mouseenter", onEnter);
    hoverTarget.addEventListener("mouseleave", onLeave);
    hoverTarget.addEventListener("focusin", onFocusIn);
    hoverTarget.addEventListener("focusout", onFocusOut);
    document.addEventListener("visibilitychange", onVis);
    onVis();
    syncCovered();
    if (!inDialog) {
      sheetMo.observe(document.body, {
        attributes: true,
        attributeFilter: ["data-ps-dialog"],
      });
    }

    if (box) {
      if (box.dataset.psReveal === "done" || boxSettled()) {
        onRevealed();
      } else {
        box.addEventListener("ps-interior-reveal", onRevealed);
        mo = new MutationObserver(onBoxStyle);
        mo.observe(box, { attributes: true, attributeFilter: ["style"] });
      }
    }

    return () => {
      disposed = true;
      for (const id of timers) window.clearTimeout(id);
      timers.clear();
      pend = null;
      holds.clear();
      io.disconnect();
      sheetMo.disconnect();
      stopWatchingBox();
      hoverTarget.removeEventListener("mouseenter", onEnter);
      hoverTarget.removeEventListener("mouseleave", onLeave);
      hoverTarget.removeEventListener("focusin", onFocusIn);
      hoverTarget.removeEventListener("focusout", onFocusOut);
      document.removeEventListener("visibilitychange", onVis);
      root.classList.remove("ps-c5r-run", "ps-c5r-hold");
      delete root.dataset.c5rBeat;
      q.textContent = C5R_QUERY;
    };
  }, [rootRef, reduced]);
}

function Magnifier(): ReactElement {
  return (
    <svg
      className="ps-c5r-mag"
      viewBox="0 0 16 16"
      fill="none"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <circle cx="6.8" cy="6.8" r="4.6" stroke="currentColor" strokeWidth="1.6" />
      <path d="M10.4 10.4 L14 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function SearchField(): ReactElement {
  return (
    <div className="ps-c5r-field ps-rv-i" style={{ "--i": 0 } as CssVars}>
      <Magnifier />
      <span className="ps-c5r-q">{C5R_QUERY}</span>
      <span className="ps-c5r-caret" />
      <span className="ps-c5r-load" />
    </div>
  );
}

function ResultRow({
  ours = false,
  label,
  w,
  n,
}: {
  ours?: boolean;
  label?: string;
  w?: string;
  n?: number;
}): ReactElement {
  if (ours) {
    return (
      <div
        className="ps-c5r-row ps-c5r-row--ours"
        style={n === undefined ? undefined : ({ "--n": n } as CssVars)}
      >
        <span className="ps-c5r-rowhead">
          <span className="ps-c5r-mark" />
          <span className="ps-c5r-domain" />
        </span>
        <span className="ps-c5r-biz">{C5R_BIZ}</span>
        <span className="ps-c5r-line ps-c5r-line--a" />
        <span className="ps-c5r-line ps-c5r-line--b" />
      </div>
    );
  }
  return (
    <div
      className={`ps-c5r-row ps-c5r-row--rest${label ? " ps-c5r-row--named" : ""}`}
      style={
        n === undefined
          ? ({ "--w": w } as CssVars)
          : ({ "--w": w, "--n": n } as CssVars)
      }
    >
      <span className="ps-c5r-rowhead">
        <span className="ps-c5r-mark" />
        {label ? <span className="ps-c5r-other">{label}</span> : <span className="ps-c5r-domain" />}
      </span>
      <span className="ps-c5r-title" />
    </div>
  );
}

export function SearchVisualA(): ReactElement {
  const rootRef = useRef<HTMLDivElement | null>(null);
  useSearchLoop(rootRef);

  return (
    <div
      className="ps-c5r-root ps-c5r-a"
      ref={rootRef}
      style={{ "--rv-lift": "0px" } as CssVars}
      aria-hidden="true"
    >
      <div className="ps-c5r-stage">
        <SearchField />
        <div className="ps-c5r-results ps-rv-i" style={{ "--i": 1 } as CssVars}>
          <ResultRow ours n={0} />
          <ResultRow label={C5R_OTHER} w="100%" n={1} />
          <ResultRow label={C5R_OTHER} w="92%" n={2} />
          <ResultRow label={C5R_OTHER} w="84%" n={3} />
        </div>
      </div>
    </div>
  );
}

export function renderPillarVisual(variant: PillarVariant): ReactElement {
  switch (variant) {
    case "software":
      return <DashboardVisualA />;
    case "automation":
      return <AutoFlowCarousel />;
    case "ai":
      return <AutomationVisualScene />;
    case "websites":
      return <WebsiteVisual />;
    case "visibility":
      return <SearchVisualA />;
  }
}
