/**
 * How a walkthrough frames one captured still inside its stage (StillsWalkthrough).
 * Pure functions: no DOM, deterministic word-edge avoidance for desk and close views.
 */
export type Box = readonly [number, number, number, number, string?];

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
  grow?: number;
  above?: number;
  left?: number;
  place?: "centre";
  pass?: true;
}

export interface Frame {
  s: number;
  x0: number;
  y0: number;
  cardW: number;
  cardH: number;
  cuts: number;
}

export const MIN_ZOOM_OUT = 0.86;
const STEPS = [1, 0.98, 0.96, 0.94, 0.92, 0.9, 0.88, MIN_ZOOM_OUT];

function cutsAtX(boxes: readonly Box[], x: number, y0: number, y1: number, eps: number) {
  let n = 0;
  for (const b of boxes) if (b[1] < y1 && b[1] + b[3] > y0 && b[0] < x - eps && b[0] + b[2] > x + eps) n++;
  return n;
}

function cutsAtY(boxes: readonly Box[], y: number, x0: number, x1: number, eps: number) {
  let n = 0;
  for (const b of boxes) if (b[0] < x1 && b[0] + b[2] > x0 && b[1] < y - eps && b[1] + b[3] > y + eps) n++;
  return n;
}

function band(boxes: readonly Box[], x0: number, x1: number, need0: number, need1: number, H: number, eps: number) {
  let lo = 0;
  let hi = H;
  for (const b of boxes) {
    const crosses = (b[0] < x0 - eps && b[0] + b[2] > x0 + eps) || (b[0] < x1 - eps && b[0] + b[2] > x1 + eps);
    if (!crosses) continue;
    const top = b[1];
    const bottom = b[1] + b[3];
    if (bottom > need0 && top < need1) return null;
    if (bottom <= need0) lo = Math.max(lo, bottom);
    else hi = Math.min(hi, top);
  }
  return { lo, hi };
}

export const SPAN = "\u00b6";
export const CARD = "\u25a1";
export const ART = "\u25a0";
const CONTROL = "[control]";
const CARD_TOL = 16;
const BLANK_MAX = 0.17;

function cleanWindow(
  words: readonly Box[],
  cards: readonly Box[],
  art: readonly Box[],
  x0: number,
  y0: number,
  vw: number,
  vh: number,
  stageH: number,
) {
  const maxBand = BLANK_MAX * stageH;
  const x1 = x0 + vw;
  const y1 = y0 + vh;
  for (const c of cards) {
    const cx1 = c[0] + c[2];
    const cy1 = c[1] + c[3];
    if (Math.min(cx1, x1) - Math.max(c[0], x0) <= CARD_TOL || Math.min(cy1, y1) - Math.max(c[1], y0) <= CARD_TOL) {
      continue;
    }
    if (!(c[0] < x0 - CARD_TOL || cx1 > x1 + CARD_TOL)) continue;
    let own = 0;
    let shown = 0;
    let column = false;
    for (const w of words) {
      if (w[0] < c[0] - 1 || w[0] + w[2] > cx1 + 1 || w[1] < c[1] - 1 || w[1] + w[3] > cy1 + 1) continue;
      if (w[0] < x1 && w[0] + w[2] > x0) column = true;
      if (w[1] < y0 - 0.5 || w[1] + w[3] > y1 + 0.5) continue;
      own++;
      if (w[0] >= x0 - 0.5 && w[0] + w[2] <= x1 + 0.5) shown++;
    }
    if ((shown === 0 && !column) || (shown > 0 && shown < own && c[2] <= vw)) return false;
  }
  const spans: [number, number][] = [];
  for (const b of words) {
    if (b[0] < x1 && b[0] + b[2] > x0 && b[1] < y1 && b[1] + b[3] > y0) {
      spans.push([Math.max(y0, b[1]), Math.min(y1, b[1] + b[3])]);
    }
  }
  for (const b of art) {
    if (Math.min(b[0] + b[2], x1) - Math.max(b[0], x0) > 0.04 * vw && b[1] < y1 && b[1] + b[3] > y0) {
      spans.push([Math.max(y0, b[1]), Math.min(y1, b[1] + b[3])]);
    }
  }
  spans.sort((a, b) => a[0] - b[0]);
  let reach = y0;
  for (const [a, b] of spans) {
    if (a - reach > maxBand) return false;
    reach = Math.max(reach, b);
  }
  return y1 - reach <= maxBand;
}

