/**
 * Vanilla TypeScript DOM controller for the How We Work sticky scroll section.
 *
 * Drives the 100svh sticky stage directly via transform/opacity/CSS custom
 * property updates: zero React hydration, zero layout thrash per frame.
 */

import {
  BEATS,
  LEAD,
  LINES,
  beatOf,
  clamp,
  follow,
  followerAt,
  frame,
  keyTarget,
  offsetOf,
  positionOf,
  readerAt,
  watch,
} from "./motion";

const LIGHT_WIDE = 1.14;
const LIGHT_HIGH = 2;
const OPTICAL_LIFT = 0.04;

export function mountHowWeWork(track: HTMLElement): () => void {
  const pin = track.querySelector<HTMLElement>(".ps-how__pin");
  const light = track.querySelector<HTMLElement>(".ps-how__light");
  if (!pin || !light) return () => {};

  const content = pin.firstElementChild as HTMLElement | null;
  if (!content) return () => {};

  const lines = Array.from(track.querySelectorAll<HTMLElement>(".ps-how__line"));
  const inks = Array.from(track.querySelectorAll<HTMLElement>(".ps-how__ink"));
  const fills = Array.from(track.querySelectorAll<HTMLElement>(".ps-how__fill"));
  const fillIns = Array.from(track.querySelectorAll<HTMLElement>(".ps-how__fill-in"));
  const texts = Array.from(track.querySelectorAll<HTMLElement>(".ps-how__step"));
  if (!lines.length || !texts.length) return () => {};

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  let pinned = false;
  let travel = 0;
  let vh = 0;
  let riseBy = 0;
  let boxes: Array<{ x: number; y: number; w: number; h: number }> = [];
  let fillHeights: number[] = [];
  let closingLift = 0;
  let shown = followerAt(0);
  let reader = readerAt(0);
  let raf = 0;
  let lastTime = 0;

  const position = () => positionOf(-track.getBoundingClientRect().top, vh, travel);

  const paint = (u: number, caps: readonly number[]) => {
    const f = frame(u, caps);

    lines.forEach((line, k) => {
      line.style.setProperty("--lit", f.lit[k].toFixed(3));
      if (reduce.matches) {
        line.style.removeProperty("opacity");
        line.style.removeProperty("transform");
      } else {
        line.style.opacity = (f.rise[k].opacity * f.leave[k].opacity).toFixed(3);
        line.style.transform = `translate3d(0, ${((f.rise[k].y - f.leave[k].y) * riseBy).toFixed(2)}px, 0)`;
      }
    });

    fills.forEach((fill, k) => {
      const by = f.fill[k] * (fillHeights[k] || 0);
      fill.style.transform = `translate3d(0, ${by.toFixed(2)}px, 0)`;
      fillIns[k].style.transform = `translate3d(0, ${(-by).toFixed(2)}px, 0)`;
    });

    inks.forEach((ink) => {
      ink.style.opacity = f.ink.toFixed(3);
    });

    texts.forEach((text, k) => {
      const t = f.texts[k];
      const lift = k === texts.length - 1 && !reduce.matches ? closingLift : 0;
      text.style.opacity = t.opacity.toFixed(3);
      text.style.transform = `translate3d(0, ${(t.y + lift).toFixed(2)}px, 0)`;
      if (t.opacity > 0.5) text.setAttribute("data-on", "true");
      else text.removeAttribute("data-on");
    });

    const first = boxes[0];
    if (first) {
      let w = first.w;
      let h = first.h;
      let cx = first.x + first.w / 2;
      let cy = first.y + first.h / 2 + Math.min(0, f.lamp) * first.h;
      if (f.lamp > 0) {
        const a = boxes[clamp(Math.floor(f.lamp), 0, boxes.length - 1)];
        const b = boxes[clamp(Math.ceil(f.lamp), 0, boxes.length - 1)];
        const m = f.lamp - Math.floor(f.lamp);
        w = a.w + (b.w - a.w) * m;
        h = a.h + (b.h - a.h) * m;
        cx = a.x + a.w / 2 + (b.x + b.w / 2 - a.x - a.w / 2) * m;
        cy = a.y + a.h / 2 + (b.y + b.h / 2 - a.y - a.h / 2) * m;
        cy += Math.max(0, f.lamp - (LINES - 1)) * h;
      }
      light.style.transform = `translate3d(${(cx - 50).toFixed(1)}px, ${(cy - 50).toFixed(1)}px, 0) scale(${((w * LIGHT_WIDE) / 100).toFixed(3)}, ${((h * LIGHT_HIGH) / 100).toFixed(3)})`;
    }
    light.style.opacity = f.light.toFixed(3);

    const beat = beatOf(u);
    if (beat === null) track.removeAttribute("data-step");
    else if (track.getAttribute("data-step") !== String(beat)) {
      track.setAttribute("data-step", String(beat));
    }
  };

  const tick = (now: number) => {
    raf = 0;
    const dt = now - lastTime;
    lastTime = now;
    watch(reader, position(), now, reduce.matches);
    if (reduce.matches) shown = followerAt(reader.target);
    else follow(shown, reader.target, dt);
    paint(shown.x, shown.caps);
    if (shown.moving || reader.scrolling) {
      raf = window.requestAnimationFrame(tick);
    } else {
      track.removeAttribute("data-moving");
    }
  };

  const run = () => {
    if (raf === 0) {
      lastTime = performance.now();
      track.setAttribute("data-moving", "true");
      raf = window.requestAnimationFrame(tick);
    }
  };

  const onScroll = () => {
    if (!pinned) return;
    reader.scrolling = true;
    run();
  };

  const measure = () => {
    const wasPinned = pinned;
    track.removeAttribute("data-stacked");
    pinned = getComputedStyle(pin).position === "sticky";
    if (pinned) {
      const box = getComputedStyle(pin);
      const room = pin.clientHeight - parseFloat(box.paddingTop) - parseFloat(box.paddingBottom);
      if (content.offsetHeight > room + 0.5) {
        track.setAttribute("data-stacked", "true");
        pinned = false;
      }
    }
    travel = track.offsetHeight - pin.offsetHeight;
    if (!pinned || travel <= 0) {
      pinned = false;
      window.cancelAnimationFrame(raf);
      raf = 0;
      lines.forEach((line) => {
        line.style.removeProperty("--lit");
        line.style.removeProperty("opacity");
        line.style.removeProperty("transform");
      });
      inks.forEach((ink) => ink.style.removeProperty("opacity"));
      fills.forEach((fill) => fill.style.removeProperty("transform"));
      fillIns.forEach((fill) => fill.style.removeProperty("transform"));
      texts.forEach((text) => {
        text.style.removeProperty("opacity");
        text.style.removeProperty("transform");
        text.removeAttribute("data-on");
      });
      light.style.removeProperty("opacity");
      track.removeAttribute("data-step");
      track.removeAttribute("data-moving");
      return;
    }

    vh = pin.getBoundingClientRect().height;
    riseBy = clamp(parseFloat(getComputedStyle(lines[0]).fontSize) * 0.8, 18, 34);
    boxes = lines.map((line) => ({
      x: line.offsetLeft,
      y: line.offsetTop,
      w: line.offsetWidth,
      h: line.offsetHeight,
    }));
    fillHeights = fills.map((fill, k) => {
      const line = lines[k].getBoundingClientRect().height;
      const margin = (fill.getBoundingClientRect().height - line) / 2;
      return line + margin + parseFloat(getComputedStyle(lines[k]).fontSize) * 0.14;
    });

    const closing = texts[texts.length - 1];
    const stage = content.querySelector<HTMLElement>(".ps-how__stage");
    const middle = content.offsetTop + content.offsetHeight / 2 - vh * OPTICAL_LIFT;
    const highest = stage ? stage.offsetTop : closing.offsetTop;
    closingLift =
      clamp(middle - closing.offsetHeight / 2, highest, closing.offsetTop) - closing.offsetTop;

    if (wasPinned) {
      paint(shown.x, shown.caps);
      run();
      return;
    }
    reader = readerAt(position());
    shown = followerAt(reader.target);
    paint(shown.x, shown.caps);
  };

  const onResize = () => {
    if (!pinned) measure();
  };

  const onReduceChange = () => {
    if (!pinned) return;
    reader = readerAt(position());
    shown = followerAt(reader.target);
    paint(shown.x, shown.caps);
  };

  const onKey = (e: KeyboardEvent) => {
    if (!pinned || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const direction =
      e.key === "PageDown" || (e.key === " " && !e.shiftKey)
        ? 1
        : e.key === "PageUp" || (e.key === " " && e.shiftKey)
          ? -1
          : 0;
    if (direction === 0) return;

    const from = e.target instanceof Element ? e.target : null;
    if (
      from &&
      from.closest("input, textarea, select, [contenteditable]:not([contenteditable='false'])")
    ) {
      return;
    }
    if (
      e.key === " " &&
      from &&
      from.closest(
        "button, summary, [role='button'], [role='switch'], [role='checkbox'], [role='tab'], [role='menuitem']"
      )
    ) {
      return;
    }

    const top = track.getBoundingClientRect().top;
    const beat = travel / BEATS;
    const lead = vh * LEAD;

    let showing = beatOf(reader.target);
    if (
      showing === 0 &&
      direction === 1 &&
      texts[0].getBoundingClientRect().bottom > window.innerHeight + 0.5
    ) {
      showing = null;
    }

    const next = keyTarget(
      (-top + lead) / beat,
      direction,
      (window.innerHeight * 0.8) / beat,
      (travel + lead) / beat,
      showing
    );
    if (next === null) return;

    e.preventDefault();
    window.scrollTo({
      top: window.scrollY + top + offsetOf(next, vh, travel),
      behavior: reduce.matches ? "auto" : "smooth",
    });
  };

  measure();
  const sizes = new ResizeObserver(measure);
  sizes.observe(track);
  lines.forEach((line) => sizes.observe(line));
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("keydown", onKey);
  window.addEventListener("resize", onResize);
  reduce.addEventListener("change", onReduceChange);

  return () => {
    window.removeEventListener("resize", onResize);
    reduce.removeEventListener("change", onReduceChange);
    sizes.disconnect();
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("keydown", onKey);
    window.cancelAnimationFrame(raf);
  };
}
