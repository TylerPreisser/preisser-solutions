import React, { useCallback, useEffect, useRef, useState, type ReactElement } from "react";
import { createPortal } from "react-dom";
import "@/styles/home/bento.css";
import {
  SERVICE_PILLARS,
  type ServicePillarData,
  type ServiceTileData,
} from "@/data/pillars";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  ExpandIcon,
  PillarTileIcon,
} from "@/components/home/BentoIcons";
import { renderPillarVisual } from "@/components/home/BentoVisuals";

const CARD_GRADIENTS = [
  "linear-gradient(135deg, #1590FF, #635BFF)",
  "linear-gradient(135deg, #635BFF, #a855f7)",
  "linear-gradient(135deg, #00D4AA, #1590FF)",
  "linear-gradient(135deg, #F59E0B, #EF4444)",
  "linear-gradient(135deg, #1590FF, #00D4AA)",
  "linear-gradient(135deg, #a855f7, #EF4444)",
  "linear-gradient(135deg, #EF4444, #F59E0B)",
  "linear-gradient(135deg, #00D4AA, #635BFF)",
] as const;

let marCommandStagePromise: Promise<React.ComponentType> | null = null;
const loadMarCommandStage = (): Promise<React.ComponentType> => {
  if (!marCommandStagePromise) {
    marCommandStagePromise = import("@/components/home/MarCommandStage").then(
      (m) => m.MarCommandStage ?? m.default
    );
    marCommandStagePromise.catch(() => {
      marCommandStagePromise = null;
    });
  }
  return marCommandStagePromise;
};

const warmMarCommand = () => {
  loadMarCommandStage().catch(() => {});
};

function MarCommandSheetHead(): ReactElement {
  return (
    <div className="mc-live__head">
      <h4 id="mc-sheet-heading" className="mc-live__heading mc-sheet__heading">
        <span className="mc-live__wm mc-live__wm--a">Mar</span><span className="mc-live__wm mc-live__wm--b">Command</span>
      </h4>
      <p className="mc-live__lede mc-sheet__lede">
        Our proprietary AI-powered marketing optimization platform
      </p>
    </div>
  );
}

