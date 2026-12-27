/**
 * Hero background "P" mark plate + continuous outline comet beam engine.
 *
 * Architecture (CAP-008, FIX-06, FIX-07):
 * - Two transparent canvases mounted inside .ps-hero:
 *     #ps-hero-canvas : static plate (filled polygon + hairline + 9-gradient
 *                       feathered destination-out keep-out over .ps-hero-line)
 *     #ps-hero-beam   : animated blue light beam tracing the visible outline at
 *                       a uniform rate over the paintable arc (visCum)
 * - Zero ctx.filter = "blur(...)" (broken in older Safari). The keep-out punch
 *   uses 1 solid fill + 4 linear gradients + 4 clipped radial corner gradients
 *   so alpha === 0 strictly over every headline glyph in both themes.
 * - Continuous join-free beam rendering (FIX-07): instead of N separate butt-cap
 *   segments (which leave anti-aliasing seam dips/ridges at every join), the
 *   beam is stroked as 16 concentric nested continuous Path2D polylines with
 *   round caps & joins matching the exact sin(pi * t) alpha/width envelope,
 *   then masked via clipped destination-in against a pre-baked keepoutMask
 *   canvas so beam alpha is strictly 0 over every headline ink pixel.
 * - Pauses off-screen (IntersectionObserver), in background tabs
 *   (visibilitychange), and parks on the highest-visibility run under
 *   prefers-reduced-motion (live listener). Preserves beam phase across
 *   rebuilds (fonts.ready, animationend, theme switch, resize).
 */

import {
  MARK_BODY,
  MARK_H,
  MARK_W,
  MARK_WEDGE,
  MARK_X0,
  MARK_Y0,
  markAnchor,
  type RGB,
} from "./anchors";

const NARROW_MAX = 768;
const DPR_CAP = 1.5;
const DPR_CAP_NARROW = 1.25;
const BEAM_PERIOD_MS = 6500;
const BEAM_PERIOD_MS_NARROW = 5500;
const FRAME_GAP_MS_NARROW = 30;

const ALPHA_GAIN_LIGHT = 1.3;
const ALPHA_GAIN_DARK = 1.1;
const WIDTH_GAIN_NARROW = 2.5;
const WIDTH_GAIN_WIDE = 2.2;

const BEAM_HEAD_FRAC = 0.18;
const BEAM_STEPS = 150;
const BEAM_STEPS_NARROW = 92;
const BEAM_LAYERS = 16;

const MARK_FILL_A_LIGHT = 0.2;
const MARK_EDGE_A_LIGHT = 0.2;
const MARK_FILL_A_DARK = 0.104;
const MARK_EDGE_A_DARK = 0.142;

const KEEPOUT_MARGIN = 14;
const KEEPOUT_FEATHER = 0.14;
const KEEPOUT_FEATHER_MIN = 76;

interface Keepout {
  l: number;
  t: number;
  r: number;
  b: number;
}

interface Placement {
  sCss: number;
  ox: number;
  oy: number;
}

type Rect = [number, number, number, number];

