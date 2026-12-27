import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import type { CursorTarget, FluidSceneProps, Still } from "@/types/showcase";
import { decodeStill } from "@/data/showcase/still-decode";
import { WALK_POSTERS } from "@/data/showcase/scenes/walk-posters";
import type { WalkCue, WalkData } from "@/data/showcase/scenes/duffer-cc";
import type { StillGeometry } from "@/data/showcase/scenes/duffer-cc-boxes";
import { closeOpts, frameClose, frameView, viewPlan, wantsClose, withLines, CARD, ART, type Box, type Frame, type PlanView } from "./walkFrame";

const pct = (v: number, of: number) => `${(v / of) * 100}%`;
const noSubscribe = () => () => {};
const useInBrowser = () => useSyncExternalStore(noSubscribe, () => true, () => false);

function cueAt(cues: readonly WalkCue[], t: number) {
  let i = 0;
  for (let k = 0; k < cues.length; k++) if (cues[k].at <= t) i = k;
  return i;
}

function useWalkClock(active: boolean, reduced: boolean, data: WalkData, ready: boolean) {
  const ssrCue = 0;
  const [cue, setCue] = useState(ssrCue);
  const [paused, setPaused] = useState(false);
  const [started, setStarted] = useState(false);
  const [ended, setEnded] = useState(false);
  const t0 = useRef(0);
  const offset = useRef(0);
  const [seq, setSeq] = useState(0);

  useEffect(() => {
    if (!active) {
      setCue(ssrCue);
      setPaused(false);
      setEnded(false);
      return;
    }
    setEnded(false);
    setStarted(true);
    offset.current = 0;
    t0.current = performance.now();
    setCue(0);
    setSeq((s) => s + 1);
  }, [active, ssrCue]);

  useEffect(() => {
    if (!active || !ready) return;
    offset.current = 0;
    t0.current = performance.now();
  }, [active, ready]);

  useEffect(() => {
    if (!active || !ready || paused || ended) return;
    const now = offset.current + (performance.now() - t0.current);
    const next = data.cues.find((c) => c.at > now);
    const id = window.setTimeout(
      () => (next ? setCue(cueAt(data.cues, offset.current + (performance.now() - t0.current))) : setEnded(true)),
      next ? next.at - now + 4 : Math.max(0, data.totalMs - now),
    );
    return () => window.clearTimeout(id);
  }, [active, ready, paused, ended, cue, seq, data.cues, data.totalMs]);

  const jump = (i: number) => {
    offset.current = data.cues[i].at;
    t0.current = performance.now();
    setCue(i);
    setPaused(true);
    setEnded(false);
  };
  const replay = () => {
    offset.current = 0;
    t0.current = performance.now();
    setCue(0);
    setSeq((n) => n + 1);
    setPaused(false);
    setEnded(false);
  };
  const toggle = () => {
    if (ended) replay();
    else if (paused) {
      offset.current = data.cues[cue].at;
      t0.current = performance.now();
      setPaused(false);
    } else setPaused(true);
  };
  return { cue: active ? cue : ssrCue, started, paused, ended, jump, toggle, reduced };
}

function useBox() {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const cs = getComputedStyle(el);
    const w = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const h = el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    if (w > 0 && h > 0) setBox((b) => b ?? { w, h });
  }, []);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => {
      const r = e.contentRect;
      if (r.width > 0 && r.height > 0) {
        setBox((b) => (b && Math.abs(b.w - r.width) < 0.5 && Math.abs(b.h - r.height) < 0.5 ? b : { w: r.width, h: r.height }));
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return { ref, box };
}

/** Lazy-load pure numeric layout geometry (zero 404 .words.json requests, zero text strings). */
function useStillGeometry(
  loadGeometry: () => Promise<Readonly<Record<string, StillGeometry>>>,
  enabled: boolean,
) {
  const [boxes, setBoxes] = useState<ReadonlyMap<string, readonly Box[]> | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    loadGeometry()
      .then((geoMap) => {
        if (!live) return;
        const map = new Map<string, readonly Box[]>();
        for (const [src, geo] of Object.entries(geoMap)) {
          const all: Box[] = [
            ...geo.boxes.map(([x, y, w, h]) => [x, y, w, h] as const),
            ...geo.cards.map(([x, y, w, h]) => [x, y, w, h, CARD] as const),
            ...geo.art.map(([x, y, w, h]) => [x, y, w, h, ART] as const),
          ];
          map.set(src, all);
        }
        setBoxes(map);
      })
      .catch(() => {
        if (live) setBoxes(new Map());
      });
    return () => {
      live = false;
    };
  }, [enabled, loadGeometry]);
  return boxes;
}