export function withLines(boxes: readonly Box[]): Box[] {
  type L = { x0: number; y0: number; x1: number; y1: number; h: number; n: number; control: boolean };
  const ws = boxes
    .filter((b) => b[4] !== CARD && b[4] !== ART)
    .map((b) => ({ x0: b[0], y0: b[1], x1: b[0] + b[2], y1: b[1] + b[3], h: b[3], control: b[4] === CONTROL }))
    .sort((a, b) => a.y1 - b.y1 || a.x0 - b.x0);
  const rows: { base: number; words: typeof ws }[] = [];
  for (const w of ws) {
    let r = rows.find((g) => Math.abs(g.base - w.y1) <= 3);
    if (!r) rows.push((r = { base: w.y1, words: [] }));
    r.words.push(w);
  }
  const lines: L[] = [];
  for (const r of rows) {
    r.words.sort((a, b) => a.x0 - b.x0);
    let cur: L | null = null;
    for (const w of r.words) {
      if (cur && !w.control && !cur.control && w.x0 - cur.x1 <= 0.8 * Math.min(w.h, cur.h) && w.x0 >= cur.x0) {
        cur.x1 = Math.max(cur.x1, w.x1);
        cur.y0 = Math.min(cur.y0, w.y0);
        cur.y1 = Math.max(cur.y1, w.y1);
        cur.h = Math.max(cur.h, w.h);
        cur.n++;
      } else {
        cur = { ...w, n: 1 };
        lines.push(cur);
      }
    }
  }
  const out: Box[] = [...boxes];
  for (const l of lines) if (l.n > 1) out.push([l.x0, l.y0, l.x1 - l.x0, l.y1 - l.y0, SPAN]);
  const ls = [...lines].sort((a, b) => a.y0 - b.y0);
  const parent = ls.map((_, i) => i);
  const find = (i: number): number => (parent[i] === i ? i : (parent[i] = find(parent[i])));
  for (let i = 0; i < ls.length; i++) {
    for (let j = i + 1; j < ls.length; j++) {
      const a = ls[i];
      const b = ls[j];
      if (b.y0 - a.y1 > 40) break;
      const h = Math.min(a.control ? b.h : a.h, b.control ? a.h : b.h);
      const gap = b.y0 - a.y1;
      if (gap >= -2 && gap <= 0.6 * h && Math.abs(a.x0 - b.x0) <= 6) parent[find(j)] = find(i);
    }
  }
  const groups = new Map<number, L[]>();
  ls.forEach((l, i) => {
    const k = find(i);
    groups.set(k, [...(groups.get(k) ?? []), l]);
  });
  for (const g of groups.values()) {
    if (g.length < 2) continue;
    const x0 = Math.min(...g.map((l) => l.x0));
    const y0 = Math.min(...g.map((l) => l.y0));
    out.push([x0, y0, Math.max(...g.map((l) => l.x1)) - x0, Math.max(...g.map((l) => l.y1)) - y0, SPAN]);
  }
  return out;
}

