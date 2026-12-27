import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { createPortal } from "react-dom";
import type { ShowcaseShellProps } from "@/types/showcase";
import "@/styles/showcase/shell.css";

/**
 * Lightweight instant entrance shell shown immediately on card tap before the
 * dynamic ShowcaseLayer chunk and client data finish loading. Transfers
 * seamlessly into ShowcaseLayer (`handoff`) at the same coordinates and classes.
 */

export function prefersReduced() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function isSheetLayout() {
  return (
    typeof window !== "undefined" &&
    (!window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
      window.innerWidth < 900)
  );
}

/** Entrance animation/transition durations in shell.css. */
export const ENTRANCE_MS = { sheet: 460, pop: 420 } as const;

/**
 * Fires `done` after the shell/window entrance animation or grow transition
 * settles, listening for the element's end event with a bounded fallback timer.
 */
export function onEntranceEnd(
  box: HTMLElement,
  sheet: boolean,
  done: () => void,
) {
  let fired = false;
  let r1 = 0;
  let r2 = 0;
  const finish = () => {
    if (fired) return;
    fired = true;
    box.removeEventListener("animationend", onAnim);
    box.removeEventListener("transitionend", onTrans);
    window.clearTimeout(t);
    r1 = requestAnimationFrame(() => {
      r2 = requestAnimationFrame(done);
    });
  };
  const onAnim = (e: AnimationEvent) => {
    if (e.target === box && e.animationName === "sc-sheet-rise") finish();
  };
  const onTrans = (e: TransitionEvent) => {
    if (e.target === box && e.propertyName === "transform") finish();
  };
  box.addEventListener("animationend", onAnim);
  box.addEventListener("transitionend", onTrans);
  const t = window.setTimeout(
    finish,
    (sheet ? ENTRANCE_MS.sheet : ENTRANCE_MS.pop) + 900,
  );
  return () => {
    fired = true;
    box.removeEventListener("animationend", onAnim);
    box.removeEventListener("transitionend", onTrans);
    window.clearTimeout(t);
    cancelAnimationFrame(r1);
    cancelAnimationFrame(r2);
  };
}

/* Ref-counted document locks shared cleanly across ShowcaseShell -> ShowcaseLayer handoff */

let openCount = 0;
let sheetOpenCount = 0;
let scrollLockCount = 0;
let scrollLockGutter = false;
let inertCount = 0;
const inertApplied = new Set<HTMLElement>();

const INERT_SKIP_TAGS = new Set([
  "SCRIPT",
  "STYLE",
  "TEMPLATE",
  "LINK",
  "NOSCRIPT",
]);

/** Sets `html.sc-open`, `html.sc-sheet-open`, and `body[data-ps-dialog="open"]`. */
export function useShowcaseOpenLock(active: boolean, sheet: boolean) {
  useEffect(() => {
    if (!active) return;
    const html = document.documentElement;
    const body = document.body;
    openCount += 1;
    if (openCount === 1) {
      html.classList.add("sc-open");
      body.setAttribute("data-ps-dialog", "open");
    }
    if (sheet) {
      sheetOpenCount += 1;
      if (sheetOpenCount === 1) html.classList.add("sc-sheet-open");
    }
    return () => {
      openCount = Math.max(0, openCount - 1);
      if (openCount === 0) {
        html.classList.remove("sc-open");
        body.removeAttribute("data-ps-dialog");
      }
      if (sheet) {
        sheetOpenCount = Math.max(0, sheetOpenCount - 1);
        if (sheetOpenCount === 0) html.classList.remove("sc-sheet-open");
      }
    };
  }, [active, sheet]);
}

/** Locks page scrolling without sideways scrollbar shift once entrance settles. */
export function useShowcaseScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const html = document.documentElement;
    scrollLockCount += 1;
    if (scrollLockCount === 1) {
      scrollLockGutter = window.innerWidth - html.clientWidth > 0;
      html.classList.add("sc-lock");
      if (scrollLockGutter) html.classList.add("sc-lock--gutter");
    }
    return () => {
      scrollLockCount = Math.max(0, scrollLockCount - 1);
      if (scrollLockCount === 0) {
        html.classList.remove("sc-lock", "sc-lock--gutter");
        scrollLockGutter = false;
      }
    };
  }, [active]);
}

/**
 * Marks non-dialog body children `inert` while a modal showcase dialog is open,
 * and restores only the elements we marked inert when released (always before
 * returning focus to the triggering card).
 */
export function useShowcaseBackgroundInert(active: boolean) {
  useEffect(() => {
    if (!active) return;
    inertCount += 1;
    if (inertCount === 1) {
      for (const child of Array.from(document.body.children)) {
        if (!(child instanceof HTMLElement)) continue;
        if (child.classList.contains("sc-root")) continue;
        if (INERT_SKIP_TAGS.has(child.tagName)) continue;
        if (child.inert || child.hasAttribute("inert")) continue;
        child.inert = true;
        inertApplied.add(child);
      }
    }
    return () => {
      inertCount = Math.max(0, inertCount - 1);
      if (inertCount === 0) {
        for (const el of inertApplied) {
          el.inert = false;
        }
        inertApplied.clear();
      }
    };
  }, [active]);
}