function parseRGB(raw: string): RGB | null {
  const s = raw.trim();
  const hex = s.match(/^#([0-9a-f]{6})$/i);
  if (hex) {
    const n = parseInt(hex[1], 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const rgb = s.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];
  return null;
}

function rgba(c: RGB, a: number): string {
  return `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(4)})`;
}

function palette(isLight: boolean) {
  return isLight
    ? {
        fill: [140, 160, 190] as RGB,
        fillA: MARK_FILL_A_LIGHT,
        edge: [104, 128, 162] as RGB,
        edgeA: MARK_EDGE_A_LIGHT,
      }
    : {
        fill: [150, 186, 232] as RGB,
        fillA: MARK_FILL_A_DARK,
        edge: [150, 186, 232] as RGB,
        edgeA: MARK_EDGE_A_DARK,
      };
}

function markPath(p: Path2D, s: number, tx: number, ty: number) {
  for (const poly of [MARK_BODY, MARK_WEDGE]) {
    p.moveTo(poly[0] * s + tx, poly[1] * s + ty);
    for (let i = 2; i < poly.length; i += 2) {
      p.lineTo(poly[i] * s + tx, poly[i + 1] * s + ty);
    }
    p.closePath();
  }
}

/**
 * Interpolates a fractional sample index along a sampled polyline.
 * Returns null if the surrounding pair straddles an off-canvas jump.
 */
function sampleAt(
  pts: ReadonlyArray<[number, number]>,
  idx: number,
  maxJump: number
): [number, number] {
  const maxIdx = pts.length - 1;
  const clamped = Math.max(0, Math.min(maxIdx, idx));
  const lo = Math.floor(clamped);
  const hi = Math.min(maxIdx, lo + 1);
  if (lo === hi) return pts[lo];
  const frac = clamped - lo;
  const a = pts[lo];
  const b = pts[hi];
  if (Math.hypot(b[0] - a[0], b[1] - a[1]) > maxJump) {
    return frac < 0.5 ? a : b;
  }
  return [a[0] + (b[0] - a[0]) * frac, a[1] + (b[1] - a[1]) * frac];
}

export function mountMarkLight(container: HTMLElement): { destroy(): void } {
  const canvas = document.createElement("canvas");
  canvas.id = "ps-hero-canvas";
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "absolute",
    inset: "0",
    width: "100%",
    height: "100%",
    pointerEvents: "none",
    zIndex: "1",
  });

  const beamCanvas = document.createElement("canvas");
  beamCanvas.id = "ps-hero-beam";
  beamCanvas.setAttribute("aria-hidden", "true");
  Object.assign(beamCanvas.style, {
    position: "absolute",
    inset: "0",
    width: "100%",
    height: "100%",
    pointerEvents: "none",
    zIndex: "1",
  });

  container.insertBefore(canvas, container.firstChild);
  canvas.after(beamCanvas);

  const ctx = canvas.getContext("2d");
  const bctx = beamCanvas.getContext("2d");
  if (!ctx || !bctx) {
    canvas.remove();
    beamCanvas.remove();
    return { destroy() {} };
  }

  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const still = () => motionQuery.matches;
  const isLight = () => document.documentElement.getAttribute("data-theme") === "light";

  let W = 0;
  let H = 0;
  let dpr = 1;
  let narrow = false;
  let accent: RGB = [21, 144, 255];

  let plate: HTMLCanvasElement | null = null;
  let keepoutMask: HTMLCanvasElement | null = null;
  let platePush: Keepout[] = [];
  let beamPush: Keepout[] = [];
  let feather = 0;

  let outline: Array<[number, number]> = [];
  let cumulative: number[] = [0];
  let total = 0;
  let visCum: number[] = [0];
  let visArc = 0;
  let parkU = 0;

  let dirty: Rect | null = null;
  let raf = 0;
  let started = 0;
  let lastPaint = 0;
  let onStage = true;
  let destroyed = false;

  const period = () => (narrow ? BEAM_PERIOD_MS_NARROW : BEAM_PERIOD_MS);
  const parked = () => (visArc > 0 ? (parkU / visArc) * period() : 0);

  function keepFactor(x: number, y: number, rects: Keepout[]): number {
    if (!rects.length || !(feather > 0)) return 1;
    let f = 1;
    for (const k of rects) {
      const dx = Math.max(0, k.l - x, x - k.r);
      const dy = Math.max(0, k.t - y, y - k.b);
      const d = Math.hypot(dx, dy);
      const v = d >= feather ? 1 : d / feather;
      if (v < f) f = v;
      if (f === 0) return 0;
    }
    return f;
  }

  /**
   * 9-gradient feathered destination-out keep-out (1 solid core + 4 linear
   * edges + 4 clipped radial quarter-circle corners). Zero ctx.filter blur.
   */
  function punch(c: CanvasRenderingContext2D, k: Keepout, scale: number) {
    const F = feather * scale;
    const l = k.l * scale;
    const t = k.t * scale;
    const r = k.r * scale;
    const b = k.b * scale;
    const solid = "rgba(0,0,0,1)";
    const clear = "rgba(0,0,0,0)";

    c.fillStyle = solid;
    c.fillRect(l, t, r - l, b - t);

    const lin = (
      x0: number,
      y0: number,
      x1: number,
      y1: number,
      rx: number,
      ry: number,
      rw: number,
      rh: number
    ) => {
      if (rw <= 0 || rh <= 0) return;
      const g = c.createLinearGradient(x0, y0, x1, y1);
      g.addColorStop(0, solid);
      g.addColorStop(1, clear);
      c.fillStyle = g;
      c.fillRect(rx, ry, rw, rh);
    };

    lin(0, t, 0, t - F, l, t - F, r - l, F);
    lin(0, b, 0, b + F, l, b, r - l, F);
    lin(l, 0, l - F, 0, l - F, t, F, b - t);
    lin(r, 0, r + F, 0, r, t, F, b - t);

    const corners: Array<[number, number, number, number]> = [
      [l, t, l - F, t - F],
      [r, t, r, t - F],
      [l, b, l - F, b],
      [r, b, r, b],
    ];
    for (const [cx, cy, qx, qy] of corners) {
      const g = c.createRadialGradient(cx, cy, 0, cx, cy, F);
      g.addColorStop(0, solid);
      g.addColorStop(1, clear);
      c.save();
      c.beginPath();
      c.rect(qx, qy, F, F);
      c.clip();
      c.fillStyle = g;
      c.fillRect(qx, qy, F, F);
      c.restore();
    }
  }

  function headlineInk(): Array<{ l: number; r: number; t: number; b: number }> {
    const cr = container.getBoundingClientRect();
    const out: Array<{ l: number; r: number; t: number; b: number }> = [];
    container.querySelectorAll(".ps-hero-line").forEach((el) => {
      const rg = document.createRange();
      rg.selectNodeContents(el);
      const b = rg.getBoundingClientRect();
      if (b.width > 0 && b.height > 0) {
        out.push({
          l: b.left - cr.left,
          r: b.right - cr.left,
          t: b.top - cr.top,
          b: b.bottom - cr.top,
        });
      }
    });
    return out;
  }

  function layout(): Placement {
    const rects = headlineInk();
    const grown: Keepout[] = rects.map((r) => ({
      l: r.l - KEEPOUT_MARGIN,
      t: r.t - KEEPOUT_MARGIN,
      r: r.r + KEEPOUT_MARGIN,
      b: r.b + KEEPOUT_MARGIN,
    }));
    platePush = grown;
    beamPush = grown;
    feather = Math.max(KEEPOUT_FEATHER * W, KEEPOUT_FEATHER_MIN);

    const anc = markAnchor(W);
    const sCss = (anc.hF * H) / MARK_H;
    const ox = anc.xF * W - MARK_X0 * sCss;
    const oy = anc.yF * H - MARK_Y0 * sCss;
    return { sCss, ox, oy };
  }

  function atVis(u: number): [number, number] {
    const d = ((u % visArc) + visArc) % visArc;
    let lo = 0;
    let hi = visCum.length - 1;
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (visCum[mid] <= d) lo = mid;
      else hi = mid;
    }
    const seg = visCum[hi] - visCum[lo] || 1;
    const t = (d - visCum[lo]) / seg;
    return [
      outline[lo][0] + (outline[hi][0] - outline[lo][0]) * t,
      outline[lo][1] + (outline[hi][1] - outline[lo][1]) * t,
    ];
  }

  function build() {
    const rect = container.getBoundingClientRect();
    W = Math.max(1, Math.round(rect.width));
    H = Math.max(1, Math.round(rect.height));
    narrow = W < NARROW_MAX;
    dpr = Math.min(window.devicePixelRatio || 1, narrow ? DPR_CAP_NARROW : DPR_CAP);

    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;

    beamCanvas.width = canvas.width;
    beamCanvas.height = canvas.height;
    beamCanvas.style.width = `${W}px`;
    beamCanvas.style.height = `${H}px`;

    const pl = layout();
    const sCss = pl.sCss;
    const s = sCss * dpr;
    const tx = pl.ox * dpr;
    const ty = pl.oy * dpr;

    canvas.dataset.placement = JSON.stringify({
      sCss: Number(sCss.toFixed(4)),
      ox: Number(pl.ox.toFixed(2)),
      oy: Number(pl.oy.toFixed(2)),
      w: W,
      h: H,
    });

    if (!(s > 0)) {
      ctx!.clearRect(0, 0, canvas.width, canvas.height);
      bctx!.clearRect(0, 0, beamCanvas.width, beamCanvas.height);
      outline = [];
      cumulative = [0];
      total = 0;
      plate = null;
      keepoutMask = null;
      dirty = null;
      visCum = [0];
      visArc = 0;
      parkU = 0;
      return;
    }

    accent =
      parseRGB(getComputedStyle(container).getPropertyValue("--color-primary")) || [
        21, 144, 255,
      ];
    const pal = palette(isLight());

    plate = document.createElement("canvas");
    plate.width = canvas.width;
    plate.height = canvas.height;
    const p = plate.getContext("2d");
    if (!p) return;

    const path = new Path2D();
    markPath(path, s, tx, ty);
    p.fillStyle = rgba(pal.fill, pal.fillA);
    p.fill(path, "evenodd");
    p.strokeStyle = rgba(pal.edge, pal.edgeA);
    p.lineWidth = Math.max(1.25 * dpr, Math.min(3 * dpr, s * 3.2));
    p.lineJoin = "round";
    p.stroke(path);

    if (platePush.length && feather > 0) {
      p.globalCompositeOperation = "destination-out";
      for (const k of platePush) punch(p, k, dpr);
      p.globalCompositeOperation = "source-over";
    }

    // Pre-bake exact Euclidean keep-out alpha mask once per build() so the beam
    // gets pixel-identical zero-alpha keep-out over every headline glyph.
    if (beamPush.length && feather > 0) {
      keepoutMask = document.createElement("canvas");
      keepoutMask.width = canvas.width;
      keepoutMask.height = canvas.height;
      const m = keepoutMask.getContext("2d");
      if (m) {
        m.fillStyle = "rgba(255,255,255,1)";
        m.fillRect(0, 0, keepoutMask.width, keepoutMask.height);
        m.globalCompositeOperation = "destination-out";
        for (const k of beamPush) punch(m, k, dpr);
        m.globalCompositeOperation = "source-over";
      }
    } else {
      keepoutMask = null;
    }

    outline = [];
    for (let i = 0; i < MARK_BODY.length; i += 2) {
      outline.push([MARK_BODY[i] * s + tx, MARK_BODY[i + 1] * s + ty]);
    }
    outline.push([outline[0][0], outline[0][1]]);

    let rawTotal = 0;
    for (let i = 1; i < outline.length; i += 1) {
      rawTotal += Math.hypot(
        outline[i][0] - outline[i - 1][0],
        outline[i][1] - outline[i - 1][1]
      );
    }

    const segCap = Math.max(
      8,
      (rawTotal * BEAM_HEAD_FRAC) / (narrow ? BEAM_STEPS_NARROW : BEAM_STEPS)
    );
    const dense: Array<[number, number]> = [outline[0]];
    for (let i = 1; i < outline.length; i += 1) {
      const ax = outline[i - 1][0];
      const ay = outline[i - 1][1];
      const bx = outline[i][0];
      const by = outline[i][1];
      const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / segCap));
      for (let k = 1; k <= n; k += 1) {
        dense.push([ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n]);
      }
    }
    outline = dense;

    cumulative = [0];
    total = 0;
    for (let i = 1; i < outline.length; i += 1) {
      total += Math.hypot(
        outline[i][0] - outline[i - 1][0],
        outline[i][1] - outline[i - 1][1]
      );
      cumulative.push(total);
    }

    visCum = [0];
    for (let i = 1; i < outline.length; i += 1) {
      const mx = (outline[i][0] + outline[i - 1][0]) / 2;
      const my = (outline[i][1] + outline[i - 1][1]) / 2;
      const on =
        mx >= 0 &&
        mx <= canvas.width &&
        my >= 0 &&
        my <= canvas.height &&
        keepFactor(mx / dpr, my / dpr, beamPush) > 0;
      visCum.push(visCum[i - 1] + (on ? cumulative[i] - cumulative[i - 1] : 0));
    }
    visArc = visCum[visCum.length - 1];

    parkU = 0;
    if (visArc > 0) {
      const spanLen = visArc * BEAM_HEAD_FRAC;
      const CANDIDATES = 96;
      const PROBES = 16;
      let bestScore = -1;
      let bestX = -Infinity;
      for (let c = 0; c < CANDIDATES; c += 1) {
        const head = (c / CANDIDATES) * visArc;
        let score = 0;
        let sumX = 0;
        for (let q = 0; q <= PROBES; q += 1) {
          const [px, py] = atVis(head - spanLen * (1 - q / PROBES));
          if (px < 0 || px > canvas.width || py < 0 || py > canvas.height) continue;
          if (keepFactor(px / dpr, py / dpr, beamPush) <= 0.3) continue;
          score += 1;
          sumX += px;
        }
        const avgX = score ? sumX / score : -Infinity;
        if (score > bestScore || (score === bestScore && avgX > bestX)) {
          bestScore = score;
          bestX = avgX;
          parkU = head;
        }
      }
    }

    ctx!.clearRect(0, 0, canvas.width, canvas.height);
    ctx!.drawImage(plate, 0, 0);
    bctx!.clearRect(0, 0, beamCanvas.width, beamCanvas.height);
    dirty = null;
  }

  function union(a: Rect | null, b: Rect | null): Rect | null {
    const r: Rect | null = !a
      ? b
      : !b
        ? a
        : [
            Math.min(a[0], b[0]),
            Math.min(a[1], b[1]),
            Math.max(a[0] + a[2], b[0] + b[2]) - Math.min(a[0], b[0]),
            Math.max(a[1] + a[3], b[1] + b[3]) - Math.min(a[1], b[1]),
          ];
    if (!r) return null;
    const lx = Math.max(0, Math.floor(r[0]));
    const ly = Math.max(0, Math.floor(r[1]));
    const rx = Math.min(canvas.width, Math.ceil(r[0] + r[2]));
    const ry = Math.min(canvas.height, Math.ceil(r[1] + r[3]));
    return rx > lx && ry > ly ? [lx, ly, rx - lx, ry - ly] : null;
  }

  function drawBeam(now: number) {
    if (!plate || !total || !visArc) return;

    const P0 = period();
    const phase = ((((now - started) % P0) + P0) % P0) / P0;
    const head = phase * visArc;
    const len = visArc * BEAM_HEAD_FRAC;
    const steps = Math.max(
      24,
      Math.round((narrow ? BEAM_STEPS_NARROW : BEAM_STEPS) * (visArc / total))
    );
    const widthGain = narrow ? WIDTH_GAIN_NARROW : WIDTH_GAIN_WIDE;
    const widestStroke = 2.0 * widthGain * dpr;
    const pad = widestStroke + 2 * dpr + 2;

    const stepArc = len / steps;
    const maxJump = stepArc * 2;
    const pts: Array<[number, number]> = new Array(steps + 1);
    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;

    for (let i = 0; i <= steps; i += 1) {
      const p = atVis(head - len * (1 - i / steps));
      pts[i] = p;
      if (p[0] < x0) x0 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[0] > x1) x1 = p[0];
      if (p[1] > y1) y1 = p[1];
    }

    const box: Rect | null =
      x1 >= x0 && y1 >= y0
        ? [x0 - pad, y0 - pad, x1 - x0 + pad * 2, y1 - y0 + pad * 2]
        : null;

    const zone = union(dirty, box);
    if (zone) {
      bctx!.clearRect(zone[0], zone[1], zone[2], zone[3]);
    }
    dirty = box;
    if (!box) return;

    const alphaGain = isLight() ? ALPHA_GAIN_LIGHT : ALPHA_GAIN_DARK;
    const peakAlpha = Math.min(0.95, 0.55 * alphaGain);
    const layerAlpha = 1 - Math.pow(1 - peakAlpha, 1 / BEAM_LAYERS);

    bctx!.save();
    bctx!.lineCap = "round";
    bctx!.lineJoin = "round";
    bctx!.strokeStyle = rgba(accent, layerAlpha);

    // 16 concentric continuous Path2D strokes reproducing the exact
    // sin(pi * t)^2 brightness & (0.9 + 1.1 * sin(pi * t)) width envelope
    // with zero per-segment joins or butt-cap seam dips.
    for (let layer = 0; layer < BEAM_LAYERS; layer += 1) {
      const level = (layer + 0.5) / BEAM_LAYERS;
      const tStart = Math.asin(Math.sqrt(level)) / Math.PI;
      const tEnd = 1 - tStart;
      if (tEnd <= tStart) continue;

      const fStart = tStart * steps;
      const fEnd = tEnd * steps;
      const iFirst = Math.ceil(fStart);
      const iLast = Math.floor(fEnd);

      const startPt = sampleAt(pts, fStart, maxJump);
      const endPt = sampleAt(pts, fEnd, maxJump);

      const path = new Path2D();
      let prev = startPt;
      let startedSubpath = false;
      const appendPt = (pt: [number, number]) => {
        if (!startedSubpath) {
          path.moveTo(prev[0], prev[1]);
          startedSubpath = true;
        }
        if (Math.hypot(pt[0] - prev[0], pt[1] - prev[1]) > maxJump) {
          path.moveTo(pt[0], pt[1]);
        } else {
          path.lineTo(pt[0], pt[1]);
        }
        prev = pt;
      };

      for (let i = iFirst; i <= iLast; i += 1) {
        appendPt(pts[i]);
      }
      appendPt(endPt);

      const fall = Math.sin(Math.PI * tStart);
      bctx!.lineWidth = (0.9 + 1.1 * fall) * widthGain * dpr;
      bctx!.stroke(path);
    }

    // Apply pixel-exact Euclidean keep-out mask clipped strictly to the dirty box.
    if (keepoutMask) {
      const bx = Math.max(0, Math.floor(box[0]));
      const by = Math.max(0, Math.floor(box[1]));
      const br = Math.min(beamCanvas.width, Math.ceil(box[0] + box[2]));
      const bb = Math.min(beamCanvas.height, Math.ceil(box[1] + box[3]));
      const bw = br - bx;
      const bh = bb - by;
      if (bw > 0 && bh > 0) {
        bctx!.beginPath();
        bctx!.rect(bx, by, bw, bh);
        bctx!.clip();
        bctx!.globalCompositeOperation = "destination-in";
        bctx!.drawImage(keepoutMask, bx, by, bw, bh, bx, by, bw, bh);
      }
    }

    bctx!.restore();
  }

  function frame(now: number) {
    if (!started) started = now;
    if (!narrow || now - lastPaint >= FRAME_GAP_MS_NARROW) {
      lastPaint = now;
      drawBeam(now);
    }
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (destroyed || raf || still() || document.hidden) return;
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  }

  function rebuild() {
    if (destroyed) return;
    const pPrev = period();
    const phasePrev = started
      ? ((((performance.now() - started) % pPrev) + pPrev) % pPrev) / pPrev
      : 0;
    stop();
    build();
    lastPaint = 0;
    if (still()) {
      started = 0;
      drawBeam(parked());
    } else {
      const anchor = performance.now() - phasePrev * period();
      started = anchor === 0 ? -1 : anchor;
      if (onStage) start();
    }
  }

  build();
  if (still()) drawBeam(parked());

  const io = new IntersectionObserver(
    (entries) => {
      onStage = entries[0]?.isIntersecting ?? true;
      if (onStage) start();
      else stop();
    },
    { threshold: 0 }
  );
  io.observe(container);

  const onVisibility = () => {
    if (document.hidden) stop();
    else if (onStage) start();
  };
  document.addEventListener("visibilitychange", onVisibility);

  const mo = new MutationObserver(rebuild);
  mo.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  motionQuery.addEventListener("change", rebuild);

  let lastW = W;
  let lastH = H;
  let resizeTimer = 0;
  const onResize = () => {
    const box = container.getBoundingClientRect();
    if (Math.round(box.width) === lastW && Math.round(box.height) === lastH) return;
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      rebuild();
      lastW = W;
      lastH = H;
    }, 150);
  };
  window.addEventListener("resize", onResize);

  if (document.fonts?.ready) {
    document.fonts.ready.then(() => rebuild());
  }

  const ENTRANCE_ANCHORS = ["ps-hero-line", "ps-hero-cue__btn"];
  const onEntranceEnd = (e: AnimationEvent) => {
    if (!e.animationName.startsWith("ps-hero-rise")) return;
    const el = e.target as HTMLElement;
    if (el.offsetParent === null) return;
    if (!ENTRANCE_ANCHORS.some((c) => el.classList?.contains(c))) return;
    rebuild();
  };
  container.addEventListener("animationend", onEntranceEnd);

  return {
    destroy() {
      destroyed = true;
      onStage = false;
      stop();
      io.disconnect();
      mo.disconnect();
      motionQuery.removeEventListener("change", rebuild);
      document.removeEventListener("visibilitychange", onVisibility);
      container.removeEventListener("animationend", onEntranceEnd);
      window.removeEventListener("resize", onResize);
      clearTimeout(resizeTimer);
      canvas.remove();
      beamCanvas.remove();
    },
  };
}
