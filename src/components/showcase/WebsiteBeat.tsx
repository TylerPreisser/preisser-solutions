import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import type {
  LoadingStill,
  WebsiteBeat as WebsiteBeatData,
} from "@/types/showcase";
import { estimateViewWidth, frameScale, loadingStill } from "@/data/showcase";
import { useBox, type BeatProps } from "./shared";

/**
 * Live client website portal inside the Showcase modal.
 * Loads behind a crisp pre-decoded loading still and reveals only after
 * receiving an origin-checked `{ type: "ps-portal-ready" }` postMessage plus
 * optional `live.revealMs` preloader grace. Falls back cleanly to the same
 * still after 8 s post-load without handshake or 12 s total wait.
 */

const REFUSED_MS = 8000;
const HINT_MS = 2200;
export const READY_MS = 12000;
export const PAN_MS = 900;

export const websiteMs = (beat: WebsiteBeatData, phone: boolean) => {
  const stops = (phone ? beat.phone : beat.desk).stops;
  return stops.reduce((a, s) => a + s.holdMs, 0) + (stops.length - 1) * PAN_MS;
};

export type FrameState = "loading" | "live" | "preview";

const domainOf = (src: string) => {
  try {
    return new URL(src).hostname.replace(/^www\./, "");
  } catch {
    return src;
  }
};

export { frameScale };

