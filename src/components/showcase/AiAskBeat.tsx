import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from "react";
import type { AiAskBeat as AiAskBeatData, AiStep } from "@/types/showcase";
import {
  FitWidth,
  PortalFrame,
  TopBar,
  useBox,
  type BeatProps,
} from "./shared";
import { FetchBand, bandHeight, type FetchPlan } from "./FetchBand";

const PHASES = [
  "Reading your question",
  "Reading your numbers",
  "Working it out",
  "Writing",
  "Checking every figure",
] as const;

const TYPE_AT = 120;
const TYPE_MS = 1080;
const charMs = (q: string) => Math.min(42, TYPE_MS / Math.max(1, q.length));

export function aiTimeline(beat: AiAskBeatData) {
  const typed = TYPE_AT + beat.question.length * charMs(beat.question);
  const press = typed + 140;
  const ask = press + 120;
  let t = ask;
  const steps = beat.steps.map((s) => {
    const r = { start: t, end: t + s.ms };
    t += s.ms;
    return r;
  });
  const answer = t + 200;
  return {
    typed,
    press,
    ask,
    steps,
    answer,
    worked: answer + 900,
    total: answer + 3000,
  };
}

export const aiMs = (beat: AiAskBeatData) =>
  beat.sources?.length ? fetchTimeline(beat).total : aiTimeline(beat).total;

function useClock(active: boolean, reduced: boolean, until: number) {
  const [t, setT] = useState(reduced ? Infinity : 0);
  useEffect(() => {
    if (reduced) {
      setT(Infinity);
      return;
    }
    if (!active) return;
    const t0 = performance.now();
    setT(0);
    const id = window.setInterval(() => {
      const e = performance.now() - t0;
      setT(e);
      if (e > until) window.clearInterval(id);
    }, 40);
    return () => window.clearInterval(id);
  }, [active, reduced, until]);
  return t;
}

export function AiAskBeat(p: BeatProps<AiAskBeatData>) {
  return p.beat.sources?.length ? (
    <AiFetchBeat {...p} />
  ) : (
    <AiWorkingBeat {...p} />
  );
}

function AiWorkingBeat({
  client,
  beat,
  variant,
  active,
  fill,
  reduced,
  quiet,
}: BeatProps<AiAskBeatData>) {
  const T = aiTimeline(beat);
  const t = useClock(active, reduced, T.total);
  const phone = variant === "phone";

  const typed =
    t < TYPE_AT
      ? 0
      : Math.min(
          beat.question.length,
          Math.floor((t - TYPE_AT) / charMs(beat.question)) + 1,
        );
  const asked = t >= T.ask;
  const answered = t >= T.answer;
  const field = asked ? "" : beat.question.slice(0, typed);
  const pressing = t >= T.press && t < T.ask;
  const live = asked && !answered;

  const body = (h: number) => (
    <Column
      beat={beat}
      t={t}
      T={T}
      h={h}
      phone={phone}
      field={field}
      typing={typed > 0 && !asked}
      pressing={pressing}
      asked={asked}
      answered={answered}
      live={live}
    />
  );

  return (
    <PortalFrame
      client={client}
      stage="ai"
      narration={beat.narration}
      variant={variant}
      fill={fill}
      quiet={quiet}
    >
      {phone && fill ? (
        <FitWidth w={320}>
          {(h) => <div className="pt-screen pt-ai pt-ai--phone">{body(h - 24)}</div>}
        </FitWidth>
      ) : (
        <FitWidth w={[960, 1220]}>
          {(h, w) => (
            <div
              className="pt-screen pt-ai pt-ai--desk"
              data-wide={w >= 1100 ? "" : undefined}
            >
              <TopBar tab="AI" window="30 days" />
              {body(h)}
            </div>
          )}
        </FitWidth>
      )}
    </PortalFrame>
  );
}

type Timeline = ReturnType<typeof aiTimeline>;

