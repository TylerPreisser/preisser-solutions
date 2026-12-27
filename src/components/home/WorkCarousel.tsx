import React, {
  Component,
  startTransition,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ErrorInfo,
  type ReactElement,
  type ReactNode,
} from "react";
import "@/styles/home/work-carousel.css";
import type {
  ShowcaseClientId,
  ShowcaseLayerMode,
  ShowcaseLayerProps,
  ShowcaseShellProps,
} from "@/types/showcase";
import {
  SHOWCASE_SHELL_META,
  WORK_CARDS,
  cardDensity,
  liveUrlLabel,
  type WorkCardIconId,
} from "@/data/work-carousel";

type ShowcaseLayerComponent = React.ComponentType<ShowcaseLayerProps>;
type ShowcaseShellComponent = React.ComponentType<ShowcaseShellProps>;

let cachedLayer: ShowcaseLayerComponent | null = null;
let cachedShell: ShowcaseShellComponent | null = null;

function loadShowcaseLayer(): Promise<ShowcaseLayerComponent> {
  if (cachedLayer) return Promise.resolve(cachedLayer);
  return import("@/components/showcase/ShowcaseLayer").then((m) => {
    const Comp = (m.ShowcaseLayer ?? m.default) as ShowcaseLayerComponent;
    cachedLayer = Comp;
    return Comp;
  });
}

function loadShowcaseShell(): Promise<ShowcaseShellComponent> {
  if (cachedShell) return Promise.resolve(cachedShell);
  return import("@/components/showcase/ShowcaseShell").then((m) => {
    const Comp = (m.ShowcaseShell ?? m.default) as ShowcaseShellComponent;
    cachedShell = Comp;
    return Comp;
  });
}

class ShowcaseErrorBoundary extends Component<
  { onFail: () => void; children: ReactNode },
  { failed: boolean }