export function frameView(W: number, H: number, cam: Rect | null, sw: number, sh: number, boxes: readonly Box[]): Frame {
  const target = cam ?? { x: 0, y: 0, w: W, h: H };
  const fit = Math.min(sw / target.w, sh / target.h);
  let best: Frame | null = null;
  let leastCuts = Infinity;
  let clean: { rank: number; frame: Frame } | null = null;
  for (const k of STEPS) {
    const s = fit * k;
    const eps = 0.4 / s;
    const vw = Math.min(sw / s, W);
    const vhMax = Math.min(sh / s, H);
    const below = target.y + target.h + (target.grow ?? Infinity);
    const xLo = Math.max(0, target.x + target.w - vw);
    const xHi = Math.min(target.x, W - vw);
    if (xHi < xLo - 0.01) continue;
    const idealX = Math.min(xHi, Math.max(xLo, target.x + target.w / 2 - vw / 2));
    let pick: { x0: number; y0: number; vh: number } | null = null;
    let pickScore = -Infinity;
    const reach = Math.ceil(Math.max(idealX - xLo, xHi - idealX));
    for (let d = 0; d <= reach; d++) {
      for (const x0 of d === 0 ? [idealX] : [idealX - d, idealX + d]) {
        if (x0 < xLo - 0.01 || x0 > xHi + 0.01) continue;
        const bd = band(boxes, x0, x0 + vw, target.y, target.y + target.h, H, eps);
        if (!bd) continue;
        for (let vh = Math.min(vhMax, bd.hi - bd.lo); vh >= Math.min(vhMax, target.h); vh -= 2) {
          const yLo = Math.max(bd.lo, target.y + target.h - vh);
          const yHi = Math.min(target.y, bd.hi - vh, below - vh);
          if (yHi < yLo - 0.01) continue;
          const ideal = Math.min(yHi, Math.max(yLo, target.y - 24));
          let y0 = NaN;
          for (let e = 0; e <= Math.ceil(yHi - yLo); e++) {
            const ys = e === 0 ? [ideal] : [ideal - e, ideal + e];
            const hit = ys.find(
              (y) =>
                y >= yLo - 0.01 &&
                y <= yHi + 0.01 &&
                cutsAtY(boxes, y, x0, x0 + vw, eps) + cutsAtY(boxes, y + vh, x0, x0 + vw, eps) === 0,
            );
            if (hit !== undefined) {
              y0 = hit;
              break;
            }
          }
          if (Number.isNaN(y0)) continue;
          const score = vh * 1000 - Math.abs(x0 - idealX) - Math.abs(y0 - ideal) * 0.5;
          if (score > pickScore) {
            pickScore = score;
            pick = { x0, y0, vh };
          }
          break;
        }
      }
    }
    if (pick) {
      const fill = Math.min(1, (pick.vh * s) / sh);
      const rank = Math.min(fill, 0.8) * 100 + k * 12;
      if (!clean || rank > clean.rank) {
        clean = { rank, frame: { s, x0: pick.x0, y0: pick.y0, cardW: vw * s, cardH: pick.vh * s, cuts: 0 } };
      }
      continue;
    }
    const x0 = idealX;
    const y0 = Math.min(Math.max(0, target.y + target.h / 2 - vhMax / 2), H - vhMax);
    const cuts = cutsAtX(boxes, x0, y0, y0 + vhMax, eps) + cutsAtX(boxes, x0 + vw, y0, y0 + vhMax, eps);
    if (cuts < leastCuts) {
      leastCuts = cuts;
      best = { s, x0, y0, cardW: vw * s, cardH: vhMax * s, cuts };
    }
  }
  if (clean) return clean.frame;
  if (!best) {
    const s = Math.min(sw / W, sh / H);
    return { s, x0: 0, y0: 0, cardW: W * s, cardH: H * s, cuts: 0 };
  }
  return best;
}

export interface CloseFrame extends Frame {
  fill: number;
  textPx: number;
  set: number;
  ok: boolean;
}

export interface CloseOpts {
  minFill: number;
  readPx: number;
  maxScale: number;
  prefer: "tight" | "wide";
}

const LINE = 1.2;

function textStats(boxes: readonly Box[], x0: number, y0: number, x1: number, y1: number, s: number) {
  const px: number[] = [];
  for (const b of boxes) {
    if (b[4] !== SPAN && b[4] !== CONTROL && b[0] >= x0 && b[0] + b[2] <= x1 && b[1] >= y0 && b[1] + b[3] <= y1) {
      px.push((b[3] / LINE) * s);
    }
  }
  if (!px.length) return { med: Infinity, small: 0 };
  px.sort((a, b) => a - b);
  return { med: px[Math.floor(px.length / 2)], small: px.filter((p) => p < 9).length / px.length };
}