function Column({
  beat,
  t,
  T,
  h,
  phone,
  field,
  typing,
  pressing,
  asked,
  answered,
  live,
}: {
  beat: AiAskBeatData;
  t: number;
  T: Timeline;
  h: number;
  phone: boolean;
  field: string;
  typing: boolean;
  pressing: boolean;
  asked: boolean;
  answered: boolean;
  live: boolean;
}) {
  const viewRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const colRef = useRef<HTMLDivElement>(null);
  const [y, setY] = useState(0);
  const [fit, setFit] = useState<{
    cut: number | null;
    n: number;
    noChart?: boolean;
  } | null>(null);
  const [settle, setSettle] = useState(0);
  const col = useBox(colRef);

  useEffect(() => {
    if (!answered) return;
    let on = true;
    const id = window.setTimeout(() => setSettle((n) => n + 1), 900);
    document.fonts?.ready.then(() => {
      if (on) setSettle((n) => n + 1);
    });
    return () => {
      on = false;
      window.clearTimeout(id);
    };
  }, [answered]);

  useLayoutEffect(() => {
    setFit(null);
  }, [answered, phone, h, col.w, settle]);

  useLayoutEffect(() => {
    if (fit !== null) return;
    const view = viewRef.current;
    const card = cardRef.current;
    const body = card?.querySelector<HTMLElement>(".ai-answer__body");
    if (!view || !card || !body || !answered) {
      setY(0);
      return;
    }
    const blocks = [...body.children] as HTMLElement[];
    let at = 0;
    let room: number;
    if (phone) {
      const column = colRef.current;
      if (!column) return;
      const box = rel(card, column);
      const askedEl = column.querySelector<HTMLElement>(".ai-asked");
      const above = askedEl ? rel(askedEl, column).bottom : box.top - 20;
      at = Math.max(0, box.top - Math.max(0, Math.min(10, (box.top - above) / 2)));
      const cs = getComputedStyle(card);
      room =
        at +
        view.clientHeight -
        (box.top + parseFloat(cs.paddingTop)) -
        parseFloat(cs.paddingBottom) -
        6;
    } else {
      const cs = getComputedStyle(card);
      room =
        (view.clientHeight || card.clientHeight) -
        parseFloat(cs.paddingTop) -
        parseFloat(cs.paddingBottom) -
        2;
    }
    const bottom = (el: HTMLElement) =>
      el.offsetTop - body.offsetTop + el.offsetHeight;
    const first = blocks.findIndex((b) => bottom(b) > room + 0.5);
    let next: { cut: number | null; n: number; noChart?: boolean } = {
      cut: first < 0 ? null : Math.max(1, first),
      n: Infinity,
    };
    const means = blocks.findIndex((b) => b.matches(".aa-means-sec"));
    let n = 0;
    if (first >= 0 && first === means) {
      const pad = parseFloat(getComputedStyle(blocks[first]).paddingBottom) || 0;
      n = [
        ...blocks[first].querySelectorAll<HTMLElement>(".aa-means > li"),
      ].filter((li) => bottom(li) + pad <= room + 0.5).length;
      if (n > 0) next = { cut: first + 1, n };
    }
    if (phone && first >= 0 && means > 0 && first <= means && n === 0) {
      next = { cut: means + 1, n: Infinity, noChart: true };
    }
    setY(at);
    setFit(next);
  }, [fit, answered, phone]);

  useLayoutEffect(() => {
    if (fit === null || !answered) return;
    const view = viewRef.current;
    const card = cardRef.current;
    const body = card?.querySelector<HTMLElement>(".ai-answer__body");
    if (!view || !card || !body) return;
    let over: number;
    if (phone) {
      const column = colRef.current;
      if (!column) return;
      over = rel(card, column).bottom - y - (view.clientHeight - 6);
    } else {
      over = card.scrollHeight - card.clientHeight;
    }
    if (over <= 0.5) return;
    const blocks = [...body.children] as HTMLElement[];
    const last = (fit.cut ?? blocks.length) - 1;
    const lines = blocks[last]?.matches(".aa-means-sec")
      ? blocks[last].querySelectorAll(".aa-means > li").length
      : 0;
    const shown = Math.min(fit.n, lines);
    if (shown > 1) setFit({ ...fit, cut: last + 1, n: shown - 1 });
    else if (fit.noChart) return;
    else if (phone && lines > 0 && last > 1)
      setFit({ cut: last + 1, n: Infinity, noChart: true });
    else if (last > 1) setFit({ cut: last, n: Infinity });
  }, [fit, answered, phone, y]);

  const cut = fit?.cut ?? null;
  const keep = fit?.n ?? Infinity;
  const noChart = fit?.noChart ?? false;

  const ask = (
    <div className="pt-ai__left">
      <form
        className={`ai-ask${typing ? " is-typing" : ""}`}
        onSubmit={(e) => e.preventDefault()}
        aria-hidden="true"
      >
        <span className="ai-ask__field">
          {field ? (
            <span className="ai-ask__typed">
              {field}
              {typing ? <i className="ai-ask__caret" /> : null}
            </span>
          ) : (
            <span className="ai-ask__ph">Ask about your numbers…</span>
          )}
        </span>
        <span className={`ai-btn ai-btn-fill${pressing ? " is-pressed" : ""}`}>
          Ask
        </span>
      </form>
      {asked ? (
        <div className="ai-asked">
          <p className="ai-kicker">You asked</p>
          <p className="ai-question">{beat.question}</p>
          {!phone && t >= T.worked ? <Worked beat={beat} /> : null}
        </div>
      ) : null}
    </div>
  );

  const card = answered ? (
    <Answer
      beat={beat}
      cardRef={cardRef}
      cut={cut}
      keep={keep}
      noChart={noChart}
      phone={phone}
    />
  ) : (
    <LiveCard steps={beat.steps} t={t} T={T} waiting={!live} />
  );

  if (phone) {
    return (
      <div
        className={answered ? "pt-ai__view is-clipped" : "pt-ai__view"}
        ref={viewRef}
        style={{ height: h }}
      >
        <div
          className="pt-ai__col"
          ref={colRef}
          style={{ transform: `translateY(${-y}px)` }}
        >
          {ask}
          <div className="pt-ai__right">{card}</div>
        </div>
      </div>
    );
  }
  return (
    <div className="pt-ai__cols" ref={colRef}>
      {ask}
      <div className="pt-ai__right" ref={viewRef}>
        {card}
      </div>
    </div>
  );
}