> {
  constructor(props: { onFail: () => void; children: ReactNode }) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  componentDidCatch(_err: Error, _info: ErrorInfo) {
    this.props.onFail();
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

const WORK_CARD_ICONS: Readonly<Record<WorkCardIconId, () => ReactElement>> = {
  "back-office": () => (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="8" y="10" width="32" height="28" rx="3" strokeOpacity="0.6" />
      <path d="M14 18h12M14 24h12M14 30h8" strokeOpacity="0.5" />
      <circle
        cx="33"
        cy="27"
        r="6"
        fill="currentColor"
        fillOpacity="0.15"
        stroke="currentColor"
        strokeOpacity="0.9"
      />
      <path d="M30.5 27l1.8 1.8L36 25.5" strokeOpacity="0.9" />
    </svg>
  ),
  "call-triage": () => (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path
        d="M14 6h20a2 2 0 0 1 2 2v26a2 2 0 0 1-2 2H14a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"
        strokeOpacity="0.6"
      />
      <circle cx="24" cy="33" r="1.5" fill="currentColor" stroke="none" />
      <path d="M20 10h8" strokeOpacity="0.5" />
      <circle
        cx="35"
        cy="13"
        r="7"
        fill="currentColor"
        fillOpacity="0.15"
        stroke="currentColor"
        strokeOpacity="0.9"
      />
      <path d="M35 10v3.5l2 1.5" strokeOpacity="0.9" />
    </svg>
  ),
  "invoice-processing": () => (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10 6h28v36l-4-3-4 3-4-3-4 3-4-3-4 3-4-3V6z" strokeOpacity="0.7" />
      <path d="M17 16h14" />
      <path d="M17 22h14" />
      <path d="M17 28h8" />
      <circle cx="36" cy="34" r="6" fill="currentColor" fillOpacity="0.2" stroke="currentColor" />
      <path d="M33 34l2 2 4-4" />
    </svg>
  ),
  "document-analysis": () => (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 4h20l8 8v32H12V4z" strokeOpacity="0.7" />
      <path d="M32 4v8h8" strokeOpacity="0.5" />
      <path d="M18 20h12" strokeOpacity="0.6" />
      <path d="M18 26h8" strokeOpacity="0.6" />
      <circle cx="30" cy="34" r="6" strokeOpacity="0.9" />
      <path d="M34.5 38.5L39 43" strokeOpacity="0.9" />
    </svg>
  ),
  "fitness-agent": () => (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="4,26 12,26 16,16 20,36 24,22 28,26 44,26" strokeOpacity="0.9" />
      <path d="M10 38h6" />
      <rect x="7" y="36" width="3" height="4" rx="1" fill="currentColor" fillOpacity="0.2" stroke="currentColor" />
      <rect x="16" y="36" width="3" height="4" rx="1" fill="currentColor" fillOpacity="0.2" stroke="currentColor" />
      <path d="M32 38h6" />
      <rect x="29" y="36" width="3" height="4" rx="1" fill="currentColor" fillOpacity="0.2" stroke="currentColor" />
      <rect x="38" y="36" width="3" height="4" rx="1" fill="currentColor" fillOpacity="0.2" stroke="currentColor" />
    </svg>
  ),
  "email-digest": () => (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="4" y="12" width="40" height="28" rx="3" strokeOpacity="0.7" />
      <path d="M4 15l20 14 20-14" strokeOpacity="0.8" />
      <path
        d="M36 6l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"
        fill="currentColor"
        fillOpacity="0.8"
        stroke="none"
      />
      <path
        d="M42 10l0.6 1.8 1.8 0.6-1.8 0.6-0.6 1.8-0.6-1.8-1.8-0.6 1.8-0.6z"
        fill="currentColor"
        fillOpacity="0.6"
        stroke="none"
      />
    </svg>
  ),
  "hiring-screener": () => (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M8 10h32l-12 14v14l-8-4V24L8 10z" strokeOpacity="0.7" fill="currentColor" fillOpacity="0.1" />
      <circle cx="16" cy="5" r="2.5" strokeOpacity="0.8" />
      <path d="M12 10c0-2.2 1.8-4 4-4s4 1.8 4 4" strokeOpacity="0.5" />
      <circle cx="32" cy="5" r="2.5" strokeOpacity="0.8" />
      <path d="M28 10c0-2.2 1.8-4 4-4s4 1.8 4 4" strokeOpacity="0.5" />
    </svg>
  ),
  "coding-specialists": () => (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="6" y="8" width="36" height="28" rx="3" strokeOpacity="0.7" />
      <path d="M16 18l-5 5 5 5" strokeOpacity="0.9" />
      <path d="M32 18l5 5-5 5" strokeOpacity="0.9" />
      <path d="M27 16l-6 16" strokeOpacity="0.6" />
      <circle cx="24" cy="42" r="2" fill="currentColor" fillOpacity="0.5" stroke="none" />
      <path d="M20 44h8" strokeOpacity="0.4" />
    </svg>
  ),
  "local-ai": () => (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="10" y="14" width="28" height="22" rx="2" strokeOpacity="0.7" />
      <path d="M10 20h28" strokeOpacity="0.4" />
      <circle cx="24" cy="30" r="4" strokeOpacity="0.8" />
      <path d="M24 26v-6" strokeOpacity="0.5" />
      <path d="M18 8h12" strokeOpacity="0.4" />
      <path d="M22 8v6" strokeOpacity="0.4" />
      <path d="M26 8v6" strokeOpacity="0.4" />
      <circle cx="15" cy="17" r="1" fill="currentColor" fillOpacity="0.6" stroke="none" />
      <circle cx="19" cy="17" r="1" fill="currentColor" fillOpacity="0.4" stroke="none" />
    </svg>
  ),
  "trend-analysis": () => (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 38l10-12 8 6 8-14 10-6" strokeOpacity="0.9" />
      <circle cx="16" cy="26" r="2" strokeOpacity="0.6" fill="currentColor" fillOpacity="0.15" />
      <circle cx="24" cy="32" r="2" strokeOpacity="0.6" fill="currentColor" fillOpacity="0.15" />
      <circle cx="32" cy="18" r="2" strokeOpacity="0.6" fill="currentColor" fillOpacity="0.15" />
      <circle cx="42" cy="12" r="2" strokeOpacity="0.6" fill="currentColor" fillOpacity="0.15" />
      <path d="M6 42h36" strokeOpacity="0.3" />
      <path d="M6 42V6" strokeOpacity="0.3" />
    </svg>
  ),
};

interface ActiveShowcase {
  readonly slug: ShowcaseClientId;
  readonly anchor: HTMLElement;
  readonly mode: ShowcaseLayerMode;
  readonly armed?: boolean;
  readonly shell?: boolean;
}

export function WorkCarousel(): ReactElement {
  const trackRef = useRef<HTMLDivElement>(null);

  // FIX-14: Separate hoveredCard and pinnedCard so clicking a non-showcase card
  // (cards 6-22) on desktop pins its detail panel open even after pointer leave.
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);
  const [pinnedCard, setPinnedCard] = useState<number | null>(null);
  const scrollAtOpenRef = useRef(0);

  const [hoverOpens, setHoverOpens] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const apply = () => setHoverOpens(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  // Dismiss pinned inline card on Escape or outside click
  useEffect(() => {
    if (pinnedCard === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPinnedCard(null);
        setHoveredCard(null);
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target instanceof Element ? e.target : null;
      if (!target || !target.closest(".ps-work-card--open")) {
        setPinnedCard(null);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [pinnedCard]);

  // IO entry fade for bottom affordance + scrim
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const cards = Array.from(track.querySelectorAll<HTMLElement>(".ps-work-card"));
    if (cards.length === 0) return;

    track.classList.add("ps-work-track--reveal");

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      cards.forEach((card) => {
        card.dataset.revealed = "true";
      });
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          (entry.target as HTMLElement).dataset.revealed = "true";
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.35 }
    );
    cards.forEach((card) => io.observe(card));
    return () => io.disconnect();
  }, []);

  // Lazy showcase window state (CAP-012 / DEC-038)
  const [ShowcaseLayer, setShowcaseLayer] = useState<ShowcaseLayerComponent | null>(
    () => cachedLayer
  );
  const [ShowcaseShell, setShowcaseShell] = useState<ShowcaseShellComponent | null>(
    () => cachedShell
  );
  const [showcase, setShowcase] = useState<ActiveShowcase | null>(null);
  const [shellIn, setShellIn] = useState(false);

  useEffect(() => {
    if (!showcase) return;
    let live = true;
    if (!ShowcaseLayer) {
      loadShowcaseLayer().then(
        (Comp) => live && setShowcaseLayer(() => Comp),
        () => live && setShowcase(null)
      );
    }
    if (showcase.shell && !ShowcaseShell) {
      loadShowcaseShell().then(
        (Comp) => live && setShowcaseShell(() => Comp),
        () => {}
      );
    }
    return () => {
      live = false;
    };
  }, [showcase, ShowcaseLayer, ShowcaseShell]);

  const intentTimer = useRef<number | undefined>(undefined);
  const lastScroll = useRef(0);
  const pointer = useRef<{
    prev: { x: number; y: number } | null;
    cur: { x: number; y: number } | null;
  }>({ prev: null, cur: null });
  const lastPress = useRef<"touch" | "other">("other");

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      pointer.current.prev = pointer.current.cur;
      pointer.current.cur = { x: e.clientX, y: e.clientY };
    };
    const onDown = (e: PointerEvent) => {
      lastPress.current = e.pointerType === "mouse" ? "other" : "touch";
    };
    const onKey = () => {
      lastPress.current = "other";
    };
    window.addEventListener("mousemove", onMove, { passive: true, capture: true });
    window.addEventListener("pointerdown", onDown, { passive: true, capture: true });
    window.addEventListener("keydown", onKey, { passive: true, capture: true });
    return () => {
      window.removeEventListener("mousemove", onMove, { capture: true });
      window.removeEventListener("pointerdown", onDown, { capture: true });
      window.removeEventListener("keydown", onKey, { capture: true });
    };
  }, []);

  useEffect(() => {
    const mark = () => {
      lastScroll.current = performance.now();
      window.clearTimeout(intentTimer.current);
      intentTimer.current = undefined;
      setShowcase((cur) => (cur?.armed ? null : cur));
    };
    window.addEventListener("wheel", mark, { passive: true });
    window.addEventListener("scroll", mark, { passive: true, capture: true });
    return () => {
      window.removeEventListener("wheel", mark);
      window.removeEventListener("scroll", mark, { capture: true });
    };
  }, []);

  // Warm ShowcaseShell + ShowcaseLayer lazily when the track approaches viewport
  useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof IntersectionObserver === "undefined") return;
    let idle = 0;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        const fetchAll = () => {
          loadShowcaseShell().then((Comp) => setShowcaseShell(() => Comp), () => {});
          loadShowcaseLayer().then((Comp) => setShowcaseLayer(() => Comp), () => {});
        };
        idle =
          typeof window.requestIdleCallback === "function"
            ? window.requestIdleCallback(fetchAll, { timeout: 1500 })
            : window.setTimeout(fetchAll, 200);
      },
      { rootMargin: "800px 0px" }
    );
    io.observe(track);
    return () => {
      io.disconnect();
      if (typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idle);
      } else {
        window.clearTimeout(idle);
      }
    };
  }, []);

  const handMoved = () => {
    const { prev, cur } = pointer.current;
    return !!(prev && cur && (prev.x !== cur.x || prev.y !== cur.y));
  };

  const warm = useCallback((slug: ShowcaseClientId) => {
    loadShowcaseShell().then((Comp) => setShowcaseShell(() => Comp), () => {});
    loadShowcaseLayer().then((Comp) => setShowcaseLayer(() => Comp), () => {});
    const meta = SHOWCASE_SHELL_META[slug];
    if (meta && typeof document !== "undefined") {
      const origin = `https://${meta.domain}`;
      if (!document.head.querySelector(`link[rel="preconnect"][href="${origin}"]`)) {
        const link = document.createElement("link");
        link.rel = "preconnect";
        link.href = origin;
        document.head.appendChild(link);
      }
    }
  }, []);

  function showcaseMove(slug: ShowcaseClientId, el: HTMLElement) {
    if (window.innerWidth < 900 || (showcase && !showcase.armed)) return;
    if (performance.now() - lastScroll.current < 400) return;
    if (!handMoved()) return;
    if (intentTimer.current !== undefined) return;
    warm(slug);
    setShowcase((cur) => cur ?? { slug, anchor: el, mode: "hover", armed: true });
    intentTimer.current = window.setTimeout(() => {
      intentTimer.current = undefined;
      if (performance.now() - lastScroll.current < 400) {
        setShowcase((cur) => (cur?.armed ? null : cur));
        return;
      }
      setShowcase((cur) =>
        cur?.armed && cur.slug === slug
          ? { ...cur, armed: false }
          : cur ?? { slug, anchor: el, mode: "hover" }
      );
    }, 280);
  }

  function showcaseLeave() {
    window.clearTimeout(intentTimer.current);
    intentTimer.current = undefined;
    setShowcase((cur) => (cur?.armed ? null : cur));
  }

  function showcaseActivate(slug: ShowcaseClientId, el: HTMLElement) {
    window.clearTimeout(intentTimer.current);
    intentTimer.current = undefined;
    warm(slug);
    const ready = !!cachedLayer;
    const next: ActiveShowcase = {
      slug,
      anchor: el,
      mode: "pinned",
      ...(ready ? {} : { shell: true }),
    };
    setShellIn(false);
    if (lastPress.current === "touch") startTransition(() => setShowcase(next));
    else setShowcase(next);
  }

  function scrollTrack(direction: "left" | "right") {
    if (!trackRef.current) return;
    const scrollAmount = 316;
    trackRef.current.scrollBy({
      left: direction === "right" ? scrollAmount : -scrollAmount,
      behavior: "smooth",
    });
  }

  function handleCardToggle(index: number) {
    scrollAtOpenRef.current = trackRef.current?.scrollLeft ?? 0;
    setPinnedCard((prev) => {
      const next = prev === index ? null : index;
      if (next === null) setHoveredCard(null);
      return next;
    });
  }

  function handleTrackScroll() {
    if (pinnedCard === null && hoveredCard === null) return;
    const now = trackRef.current?.scrollLeft ?? 0;
    if (Math.abs(now - scrollAtOpenRef.current) > 24) {
      setPinnedCard(null);
      setHoveredCard(null);
    }
  }

  const shellMeta = showcase ? SHOWCASE_SHELL_META[showcase.slug] : null;
  const showShell =
    !!showcase && !!showcase.shell && !!ShowcaseShell && !!shellMeta && !(ShowcaseLayer && shellIn);
  const showLayer = !!showcase && !!ShowcaseLayer && (!showcase.shell || shellIn);

  return (
    <section className="ps-work" id="case-studies" aria-labelledby="work-heading">
      <div className="ps-work-header">
        <div>
          <span className="ps-eyebrow ps-eyebrow--light">OUR WORK</span>
          <h2 id="work-heading" className="ps-section-heading ps-section-heading--light">
            <span className="ps-work-heading__lead">Real Projects.</span>{" "}
            <span className="ps-work-heading__accent">Real Results.</span>
          </h2>
        </div>

        <div className="ps-work-nav" aria-label="Scroll case studies">
          <button
            type="button"
            className="ps-work-nav-btn"
            onClick={() => scrollTrack("left")}
            aria-label="Scroll left"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M10 12L6 8L10 4"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <button
            type="button"
            className="ps-work-nav-btn"
            onClick={() => scrollTrack("right")}
            aria-label="Scroll right"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M6 4L10 8L6 12"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>

      <div className="ps-work-track" ref={trackRef} role="list" onScroll={handleTrackScroll}>
        {WORK_CARDS.map((study, index) => {
          const isOpen =
            !study.showcase &&
            (pinnedCard === index || (pinnedCard === null && hoveredCard === index));
          const panelId = `ps-work-panel-${index}`;
          const density = cardDensity(study.description);
          const hrefIsExternal = study.href ? /^https?:\/\//.test(study.href) : false;
          const IconComponent = study.iconId ? WORK_CARD_ICONS[study.iconId] : null;

          return (
            <article
              key={`${study.title}-${index}`}
              className={[
                "ps-work-card",
                study.lightCard ? "ps-work-card--light" : "",
                isOpen ? "ps-work-card--open" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              data-density={density}
              data-has-outcome={study.outcome ? "true" : undefined}
              data-pinned={!study.showcase && pinnedCard === index ? "true" : undefined}
              style={
                study.iconNudgeY
                  ? ({ "--ps-icon-nudge-y": study.iconNudgeY } as React.CSSProperties)
                  : undefined
              }
              role="listitem"
              onMouseMove={
                hoverOpens && study.showcase
                  ? (e) => showcaseMove(study.showcase!, e.currentTarget)
                  : undefined
              }
              onMouseEnter={
                hoverOpens
                  ? () => {
                      if (study.showcase) {
                        warm(study.showcase);
                        return;
                      }
                      if (pinnedCard === null) {
                        scrollAtOpenRef.current = trackRef.current?.scrollLeft ?? 0;
                        setHoveredCard(index);
                      }
                    }
                  : undefined
              }
              onMouseLeave={
                hoverOpens
                  ? () => {
                      if (study.showcase) {
                        showcaseLeave();
                        return;
                      }
                      setHoveredCard((prev) => (prev === index ? null : prev));
                    }
                  : undefined
              }
            >
              <div
                className="ps-work-card-bg"
                style={{ background: study.gradient }}
                aria-hidden="true"
              />

              {study.caseLogo ? (
                <img
                  src={study.caseLogo}
                  alt={study.title}
                  loading="lazy"
                  width={study.caseLogoWidth}
                  height={study.caseLogoHeight}
                  className={`ps-work-card-logo ps-work-card-logo--company${
                    study.logoClass ? ` ${study.logoClass}` : ""
                  }`}
                />
              ) : null}
              {study.caseLogo && study.logoWordmark ? (
                <span className="ps-work-card-wordmark" aria-hidden="true">
                  {study.logoWordmark}
                </span>
              ) : study.image ? (
                <img
                  src={`/images/cases/${study.image}`}
                  alt={study.title}
                  loading="lazy"
                  width={study.imageWidth}
                  height={study.imageHeight}
                  className="ps-work-card-logo"
                />
              ) : IconComponent ? (
                <div className="ps-work-card-icon" aria-hidden="true">
                  <IconComponent />
                </div>
              ) : null}

              {study.showcase ? (
                <button
                  type="button"
                  className="ps-work-card__toggle"
                  aria-haspopup="dialog"
                  aria-expanded={showcase?.slug === study.showcase && !showcase.armed}
                  aria-label={`${study.title}: see their website and what we built them`}
                  onPointerEnter={(e) => {
                    if (e.pointerType !== "mouse") warm(study.showcase!);
                  }}
                  onPointerDown={(e) => {
                    if (e.pointerType === "mouse") return;
                    const card = e.currentTarget.closest("article");
                    if (!card) return;
                    card.setAttribute("data-pressed", "");
                    window.setTimeout(() => card.removeAttribute("data-pressed"), 450);
                  }}
                  onPointerCancel={(e) =>
                    e.currentTarget.closest("article")?.removeAttribute("data-pressed")
                  }
                  onClick={(e) =>
                    showcaseActivate(
                      study.showcase!,
                      e.currentTarget.closest("article") as HTMLElement
                    )
                  }
                />
              ) : (
                <button
                  type="button"
                  className="ps-work-card__toggle"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  aria-label={`Details for ${study.title}`}
                  onClick={() => handleCardToggle(index)}
                />
              )}

              <div id={panelId} className="ps-work-card__panel" aria-hidden={!isOpen || undefined}>
                <div className="ps-work-card__panel-scroll">
                  <h3 className="ps-work-card__panel-title">{study.title}</h3>
                  <span className="ps-visually-hidden">{study.tags}</span>
                  <p className="ps-work-card__panel-body">{study.description}</p>
                </div>

                {(study.href || study.liveUrl) && (
                  <div className="ps-work-card__panel-links">
                    {study.href && (
                      <a
                        className="ps-work-card__panel-link ps-work-card__panel-link--case"
                        href={study.href}
                        target={hrefIsExternal ? "_blank" : undefined}
                        rel={hrefIsExternal ? "noopener noreferrer" : undefined}
                        aria-label={`Read the ${study.title} case study`}
                        tabIndex={isOpen ? undefined : -1}
                      >
                        Read the case study
                        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                          <path
                            d="M3 8h10M9 3l5 5-5 5"
                            stroke="currentColor"
                            strokeWidth="1.75"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </a>
                    )}
                    {study.liveUrl && (
                      <a
                        className="ps-work-card__panel-link ps-work-card__panel-link--live"
                        href={study.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        tabIndex={isOpen ? undefined : -1}
                      >
                        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                          <path
                            d="M6.5 9.5a3 3 0 0 0 4.24 0l2.12-2.12a3 3 0 0 0-4.24-4.24l-.7.7"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                          />
                          <path
                            d="M9.5 6.5a3 3 0 0 0-4.24 0L3.14 8.62a3 3 0 0 0 4.24 4.24l.7-.7"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                          />
                        </svg>
                        Visit {liveUrlLabel(study.liveUrl)}
                        <span className="ps-visually-hidden"> (opens in a new tab)</span>
                      </a>
                    )}
                  </div>
                )}
              </div>

              <div className="ps-work-card__bob" aria-hidden="true">
                <span className="ps-work-card__bob-label ps-work-card__bob-label--hover">
                  Click for more
                </span>
                <span className="ps-work-card__bob-label ps-work-card__bob-label--tap">
                  Tap for more
                </span>
              </div>
            </article>
          );
        })}
      </div>

      <p className="ps-work-swipe-hint" aria-hidden="true">
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
          style={{ display: "inline-block", verticalAlign: "middle", marginRight: "4px" }}
        >
          <path
            d="M1 8h14M9 2l6 6-6 6"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Swipe to explore
      </p>

      {showShell && ShowcaseShell && shellMeta && showcase ? (
        <ShowcaseShell
          key={`shell:${showcase.slug}`}
          name={shellMeta.name}
          domain={shellMeta.domain}
          ground={shellMeta.ground}
          anchor={showcase.anchor}
          onClose={() => setShowcase(null)}
          onEntered={() => setShellIn(true)}
        />
      ) : null}

      {showLayer && ShowcaseLayer && showcase ? (
        <ShowcaseErrorBoundary
          key={`${showcase.slug}:${showcase.mode}`}
          onFail={() => setShowcase(null)}
        >
          <ShowcaseLayer
            key={`${showcase.slug}:${showcase.mode}`}
            slug={showcase.slug}
            anchor={showcase.anchor}
            mode={showcase.mode}
            armed={!!showcase.armed}
            handoff={!!showcase.shell}
            onClose={() => setShowcase(null)}
          />
        </ShowcaseErrorBoundary>
      ) : null}
    </section>
  );
}

export default WorkCarousel;