function useDecodedCue(cue: number, started: boolean, srcOf: (i: number) => string, srcs: readonly string[]) {
  const [ready, setReady] = useState<ReadonlySet<string>>(() => new Set());
  useEffect(() => {
    if (!started) return;
    let live = true;
    for (const src of new Set(srcs)) {
      decodeStill(src).then(() => live && setReady((r) => (r.has(src) ? r : new Set(r).add(src))));
    }
    return () => {
      live = false;
    };
  }, [started, srcs]);
  const [shown, setShown] = useState(cue);
  const ok = !started || ready.has(srcOf(cue));
  useEffect(() => {
    if (ok) setShown(cue);
  }, [ok, cue]);
  return ok ? cue : shown;
}

function cursorAt(cues: readonly WalkCue[], i: number, close: boolean, set: number): { c: CursorTarget; from: number } | null {
  for (let k = i; k >= 0; k--) {
    const cc = close ? cues[k].closeCursor : undefined;
    const c = cc ? (Array.isArray(cc) ? (cc as readonly CursorTarget[])[Math.min(set, cc.length - 1)] : (cc as CursorTarget)) : cues[k].cursor;
    if (c) return { c, from: k };
  }
  return null;
}

const unionOf = (rs: readonly { x: number; y: number; w: number; h: number }[]) => {
  const x = Math.min(...rs.map((r) => r.x));
  const y = Math.min(...rs.map((r) => r.y));
  return { x, y, w: Math.max(...rs.map((r) => r.x + r.w)) - x, h: Math.max(...rs.map((r) => r.y + r.h)) - y };
};

function forPhone(data: WalkData): WalkData {
  const k = data.phoneSkip;
  if (!k) return data;
  const span = k.to - k.from;
  const cues = data.cues
    .filter((c) => c.at < k.from || c.at >= k.to)
    .map((c) => (c.at >= k.to ? { ...c, at: c.at - span } : c));
  return { ...data, cues, totalMs: data.totalMs - span };
}

export interface StillsWalkthroughProps extends FluidSceneProps {
  data: WalkData;
  scene: string;
  loadGeometry: () => Promise<Readonly<Record<string, StillGeometry>>>;
}