function Worked({ beat }: { beat: AiAskBeatData }) {
  return (
    <ol className="ai-working">
      {beat.worked.map((g) => (
        <li key={g.kind}>
          <span className="ai-kind">{g.kind}</span>
          {g.lines.map((l) => (
            <span key={l.text} className="ai-line">
              <span>{l.text}</span>
              {l.chip ? <span className="ai-chip">{l.chip}</span> : null}
            </span>
          ))}
        </li>
      ))}
    </ol>
  );
}

const sec = (ms: number) => `${(ms / 1000).toFixed(1)} s`;

function LiveCard({
  steps,
  t,
  T,
  waiting,
}: {
  steps: readonly AiStep[];
  t: number;
  T: Timeline;
  waiting: boolean;
}) {
  const now = steps.findIndex((_, i) => t < T.steps[i].end);
  const running = now === -1 ? steps.length - 1 : now;
  const phase = waiting ? -1 : steps[running].phase;
  const shown = waiting
    ? []
    : steps.map((s, i) => ({ s, i })).filter(({ i }) => t >= T.steps[i].start);
  const secs = waiting ? 0 : Math.max(0, Math.floor((t - T.ask) / 1000));

  return (
    <div className={waiting ? "ai-card aw-live is-waiting" : "ai-card aw-live"}>
      <div className="aw-head">
        <p className="aw-kicker">
          {waiting ? "Ready for your question" : "Working on it"}
        </p>
        <span className="aw-clock">0:{String(secs).padStart(2, "0")}</span>
      </div>
      <ol className="aw-phases">
        {PHASES.map((p, i) => (
          <li
            key={p}
            className="aw-stop"
            data-stop={i < phase ? "done" : i === phase ? "now" : "next"}
          >
            <span className="aw-bar" />
            <span className="aw-stop__label">{p}</span>
          </li>
        ))}
      </ol>
      <p className="aw-now">
        {phase >= 0 ? (PHASES as readonly string[])[phase] : "\u00a0"}
      </p>
      <ol className="aw-list">
        {[...shown].reverse().map(({ s, i }) => {
          const done = t >= T.steps[i].end;
          return (
            <li
              key={s.label}
              className="aw-row"
              data-step-state={done ? "done" : "running"}
            >
              <span className="aw-glyph">{done ? <Tick /> : <Spin />}</span>
              <span className="aw-label">
                {s.label}
                {done && s.chip ? (
                  <span className="aw-chip">{s.chip}</span>
                ) : null}
              </span>
              <span className="aw-t">{done ? sec(s.ms) : ""}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Tick() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <circle cx="8" cy="8" r="7.5" fill="var(--pt-accent-text)" />
      <path
        className="aw-tick"
        d="M4.8 8.2 7 10.3l4.2-4.5"
        fill="none"
        stroke="var(--pt-card)"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Spin() {
  return (
    <svg
      className="aw-spin"
      viewBox="0 0 16 16"
      width="16"
      height="16"
      aria-hidden="true"
    >
      <circle
        cx="8"
        cy="8"
        r="6"
        fill="none"
        stroke="var(--pt-ground-deep)"
        strokeWidth="2"
      />
      <path
        d="M8 2a6 6 0 0 1 6 6"
        fill="none"
        stroke="var(--pt-accent)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Answer({
  beat,
  cardRef,
  cut,
  keep,
  noChart,
  figs: shownFigs,
  phone,
  motion,
}: {
  beat: AiAskBeatData;
  cardRef: RefObject<HTMLDivElement | null>;
  motion?: {
    words: number;
    figs: number;
    bars: number;
    means: number;
    rest: number;
    fig: (value: string, i: number) => string;
  };
  cut: number | null;
  keep: number;
  noChart: boolean;
  figs?: number;
  phone: boolean;
}) {
  const a = beat.answer;
  const max = a.chart.ticks[a.chart.ticks.length - 1];
  const fmt = (v: number) =>
    a.chart.money ? `$${v.toLocaleString("en-US")}` : v.toLocaleString("en-US");
  const long = a.figures.some((f) => f.value.length > 5);
  const off = (i: number) => (cut !== null && i >= cut ? "" : undefined);
  const lean = phone && !motion;
  const figsAt = 1;
  const chartAt = lean ? 1 : 2;
  const at = (desk: number) => (lean ? desk - 1 : desk);
  const d = (ms: number) => (motion ? ({ "--d": `${ms}ms` } as CSSProperties) : null);

  const figs = (
    <dl
      className="aa-figs aa-in"
      data-off={off(figsAt)}
      data-n={a.figures.length}
      data-long={long ? "" : undefined}
      style={{ "--i": lean ? 2 : 1 } as CSSProperties}
    >
      {a.figures.map((f, i) => (
        <div
          key={f.label}
          className="aa-fig"
          data-off={shownFigs !== undefined && i >= shownFigs ? "" : undefined}
          style={d((motion?.figs ?? 0) + i * 80) ?? undefined}
        >
          <dt>{f.label}</dt>
          <dd>{motion ? motion.fig(f.value, i) : f.value}</dd>
        </div>
      ))}
    </dl>
  );

  const chart = (
    <div
      className="aa-chart aa-in"
      data-off={noChart ? "" : off(chartAt)}
      style={{ "--i": lean ? 1 : 2, ...d(motion?.bars ?? 0) } as CSSProperties}
    >
      <p className="ch-title">{a.chart.title}</p>
      <div
        className="ch-bars"
        style={{ "--n": a.chart.bars.length } as CSSProperties}
      >
        {a.chart.bars.map((b, i) => (
          <div key={b.label} className="ch-row">
            <span className="ch-label">{b.label}</span>
            <span className="ch-track">
              {a.chart.ticks.slice(1).map((k) => (
                <i
                  key={k}
                  className="ch-grid"
                  style={{ left: `${(k / max) * 100}%` }}
                />
              ))}
              <span
                className="ch-bar"
                style={
                  {
                    width: `${(b.value / max) * 100}%`,
                    "--b": i,
                    ...d((motion?.bars ?? 0) + i * 70),
                  } as CSSProperties
                }
              />
              <span
                className="ch-val"
                style={
                  {
                    left: `${(b.value / max) * 100}%`,
                    ...d((motion?.bars ?? 0) + i * 70 + 400),
                  } as CSSProperties
                }
              >
                {fmt(b.value)}
              </span>
            </span>
          </div>
        ))}
        <div className="ch-row ch-axis">
          <span className="ch-label" />
          <span className="ch-track">
            {a.chart.ticks.map((k) => (
              <span
                key={k}
                className="ch-tick"
                style={{ left: `${(k / max) * 100}%` }}
              >
                {fmt(k)}
              </span>
            ))}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="ai-card ai-answer" ref={cardRef}>
      <div className="ai-answer__body">
        <p
          className="aa-head aa-in"
          data-off={off(0)}
          style={{ "--i": 0 } as CSSProperties}
        >
          {motion
            ? chunks(a.headline).map((w, i, all) => (
                <Fragment key={i}>
                  <span
                    className="aa-w"
                    style={d(motion.words + i * 45) ?? undefined}
                  >
                    {w}
                  </span>
                  {i < all.length - 1 ? " " : null}
                </Fragment>
              ))
            : a.headline}
        </p>
        {lean ? null : figs}
        {chart}
        <section
          className="aa-sec aa-means-sec aa-in"
          data-off={off(at(3))}
          style={{ "--i": 3, ...d(motion?.means ?? 0) } as CSSProperties}
        >
          <p className="aa-k">What it likely means</p>
          <ul className="aa-means">
            {a.means.map((m, i) => (
              <li
                key={m}
                data-off={i >= keep ? "" : undefined}
                style={d((motion?.means ?? 0) + i * 80) ?? undefined}
              >
                {m}
              </li>
            ))}
          </ul>
        </section>
        <section
          className="aa-sec aa-plan aa-in"
          data-off={off(at(4))}
          style={{ "--i": 4, ...d(motion?.rest ?? 0) } as CSSProperties}
        >
          <p className="aa-k">What we&apos;re doing next</p>
          <ol className="aa-next">
            {a.next.map((n) => (
              <li key={n}>
                <span>{n}</span>
              </li>
            ))}
          </ol>
        </section>
        <p
          className="ai-sources aa-in"
          data-off={off(at(5))}
          style={{ "--i": 5, ...d((motion?.rest ?? 0) + 80) } as CSSProperties}
        >
          <span>Sources: </span>
          {a.sources.map((s, i) => (
            <span key={s.label}>
              {i > 0 ? " · " : ""}
              <strong>{s.label}</strong>
              {s.detail ? ` (${s.detail})` : ""}
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}

function rel(el: HTMLElement, ref: HTMLElement) {
  const r0 = ref.getBoundingClientRect();
  const k = r0.height / (ref.offsetHeight || 1) || 1;
  const r = el.getBoundingClientRect();
  return { top: (r.top - r0.top) / k, bottom: (r.bottom - r0.top) / k };
}

/* Round 2: Elara fetches sources, then the answer lands */

const FIRST_WALK = 600;
const DWELL = 650;
const WALK = 500;
const BACK = 600;

export function fetchTimeline(beat: AiAskBeatData) {
  const n = beat.sources?.length ?? 0;
  const typed = TYPE_AT + beat.question.length * charMs(beat.question);
  const go = Math.max(1300, Math.round(typed) + 100);
  const arrive = Array.from(
    { length: n },
    (_, i) => go + FIRST_WALK + i * (DWELL + WALK),
  );
  const done = arrive.map((a) => a + DWELL);
  const home = (done[n - 1] ?? go) + BACK;
  const checked = home + 200;
  const move = checked + 200;
  const answer = move + 440;
  const a = beat.answer;
  const words = 120;
  const figs = words + a.headline.split(" ").length * 45 + 260;
  const bars = figs + 300;
  const means = bars + 560 + Math.max(0, a.chart.bars.length - 1) * 70;
  const rest = means + a.means.length * 80;
  const total = answer + rest + 240 + 3000;
  const plan: FetchPlan = {
    go,
    first: FIRST_WALK,
    walk: WALK,
    back: BACK,
    arrive,
    done,
    home,
    checked,
    fold: move,
  };
  return { typed, plan, move, answer, words, figs, bars, means, rest, total };
}

function chunks(text: string) {
  const out: string[] = [];
  for (const w of text.split(" ")) {
    const prev = out[out.length - 1];
    if (
      prev &&
      /^\p{Lu}/u.test(w) &&
      /(^|\s)\p{Lu}[^\s]*$/u.test(prev) &&
      !/[.,:;!?]$/.test(prev)
    ) {
      out[out.length - 1] = `${prev} ${w}`;
    } else {
      out.push(w);
    }
  }
  return out;
}

function countUp(value: string, k: number) {
  const m = /^(\D*)(\d[\d,]*)(\D*)$/.exec(value);
  if (!m) return value;
  const n = parseInt(m[2].replace(/,/g, ""), 10);
  if (!(n <= 9999) || n < 10 || k >= 1) return value;
  const e = 1 - Math.pow(1 - Math.max(0, k), 4);
  return `${m[1]}${Math.round(n * e).toLocaleString("en-US")}${m[3]}`;
}

function AiFetchBeat({
  client,
  beat,
  variant,
  active,
  fill,
  reduced,
  quiet,
}: BeatProps<AiAskBeatData>) {
  const T = fetchTimeline(beat);
  const t = useClock(active, reduced, T.total);
  const phone = variant === "phone";

  return (
    <PortalFrame
      client={client}
      stage="ai"
      narration={beat.narration}
      variant={variant}
      fill={fill}
      quiet={quiet}
    >
      <div
        className="ai2"
        data-variant={variant}
        data-cut={t < 100 ? "" : undefined}
        style={
          {
            "--ai-brand": client.theme.accent,
            "--ai-brand-t": client.theme.accentText,
          } as CSSProperties
        }
      >
        {phone ? (
          <FitWidth w={320}>
            {(h) => (
              <FetchView
                beat={beat}
                T={T}
                t={t}
                phone
                h={h}
                w={320}
                reduced={reduced}
              />
            )}
          </FitWidth>
        ) : (
          <FitWidth w={[720, 1220]}>
            {(h, w) => (
              <FetchView
                beat={beat}
                T={T}
                t={t}
                phone={false}
                h={h}
                w={w}
                reduced={reduced}
              />
            )}
          </FitWidth>
        )}
      </div>
    </PortalFrame>
  );
}

function Skeleton({
  on,
  figs,
  done,
}: {
  on: boolean;
  figs: number;
  done: number;
}) {
  return (
    <div className="ai2__skel" data-on={on ? "" : undefined} aria-hidden="true">
      <i className="ai2__bar" style={{ width: "78%" }} />
      <i className="ai2__bar" style={{ width: "52%" }} />
      <span className="ai2__slots">
        {Array.from({ length: figs }, (_, i) => (
          <span
            key={i}
            className="ai2__slot"
            data-got={i < done ? "" : undefined}
          >
            <i />
            <i />
          </span>
        ))}
      </span>
      <i className="ai2__bar ai2__bar--thin" style={{ width: "88%" }} />
      <i className="ai2__bar ai2__bar--thin" style={{ width: "64%" }} />
      <i className="ai2__bar ai2__bar--thin" style={{ width: "72%" }} />
    </div>
  );
}

function FetchView({
  beat,
  T,
  t,
  phone,
  h,
  w,
  reduced,
}: {
  beat: AiAskBeatData;
  T: ReturnType<typeof fetchTimeline>;
  t: number;
  phone: boolean;
  h: number;
  w: number;
  reduced: boolean;
}) {
  const foldable = phone || h - bandHeight(false, false) < 420;
  const folded = foldable && t >= T.plan.fold;
  const moved = t >= T.move;
  const answered = t >= T.answer;

  const typed =
    t < TYPE_AT
      ? 0
      : Math.min(
          beat.question.length,
          Math.floor((t - TYPE_AT) / charMs(beat.question)) + 1,
        );
  const typing = typed > 0 && typed < beat.question.length;

  const stack = phone || w < 900;
  const sketched = t >= (T.plan.arrive[0] ?? 0) + 200;

  const viewRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<{
    cut: number | null;
    n: number;
    noChart?: boolean;
    figs?: number;
  } | null>(null);
  const [settle, setSettle] = useState(0);
  const area = useBox(viewRef);

  useEffect(() => {
    if (!answered) return;
    let on = true;
    const id = window.setTimeout(() => setSettle((n) => n + 1), 900);
    document.fonts?.ready.then(() => {
      if (on) setSettle((n) => n + 1);
    });
    return () => {
      on = false;
      window.clearTimeout(id);
    };
  }, [answered]);

  useLayoutEffect(() => {
    setFit(null);
  }, [answered, phone, h, w, settle, area.h, area.w]);

  useLayoutEffect(() => {
    if (fit !== null || !answered) return;
    const view = viewRef.current;
    const card = cardRef.current;
    const ab = card?.querySelector<HTMLElement>(".ai-answer__body");
    if (!view || !card || !ab) return;
    const blocks = [...ab.children] as HTMLElement[];
    const cs = getComputedStyle(card);
    const room =
      view.clientHeight -
      parseFloat(cs.paddingTop) -
      parseFloat(cs.paddingBottom) -
      2;
    const bottom = (el: HTMLElement) =>
      el.offsetTop - ab.offsetTop + el.offsetHeight;
    const first = blocks.findIndex((b) => bottom(b) > room + 0.5);
    let next: {
      cut: number | null;
      n: number;
      noChart?: boolean;
      figs?: number;
    } = {
      cut: first < 0 ? null : Math.max(1, first),
      n: Infinity,
    };
    if (first === 1 && blocks[1]?.matches(".aa-figs")) {
      const scale =
        ab.getBoundingClientRect().height / (ab.offsetHeight || 1) || 1;
      const top = ab.getBoundingClientRect().top;
      const figs = [...blocks[1].querySelectorAll<HTMLElement>(".aa-fig")];
      const fits = figs.filter(
        (f) => (f.getBoundingClientRect().bottom - top) / scale <= room + 0.5,
      ).length;
      const row = figs.length > 2 ? 2 : figs.length;
      if (fits >= row && row > 0 && fits < figs.length) {
        next = { cut: 2, n: Infinity, figs: fits - (fits % row) };
      }
    }
    const means = blocks.findIndex((b) => b.matches(".aa-means-sec"));
    let n = 0;
    if (first >= 0 && first === means) {
      const pad = parseFloat(getComputedStyle(blocks[first]).paddingBottom) || 0;
      n = [
        ...blocks[first].querySelectorAll<HTMLElement>(".aa-means > li"),
      ].filter((li) => bottom(li) + pad <= room + 0.5).length;
      if (n > 0) next = { cut: first + 1, n };
    }
    if (
      phone &&
      first >= 0 &&
      means > 0 &&
      first <= means &&
      n === 0 &&
      room > 330
    ) {
      next = { cut: means + 1, n: Infinity, noChart: true };
    }
    setFit(next);
  }, [fit, answered, phone]);

  useLayoutEffect(() => {
    if (fit === null || !answered) return;
    const card = cardRef.current;
    const ab = card?.querySelector<HTMLElement>(".ai-answer__body");
    if (!card || !ab) return;
    if (card.scrollHeight - card.clientHeight <= 0.5) return;
    const blocks = [...ab.children] as HTMLElement[];
    const last = (fit.cut ?? blocks.length) - 1;
    const lines = blocks[last]?.matches(".aa-means-sec")
      ? blocks[last].querySelectorAll(".aa-means > li").length
      : 0;
    const shown = Math.min(fit.n, lines);
    if (shown > 1) setFit({ ...fit, cut: last + 1, n: shown - 1 });
    else if (fit.noChart)
      setFit({ cut: Math.max(1, last), n: Infinity, noChart: true });
    else if (last > 1) setFit({ cut: last, n: Infinity });
  }, [fit, answered]);

  const k = (ms: number) => (t - T.answer - ms) / 520;
  const motion = {
    words: T.words,
    figs: T.figs,
    bars: T.bars,
    means: T.means,
    rest: T.rest,
    fig: (v: string, i: number) => countUp(v, k(T.figs + i * 80)),
  };

  return (
    <div className="ai2__screen" data-stack={stack ? "" : undefined}>
      <FetchBand
        sources={beat.sources ?? []}
        steps={beat.steps}
        plan={T.plan}
        t={t}
        phone={phone}
        width={w}
        folded={folded}
        reduced={reduced}
      />
      <div className="ai2__body">
        <div className="ai2__q" data-moved={moved ? "" : undefined}>
          <p className="ai2__k">You asked</p>
          <p className="ai2__qt">
            <span>{beat.question.slice(0, typed)}</span>
            {typing ? <i className="ai2__caret" /> : null}
            <span className="ai2__ghost">{beat.question.slice(typed)}</span>
          </p>
        </div>
        <div className="ai2__area" ref={viewRef}>
          <Skeleton
            on={sketched && !answered}
            figs={phone ? 4 : beat.answer.figures.length}
            done={T.plan.done.filter((d) => t >= d).length}
          />
          <div className="ai2__card" data-in={answered ? "" : undefined}>
            <Answer
              beat={beat}
              cardRef={cardRef}
              cut={fit?.cut ?? null}
              keep={fit?.n ?? Infinity}
              noChart={fit?.noChart ?? false}
              figs={fit?.figs}
              phone={phone}
              motion={motion}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
