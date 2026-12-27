import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import type { DemoScreenBeat, DemoTab } from "@/types/demo-stage";
import { BeatHead } from "./Beat";
import { StepControls } from "./StepControls";
import { BAR_CLEARANCE_PX, useStageTimeline } from "./useStageTimeline";

const TOUR_DWELL_MS = 2200;
const MANUAL_SCROLL_STOP_PX = 300;
const OWN_SCROLL_IDLE_MS = 200;
const OWN_SCROLL_START_MS = 400;
const USER_INPUT_MS = 1500;
const LIST_STILL_FRAMES = 6;
const LIST_REST_MAX_MS = 1500;
const USER_INPUTS = ["wheel", "touchstart", "touchmove", "keydown", "pointerdown"] as const;
const SCROLL_KEYS: ReadonlySet<string> = new Set([
  " ",
  "PageDown",
  "PageUp",
  "Home",
  "End",
  "ArrowDown",
  "ArrowUp",
]);
const TOUCH_SLOP_PX = 10;

function isScrollGesture(e: Event, touchStartY: number): boolean {
  if (e.type === "wheel") return true;
  if (e.type === "touchmove") {
    const t = (e as TouchEvent).touches[0];
    return t !== undefined && Math.abs(t.clientY - touchStartY) > TOUCH_SLOP_PX;
  }
  if (e.type === "keydown") {
    const target = e.target as Element | null;
    if (target?.closest?.('[role="tablist"], input, textarea, select, [contenteditable="true"]')) return false;
    return SCROLL_KEYS.has((e as globalThis.KeyboardEvent).key);
  }
  return false;
}

const LAND_STILL_FRAMES = 9;
const LAND_RETRIES = 2;
const LAND_MAX_MS = 4000;

interface TourScroll {
  follows: () => boolean;
  settled: () => boolean;
  mayScroll: () => boolean;
  markOwnScroll: () => void;
  holdOwnScroll: () => void;
  releaseOwnScroll: () => void;
}

export type TabbedScreenBeat = DemoScreenBeat & { tabs: readonly DemoTab[] };
export interface TabSlots {
  before?: ReactNode;
  screen: ReactNode;
}