export function StillsWalkthrough({ data: film, variant, active, reduced, onCaption, onHold, scene, loadGeometry }: StillsWalkthroughProps) {
  const phone = variant === "phone";
  const data = useMemo(() => (phone ? forPhone(film) : film), [film, phone]);
  const pic = (st: Still) => (phone && !data.phoneUsesDesk ? st.phone : st.desk);
  const framed = !phone || Boolean(data.phoneUsesDesk);
  const { ref: stageRef, box } = useBox();
  const [firstShown, setFirstShown] = useState(false);
  const clock = useWalkClock(active, reduced, data, firstShown);
  const srcs = useMemo(() => data.stills.map((st) => (phone && !data.phoneUsesDesk ? st.phone.src : st.desk.src)), [data.stills, data.phoneUsesDesk, phone]);
  const at = useDecodedCue(clock.cue, clock.started, (i) => srcs[data.cues[i].still], srcs);
  const cue = data.cues[at];
  const cur = cue.still;
  const step = cue.step;
  const motion = active && !reduced;

  const report = useRef(onCaption);
  report.current = onCaption;
  const listening = Boolean(onCaption);
  useEffect(() => {
    if (listening) report.current?.(data.captions[step]);
  }, [step, listening, data.captions]);

  const close = framed && (box ? wantsClose(phone, box.w, box.h) : phone);
  const plan = useMemo(() => viewPlan(data.cues, close), [data.cues, close]);
  const curKey = plan.keys[at];
  const mounted = clock.started ? [...new Set(data.cues.map((c) => c.still))] : [cur];
  const boxes = useStillGeometry(loadGeometry, active && framed);

  const [canFrame, setCanFrame] = useState(false);
  const firstSrc = srcs[data.cues[0].still];
  const [firstReady, setFirstReady] = useState(false);
  const fadesIn = useRef(true);
  const [bare, setBare] = useState(false);

  useLayoutEffect(() => {
    const im = stageRef.current?.querySelector<HTMLImageElement>(".stw-shot[data-first] img.stw-real");
    if (im && im.complete && im.naturalWidth > 0) {
      fadesIn.current = false;
      setFirstReady(true);
      return;
    }
    const po = stageRef.current?.querySelector<HTMLImageElement>(".stw-shot[data-first] img.stw-poster");
    if (po && po.complete && po.naturalWidth > 0) return;
    setBare(true);
    const done = () => setBare(false);
    po?.addEventListener("load", done, { once: true });
    po?.addEventListener("error", done, { once: true });
    return () => {
      po?.removeEventListener("load", done);
      po?.removeEventListener("error", done);
    };
  }, [stageRef]);

  useEffect(() => {
    if (firstReady) return;
    let live = true;
    const im = stageRef.current?.querySelector<HTMLImageElement>(".stw-shot[data-first] img.stw-real");
    (im ? im.decode() : decodeStill(firstSrc)).catch(() => undefined).then(() => live && setFirstReady(true));
    return () => {
      live = false;
    };
  }, [firstSrc, firstReady, stageRef]);

  const hasBox = Boolean(box);
  useEffect(() => {
    if (!hasBox || !active || !firstReady || canFrame) return;
    let id = 0;
    const t = window.setTimeout(
      () => {
        id = requestAnimationFrame(() => {
          id = requestAnimationFrame(() => setCanFrame(true));
        });
      },
      fadesIn.current ? 320 : 0,
    );
    return () => {
      window.clearTimeout(t);
      cancelAnimationFrame(id);
    };
  }, [hasBox, active, firstReady, canFrame]);

  const framing = framed && box && boxes && canFrame ? boxes : null;
  const inBrowser = useInBrowser();
  const boxW = box?.w ?? 0;
  const boxH = box?.h ?? 0;
  const cache = useMemo(() => new Map<string, Frame & { set?: number }>(), [boxW, boxH, boxes, close]);

  const frameOf = (key: string): (Frame & { set?: number }) | null => {
    const v: PlanView | undefined = plan.views.get(key);
    if (!framing || !box || !v) return null;
    let f = cache.get(key);
    if (!f) {
      const st = data.stills[v.still];
      const p = pic(st);
      const all: Box[] = [
        ...(framing.get(p.src) ?? []),
        ...(data.solids?.[st.id] ?? []).map((r) => [r.x, r.y, r.w, r.h, "[control]"] as const),
      ];
      f =
        close && v.framed
          ? frameClose(p.width, p.height, v.framed, box.w, box.h, withLines(all), closeOpts(phone, box.w, box.h))
          : frameView(p.width, p.height, v.cam, box.w, box.h, all.filter((b) => b[4] !== CARD && b[4] !== ART));
      cache.set(key, f);
    }
    return f;
  };

  const style = (still: number, f: Frame | null): CSSProperties | undefined => {
    if (!f) return undefined;
    const p = pic(data.stills[still]);
    return {
      width: `${p.width}px`,
      height: `${p.height}px`,
      transform: `translate(${(-f.x0 * f.s).toFixed(2)}px, ${(-f.y0 * f.s).toFixed(2)}px) scale(${f.s.toFixed(4)})`,
    };
  };

  const prev = at > 0 ? data.cues[at - 1].still : -1;
  const keyFor = (still: number) => {
    if (still === cur) return curKey;
    if (still === prev) for (let k = at; k >= 0; k--) if (data.cues[k].still === still) return plan.keys[k];
    for (let k = at + 1; k < data.cues.length; k++) if (data.cues[k].still === still) return plan.keys[k];
    for (let k = at; k >= 0; k--) if (data.cues[k].still === still) return plan.keys[k];
    return plan.keys[data.cues.findIndex((c) => c.still === still)];
  };

  const curView = plan.views.get(curKey);
  const realFrame = frameOf(curKey);
  const hasRealFrame = Boolean(realFrame);
  useEffect(() => {
    setFirstShown(active && (!framed || hasRealFrame));
  }, [active, framed, hasRealFrame]);

  const waiting = framed && inBrowser && !realFrame;
  const preRoll = ((): Frame | null => {
    if (!waiting || !box) return null;
    const p = pic(data.stills[cur]);
    const u =
      close && curView?.sets
        ? unionOf(curView.sets[curView.sets.length - 1])
        : curView?.cam ?? { x: 0, y: 0, w: p.width, h: p.height };
    const s = Math.max(box.w / p.width, box.h / p.height);
    const vw = box.w / s;
    const vh = box.h / s;
    const x0 = Math.min(Math.max(0, u.x + u.w / 2 - vw / 2), p.width - vw);
    const y0 = Math.min(Math.max(0, u.y + u.h / 2 - vh / 2), p.height - vh);
    return { s, x0, y0, cardW: box.w, cardH: box.h, cuts: 0 };
  })();

  const curFrame: (Frame & { set?: number }) | null = realFrame ?? preRoll;
  const hasPreRoll = Boolean(preRoll);
  const [preRolled, setPreRolled] = useState(false);
  useEffect(() => {
    if (hasPreRoll) return setPreRolled(true);
    if (!preRolled) return;
    const id = window.setTimeout(() => setPreRolled(false), 900);
    return () => window.clearTimeout(id);
  }, [hasPreRoll, preRolled]);

  const pushIn = preRolled && !preRoll;
  const set = curFrame?.set ?? 0;
  const units = close && curView?.sets ? curView.sets[Math.min(set, curView.sets.length - 1)] : null;
  const focus = units
    ? unionOf(units)
    : curView?.cam ?? { x: 0, y: 0, w: pic(data.stills[cur]).width, h: pic(data.stills[cur]).height };
  const cursor = motion ? cursorAt(data.cues, at, close, set) : null;
  const hasCurFrame = Boolean(curFrame);
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!hasCurFrame) return setArmed(false);
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setArmed(true)));
    return () => cancelAnimationFrame(id);
  }, [hasCurFrame, boxW, boxH]);

  const fade = reduced ? 0 : cue.fadeMs ?? 280;
  const hold = () => onHold?.();
  const firstOfStep = data.steps.map((_, s) => data.cues.findIndex((c) => c.step === s));

  return (
    <div
      className={`stw stw--${variant}${motion ? "" : " is-still"}`}
      data-scene={scene}
      data-step={step + 1}
      data-still={data.stills[cur].id}
      data-focus={framed ? `${focus.x},${focus.y},${focus.w},${focus.h}` : undefined}
      data-close={close ? "" : undefined}
      data-units={units ? JSON.stringify(units.map((r) => [r.x, r.y, r.w, r.h])) : undefined}
      data-solids={
        framed && data.solids?.[data.stills[cur].id]
          ? JSON.stringify(data.solids[data.stills[cur].id].map((r) => [r.x, r.y, r.w, r.h]))
          : undefined
      }
      data-framing={waiting ? "waiting" : undefined}
      data-loading={inBrowser && !firstReady ? "" : undefined}
      data-bare={bare && !firstReady ? "" : undefined}
      data-armed={(armed || pushIn) && motion ? "" : undefined}
      data-cam={prev === cur || pushIn ? "move" : undefined}
      style={{ "--stw-fade": `${fade}ms` } as CSSProperties}
    >
      <div className="stw-stage" ref={stageRef}>
        {curFrame ? (
          <div className="stw-amb" aria-hidden="true">
            {mounted.map((st) => (
              <img key={st} src={pic(data.stills[st]).src} alt="" decoding="async" data-on={st === cur || undefined} draggable={false} />
            ))}
          </div>
        ) : null}
        <div
          className={`stw-screen${framed ? " stw-screen--framed" : ""}`}
          style={curFrame ? { width: `${curFrame.cardW}px`, height: `${curFrame.cardH}px` } : undefined}
        >
          {mounted.map((st) => (
            <Shot
              key={st}
              still={data.stills[st]}
              pic={pic(data.stills[st])}
              on={st === cur}
              first={st === data.cues[0].still}
              held={st === data.cues[0].still && inBrowser && !firstReady}
              frame={style(st, st === cur ? curFrame : st === prev ? frameOf(keyFor(st)) : cache.get(keyFor(st)) ?? null)}
            />
          ))}
          {motion ? (
            <div className="stw-layer" style={{ aspectRatio: `${pic(data.stills[cur]).width} / ${pic(data.stills[cur]).height}`, ...style(cur, curFrame) }}>
              <Overlays data={data} cueIndex={at} still={cur} phone={phone && !data.phoneUsesDesk} />
              {cursor && data.cues[at].overlay !== "pin-drag" ? <Cursor c={cursor.c} size={pic(data.stills[cur])} ring={cursor.from} /> : null}
            </div>
          ) : null}
        </div>
      </div>
      <div className="stw-foot">
        <div className="stw-dots" role="group" aria-label="Steps">
          {data.steps.map((name, s) => (
            <button
              key={name}
              type="button"
              className="stw-dot"
              aria-current={s === step ? "step" : undefined}
              aria-label={name}
              onClick={() => {
                clock.jump(Math.max(0, firstOfStep[s]));
                hold();
              }}
            >
              <span aria-hidden="true" />
            </button>
          ))}
        </div>
        <span className="stw-step" aria-hidden="true">
          {data.steps[step]}
        </span>
        {active && !reduced ? (
          <button
            type="button"
            className="stw-pause"
            data-ended={clock.ended || undefined}
            aria-label={clock.ended ? "Replay" : clock.paused ? "Play" : "Pause"}
            onClick={() => {
              clock.toggle();
              hold();
            }}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              {clock.ended ? (
                <path
                  d="M3.2 8a4.8 4.8 0 1 0 1.4-3.4M4.6 1.9v2.7h2.7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : clock.paused ? (
                <path d="M5 3.5v9l7-4.5z" fill="currentColor" />
              ) : (
                <path d="M5 3.5h2v9H5zM9 3.5h2v9H9z" fill="currentColor" />
              )}
            </svg>
          </button>
        ) : null}
      </div>
    </div>
  );
}