type Phase = "measure" | "from" | "open" | "leave";

export function ShowcaseShell({
  name,
  domain,
  ground,
  anchor,
  onClose,
  onEntered,
}: ShowcaseShellProps) {
  const [sheet] = useState(isSheetLayout);
  const [reduced] = useState(prefersReduced);
  const [phase, setPhase] = useState<Phase>(sheet ? "open" : "measure");
  const [from, setFrom] = useState<string | undefined>(undefined);
  const boxRef = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    if (sheet) return;
    const box = boxRef.current;
    if (!box) return;
    const w = box.getBoundingClientRect();
    const c = anchor.getBoundingClientRect();
    const dx = c.left + c.width / 2 - (w.left + w.width / 2);
    const dy = c.top + c.height / 2 - (w.top + w.height / 2);
    setFrom(
      `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${(c.width / w.width).toFixed(3)})`,
    );
    setPhase("from");
  }, [anchor, sheet]);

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

  const enteredRef = useRef(onEntered);
  enteredRef.current = onEntered;
  const [cameIn, setCameIn] = useState(false);

  useEffect(() => {
    if (phase !== "open") return;
    const box = boxRef.current;
    if (!box) return;
    const done = () => {
      setCameIn(true);
      enteredRef.current();
    };
    if (reduced) {
      done();
      return;
    }
    return onEntranceEnd(box, sheet, done);
  }, [phase, reduced, sheet]);

  useShowcaseOpenLock(true, sheet);
  useShowcaseScrollLock(cameIn);
  useShowcaseBackgroundInert(phase !== "leave");

  const closing = useRef(false);
  const close = () => {
    if (closing.current) return;
    closing.current = true;
    setPhase("leave");
    window.setTimeout(onClose, reduced ? 120 : sheet ? 230 : 200);
  };
  const closeRef = useRef(close);
  closeRef.current = close;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeRef.current();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (phase !== "measure") closeBtn.current?.focus({ preventScroll: true });
  }, [phase]);

  // If the visitor closed the shell directly (not handed off to ShowcaseLayer), return focus to card.
  useEffect(() => {
    return () => {
      if (!closing.current) return;
      const back = anchor.querySelector<HTMLElement>('[aria-haspopup="dialog"]');
      back?.focus?.({ preventScroll: true });
    };
  }, [anchor]);

  const head = (
    <div className="sc-head">
      <button
        type="button"
        className="sc-close"
        ref={closeBtn}
        onClick={close}
        aria-label={`Close ${name}`}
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
      <p className="sc-head__name">{name}</p>
      <div className="sc-tabs sc-tabs--placeholder" aria-hidden="true">
        <span className="sc-tabs__tab">Website</span>
      </div>
    </div>
  );

  const panel = (
    <div className="sc-panel">
      <div className="sc-beat" data-on="">
        <div
          className="sc-web"
          data-state="loading"
          style={
            ground
              ? ({
                  "--sc-ground":
                    sheet && window.innerWidth < 600
                      ? ground.phone
                      : ground.desk,
                } as CSSProperties)
              : undefined
          }
        >
          <div className="sc-web__strip">
            <span className="sc-web__url">
              <svg
                className="sc-web__lock"
                width="10"
                height="12"
                viewBox="0 0 10 12"
                aria-hidden="true"
              >
                <path
                  d="M2 5V3.6a3 3 0 0 1 6 0V5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                />
                <rect
                  x="0.5"
                  y="5"
                  width="9"
                  height="6.5"
                  rx="1.6"
                  fill="currentColor"
                />
              </svg>
              <span className="sc-web__domain">{domain}</span>
              <span
                className="sc-web__chip"
                data-state="loading"
                aria-live="polite"
              >
                <i aria-hidden="true" />
                Loading
                <span className="sc-web__chip-more"> the live site…</span>
              </span>
            </span>
          </div>
          <div className="sc-web__view">
            <div className="sc-web__bar" aria-hidden="true">
              <i />
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const scrim = (
    <div
      className={`sc-scrim ${sheet ? "sc-scrim--sheet" : "sc-scrim--pop"}`}
      data-phase={phase}
      aria-hidden="true"
      onPointerDown={close}
    />
  );

  const dialog = {
    role: "dialog" as const,
    "aria-modal": true,
    "aria-label": name,
  };

  if (sheet) {
    return createPortal(
      <div className="sc-root" data-shell="">
        {scrim}
        <div
          ref={boxRef}
          className="sc-sheet"
          data-phase={phase}
          data-rise={phase === "open" ? "" : undefined}
          {...dialog}
        >
          <div className="sc-sheet__grip" aria-hidden="true" />
          {head}
          {panel}
        </div>
      </div>,
      document.body,
    );
  }

  return createPortal(
    <div className="sc-root" data-shell="">
      {scrim}
      <div
        ref={boxRef}
        className="sc-pop sc-glass"
        data-phase={phase}
        data-mode="pinned"
        style={
          phase === "from" && from
            ? ({ "--sc-from": from } as CSSProperties)
            : undefined
        }
        {...dialog}
      >
        <span className="sc-sheen" aria-hidden="true" />
        {head}
        {panel}
      </div>
    </div>,
    document.body,
  );
}

export default ShowcaseShell;
