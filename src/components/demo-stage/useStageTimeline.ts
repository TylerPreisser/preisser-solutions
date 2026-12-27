import { useCallback, useEffect, useLayoutEffect, useReducer, useRef, type RefObject } from "react";
import { flushSync } from "react-dom";
import type { DemoStep } from "@/types/demo-stage";
import { intText, usdCents } from "@/data/demos/_money";

/*
 * THE STEP ENGINE (ADR-0016 §3). One integer per track decides what shows.
 *
 *   base    Markup plus CSS is the END frame. Nothing rests at opacity 0.
 *   arm     Only if the track is below the fold at mount: jump to step 0,
 *           transitions off.
 *   go      On entry: one step per hold, transitions on.
 *   disarm  At the last step, once transitions settle, every engine attribute
 *           is removed, so the resting DOM matches the server's.
 */

const DEFAULT_HOLD_MS = 1800;
const FIRST_STEP_DELAY_MS = 350;
const SETTLE_MS = 800;
const COUNT_MS = 700;
const ENTRY_LINE = 0.9;
export const BAR_CLEARANCE_PX = 8;
const SETTLE_WINDOW_MS = 1500;
const SCROLL_ROUNDING_PX = 1;
const SCROLL_IDLE_MS = 150;
const RISE_PX = 8;
const POP_SCALE = 0.94;

interface Span {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

interface Pin {
  el: HTMLElement;
}

function navHeight(): number {
  return parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-height")) || 0;
}

function topPins(root: HTMLElement): Pin[] {
  const scope = root.closest<HTMLElement>("[data-demo-stage]") ?? root;
  const pins: Pin[] = [];
  for (const el of Array.from(scope.querySelectorAll<HTMLElement>("*"))) {
    const cs = getComputedStyle(el);
    if (cs.position === "sticky" && cs.top !== "auto") pins.push({ el });
  }
  return pins;
}

function arrivalSpan(el: HTMLElement): Span {
  const r = el.getBoundingClientRect();
  let { top, bottom } = r;
  if (el.dataset.fx === "rise") top -= RISE_PX;
  else if (el.dataset.fx === "pop") {
    const grow = (r.height * (1 / POP_SCALE - 1)) / 2;
    top -= grow;
    bottom += grow;
  }
  return { top, bottom, left: r.left, right: r.right };
}

function stepInView(root: HTMLElement, k: number, pins: Pin[]): boolean {
  const els = own(root, `[data-stage-step="${k}"]`).filter((e) => e.getClientRects().length > 0);
  if (els.length === 0) return true;
  const bar = own(root, ".demo-controls")[0];
  let bottom = window.innerHeight;
  if (bar) {
    const cs = getComputedStyle(bar);
    if (cs.position === "sticky") bottom -= bar.getBoundingClientRect().height + (parseFloat(cs.bottom) || 0);
  }
  const groups = new Map<HTMLElement | null, Span>();
  for (const e of els) {
    const host = pins.find((p) => p.el.contains(e))?.el ?? null;
    const b = arrivalSpan(e);
    const g = groups.get(host);
    groups.set(
      host,
      g
        ? {
            top: Math.min(g.top, b.top),
            bottom: Math.max(g.bottom, b.bottom),
            left: Math.min(g.left, b.left),
            right: Math.max(g.right, b.right),
          }
        : b,
    );
  }
  const nav = navHeight();
  for (const [host, u] of groups) {
    let top = nav;
    for (const p of host ? [] : pins) {
      const r = p.el.getBoundingClientRect();
      if (r.height === 0 || r.top >= u.bottom) continue;
      if (r.right <= u.left || r.left >= u.right) continue;
      top = Math.max(top, r.bottom);
    }
    const bandH = bottom - top;
    if (bandH <= 0) return false;
    const h = u.bottom - u.top;
    const seen = Math.min(u.bottom, bottom) - Math.max(u.top, top);
    if (seen < Math.min(h, bandH) - 0.5) return false;
  }
  return true;
}

let lastWindowScroll = -Infinity;
let scrollClock = false;
function startScrollClock(): void {
  if (scrollClock) return;
  scrollClock = true;
  window.addEventListener(
    "scroll",
    () => {
      lastWindowScroll = performance.now();
    },
    { passive: true },
  );
}

export interface TimelineState {
  n: number;
  step: number;
  armed: boolean;
  instant: boolean;
  auto: boolean;
  js: boolean;
  reduced: boolean;
}

export type TimelineAction =
  | { type: "hydrate"; reduced: boolean }
  | { type: "arm" }
  | { type: "start" }
  | { type: "tick" }
  | { type: "next" }
  | { type: "back" }
  | { type: "goto"; step: number }
  | { type: "stop" }
  | { type: "settle" };

export function endState(n: number): TimelineState {
  return { n, step: n, armed: false, instant: false, auto: false, js: false, reduced: false };
}

export function timelineReducer(s: TimelineState, a: TimelineAction): TimelineState {
  const clamp = (k: number) => Math.max(0, Math.min(s.n, k));
  switch (a.type) {
    case "hydrate":
      return { ...s, js: true, reduced: a.reduced };
    case "arm":
      return { ...s, step: 0, armed: true, instant: true, auto: false };
    case "start":
      return { ...s, step: 0, armed: true, instant: true, auto: true };
    case "tick": {
      if (!s.auto) return s;
      const step = clamp(s.step + 1);
      return { ...s, step, instant: s.reduced, auto: step < s.n };
    }
    case "next":
      return s.step >= s.n ? s : { ...s, step: s.step + 1, armed: true, instant: s.reduced, auto: false };
    case "back":
      return s.step <= 0 || s.n <= 1 ? s : { ...s, step: s.step - 1, armed: true, instant: s.reduced, auto: false };
    case "goto": {
      const step = clamp(a.step);
      if (step === s.step && !s.auto) return s;
      return { ...s, step, armed: true, instant: s.reduced, auto: false };
    }
    case "stop":
      return s.auto ? { ...s, auto: false } : s;
    case "settle":
      return s.armed && !s.auto && s.step === s.n ? { ...s, armed: false, instant: false } : s;
  }
}

function own(root: HTMLElement, selector: string): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(selector)).filter(
    (el) => el.closest("[data-track]") === root,
  );
}