function Shot({
  still,
  pic: s,
  on,
  frame,
  first,
  held,
}: {
  still: Still;
  pic: Still["desk"];
  on: boolean;
  frame?: CSSProperties;
  first?: boolean;
  held?: boolean;
}) {
  const poster = first ? WALK_POSTERS[s.src] : undefined;
  return (
    <div
      className="stw-shot"
      data-on={on || undefined}
      data-first={first || undefined}
      aria-hidden={on ? undefined : true}
      style={{ aspectRatio: `${s.width} / ${s.height}`, ...frame }}
    >
      {poster ? <img className="stw-poster" src={poster} alt="" aria-hidden="true" draggable={false} /> : null}
      <img
        className="stw-real"
        src={s.src}
        width={s.width}
        height={s.height}
        alt={on ? still.alt : ""}
        decoding="async"
        draggable={false}
        data-held={held || undefined}
      />
    </div>
  );
}

function Cursor({ c, size: s, ring }: { c: CursorTarget; size: Still["desk"]; ring: number }) {
  return (
    <div className="stw-cursor" style={{ left: pct(c.x, s.width), top: pct(c.y, s.height) }}>
      {c.click ? <span className="stw-ring" key={ring} /> : null}
      <svg viewBox="0 0 22 22" width="22" height="22" aria-hidden="true">
        <path d="M3 2l14.5 9.2-6.3 1.3 3.6 6.6-2.6 1.4-3.6-6.6L3.9 18z" fill="#0f172a" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

function Overlays({ data, cueIndex, still, phone }: { data: WalkData; cueIndex: number; still: number; phone: boolean }) {
  const cue = data.cues[cueIndex];
  const s = phone ? data.stills[still].phone : data.stills[still].desk;
  if (cue.overlay === "feed-row" && data.feedRow && data.feedRow.still === still) {
    const r = phone ? data.feedRow.phone : data.feedRow.desk;
    if (!r) return null;
    return <div className="stw-hl" style={{ left: pct(r.x, s.width), top: pct(r.y, s.height), width: pct(r.w, s.width), height: pct(r.h, s.height) }} />;
  }
  if (cue.overlay === "pin-drag" && data.pinDrag && data.pinDrag.still === still && !phone) {
    return <PinDrag d={data.pinDrag} w={s.width} h={s.height} />;
  }
  return null;
}

function PinDrag({ d, w, h }: { d: NonNullable<WalkData["pinDrag"]>; w: number; h: number }) {
  const [go, setGo] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setGo(true), 120);
    return () => window.clearTimeout(id);
  }, []);
  const p = go ? d.to : d.from;
  const size = { width: pct(d.from.w, w), height: pct(d.from.h, h) };
  return (
    <>
      <span
        className="stw-bed"
        style={{
          left: pct(d.from.x - 1, w),
          top: pct(d.from.y - 1, h),
          width: pct(d.from.w + 2, w),
          height: pct(d.from.h + 2, h),
          background: d.look.bed,
        }}
      />
      <span
        className="stw-pin"
        data-go={go || undefined}
        style={{
          left: pct(p.x, w),
          top: pct(p.y, h),
          ...size,
          background: d.look.bg,
          borderColor: d.look.border,
          color: d.look.color,
        } as CSSProperties}
      >
        {d.initials}
      </span>
      <div className="stw-cursor stw-cursor--drag" style={{ left: pct(p.x + p.w * 0.7, w), top: pct(p.y + p.h * 0.7, h) }}>
        <svg viewBox="0 0 22 22" width="22" height="22" aria-hidden="true">
          <path d="M3 2l14.5 9.2-6.3 1.3 3.6 6.6-2.6 1.4-3.6-6.6L3.9 18z" fill="#0f172a" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      </div>
    </>
  );
}