export function frameClose(
  W: number,
  H: number,
  sets: readonly (readonly Rect[])[],
  sw: number,
  sh: number,
  all: readonly Box[],
  o: CloseOpts,
): CloseFrame {
  let fallback: { score: number; f: CloseFrame } | null = null;
  const boxes = all.filter((b) => b[4] !== CARD && b[4] !== ART);
  const cards = all.filter((b) => b[4] === CARD);
  const art = all.filter((b) => b[4] === ART);
  const bars = art
    .filter((b) => b[2] >= 40 && b[3] <= 20 && b[2] >= 4 * b[3])
    .map((b) => [b[0] + CARD_TOL, b[1], b[2] - 2 * CARD_TOL, b[3]] as Box);
  const words = boxes.filter((b) => b[4] !== SPAN);
  let dirty: { x0: number; y0: number; vh: number; s: number; vw: number } | null = null;

  for (const shrink of [false, true]) {
    for (let si = 0; si < sets.length; si++) {
      const set = sets[si];
      const ux0 = Math.min(...set.map((r) => r.x));
      const uy0 = Math.min(...set.map((r) => r.y));
      const ux1 = Math.max(...set.map((r) => r.x + r.w));
      const uy1 = Math.max(...set.map((r) => r.y + r.h));
      const top = Math.max(0, ...set.map((r) => (r.above === undefined ? 0 : r.y - r.above)));
      const bottom = Math.min(H, ...set.map((r) => (r.grow === undefined ? H : r.y + r.h + r.grow)));
      const leftmost = Math.max(0, ...set.map((r) => (r.left === undefined ? 0 : r.x - r.left)));
      const isPass = set.some((r) => r.pass);
      const sTop = Math.min(o.maxScale, sw / (ux1 - ux0), sh / (uy1 - uy0));
      const sLow = Math.min(sTop, 0.5);
      const scales: number[] = [];
      for (let s = sTop; s >= sLow; s -= 0.02) scales.push(s);
      if (o.prefer === "wide") scales.reverse();
      const unitWords: number[] = [];
      for (const b of words) {
        if (b[4] !== CONTROL && b[0] >= ux0 - 1 && b[0] + b[2] <= ux1 + 1 && b[1] >= uy0 - 1 && b[1] + b[3] <= uy1 + 1) {
          unitWords.push(b[3] / LINE);
        }
      }
      unitWords.sort((a, b) => a - b);
      const unitMed = unitWords.length ? unitWords[Math.floor(unitWords.length / 2)] : 0;

      for (const s of scales) {
        if (!isPass && unitMed && unitMed * s < o.readPx * 0.92) continue;
        const eps = 0.4 / s;
        const vw = sw / s;
        if (vw > W + 0.01) continue;
        const vhMax = Math.min(sh / s, H);
        const xLo = Math.max(leftmost, ux1 - vw);
        const xHi = Math.min(ux0, W - vw);
        if (xHi < xLo - 0.01) continue;
        const idealX = Math.min(xHi, Math.max(xLo, (ux0 + ux1) / 2 - vw / 2));
        const sides = [
          ...boxes,
          ...bars,
          ...cards
            .filter((c) => c[2] <= vw && c[2] > 2 * CARD_TOL)
            .map((c) => [c[0] + CARD_TOL, c[1], c[2] - 2 * CARD_TOL, c[3]] as Box),
        ];
        let pick: { x0: number; y0: number; vh: number; score: number } | null = null;
        const xs: number[] = [idealX];
        for (let x = xLo; x <= xHi + 0.01; x += 6) xs.push(x);
        for (const b of [...boxes, ...cards]) {
          for (const x of [b[0] - 1, b[0] + b[2] + 1, b[0] - 1 - vw, b[0] + b[2] + 1 - vw]) {
            if (x >= xLo - 0.01 && x <= xHi + 0.01) xs.push(x);
          }
        }
        const seenX = new Set<number>();
        const xsU = xs.filter((x) => {
          const k = Math.round(x * 2);
          if (seenX.has(k)) return false;
          seenX.add(k);
          return true;
        });
        xs.length = 0;
        xs.push(...xsU);
        xs.sort((a, b) => Math.abs(a - idealX) - Math.abs(b - idealX));
        if (xs.length > 80) xs.length = 80;

        for (let n = 0; n < xs.length; n++) {
          const x0 = xs[n];
          const bd0 = band(sides, x0, x0 + vw, uy0, uy1, H, eps);
          if (!bd0) continue;
          const bd = { lo: Math.max(bd0.lo, top), hi: Math.min(bd0.hi, bottom) };
          const avail = Math.min(vhMax, bd.hi - bd.lo);
          if (avail < uy1 - uy0 - 0.01) continue;
          if (pick && avail < pick.vh) continue;
          for (let vh = avail; vh >= uy1 - uy0 - 0.01 && (!pick || vh >= pick.vh); vh -= 2) {
            const yLo = Math.max(bd.lo, uy1 - vh);
            const yHi = Math.min(uy0, bd.hi - vh);
            if (yHi < yLo - 0.01) continue;
            const want = set.some((r) => r.place === "centre") ? (uy0 + uy1) / 2 - vh / 2 : uy0 - 24;
            const ideal = Math.min(yHi, Math.max(yLo, want));
            let y0 = NaN;
            for (let e = 0; e <= Math.ceil(yHi - yLo); e++) {
              const ys = e === 0 ? [ideal] : [ideal - e, ideal + e];
              const hit = ys.find(
                (y) =>
                  y >= yLo - 0.01 &&
                  y <= yHi + 0.01 &&
                  cutsAtY(boxes, y, x0, x0 + vw, eps) + cutsAtY(boxes, y + vh, x0, x0 + vw, eps) === 0,
              );
              if (hit !== undefined) {
                y0 = hit;
                break;
              }
            }
            if (Number.isNaN(y0)) continue;
            if (!isPass && !cleanWindow(words, cards, art, x0, y0, vw, vh, sh / s)) {
              if (!dirty || vh > dirty.vh) dirty = { x0, y0, vh, s, vw };
              if (vh * s < o.minFill * sh) {
                if (!shrink) break;
                vh -= 14;
              }
              continue;
            }
            const score = vh * 1000 - Math.abs(x0 - idealX) - Math.abs(y0 - ideal) * 0.5;
            if (!pick || score > pick.score) pick = { x0, y0, vh, score };
            break;
          }
          if (pick && pick.vh >= vhMax - 0.01) break;
        }
        if (!pick) continue;
        const fill = Math.min(1, (pick.vh * s) / sh);
        const t = textStats(boxes, pick.x0, pick.y0, pick.x0 + vw, pick.y0 + pick.vh, s);
        const f: CloseFrame = {
          s,
          x0: pick.x0,
          y0: pick.y0,
          cardW: vw * s,
          cardH: pick.vh * s,
          cuts: 0,
          fill,
          textPx: t.med,
          set: si,
          ok: false,
        };
        const readable = t.med >= o.readPx && t.small <= 0.15;
        if (fill >= o.minFill && readable) return { ...f, ok: true };
        const score = isPass
          ? Math.min(fill / o.minFill, 1) * 2 + (readable ? 1 : 0) + Math.min(t.med / o.readPx, 1) * 0.5 - si * 0.01
          : Math.min(fill / o.minFill, 1) * 2 + (readable ? 1.5 : 0) + Math.min(t.med / o.readPx, 1) - si * 0.1;
        if (!fallback || score > fallback.score) fallback = { score, f };
      }
    }
  }
  if (fallback) return fallback.f;
  if (dirty) {
    const t = textStats(boxes, dirty.x0, dirty.y0, dirty.x0 + dirty.vw, dirty.y0 + dirty.vh, dirty.s);
    return {
      s: dirty.s,
      x0: dirty.x0,
      y0: dirty.y0,
      cardW: dirty.vw * dirty.s,
      cardH: dirty.vh * dirty.s,
      cuts: 0,
      fill: Math.min(1, (dirty.vh * dirty.s) / sh),
      textPx: t.med,
      set: 0,
      ok: false,
    };
  }
  const s = Math.min(sw / W, sh / H);
  return { s, x0: 0, y0: 0, cardW: W * s, cardH: H * s, cuts: 0, fill: (H * s) / sh, textPx: 0, set: 0, ok: false };
}