function applyState(root: HTMLElement, s: TimelineState): void {
  root.toggleAttribute("data-track-js", s.js);
  root.toggleAttribute("data-track-armed", s.armed);
  root.toggleAttribute("data-track-instant", s.armed && s.instant);
  root.setAttribute("data-track-step", String(s.step));
  root.setAttribute(
    "data-track-state",
    !s.armed && s.step === s.n ? "end" : s.auto ? "playing" : "paused",
  );
  for (const el of own(root, "[data-stage-step]")) {
    el.toggleAttribute("data-pending", s.armed && Number(el.dataset.stageStep) > s.step);
  }
  for (const el of own(root, "[data-stage-until]")) {
    el.toggleAttribute("data-live", s.armed && s.step < Number(el.dataset.stageUntil));
  }
  if (s.armed && s.instant) void root.offsetWidth;
}

const FINAL_TEXT = new WeakMap<HTMLElement, string>();

function runCount(el: HTMLElement): () => void {
  const to = Number(el.dataset.countTo);
  const from = Number(el.dataset.countFrom ?? "0");
  const format = el.dataset.countFormat === "usd-cents" ? usdCents : intText;
  if (!FINAL_TEXT.has(el)) FINAL_TEXT.set(el, el.textContent ?? "");
  const final = FINAL_TEXT.get(el) ?? "";
  if (!Number.isFinite(to) || !Number.isFinite(from)) return () => undefined;
  const t0 = performance.now();
  let raf = 0;
  const frame = (t: number) => {
    const p = Math.min(1, (t - t0) / COUNT_MS);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = p < 1 ? format(from + (to - from) * eased) : final;
    if (p < 1) raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => {
    cancelAnimationFrame(raf);
    el.textContent = final;
  };
}

export interface StageTimeline {
  state: TimelineState;
  trackProps: {
    ref: RefObject<HTMLDivElement | null>;
    "data-track": "";
    "data-track-n": number;
  };
  next: () => void;
  back: () => void;
  goto: (step: number) => void;
  replay: () => void;
  stop: () => void;
}

export interface TimelineOptions {
  autoplay?: "entry" | "manual";
  onEnd?: () => void;
  follow?: () => boolean;
  followReady?: () => boolean;
  onScroll?: () => void;
  topInset?: () => number;
}

export function useStageTimeline(steps: readonly DemoStep[], options: TimelineOptions = {}): StageTimeline {
  const ref = useRef<HTMLDivElement | null>(null);
  const [s, dispatch] = useReducer(timelineReducer, steps.length, endState);
  const autoplay = options.autoplay ?? "entry";
  const onEnd = useRef(options.onEnd);
  const follow = useRef(options.follow);
  const followReady = useRef(options.followReady);
  const onScroll = useRef(options.onScroll);
  const topInset = useRef(options.topInset);
  const prevStep = useRef(s.step);
  const counters = useRef<Array<() => void>>([]);
  const recheck = useRef<(() => void) | null>(null);
  const wasArmed = useRef(false);
  const advanced = useRef(false);

  useEffect(() => {
    onEnd.current = options.onEnd;
    follow.current = options.follow;
    followReady.current = options.followReady;
    onScroll.current = options.onScroll;
    topInset.current = options.topInset;
  });

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    startScrollClock();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    dispatch({ type: "hydrate", reduced });
    if (reduced || autoplay !== "entry") return;
    if (typeof IntersectionObserver === "undefined") return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) return;
    if (root.getBoundingClientRect().top <= window.innerHeight * ENTRY_LINE) return;
    dispatch({ type: "arm" });
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        dispatch({ type: "start" });
      },
      { rootMargin: `0px 0px -${Math.round((1 - ENTRY_LINE) * 100)}% 0px`, threshold: 0 },
    );
    io.observe(root);
    return () => io.disconnect();
  }, [autoplay]);

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    applyState(root, s);
    const forward = s.step > prevStep.current;
    prevStep.current = s.step;
    if (!forward || s.instant || s.reduced) return;
    for (const el of own(root, "[data-count-to]")) {
      if (Number(el.dataset.stageStep) === s.step) counters.current.push(runCount(el));
    }
  }, [s]);

  useEffect(() => {
    if (!s.auto) return;
    const root = ref.current;
    const hold = s.step === 0 ? FIRST_STEP_DELAY_MS : steps[s.step - 1]?.holdMs ?? DEFAULT_HOLD_MS;
    const due = s.step + 1;
    let t = 0;
    let raf = 0;
    let waiting = false;
    let pins: Pin[] | null = null;
    const onMove = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    const unwait = () => {
      if (!waiting) return;
      waiting = false;
      window.removeEventListener("scroll", onMove);
      window.removeEventListener("resize", onMove);
    };
    const advance = (followed: boolean) => {
      unwait();
      advanced.current = followed;
      if (followed) {
        dispatch({ type: "tick" });
        return;
      }
      flushSync(() => dispatch({ type: "tick" }));
    };
    function check() {
      raf = 0;
      if (follow.current?.()) {
        if (!(followReady.current?.() ?? true) || performance.now() - lastWindowScroll < SCROLL_IDLE_MS) {
          window.clearTimeout(t);
          t = window.setTimeout(check, SCROLL_IDLE_MS);
          return;
        }
        advance(true);
        return;
      }
      if (!root) {
        advance(false);
        return;
      }
      pins ??= topPins(root);
      if (stepInView(root, due, pins)) {
        advance(false);
        return;
      }
      if (waiting) return;
      waiting = true;
      window.addEventListener("scroll", onMove, { passive: true });
      window.addEventListener("resize", onMove);
    }
    recheck.current = () => {
      if (waiting) onMove();
    };
    t = window.setTimeout(function fire() {
      if (document.visibilityState === "hidden") {
        t = window.setTimeout(fire, 500);
        return;
      }
      check();
    }, hold);
    return () => {
      window.clearTimeout(t);
      cancelAnimationFrame(raf);
      unwait();
      recheck.current = null;
    };
  }, [s.auto, s.step, steps]);

  useEffect(() => {
    if (!advanced.current) return;
    advanced.current = false;
    const root = ref.current;
    if (!root) return;
    const bar = root.querySelector<HTMLElement>(".demo-controls");
    if (!bar) return;
    let el: HTMLElement | null = null;
    let elStep = -1;
    for (const e of own(root, "[data-stage-step]")) {
      if (e.getClientRects().length === 0) continue;
      const k = Number(e.dataset.stageStep);
      if (k <= s.step && k >= elStep) {
        el = e;
        elStep = k;
      }
    }
    if (!el) return;
    if (getComputedStyle(bar).position === "sticky") {
      const barRect = bar.getBoundingClientRect();
      const pinGap = parseFloat(getComputedStyle(bar).bottom) || 0;
      el.style.scrollMarginBottom = `${barRect.height + pinGap + BAR_CLEARANCE_PX + SCROLL_ROUNDING_PX}px`;
    } else {
      el.style.scrollMarginBottom = "0px";
    }
    const inset = topInset.current?.() ?? 0;
    el.style.scrollMarginTop = inset > 0 ? `${inset}px` : "";
    onScroll.current?.();
    el.scrollIntoView({ block: "nearest", behavior: s.reduced ? "instant" : "smooth" });
    const barEl = bar;
    const target = el;
    const start = performance.now();
    let rescrolls = 0;
    let raf = 0;
    let lastY = window.scrollY;
    let stillFrames = 0;
    let aborted = false;
    const abort = () => {
      aborted = true;
    };
    const inputEvents: Array<keyof WindowEventMap> = ["wheel", "touchstart", "touchmove", "keydown", "pointerdown"];
    for (const ev of inputEvents) window.addEventListener(ev, abort, { passive: true });
    const settle = () => {
      if (aborted || performance.now() - start > SETTLE_WINDOW_MS || rescrolls >= 4) return;
      const y = window.scrollY;
      stillFrames = y === lastY ? stillFrames + 1 : 0;
      lastY = y;
      if (stillFrames >= 2 && performance.now() - start > 300) {
        if (getComputedStyle(barEl).position === "sticky") {
          const barTop = barEl.getBoundingClientRect().top;
          const bottom = target.getBoundingClientRect().bottom;
          if (bottom > barTop - BAR_CLEARANCE_PX) {
            rescrolls += 1;
            stillFrames = 0;
            target.scrollIntoView({ block: "nearest", behavior: s.reduced ? "instant" : "smooth" });
          }
        }
      }
      raf = requestAnimationFrame(settle);
    };
    raf = requestAnimationFrame(settle);
    return () => {
      cancelAnimationFrame(raf);
      for (const ev of inputEvents) window.removeEventListener(ev, abort);
    };
  }, [s.step, s.reduced]);

  useEffect(() => {
    if (!(s.armed && !s.auto && s.step === s.n)) return;
    const t = window.setTimeout(() => dispatch({ type: "settle" }), s.instant ? 0 : SETTLE_MS);
    return () => window.clearTimeout(t);
  }, [s.armed, s.auto, s.step, s.n, s.instant]);

  useEffect(() => {
    if (s.armed) {
      wasArmed.current = true;
    } else if (wasArmed.current && s.step === s.n) {
      wasArmed.current = false;
      onEnd.current?.();
    }
  }, [s.armed, s.step, s.n]);

  useEffect(() => {
    const list = counters.current;
    return () => list.forEach((stop) => stop());
  }, []);

  const next = useCallback(() => {
    advanced.current = true;
    dispatch({ type: "next" });
  }, []);
  const back = useCallback(() => {
    advanced.current = true;
    dispatch({ type: "back" });
  }, []);
  const goto = useCallback((step: number) => {
    advanced.current = true;
    dispatch({ type: "goto", step });
  }, []);
  const replay = useCallback(() => {
    advanced.current = true;
    dispatch({ type: "start" });
    recheck.current?.();
  }, []);
  const stop = useCallback(() => dispatch({ type: "stop" }), []);

  return {
    state: s,
    trackProps: { ref, "data-track": "", "data-track-n": s.n },
    next,
    back,
    goto,
    replay,
    stop,
  };
}