export function TabbedScreen({ beat, panels }: { beat: TabbedScreenBeat; panels: Readonly<Record<string, TabSlots>> }) {
  const [js, setJs] = useState(false);
  const [active, setActive] = useState(0);
  const [touring, setTouring] = useState(false);
  const [playKeys, setPlayKeys] = useState<number[]>(() => beat.tabs.map(() => 0));
  const played = useRef<Set<number>>(new Set([0]));
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const barRef = useRef<HTMLDivElement | null>(null);
  const touringRef = useRef(false);
  const tourTimer = useRef(0);
  const guard = useRef({
    touring: false,
    follow: false,
    own: false,
    held: false,
    base: 0,
    timer: 0,
    input: -Infinity,
    gesture: -Infinity,
    ownAt: Infinity,
    touchY: 0,
  });

  const tour = useMemo<TourScroll>(() => {
    const g = guard.current;
    const land = () => {
      g.own = false;
      g.base = window.scrollY;
    };
    return {
      follows: () => g.touring && g.follow,
      settled: () => !g.own,
      mayScroll: () => !g.touring || g.follow,
      markOwnScroll: () => {
        if (!g.own) g.ownAt = performance.now();
        g.own = true;
        window.clearTimeout(g.timer);
        if (!g.held) g.timer = window.setTimeout(land, OWN_SCROLL_START_MS);
      },
      holdOwnScroll: () => {
        if (!g.own) g.ownAt = performance.now();
        g.held = true;
        g.own = true;
        window.clearTimeout(g.timer);
      },
      releaseOwnScroll: () => {
        g.held = false;
        window.clearTimeout(g.timer);
        land();
      },
    };
  }, []);

  const [interacted, setInteracted] = useState(false);

  useEffect(() => setJs(true), []);
  useEffect(() => {
    touringRef.current = touring;
  }, [touring]);
  useEffect(() => () => window.clearTimeout(tourTimer.current), []);

  useEffect(() => {
    if (!touring) return;
    const g = guard.current;
    if (!g.own) g.base = window.scrollY;
    const onInput = (e: Event) => {
      g.input = performance.now();
      if (e.type === "touchstart") g.touchY = (e as TouchEvent).touches[0]?.clientY ?? 0;
      if (isScrollGesture(e, g.touchY)) g.gesture = g.input;
    };
    const onScroll = () => {
      const now = performance.now();
      const visitorRecent = now - g.gesture <= USER_INPUT_MS;
      if (g.own && g.follow && (g.gesture > g.ownAt || visitorRecent)) {
        g.follow = false;
        g.own = false;
        g.held = false;
        window.clearTimeout(g.timer);
        return;
      }
      if (g.own) {
        if (g.held) return;
        window.clearTimeout(g.timer);
        g.timer = window.setTimeout(() => {
          g.own = false;
          g.base = window.scrollY;
        }, OWN_SCROLL_IDLE_MS);
        return;
      }
      if (now - g.input > USER_INPUT_MS) {
        g.base = window.scrollY;
        return;
      }
      if (g.follow && Math.abs(window.scrollY - g.base) > MANUAL_SCROLL_STOP_PX) g.follow = false;
    };
    for (const k of USER_INPUTS) window.addEventListener(k, onInput, { capture: true, passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      for (const k of USER_INPUTS) window.removeEventListener(k, onInput, { capture: true });
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(g.timer);
      g.own = false;
      g.held = false;
    };
  }, [touring]);

  const play = useCallback((i: number) => {
    played.current.add(i);
    setPlayKeys((keys) => keys.map((k, j) => (j === i ? k + 1 : k)));
  }, []);

  const stopTour = useCallback(() => {
    window.clearTimeout(tourTimer.current);
    guard.current.touring = false;
    guard.current.follow = false;
    setTouring(false);
  }, []);

  const choose = useCallback(
    (i: number) => {
      stopTour();
      setInteracted(true);
      setActive(i);
      if (!played.current.has(i)) play(i);
    },
    [play, stopTour],
  );

  const startTour = useCallback(() => {
    window.clearTimeout(tourTimer.current);
    guard.current.touring = true;
    guard.current.follow = true;
    guard.current.base = window.scrollY;
    guard.current.gesture = -Infinity;
    setInteracted(true);
    setTouring(true);
    setActive(0);
    play(0);
  }, [play]);

  useEffect(() => {
    if (!interacted) return;
    const btn = tabRefs.current[active];
    const list = btn?.closest<HTMLElement>(".demo-tabs__list");
    if (!btn || !list) return;
    const align = (slack: number) => {
      const listRect = list.getBoundingClientRect();
      const btnRect = btn.getBoundingClientRect();
      if (btnRect.left < listRect.left - slack || btnRect.right > listRect.right + slack) {
        list.scrollLeft += btnRect.left - listRect.left;
      }
    };
    align(0);
    const t0 = performance.now();
    let raf = 0;
    let still = 0;
    let lastX = Number.NaN;
    const frame = () => {
      const x = list.scrollLeft;
      still = x === lastX ? still + 1 : 0;
      lastX = x;
      if (still >= LIST_STILL_FRAMES) {
        raf = 0;
        align(0.5);
        return;
      }
      raf = performance.now() - t0 < LIST_REST_MAX_MS ? requestAnimationFrame(frame) : 0;
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [active, interacted]);

  const onPanelEnd = useCallback(
    (i: number) => {
      if (!touringRef.current) return;
      if (i >= beat.tabs.length - 1) {
        guard.current.touring = false;
        guard.current.follow = false;
        setTouring(false);
        return;
      }
      tourTimer.current = window.setTimeout(() => {
        if (!touringRef.current) return;
        setActive(i + 1);
        play(i + 1);
      }, TOUR_DWELL_MS);
    },
    [beat.tabs.length, play],
  );

  for (const t of beat.tabs) {
    if (!panels[t.id]) throw new Error(`[TabbedScreen ${beat.id}] no panel for tab "${t.id}"`);
  }

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const last = beat.tabs.length - 1;
    const to =
      e.key === "ArrowRight"
        ? active === last
          ? 0
          : active + 1
        : e.key === "ArrowLeft"
          ? active === 0
            ? last
            : active - 1
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? last
              : -1;
    if (to < 0) return;
    e.preventDefault();
    choose(to);
    tabRefs.current[to]?.focus();
  };

  return (
    <div
      className="demo-beat demo-tabs"
      data-beat={beat.id}
      data-beat-kind="screen"
      data-tabs-js={js ? "" : undefined}
    >
      <BeatHead beat={beat} />
      <div className="demo-tabs__bar" ref={barRef}>
        <div className="demo-tabs__list" role="tablist" aria-label={beat.chrome} data-stage-scroller>
          {beat.tabs.map((t, i) => (
            <button
              key={t.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${beat.id}-tab-${t.id}`}
              aria-controls={`${beat.id}-panel-${t.id}`}
              aria-selected={i === active}
              tabIndex={i === active ? 0 : -1}
              className="demo-tabs__tab"
              onClick={() => choose(i)}
              onKeyDown={onKeyDown}
            >
              {t.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="demo-btn demo-tabs__tour"
          aria-pressed={touring}
          onClick={touring ? stopTour : startTour}
        >
          {touring ? "Stop the tour" : "Take the tour"}
        </button>
      </div>
      <p className="demo-tabs__tourcap" aria-live="polite">
        {touring ? beat.tabs[active].tourCaption : ""}
      </p>
      {beat.tabs.map((t, i) => (
        <TabPanel
          key={t.id}
          beatId={beat.id}
          tab={t}
          slots={panels[t.id]}
          index={i}
          active={i === active}
          hidden={js && i !== active}
          playKey={playKeys[i]}
          onEnd={onPanelEnd}
          barRef={barRef}
          interacted={interacted}
          tour={tour}
        />
      ))}
    </div>
  );
}

function TabPanel(props: {
  beatId: string;
  tab: DemoTab;
  slots: TabSlots;
  index: number;
  active: boolean;
  hidden: boolean;
  playKey: number;
  onEnd: (index: number) => void;
  barRef: RefObject<HTMLDivElement | null>;
  interacted: boolean;
  tour: TourScroll;
}) {
  const { beatId, tab, slots, index, active, hidden, playKey, onEnd, barRef, interacted, tour } = props;
  const tl = useStageTimeline(tab.steps, {
    autoplay: index === 0 ? "entry" : "manual",
    onEnd: () => onEnd(index),
    follow: () => active && tour.follows(),
    followReady: tour.settled,
    onScroll: tour.markOwnScroll,
    topInset: () => {
      const bar = barRef.current;
      if (!bar || getComputedStyle(bar).position !== "sticky") return 0;
      const nav = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-height")) || 0;
      return nav + bar.getBoundingClientRect().height + BAR_CLEARANCE_PX;
    },
  });
  const { replay, goto, trackProps } = tl;
  const panelRef = trackProps.ref;

  useEffect(() => {
    if (playKey > 0) replay();
  }, [playKey, replay]);

  useEffect(() => {
    if (!active) goto(tab.steps.length);
  }, [active, goto, tab.steps.length]);

  useEffect(() => {
    if (!active || !interacted) return;
    if (!tour.mayScroll()) return;
    const el = panelRef.current;
    const bar = barRef.current;
    if (!el || !bar) return;
    const nav = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-height")) || 0;
    const barRect = bar.getBoundingClientRect();
    const sticky = getComputedStyle(bar).position === "sticky";
    const offset = sticky ? barRect.height : el.getBoundingClientRect().top - barRect.top;
    el.style.transitionProperty = "none";
    el.style.scrollMarginTop = `${nav + offset}px`;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior: ScrollBehavior = reduced ? "instant" : "smooth";
    tour.holdOwnScroll();
    el.scrollIntoView({ block: "start", behavior });
    const t0 = performance.now();
    let raf = 0;
    let still = 0;
    let tries = 0;
    let lastY = Number.NaN;
    const frame = () => {
      const y = window.scrollY;
      still = y === lastY ? still + 1 : 0;
      lastY = y;
      const off = el.getBoundingClientRect().top - (nav + offset);
      const maxY = document.documentElement.scrollHeight - window.innerHeight;
      const arrived = Math.abs(off) <= 1 || (off > 0 && y >= maxY - 1) || (off < 0 && y <= 0);
      if (arrived || !tour.mayScroll() || performance.now() - t0 > LAND_MAX_MS) {
        raf = 0;
        tour.releaseOwnScroll();
        return;
      }
      if (still >= LAND_STILL_FRAMES && tries < LAND_RETRIES) {
        tries += 1;
        still = 0;
        el.scrollIntoView({ block: "start", behavior });
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      if (!raf) return;
      cancelAnimationFrame(raf);
      tour.releaseOwnScroll();
    };
  }, [active, interacted, panelRef, barRef, tour]);

  return (
    <div
      role="tabpanel"
      id={`${beatId}-panel-${tab.id}`}
      aria-labelledby={`${beatId}-tab-${tab.id}`}
      className="demo-tabs__panel"
      hidden={hidden}
      {...tl.trackProps}
    >
      <div className="demo-tabs__panel-label" aria-hidden="true">
        {tab.label}
      </div>
      <p className="ps-visually-hidden">{tab.description}</p>
      <div className="demo-tabs__journey">
        {slots.before ? (
          <div className="demo-tabs__before">
            {tab.before ? <p className="demo-tabs__before-cap">{tab.before.caption}</p> : null}
            {slots.before}
          </div>
        ) : null}
        <div className="demo-tabs__after">{slots.screen}</div>
      </div>
      <StepControls steps={tab.steps} tl={tl} label={tab.label} />
    </div>
  );
}
