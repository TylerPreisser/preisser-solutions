import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { createPortal } from "react-dom";
import { loadShowcase, peekShowcase } from "@/data/showcase";
import type {
  ShowcaseClient,
  ShowcaseLayerMode,
  ShowcaseLayerProps,
} from "@/types/showcase";
import { BeatView } from "./BeatView";
import {
  isSheetLayout,
  onEntranceEnd,
  prefersReduced,
  useShowcaseBackgroundInert,
  useShowcaseOpenLock,
  useShowcaseScrollLock,
} from "./ShowcaseShell";
import "@/styles/showcase/shell.css";
import "@/styles/showcase/window.css";
import "@/styles/showcase/scenes.css";

/**
 * Full Round-2 Showcase modal layer. Dynamically imported on intent so heavy
 * beat/scene CSS and interactive components never ship on initial home load.
 *
 * - Desktop (`>=900px` fine pointer): centered glass window growing out of
 *   the card (`min(100% - 96px, 1248px)` x `min(100% - 64px, 940px)`), hover
 *   leave grace (400 ms after pointer enters final box) or pinned modal.
 * - Mobile (`<900px` or coarse pointer): opaque bottom sheet with swipe-down
 *   dismiss, sticky tabs, and >=44 px touch targets.
 */

export type LayerMode = ShowcaseLayerMode;
export { isSheetLayout };

const LEAVE_MS = 400;
const DISMISS_PX = 96;
const DISMISS_V = 0.6;
const DRAG_ZONE = 72;
const HANDOFF_MS = 250;
const CUE = 32;

const restStarts = (tabs: HTMLElement[]) =>
  tabs.map((t, i) => (i === 0 ? 0 : t.offsetLeft - CUE - 4));

export function ShowcaseLayer(props: ShowcaseLayerProps) {
  const [show, setShow] = useState<ShowcaseClient | null>(() =>
    peekShowcase(props.slug),
  );
  const { slug } = props;
  const closeRef = useRef(props.onClose);
  closeRef.current = props.onClose;

  useEffect(() => {
    let on = true;
    loadShowcase(slug).then(
      (c) => {
        if (on) setShow((cur) => cur ?? c);
      },
      () => {
        if (on) closeRef.current();
      },
    );
    return () => {
      on = false;
    };
  }, [slug]);

  return show ? <Layer {...props} show={show} /> : null;
}

export default ShowcaseLayer;

type Phase = "measure" | "from" | "open" | "leave";