export function WebsiteBeat({
  client,
  beat,
  variant,
  active,
}: BeatProps<WebsiteBeatData>) {
  const live = beat.live;
  const revealMs = live.revealMs ?? 0;
  const domain = domainOf(live.src);
  const viewRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const box = useBox(viewRef);

  const [shown, setShown] = useState(false);
  const [state, setState] = useState<FrameState>(
    live.frame === "off" ? "preview" : "loading",
  );
  const [reload, setReload] = useState(0);

  const refusedTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(refusedTimer.current), []);

  const heard = useRef(false);
  const revealTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(revealTimer.current), []);

  const [hint, setHint] = useState(false);
  const hintTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (active) setShown(true);
  }, [active]);

  useEffect(() => {
    if (state !== "loading") setHint(false);
  }, [state]);

  useEffect(() => () => window.clearTimeout(hintTimer.current), []);

  const nudge = () => {
    if (state !== "loading") return;
    setHint(true);
    window.clearTimeout(hintTimer.current);
    hintTimer.current = window.setTimeout(() => setHint(false), HINT_MS);
  };

  const framed = shown && state !== "preview";

  // Ready handshake: only from this iframe, only from an allowed origin, only ps-portal-ready.
  useEffect(() => {
    if (!framed || live.frame !== "handshake") return;
    const onMessage = (e: MessageEvent) => {
      const win = frameRef.current?.contentWindow;
      if (!win || e.source !== win) return;
      if (!live.origins.includes(e.origin)) return;
      const data = e.data as { type?: unknown } | null;
      if (
        !data ||
        typeof data !== "object" ||
        data.type !== "ps-portal-ready"
      ) {
        return;
      }
      window.clearTimeout(refusedTimer.current);
      heard.current = true;
      if (revealTimer.current !== undefined) return;
      revealTimer.current = window.setTimeout(() => {
        revealTimer.current = undefined;
        setState((s) => (s === "loading" ? "live" : s));
      }, revealMs);
    };
    window.addEventListener("message", onMessage);
    return () => {
      window.removeEventListener("message", onMessage);
      window.clearTimeout(revealTimer.current);
      revealTimer.current = undefined;
    };
  }, [framed, live.frame, live.origins, revealMs]);

  // Timeout fallback when the site never signals ready within READY_MS.
  useEffect(() => {
    if (!framed || state !== "loading") return;
    const t = window.setTimeout(
      () => setState((s) => (s === "loading" && !heard.current ? "preview" : s)),
      READY_MS,
    );
    return () => window.clearTimeout(t);
  }, [framed, state]);

  const cap = variant === "phone" ? beat.phone : beat.desk;
  const { w: renderW, s } =
    variant === "phone" ? { w: box.w, s: 1 } : frameScale(box.w);

  const [first] = useState(() => {
    const sheet =
      typeof window !== "undefined" &&
      (!window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
        window.innerWidth < 900);
    const view =
      typeof window !== "undefined"
        ? estimateViewWidth(window.innerWidth, sheet)
        : 0;
    return loadingStill(cap, variant === "phone" ? view : frameScale(view).w);
  });

  const frameStyle: CSSProperties | undefined =
    box.w > 0
      ? {
          width: renderW,
          height: s === 1 ? box.h : box.h / s,
          transform: s === 1 ? undefined : `scale(${s})`,
        }
      : undefined;

  const chip =
    state === "live" ? "Live" : state === "preview" ? "Preview" : "Loading";
  const when = (first.captured ?? "").replace(/^Captured\s+/i, "");

  return (
    <div
      className="sc-web"
      data-state={state}
      data-frame-scale={s.toFixed(3)}
      data-frame-width={Math.round(renderW)}
      style={first.edge ? ({ "--sc-ground": first.edge } as CSSProperties) : undefined}
    >
      <div className="sc-web__strip">
        {state === "live" ? (
          <button
            type="button"
            className="sc-web__home"
            aria-label={`Back to ${domain} home`}
            onClick={() => {
              window.clearTimeout(revealTimer.current);
              revealTimer.current = undefined;
              window.clearTimeout(refusedTimer.current);
              refusedTimer.current = undefined;
              heard.current = false;
              setState("loading");
              setReload((n) => n + 1);
            }}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path
                d="M2.5 7.2 8 2.7l5.5 4.5M4 6v7.3h3V10h2v3.3h3V6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </svg>
          </button>
        ) : null}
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
            <rect x="0.5" y="5" width="9" height="6.5" rx="1.6" fill="currentColor" />
          </svg>
          <span className="sc-web__domain">{domain}</span>
          <span
            className="sc-web__chip"
            data-state={state}
            title={state === "preview" ? first.captured : undefined}
            aria-live="polite"
          >
            <i aria-hidden="true" />
            {chip}
            {state === "loading" ? (
              <span className="sc-web__chip-more"> the live site…</span>
            ) : null}
          </span>
        </span>
        <a
          className="sc-web__open"
          href={live.src}
          target="_blank"
          rel="noopener noreferrer"
        >
          Open<span className="sc-web__open-word"> site</span>{" "}
          <span aria-hidden="true">↗</span>
          <span className="ps-visually-hidden"> (opens in a new tab)</span>
        </a>
      </div>
      <div
        className="sc-web__view"
        ref={viewRef}
        onWheel={nudge}
        onTouchStart={nudge}
      >
        <Still pic={first} alt={`${domain} home page, a still from ${when}`} />
        <div className="sc-web__bar" aria-hidden="true">
          <i />
        </div>
        {framed ? (
          <iframe
            key={reload}
            ref={frameRef}
            className="sc-web__frame"
            src={live.src}
            title={`${client.name} website, live`}
            sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms"
            referrerPolicy="strict-origin-when-cross-origin"
            allow=""
            loading="eager"
            style={frameStyle}
            onLoad={
              live.frame === "load"
                ? () => setState((st) => (st === "loading" ? "live" : st))
                : () => {
                    window.clearTimeout(refusedTimer.current);
                    refusedTimer.current = window.setTimeout(
                      () =>
                        setState((st) =>
                          st === "loading" && !heard.current ? "preview" : st,
                        ),
                      REFUSED_MS,
                    );
                  }
            }
          />
        ) : null}
        {hint && state === "loading" ? (
          <div className="sc-web__hint" aria-hidden="true">
            One second, the live site is loading
          </div>
        ) : null}
        {state === "preview" ? (
          <div className="sc-web__fallback">
            <span>A still of their site.</span>
            <a
              className="sc-web__fallback-btn"
              href={live.src}
              target="_blank"
              rel="noopener noreferrer"
            >
              Open {domain} <span aria-hidden="true">↗</span>
              <span className="ps-visually-hidden"> (opens in a new tab)</span>
            </a>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function Still({ pic, alt }: { pic: LoadingStill; alt: string }) {
  const [ready, setReady] = useState<string | null>(null);
  const key = pic.src;
  const edge = pic.edge;
  const boxRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const img = boxRef.current?.querySelector("img");
    if (!img) return;
    if (img.complete && img.naturalWidth > 0) {
      setReady(key);
      return;
    }
    let off = false;
    const done = () => {
      if (!off) setReady(key);
    };
    img.decode().then(done, () => {
      if (img.complete && img.naturalWidth > 0) done();
      else img.addEventListener("load", done, { once: true });
    });
    return () => {
      off = true;
    };
  }, [key]);

  const shown = ready === key ? "" : undefined;
  const [band, setBand] = useState(false);

  useEffect(() => {
    const box = boxRef.current;
    const img = box?.querySelector("img");
    if (!edge || !box || !img) return;
    const measure = () => setBand(box.clientHeight - img.clientHeight > 1);
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    ro.observe(img);
    return () => ro.disconnect();
  }, [edge, key]);

  return (
    <div
      ref={boxRef}
      className="sc-web__still"
      data-ready={shown}
      data-band={band ? "" : undefined}
      style={edge ? ({ "--sc-still-edge": edge } as CSSProperties) : undefined}
    >
      <img
        src={pic.src}
        width={pic.width}
        height={pic.height}
        alt={alt}
        loading="eager"
        decoding="async"
        draggable={false}
      />
      {band ? <i className="sc-web__still-fade" aria-hidden="true" /> : null}
    </div>
  );
}
