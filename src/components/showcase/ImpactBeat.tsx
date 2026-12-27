import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import type {
  ImpactBeat as ImpactBeatData,
  ImpactCopy,
  ImpactStat,
} from "@/types/showcase";
import type { BeatProps } from "./shared";
import { DufferQrScene } from "./scenes/DufferQrScene";

/**
 * Places the lower scroll fade between two lines above the chevron disc so no
 * line is ever sliced horizontally at the bottom edge.
 */
function readCut(el: HTMLElement, more: boolean) {
  const clear = () => {
    el.style.removeProperty("--im-cut");
    el.style.removeProperty("--im-cut-end");
    el.removeAttribute("data-cut");
  };
  if (!more) return clear();
  const box = el.getBoundingClientRect();
  const lines: { top: number; bottom: number }[] = [];
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const p = n.parentElement;
    if (
      !p ||
      !n.textContent?.trim() ||
      p.closest("[hidden], .ps-visually-hidden, svg")
    ) {
      continue;
    }
    range.selectNodeContents(n);
    for (const r of range.getClientRects()) {
      if (r.width < 1 || r.height < 1) continue;
      const top = r.top - box.top;
      const bottom = r.bottom - box.top;
      if (bottom > 0 && top < el.clientHeight) lines.push({ top, bottom });
    }
  }
  let cut = el.clientHeight - 48;
  for (let moved = true; moved; ) {
    moved = false;
    for (const l of lines) {
      if (l.top < cut && l.bottom > cut) {
        cut = l.top - 2;
        moved = true;
      }
    }
  }
  if (cut <= 0) return clear();
  const prev = lines.reduce(
    (m, l) => (l.bottom <= cut && l.bottom > m ? l.bottom : m),
    cut - 20,
  );
  const start = Math.max(prev + 1, cut - 20);
  const next = lines.reduce(
    (m, l) => (l.top >= cut && l.top < m ? l.top : m),
    start + 28,
  );
  const end = Math.max(start + 1, Math.min(next - 1, start + 28));
  el.style.setProperty("--im-cut", `${Math.round(start * 10) / 10}px`);
  el.style.setProperty("--im-cut-end", `${Math.round(end * 10) / 10}px`);
  el.setAttribute("data-cut", "");
}

/**
 * Impact tab: real sourced client outcomes (`data-fact-stage`, no
 * "Demonstration data" badge). Styles live in src/styles/showcase/window.css.
 */