function Layer({
  show,
  anchor,
  mode,
  armed = false,
  handoff = false,
  onClose,
}: ShowcaseLayerProps & { show: ShowcaseClient }) {
  const [sheet] = useState(isSheetLayout);
  const [reduced] = useState(prefersReduced);
  const [phase, setPhase] = useState<Phase>(
    sheet || handoff ? "open" : "measure",
  );
  const [cameIn, setCameIn] = useState(reduced);

  const boxRef = useRef<HTMLDivElement>(null);
  const finalBox = useRef<DOMRect | null>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (cameIn || phase !== "open") return;
    if (handoff) {
      const t = window.setTimeout(() => setCameIn(true), HANDOFF_MS);
      return () => window.clearTimeout(t);
    }
    const box = boxRef.current;
    if (!box) return;
    return onEntranceEnd(box, sheet, () => setCameIn(true));
  }, [cameIn, phase, sheet, handoff]);

  const [at, setAt] = useState(0);
  const [built, setBuilt] = useState<ReadonlySet<number>>(() => new Set([0]));
  useEffect(() => {
    setBuilt((b) => (b.has(at) ? b : new Set(b).add(at)));
  }, [at]);

  const [pinned, setPinned] = useState(mode === "pinned");
  const [from, setFrom] = useState<string | undefined>(undefined);
  const [line, setLine] = useState("");

  const beats = show.beats;
  const uid = useId();
  const titleId = `${uid}-name`;
  const tabId = (i: number) => `${uid}-tab-${i}`;
  const panelId = (i: number) => `${uid}-panel-${i}`;
  const [variant] = useState<"desk" | "phone">(() =>
    sheet && window.innerWidth < 600 ? "phone" : "desk",
  );
  const modal = pinned || sheet;

  // Measure desktop grow-from-card geometry before opening.
  useLayoutEffect(() => {
    if (sheet || armed) return;
    const box = boxRef.current;
    if (!box) return;
    const w = box.getBoundingClientRect();
    finalBox.current = w;
    if (handoff) return;
    const c = anchor.getBoundingClientRect();
    const sx = c.width / w.width;
    const dx = c.left + c.width / 2 - (w.left + w.width / 2);
    const dy = c.top + c.height / 2 - (w.top + w.height / 2);
    setFrom(
      `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${sx.toFixed(3)})`,
    );
    setPhase("from");
  }, [anchor, sheet, armed, handoff]);

  useEffect(() => {
    if (phase !== "from") return;
    let r2 = 0;
    const r1 = requestAnimationFrame(() => {
      r2 = requestAnimationFrame(() => setPhase("open"));
    });
    return () => {
      cancelAnimationFrame(r1);
      cancelAnimationFrame(r2);
    };
  }, [phase]);

  useEffect(() => {
    if (sheet) return;
    const onResize = () => {
      const box = boxRef.current;
      if (box && phase === "open") finalBox.current = box.getBoundingClientRect();
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [sheet, phase]);

  // Ref-counted page open, scroll lock, and modal background inert.
  // Declared BEFORE the return-focus effect so background inert is always released first.
  useShowcaseOpenLock(!armed, sheet);
  useShowcaseScrollLock(!armed && (cameIn || handoff));
  useShowcaseBackgroundInert(modal && !armed && phase !== "leave");

  const closing = useRef(false);
  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    setPhase("leave");
    window.setTimeout(onClose, reduced ? 120 : sheet ? 230 : 200);
  }, [onClose, reduced, sheet]);

  // Hover mode: stays open until pointer enters final box once, then closes 400 ms after exit.
  const inside = useRef(true);
  const leaveTimer = useRef<number | undefined>(undefined);
  const hover = !pinned && !sheet;

  const armLeave = useCallback(() => {
    if (leaveTimer.current !== undefined) return;
    leaveTimer.current = window.setTimeout(() => {
      leaveTimer.current = undefined;
      if (!inside.current) close();
    }, LEAVE_MS);
  }, [close]);

  const disarmLeave = () => {
    window.clearTimeout(leaveTimer.current);
    leaveTimer.current = undefined;
  };

  useEffect(() => () => window.clearTimeout(leaveTimer.current), []);
  useEffect(() => {
    if (!hover) disarmLeave();
  }, [hover]);

  const entered = useRef(false);
  const inFinal = (e: ReactPointerEvent) => {
    const fin = finalBox.current;
    return fin
      ? e.clientX >= fin.left &&
          e.clientX <= fin.right &&
          e.clientY >= fin.top &&
          e.clientY <= fin.bottom
      : false;
  };

  const onWinEnter = (e: ReactPointerEvent) => {
    inside.current = true;
    if (inFinal(e)) entered.current = true;
    disarmLeave();
  };
  const onWinMove = (e: ReactPointerEvent) => {
    if (!entered.current && inFinal(e)) entered.current = true;
  };
  const onWinLeave = (e: ReactPointerEvent) => {
    if (!hover || !entered.current) return;
    const edge =
      e.clientX <= 0 ||
      e.clientY <= 0 ||
      e.clientX >= window.innerWidth - 1 ||
      e.clientY >= window.innerHeight - 1;
    if (edge) return;
    inside.current = false;
    armLeave();
  };
  const onScrimMove = (e: ReactPointerEvent) => {
    if (!hover || !entered.current || inFinal(e)) return;
    inside.current = false;
    armLeave();
  };

  // Keyboard Escape closes the modal.
  useEffect(() => {
    if (armed) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [close, armed]);

  // Modal focus management: focus close button on open, return focus to trigger on close.
  const openedModal = useRef(modal);
  const pinnedRef = useRef(pinned);
  pinnedRef.current = pinned;
  const focused = useRef(false);

  useEffect(() => {
    if (!openedModal.current || focused.current || phase === "measure" || armed) {
      return;
    }
    focused.current = true;
    closeBtn.current?.focus({ preventScroll: true });
  }, [phase, armed]);

  useEffect(() => {
    const returnTo = handoff
      ? anchor.querySelector<HTMLElement>('[aria-haspopup="dialog"]')
      : openedModal.current
        ? (document.activeElement as HTMLElement | null)
        : null;
    return () => {
      const back =
        returnTo ??
        (pinnedRef.current
          ? anchor.querySelector<HTMLElement>('[aria-haspopup="dialog"]')
          : null);
      back?.focus?.({ preventScroll: true });
    };
  }, [anchor, handoff]);

  // Focus trap sentinels for Tab wrap around cross-origin iframe boundaries.
  const focusables = () =>
    boxRef.current
      ? [
          ...boxRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex="0"]',
          ),
        ].filter(
          (el) =>
            !el.closest("[inert]") &&
            !el.hasAttribute("data-sentinel") &&
            el.getClientRects().length > 0,
        )
      : [];
  const toFirst = () => closeBtn.current?.focus();
  const toLast = () => {
    const f = focusables();
    (f[f.length - 1] ?? closeBtn.current)?.focus();
  };

  // Tabs: roving tabindex, ArrowLeft/ArrowRight wrap, Home/End.
  const tabsRef = useRef<HTMLDivElement>(null);
  const choose = (i: number, focus = false) => {
    const n = beats.length;
    const k = ((i % n) + n) % n;
    setAt(k);
    if (focus) document.getElementById(tabId(k))?.focus();
  };
  const onTabKey = (e: ReactKeyboardEvent) => {
    const key = e.key;
    if (key === "ArrowRight") choose(at + 1, true);
    else if (key === "ArrowLeft") choose(at - 1, true);
    else if (key === "Home") choose(0, true);
    else if (key === "End") choose(beats.length - 1, true);
    else return;
    e.preventDefault();
  };

  // Horizontal scroll strip when tabs exceed bar width (e.g. Duffer's 5 tabs on phone).
  const [scrollTabs, setScrollTabs] = useState(false);

  const padEnd = useCallback(() => {
    const track = tabsRef.current;
    if (!track) return;
    const tabs = [...track.querySelectorAll<HTMLElement>(".sc-tabs__tab")];
    let pad = "";
    if (track.hasAttribute("data-scroll") && tabs.length) {
      const last = tabs[tabs.length - 1];
      const end = last.offsetLeft + last.offsetWidth + 4;
      const cw = track.clientWidth;
      const start = restStarts(tabs).find((x) => x + cw >= end);
      const extra =
        start === undefined ? 0 : Math.max(0, Math.ceil(start + cw - end));
      if (extra > 0) pad = `${4 + extra}px`;
    }
    if (track.style.paddingRight !== pad) track.style.paddingRight = pad;
  }, []);

  const keepInView = useCallback(
    (smooth: boolean) => {
      const track = tabsRef.current;
      if (!track || !track.hasAttribute("data-scroll")) return;
      const t = track.querySelector<HTMLElement>('[aria-selected="true"]');
      if (!t) return;
      const cw = track.clientWidth;
      const max = Math.max(0, track.scrollWidth - cw);
      const L = t.offsetLeft;
      const R = L + t.offsetWidth;
      const CLEAR = CUE + 4;
      const fits = (c: number) =>
        (c <= 0.5 || L - c >= CLEAR) && (c >= max - 0.5 || c + cw - R >= CLEAR);
      const tabs = [...track.querySelectorAll<HTMLElement>(".sc-tabs__tab")];
      const starts = [
        0,
        max,
        ...restStarts(tabs).map((x) => Math.min(max, Math.max(0, x))),
      ];
      let ok = starts.filter(fits);
      if (!ok.length) {
        ok = [L - CLEAR, R + CLEAR - cw]
          .map((c) => Math.min(max, Math.max(0, c)))
          .filter(fits)
          .slice(0, 1);
      }
      const now = track.scrollLeft;
      const left = ok.length
        ? ok.reduce(
            (best, c) =>
              Math.abs(c - now) < Math.abs(best - now) ? c : best,
            ok[0],
          )
        : Math.min(max, Math.max(0, L - (cw - (R - L)) / 2));
      if (Math.abs(left - now) > 0.5) {
        track.scrollTo({
          left,
          behavior: smooth && !reduced ? "smooth" : "auto",
        });
      }
    },
    [reduced],
  );

  const edges = useCallback(() => {
    const track = tabsRef.current;
    if (!track) return;
    const on = track.hasAttribute("data-scroll");
    const left = on && track.scrollLeft > 1;
    const right =
      on && track.scrollLeft + track.clientWidth < track.scrollWidth - 1;
    track.toggleAttribute("data-fade-l", left);
    track.toggleAttribute("data-fade-r", right);
    const box = track.getBoundingClientRect();
    const lo = box.left + (left ? CUE : 0);
    const hi = box.right - (right ? CUE : 0);
    track.querySelectorAll<HTMLElement>(".sc-tabs__tab").forEach((t) => {
      const r = document.createRange();
      r.selectNodeContents(t);
      const b = r.getBoundingClientRect();
      const shown =
        b.width > 0
          ? (Math.min(b.right, hi) - Math.max(b.left, lo)) / b.width
          : 1;
      const peeks = shown >= 0.4 && (b.width >= 40 || shown >= 0.999);
      t.toggleAttribute(
        "data-peek",
        on && !peeks && t.getAttribute("aria-selected") !== "true",
      );
    });
  }, []);

  useEffect(() => {
    const track = tabsRef.current;
    if (!track) return;
    let live = true;
    const fit = () => {
      if (!live) return;
      let need = 8;
      track.querySelectorAll<HTMLElement>(".sc-tabs__tab").forEach((t) => {
        const r = document.createRange();
        r.selectNodeContents(t);
        need += r.getBoundingClientRect().width + 20;
      });
      setScrollTabs(need > track.clientWidth + 1);
      requestAnimationFrame(() => {
        padEnd();
        keepInView(false);
        edges();
      });
    };
    fit();
    document.fonts?.ready.then(fit).catch(() => {});
    const ro = new ResizeObserver(fit);
    ro.observe(track);
    return () => {
      live = false;
      ro.disconnect();
    };
  }, [edges, keepInView, padEnd]);

  const scrolledOnce = useRef(false);
  useEffect(() => {
    if (scrollTabs) {
      padEnd();
      keepInView(scrolledOnce.current);
      scrolledOnce.current = true;
    }
    edges();
  }, [at, scrollTabs, keepInView, edges, padEnd]);

  // Animated active pill indicator measured against the active tab button.
  const [pill, setPill] = useState<{
    x: number;
    w: number;
    ready: boolean;
  } | null>(null);
  useEffect(() => {
    const track = tabsRef.current;
    if (!track) return;
    let live = true;
    const measure = () => {
      const t = track.querySelector<HTMLElement>('[aria-selected="true"]');
      if (!t || !live) return;
      setPill((p) => ({ x: t.offsetLeft, w: t.offsetWidth, ready: p !== null }));
    };
    measure();
    document.fonts?.ready.then(measure).catch(() => {});
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    track.querySelectorAll(".sc-tabs__tab").forEach((t) => ro.observe(t));
    return () => {
      live = false;
      ro.disconnect();
    };
  }, [at, scrollTabs]);

  // Mobile sheet swipe-down dismiss from grip and header row.
  const drag = useRef<{
    y0: number;
    y: number;
    t: number;
    v: number;
    id: number;
    moved: boolean;
  } | null>(null);
  const [dragY, setDragY] = useState<number | null>(null);
  const [settled, setSettled] = useState(handoff);

  useEffect(() => {
    if (!sheet || phase !== "open" || settled) return;
    const box = boxRef.current;
    if (!box) return;
    if (reduced) {
      setSettled(true);
      return;
    }
    return onEntranceEnd(box, true, () => setSettled(true));
  }, [sheet, phase, settled, reduced]);

  // Hide background page layers while the opaque sheet covers the viewport (saves iOS compositing RAM).
  const covered = sheet && phase === "open" && settled && dragY === null;
  useEffect(() => {
    if (!covered) return;
    const html = document.documentElement;
    const prevBg = html.style.backgroundColor;
    html.classList.add("sc-sheet-covered");
    html.style.backgroundColor = "#0a1628";
    return () => {
      html.classList.remove("sc-sheet-covered");
      html.style.backgroundColor = prevBg;
    };
  }, [covered]);

  const onSheetDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    const box = boxRef.current;
    if (!box || phase !== "open") return;
    const top = box.getBoundingClientRect().top;
    if (
      e.clientY - top > DRAG_ZONE ||
      (e.target as HTMLElement).closest(".sc-tabs")
    ) {
      return;
    }
    drag.current = {
      y0: e.clientY,
      y: e.clientY,
      t: e.timeStamp,
      v: 0,
      id: e.pointerId,
      moved: false,
    };
  };

  const onSheetMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dt = Math.max(1, e.timeStamp - d.t);
    d.v = (e.clientY - d.y) / dt;
    d.y = e.clientY;
    d.t = e.timeStamp;
    const dy = Math.max(0, e.clientY - d.y0);
    if (!d.moved && dy > 4) {
      d.moved = true;
      boxRef.current?.setPointerCapture(e.pointerId);
    }
    if (d.moved) setDragY(dy);
  };

  const onSheetUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d || !d.moved) return;
    const dy = Math.max(0, e.clientY - d.y0);
    const v = e.timeStamp - d.t > 80 ? 0 : d.v;
    if (dy > DISMISS_PX || v > DISMISS_V) {
      close();
    } else {
      setDragY(null);
    }
  };

  const opened = phase === "open" || phase === "leave";
  const scrimProps = {
    className: `sc-scrim ${sheet ? "sc-scrim--sheet" : "sc-scrim--pop"}`,
    "data-phase": phase,
    "aria-hidden": true as const,
    onPointerDown: close,
    onPointerMove: sheet ? undefined : onScrimMove,
  };

  const head = (
    <div className="sc-head">
      <button
        type="button"
        className="sc-close"
        ref={closeBtn}
        onClick={close}
        aria-label={`Close ${show.name}`}
      >
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
          <path
            d="M2 2l10 10M12 2 2 12"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </button>
      <p className="sc-head__name" id={titleId}>
        {show.short}
      </p>
      <div
        className="sc-tabs"
        role="tablist"
        aria-label={show.name}
        ref={tabsRef}
        onKeyDown={onTabKey}
        data-scroll={scrollTabs ? "" : undefined}
        onScroll={scrollTabs ? edges : undefined}
      >
        <span
          className="sc-tabs__pill"
          data-ready={pill?.ready ? "" : undefined}
          aria-hidden="true"
          style={
            pill
              ? ({
                  width: pill.w,
                  transform: `translateX(${pill.x}px)`,
                } as CSSProperties)
              : { opacity: 0 }
          }
        />
        {beats.map((b, i) => (
          <button
            key={b.tab}
            id={tabId(i)}
            type="button"
            role="tab"
            className="sc-tabs__tab"
            aria-selected={at === i}
            aria-controls={panelId(i)}
            tabIndex={at === i ? 0 : -1}
            onClick={() => choose(i)}
          >
            {b.tab}
          </button>
        ))}
      </div>
      <span className="sc-tabs__ground" aria-hidden="true" />
      <span className="sc-tabs__more" data-side="l" aria-hidden="true">
        <svg viewBox="0 0 16 16" width="14" height="14">
          <path d="M10 3.5 5.5 8l4.5 4.5" />
        </svg>
      </span>
      <span className="sc-tabs__more" data-side="r" aria-hidden="true">
        <svg viewBox="0 0 16 16" width="14" height="14">
          <path d="M6 3.5 10.5 8 6 12.5" />
        </svg>
      </span>
    </div>
  );

  const panel = (
    <div className="sc-panel">
      {beats.map((b, i) => (
        <div
          key={b.tab}
          id={panelId(i)}
          className="sc-beat"
          role="tabpanel"
          aria-labelledby={tabId(i)}
          data-on={i === at ? "" : undefined}
          aria-hidden={i !== at || undefined}
          inert={i !== at || undefined}
        >
          {built.has(i) || i === at ? (
            <BeatView
              client={show}
              beat={b}
              variant={variant}
              active={opened && cameIn && i === at}
              fill
              reduced={reduced}
              onCaption={
                i === at
                  ? (l) => setLine((p) => (p === l ? p : l))
                  : undefined
              }
              onHold={() => {
                if (!pinned) setPinned(true);
              }}
            />
          ) : null}
        </div>
      ))}
      <p className="ps-visually-hidden" aria-live="polite">
        {line}
      </p>
    </div>
  );

  const dialogProps = {
    role: "dialog" as const,
    "aria-modal": modal || undefined,
    "aria-labelledby": titleId,
  };
  const sentinel = (to: () => void) =>
    modal ? (
      <span
        tabIndex={0}
        data-sentinel=""
        className="sc-sentinel"
        onFocus={to}
        aria-hidden="true"
      />
    ) : null;

  if (sheet) {
    const sheetStyle =
      dragY !== null && phase !== "leave"
        ? ({ "--sc-drag-y": `${dragY}px` } as CSSProperties)
        : undefined;
    return createPortal(
      <div className="sc-root" data-handoff={handoff ? "" : undefined}>
        <div {...scrimProps} />
        <div
          ref={boxRef}
          className="sc-sheet"
          data-phase={phase}
          data-drag={dragY !== null && phase !== "leave" ? "" : undefined}
          data-settled={settled && phase === "open" ? "" : undefined}
          data-rise={!settled && phase === "open" ? "" : undefined}
          style={sheetStyle}
          onPointerDown={onSheetDown}
          onPointerMove={onSheetMove}
          onPointerUp={onSheetUp}
          onPointerCancel={onSheetUp}
          {...dialogProps}
        >
          {sentinel(toLast)}
          <div className="sc-sheet__grip" aria-hidden="true" />
          {head}
          {panel}
          {sentinel(toFirst)}
        </div>
      </div>,
      document.body,
    );
  }

  const popStyle =
    phase === "from" && from
      ? ({ "--sc-from": from } as CSSProperties)
      : undefined;

  return createPortal(
    <div
      className="sc-root"
      data-armed={armed ? "" : undefined}
      data-handoff={handoff ? "" : undefined}
      aria-hidden={armed || undefined}
      inert={armed || undefined}
    >
      <div {...scrimProps} />
      <div
        ref={boxRef}
        className="sc-pop sc-glass"
        data-phase={phase}
        data-mode={pinned ? "pinned" : "hover"}
        style={popStyle}
        onPointerEnter={onWinEnter}
        onPointerMove={hover ? onWinMove : undefined}
        onPointerLeave={onWinLeave}
        onPointerDownCapture={() => {
          if (!pinned) setPinned(true);
        }}
        {...dialogProps}
      >
        {sentinel(toLast)}
        <span className="sc-sheen" aria-hidden="true" />
        {head}
        {panel}
        {sentinel(toFirst)}
      </div>
    </div>,
    document.body,
  );
}