export function closeOpts(phone: boolean, sw: number, sh: number): CloseOpts {
  return {
    minFill: sh > sw && !phone ? 0.82 : 0.86,
    readPx: 11.1,
    maxScale: phone ? 1.5 : 1.8,
    prefer: phone ? "tight" : "wide",
  };
}

export function wantsClose(phone: boolean, sw: number, sh: number) {
  return phone || sh > sw || Math.min(sw / 1180, sh / 620) < 0.8;
}

type Pt = { x: number; y: number; click?: boolean };
export interface PlanCue {
  still: number;
  cam?: Rect;
  close?: readonly Rect[] | readonly (readonly Rect[])[];
  cursor?: Pt;
  closeCursor?: Pt | readonly Pt[];
}
export interface PlanView {
  still: number;
  cam: Rect | null;
  sets: Rect[][] | null;
  framed: Rect[][] | null;
}

const isNested = (u: PlanCue["close"]): u is readonly (readonly Rect[])[] => Array.isArray(u) && Array.isArray(u[0]);
const rk = (r: Rect) =>
  `${r.x},${r.y},${r.w},${r.h}${r.grow === undefined ? "" : `+${r.grow}`}${r.above === undefined ? "" : `^${r.above}`}${r.left === undefined ? "" : `<${r.left}`}`;