export function ImpactBeat({
  client,
  beat,
  variant,
  active,
  reduced,
  quiet,
}: BeatProps<ImpactBeatData>) {
  const scroller = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const textEl = useRef<HTMLParagraphElement>(null);
  const textH = useRef(0);
  const [play, setPlay] = useState(false);
  const [overflow, setOverflow] = useState(false);
  const [edge, setEdge] = useState({ top: false, more: false });
  const [textFits, setTextFits] = useState(true);
  const uid = useId();
  const kickerId = `${uid}-k`;
  const narrId = `${uid}-n`;
  const phone = variant === "phone";

  const big = phone ? beat.big.slice(0, 2) : beat.big;
  const rows = phone
    ? [...beat.big.slice(2), ...beat.rows.slice(0, 3)]
    : beat.rows;
  const hasBefore = big.some((s) => s.before || s.oldWay);
  const solo = big.length === 1 && rows.length === 0;
  const lastCardAt =
    (hasBefore ? 600 : 200) + Math.max(0, big.length - 1) * 140 + 380;

  useEffect(() => {
    setPlay(active && !reduced);
  }, [active, reduced]);

  function readEdge(el: HTMLElement) {
    const top = el.scrollTop > 0;
    const more = el.scrollTop + el.clientHeight < el.scrollHeight - 1;
    setEdge((e) => (e.top === top && e.more === more ? e : { top, more }));
    readCut(el, more);
  }

  useLayoutEffect(() => {
    const el = scroller.current;
    const col = inner.current;
    if (!el || !col) return;
    const read = () => {
      const t = textEl.current;
      if (t && t.offsetHeight > 0) textH.current = t.offsetHeight + 14;
      if (phone && beat.text) {
        const withText =
          col.scrollHeight + (t && t.offsetHeight > 0 ? 0 : textH.current);
        setTextFits(withText <= el.clientHeight + 1);
      } else {
        setTextFits(true);
      }
      setOverflow(el.scrollHeight > el.clientHeight + 1);
      readEdge(el);
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    ro.observe(col);
    return () => ro.disconnect();
  }, [phone, beat.text]);

  return (
    <section
      className="im"
      data-fact-stage={`${client.slug}-impact`}
      data-solo={solo ? "" : undefined}
      data-lead={beat.lead ?? undefined}
      data-before={hasBefore ? "some" : "none"}
      data-play={play ? "" : undefined}
      aria-hidden={quiet || undefined}
      aria-labelledby={kickerId}
      aria-describedby={narrId}
      style={{ "--im-rows-at": `${lastCardAt}ms` } as CSSProperties}
    >
      <p id={narrId} data-demo-narration hidden>
        {beat.narration}
      </p>
      <div
        ref={scroller}
        className="im__scroll"
        data-edge={
          edge.top && edge.more
            ? "both"
            : edge.top
              ? "top"
              : edge.more
                ? "bottom"
                : undefined
        }
        tabIndex={overflow ? 0 : undefined}
        onScroll={(e) => readEdge(e.currentTarget)}
        onAnimationEnd={(e) => readEdge(e.currentTarget)}
        onTransitionEnd={(e) => readEdge(e.currentTarget)}
      >
        <div ref={inner} className="im__col">
          {beat.lead === "qr-story" ? (
            <div className="im__lead" data-lead="qr-story">
              <DufferQrScene
                variant={variant}
                active={active}
                reduced={reduced}
                count={beat.big[0]?.now.value}
              />
            </div>
          ) : null}
          <div className="im__body">
            <p className="im__k" id={kickerId}>
              {beat.kicker}
            </p>
            {big.length > 0 ? (
              <div
                className="im__big"
                data-n={big.length}
                style={{ "--n": big.length } as CSSProperties}
              >
                {big.map((s, i) => (
                  <Card key={s.now.label} s={s} i={i} />
                ))}
              </div>
            ) : null}
            {rows.length > 0 ? (
              <ul className="im__rows">
                {rows.map((s, i) => (
                  <Row key={s.now.label} s={s} i={i} />
                ))}
              </ul>
            ) : null}
            {beat.text ? (
              <p
                ref={textEl}
                className="im__text"
                hidden={!textFits}
                style={{ "--i": rows.length } as CSSProperties}
              >
                {copy(beat.text)}
              </p>
            ) : null}
          </div>
        </div>
      </div>
      <span
        className="im__more"
        data-on={edge.more ? "" : undefined}
        aria-hidden="true"
      >
        <svg viewBox="0 0 16 16" width="14" height="14">
          <path
            d="M3.5 6l4.5 4.5L12.5 6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </section>
  );
}

const copy = (c: ImpactCopy) => (typeof c === "string" ? c : c.text);

function Value({ v, unit }: { v: string; unit?: string }) {
  return (
    <>
      {v}
      {unit ? <small>{unit}</small> : null}
    </>
  );
}

function Card({ s, i }: { s: ImpactStat; i: number }) {
  return (
    <div
      className="im__card"
      data-has-before={s.before || s.oldWay ? "" : undefined}
      style={{ "--i": i } as CSSProperties}
    >
      {s.oldWay && !s.before ? (
        <span className="im__old">
          <span className="ps-visually-hidden">Before: </span>
          <span className="im__old-t" data-strike>
            {copy(s.oldWay)}
          </span>
        </span>
      ) : null}
      {s.before ? (
        <span className="im__was">
          <span className="ps-visually-hidden">Before: </span>
          <span className="im__was-v">
            <Value v={s.before.value} unit={s.unit} />
          </span>
        </span>
      ) : null}
      <span className="im__now">
        <span className="ps-visually-hidden">Now: </span>
        <Value v={s.now.value} unit={s.unit} />
      </span>
      <p className="im__lab">{s.now.label}</p>
    </div>
  );
}

function Row({ s, i }: { s: ImpactStat; i: number }) {
  return (
    <li className="im__row" style={{ "--i": i } as CSSProperties}>
      <span className="im__row-l">{s.now.label}</span>
      <span className="im__row-r">
        {s.before ? (
          <span className="im__row-w">
            <span className="ps-visually-hidden">Before: </span>
            {s.before.value}
          </span>
        ) : null}
        <span
          className={
            /\d/.test(s.now.value) ? "im__row-v" : "im__row-v im__row-v--word"
          }
        >
          <span className="ps-visually-hidden">Now: </span>
          <Value v={s.now.value} unit={s.unit} />
        </span>
      </span>
    </li>
  );
}

export function impactMs(b: ImpactBeatData): number {
  return Math.min(9000, 3200 + 1200 * b.big.length + 600 * b.rows.length);
}