function MarCommandBlock(): ReactElement | null {
  const [Stage, setStage] = useState<React.ComponentType | null | false>(null);

  useEffect(() => {
    let live = true;
    loadMarCommandStage()
      .then((C) => {
        if (live) setStage(() => C);
      })
      .catch((err) => {
        console.error("[marcommand] block failed to load; leaving it out", err);
        if (live) setStage(false);
      });
    return () => {
      live = false;
    };
  }, []);

  if (Stage === false) return null;
  return (
    <section className="mc-live mc-sheet ps-dialog-reveal" aria-labelledby="mc-sheet-heading">
      <div className="mc-sheet__inner">
        <MarCommandSheetHead />
        {Stage ? (
          <Stage />
        ) : (
          <div className="mc-sheet__stagewrap" aria-busy="true">
            <div className="mc-live__stage-card mc-sheet__stage">
              <div className="mc-stage mc-stage--loading" />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function ServiceCarousel({ tiles }: { tiles: readonly ServiceTileData[] }): ReactElement {
  const trackRef = useRef<HTMLDivElement>(null);
  const [tappedIndex, setTappedIndex] = useState<number | null>(null);

  const scrollLeft = () => {
    trackRef.current?.scrollBy({ left: -296, behavior: "smooth" });
  };
  const scrollRight = () => {
    trackRef.current?.scrollBy({ left: 296, behavior: "smooth" });
  };

  const handleCardClick = useCallback((i: number) => {
    setTappedIndex((prev) => (prev === i ? null : i));
  }, []);

  return (
    <div className="ps-carousel">
      <div className="ps-carousel-header">
        <h4>What We Deliver</h4>
        <div className="ps-carousel-nav">
          <button
            className="ps-carousel-btn"
            onClick={scrollLeft}
            aria-label="Scroll left"
            type="button"
          >
            <ChevronLeftIcon />
          </button>
          <button
            className="ps-carousel-btn"
            onClick={scrollRight}
            aria-label="Scroll right"
            type="button"
          >
            <ChevronRightIcon />
          </button>
        </div>
      </div>

      <div className="ps-carousel-track" ref={trackRef}>
        {tiles.map((tile, i) => (
          <div
            key={tile.title}
            className={`ps-carousel-card ps-ai-fetch-hover${tappedIndex === i ? " tapped" : ""}`}
            onClick={() => handleCardClick(i)}
            role="button"
            tabIndex={0}
            aria-label={tile.title}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleCardClick(i);
              }
            }}
          >
            <div
              className="ps-carousel-card-visual"
              style={{ background: CARD_GRADIENTS[i % CARD_GRADIENTS.length] }}
            />
            <div
              className={`ps-carousel-card-graphic${tile.wideGraphic ? " ps-carousel-card-graphic--wide" : ""}`}
              aria-hidden="true"
            >
              <PillarTileIcon iconId={tile.iconId} />
            </div>
            {tile.product && <span className="ps-carousel-card-product">{tile.product}</span>}
            <div className="ps-carousel-card-label">
              <span className="ps-carousel-card-title-text">{tile.title}</span>
              <span className="ps-carousel-card-hint">Tap for details</span>
            </div>
            <div className="ps-carousel-card-overlay">
              <p className="ps-carousel-card-overlay-title">{tile.title}</p>
              <p className="ps-carousel-card-overlay-desc">{tile.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function BentoCard({
  service,
  onClick,
}: {
  service: ServicePillarData;
  onClick: () => void;
}): ReactElement {
  const cardRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const grow = 6;
    function updateGrow() {
      if (!card) return;
      card.style.setProperty("--card-shift-x", `${-grow}px`);
      card.style.setProperty("--card-shift-y", `${-grow}px`);
      card.style.setProperty("--card-grow-x", `${grow}px`);
      card.style.setProperty("--card-grow-y", `${grow}px`);
    }
    updateGrow();
    const ro = new ResizeObserver(updateGrow);
    ro.observe(card);
    return () => ro.disconnect();
  }, []);

  function handleMouseMove(e: React.MouseEvent<HTMLButtonElement>) {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    card.style.setProperty("--card-mouse-x", `${x}px`);
    card.style.setProperty("--card-mouse-y", `${y}px`);
  }

  return (
    <button
      ref={cardRef}
      type="button"
      className={`ps-bento-card ps-bento-card--${service.variant}`}
      aria-label={`${service.title} Open details`}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onPointerEnter={service.variant === "visibility" ? warmMarCommand : undefined}
      onFocus={service.variant === "visibility" ? warmMarCommand : undefined}
      onTouchStart={service.variant === "visibility" ? warmMarCommand : undefined}
      style={
        {
          "--card-mouse-x": "0px",
          "--card-mouse-y": "0px",
          "--card-grow-x": "6px",
          "--card-grow-y": "6px",
          "--card-shift-x": "-6px",
          "--card-shift-y": "-6px",
          "--card-radius": "12px",
          "--card-duration": "800ms",
          "--card-ease": "cubic-bezier(0.165, 0.84, 0.44, 1)",
        } as React.CSSProperties
      }
    >
      <div className="ps-bento-card__expand" aria-hidden="true">
        <ExpandIcon />
      </div>

      <div className="ps-bento-card__text">
        <h3
          className={
            "ps-bento-card__title" +
            (service.variant === "ai" ? " ps-bento-card__title--accent" : "")
          }
          id={`bento-card-${service.id}-title`}
        >
          {service.title}
        </h3>
        <span className="ps-bento-card__cue" aria-hidden="true">
          <span className="ps-bento-card__cue--hover">Click for more</span>
          <span className="ps-bento-card__cue--tap">Tap for more</span>
        </span>
      </div>

      <div className="ps-bento-card__border" aria-hidden="true">
        <div className="ps-bento-card__border-color">
          <div className="ps-bento-card__border-color-gradient" />
        </div>
      </div>

      <div className="ps-bento-card__inner">
        <div className="ps-bento-card__content">
          <div className="ps-bento-card__content-inner">
            {renderPillarVisual(service.variant)}
          </div>
        </div>
      </div>
    </button>
  );
}

function longestTransitionMs(el: HTMLElement | null): number {
  if (!el) return 0;
  const style = window.getComputedStyle(el);
  const durations = style.transitionDuration.split(",");
  const delays = style.transitionDelay.split(",");
  let longest = 0;
  for (let i = 0; i < durations.length; i += 1) {
    const delay = delays.length > 0 ? delays[i % delays.length] : "0s";
    const total = (parseFloat(durations[i]) + parseFloat(delay)) * 1000;
    if (Number.isFinite(total) && total > longest) longest = total;
  }
  return longest;
}

function BottomSheetDialog({
  service,
  onClose,
}: {
  service: ServicePillarData;
  onClose: () => void;
}): ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const releaseBackgroundRef = useRef<(() => void) | null>(null);
  const touchStartY = useRef(0);
  const touchCurrentY = useRef(0);
  const closeTimer = useRef<number | null>(null);
  const isClosing = useRef(false);

  const handleClose = useCallback(() => {
    if (isClosing.current) return;
    isClosing.current = true;
    const panel = panelRef.current;
    setIsOpen(false);

    let settled = false;
    const settle = () => {
      if (settled) return;
      settled = true;
      if (closeTimer.current !== null) {
        clearTimeout(closeTimer.current);
        closeTimer.current = null;
      }
      panel?.removeEventListener("transitionend", onPanelEnd);
      // Release inert on background siblings BEFORE parent restores focus to the trigger card.
      releaseBackgroundRef.current?.();
      onClose();
    };

    function onPanelEnd(e: TransitionEvent) {
      if (e.target !== panel || e.propertyName !== "transform") return;
      settle();
    }

    panel?.addEventListener("transitionend", onPanelEnd);
    const net =
      Math.max(longestTransitionMs(panel), longestTransitionMs(overlayRef.current)) + 20;
    closeTimer.current = window.setTimeout(settle, net);
  }, [onClose]);

  useEffect(() => {
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    document.body.style.paddingRight = `${scrollbarWidth}px`;
    document.body.dataset.psDialog = "open";

    const inertSupported = "inert" in HTMLElement.prototype;
    const backgrounded: HTMLElement[] = [];
    for (const node of Array.from(document.body.children)) {
      if (!(node instanceof HTMLElement)) continue;
      if (node === panelRef.current || node === overlayRef.current) continue;
      if (/^(SCRIPT|STYLE|LINK|META|TITLE)$/.test(node.tagName)) continue;
      if (node.hasAttribute("inert") || node.getAttribute("aria-hidden") === "true") continue;
      node.setAttribute(inertSupported ? "inert" : "aria-hidden", "true");
      backgrounded.push(node);
    }

    let released = false;
    const releaseBackground = () => {
      if (released) return;
      released = true;
      for (const node of backgrounded) {
        node.removeAttribute(inertSupported ? "inert" : "aria-hidden");
      }
    };
    releaseBackgroundRef.current = releaseBackground;

    const raf = requestAnimationFrame(() => {
      setIsOpen(true);
    });

    const getFocusable = (): HTMLElement[] => {
      const panel = panelRef.current;
      if (!panel) return [];
      const selector =
        'a[href],area[href],button,input,select,textarea,summary,iframe,' +
        'audio[controls],video[controls],[contenteditable=""],[contenteditable="true"],[tabindex]';
      return Array.from(panel.querySelectorAll<HTMLElement>(selector)).filter((el) => {
        if (el.hasAttribute("disabled") || el.getAttribute("aria-hidden") === "true") return false;
        if (el instanceof HTMLInputElement && el.type === "hidden") return false;
        const ti = el.getAttribute("tabindex");
        if (ti !== null && Number(ti) < 0) return false;
        if (el.closest("[inert]")) return false;
        return el.getClientRects().length > 0;
      });
    };

    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        handleClose();
        return;
      }
      if (e.key !== "Tab" || e.defaultPrevented) return;
      const focusables = getFocusable();
      const panel = panelRef.current;
      if (!panel || focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (!active || active === panel || !panel.contains(active)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
        return;
      }
      if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      }
    }

    document.addEventListener("keydown", handleKey);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
      document.body.style.paddingRight = "";
      delete document.body.dataset.psDialog;
      if (closeTimer.current !== null) {
        clearTimeout(closeTimer.current);
        closeTimer.current = null;
      }
      releaseBackground();
    };
  }, [handleClose]);

  useEffect(() => {
    if (isOpen && panelRef.current) {
      panelRef.current.focus();
    }
  }, [isOpen]);

  function handleTouchStart(e: React.TouchEvent) {
    touchStartY.current = e.touches[0].clientY;
  }

  function handleTouchMove(e: React.TouchEvent) {
    const panel = panelRef.current;
    if (!panel || panel.scrollTop > 5) return;
    touchCurrentY.current = e.touches[0].clientY;
    if (touchCurrentY.current - touchStartY.current > 120) {
      handleClose();
    }
  }

  return createPortal(
    <>
      <div
        ref={overlayRef}
        className={`ps-dialog-overlay${isOpen ? " ps-dialog-overlay--open" : ""}`}
        onClick={handleClose}
        aria-hidden="true"
      />

      <div
        ref={panelRef}
        className={`ps-dialog-panel${isOpen ? " ps-dialog-panel--open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={service.title}
        tabIndex={-1}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
      >
        <div className="ps-dialog-drag-handle" aria-hidden="true" />

        <div className="ps-dialog-close-dock">
          <button
            type="button"
            className="ps-dialog-close-btn"
            onClick={handleClose}
            aria-label={`Close ${service.title.replace(/\.$/, "")} details`}
          >
            <CloseIcon />
          </button>
        </div>

        <div className="ps-dialog-visual">
          <div className="ps-dialog-visual-art" aria-hidden="true">
            {renderPillarVisual(service.variant)}
          </div>
        </div>

        <div className="ps-dialog-content">
          <h3 className="ps-dialog-title ps-dialog-reveal">{service.title}</h3>

          {service.variant === "visibility" && <MarCommandBlock />}

          <div className="ps-dialog-section ps-dialog-reveal">
            <ServiceCarousel tiles={service.serviceTiles} />
          </div>

          <div className="ps-dialog-cta ps-dialog-reveal">
            <a href="/contact" className="ps-dialog-cta-btn">
              Reach out
            </a>
          </div>
        </div>
      </div>
    </>,
    document.body
  );
}

export function ServicePillars(): ReactElement {
  const gridRef = useRef<HTMLDivElement>(null);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const openerIndexRef = useRef<number | null>(null);

  // Warm lazy MarCommand chunk when services grid comes within 1 viewport
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || typeof IntersectionObserver === "undefined") return;
    let idle: number | undefined;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        idle = window.setTimeout(() => {
          if (typeof window.requestIdleCallback === "function") {
            window.requestIdleCallback(warmMarCommand, { timeout: 2000 });
          } else {
            warmMarCommand();
          }
        }, 200);
      },
      { rootMargin: "100% 0px 100% 0px" }
    );
    io.observe(grid);
    return () => {
      io.disconnect();
      if (idle !== undefined) window.clearTimeout(idle);
    };
  }, []);

  // Fail-visible IntersectionObserver reveal (ZERO GSAP on initial /)
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const cards = Array.from(grid.children) as HTMLElement[];
    if (cards.length === 0) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timers: number[] = [];

    const markRevealed = (el: HTMLElement) => {
      if (el.dataset.psReveal === "done") return;
      el.dataset.psReveal = "done";
      el.dispatchEvent(new CustomEvent("ps-interior-reveal", { bubbles: true }));
    };

    const disarm = (el: HTMLElement) => {
      el.classList.remove("ps-rv-arm", "ps-rv-go");
    };

    const revealImmediate = (el: HTMLElement) => {
      disarm(el);
      markRevealed(el);
    };

    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      cards.forEach(revealImmediate);
      return;
    }

    // Group row stagger indices cleanly by layout row
    const seenInRow = new Map<number, number>();
    const pending = new Set<HTMLElement>();

    cards.forEach((el) => {
      const row = Math.round(el.offsetTop);
      const indexInRow = seenInRow.get(row) ?? 0;
      seenInRow.set(row, indexInRow + 1);
      el.style.setProperty("--bento-stagger", String(indexInRow));

      if (el.getBoundingClientRect().top <= window.innerHeight * 0.88) {
        revealImmediate(el);
      } else {
        el.classList.add("ps-rv-arm");
        pending.add(el);
      }
    });

    if (pending.size === 0) return;

    grid.classList.add("ps-bento-grid--reveal");

    const revealCard = (el: HTMLElement) => {
      if (!pending.has(el)) return;
      pending.delete(el);
      const stagger = Number(el.style.getPropertyValue("--bento-stagger") || "0");
      const goDelay = stagger * 80 + 220;
      el.dataset.psReveal = "done";

      const goTimer = window.setTimeout(() => {
        el.classList.add("ps-rv-go");
        el.dispatchEvent(new CustomEvent("ps-interior-reveal", { bubbles: true }));
        const disarmTimer = window.setTimeout(() => disarm(el), 900);
        timers.push(disarmTimer);
      }, goDelay);
      timers.push(goTimer);
    };

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const card = entry.target as HTMLElement;
          io.unobserve(card);
          revealCard(card);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -10% 0px" }
    );
    pending.forEach((el) => io.observe(el));

    // Visibility-gated failsafe so a stalled/unfired IO never leaves any visible card hidden
    const checkVisible = () => {
      const line = window.innerHeight * 0.92;
      pending.forEach((el) => {
        if (el.getBoundingClientRect().top <= line) {
          io.unobserve(el);
          revealCard(el);
        }
      });
    };
    window.addEventListener("scroll", checkVisible, { passive: true });
    const failsafeTimer = window.setTimeout(checkVisible, 1200);
    timers.push(failsafeTimer);

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", checkVisible);
      timers.forEach((t) => window.clearTimeout(t));
      grid.classList.remove("ps-bento-grid--reveal");
      cards.forEach(revealImmediate);
    };
  }, []);

  const handleExpand = useCallback((index: number) => {
    openerIndexRef.current = index;
    setExpandedIndex(index);
  }, []);

  const handleClose = useCallback(() => {
    const idx = openerIndexRef.current;
    openerIndexRef.current = null;
    setExpandedIndex(null);

    if (idx !== null) {
      const card = gridRef.current?.children[idx] as HTMLElement | undefined;
      if (card) {
        requestAnimationFrame(() => card.focus());
      }
    }
  }, []);

  return (
    <section className="ps-services" id="services" aria-labelledby="services-heading">
      <div className="ps-services-header">
        <div className="ps-eyebrow ps-eyebrow--light">Services</div>
        <h2 id="services-heading" className="ps-section-heading ps-section-heading--light">
          Built to Fit Your Business
        </h2>
      </div>

      <div className="ps-bento-grid" ref={gridRef}>
        {SERVICE_PILLARS.map((service, i) => (
          <BentoCard key={service.id} service={service} onClick={() => handleExpand(i)} />
        ))}
      </div>

      {expandedIndex !== null && (
        <BottomSheetDialog service={SERVICE_PILLARS[expandedIndex]} onClose={handleClose} />
      )}
    </section>
  );
}

export default ServicePillars;