const isPtList = (c: Pt | readonly Pt[]): c is readonly Pt[] => Array.isArray(c);

export function pointerAt(cues: readonly PlanCue[], i: number, close: boolean, set = 0): Pt | null {
  for (let k = i; k >= 0; k--) {
    const cc = close ? cues[k].closeCursor : undefined;
    const c = cc ? (isPtList(cc) ? cc[Math.min(set, cc.length - 1)] : cc) : cues[k].cursor;
    if (c) return c;
  }
  return null;
}

export function viewPlan(cues: readonly PlanCue[], close: boolean) {
  const keys: string[] = [];
  const views = new Map<string, PlanView>();
  cues.forEach((c, i) => {
    let cam: Rect | null = null;
    let sets: Rect[][] | null = null;
    for (let k = i; k >= 0 && cues[k].still === c.still; k--) {
      if (close && cues[k].close) {
        const u = cues[k].close!;
        sets = isNested(u) ? u.map((s) => [...s]) : [[...(u as readonly Rect[])]];
        break;
      }
      if (!close && cues[k].cam) {
        cam = cues[k].cam!;
        break;
      }
    }
    if (close && !sets) {
      const camHere = (() => {
        for (let k = i; k >= 0 && cues[k].still === c.still; k--) if (cues[k].cam) return cues[k].cam!;
        return null;
      })();
      sets = camHere ? [[camHere]] : null;
    }
    const key = `${c.still}:${close ? (sets ? sets.map((s) => s.map(rk).join(";")).join("|") : "-") : cam ? rk(cam) : "-"}`;
    keys.push(key);
    if (!views.has(key)) views.set(key, { still: c.still, cam, sets, framed: sets ? sets.map((s) => [...s]) : null });
    const v = views.get(key)!;
    v.framed?.forEach((s, j) => {
      const p = pointerAt(cues, i, close, j);
      if (p) s.push({ x: p.x - 4, y: p.y - 4, w: 26, h: 30 });
    });
  });
  return { keys, views };
}
