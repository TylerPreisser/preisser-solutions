/**
 * Pure scroll choreography arithmetic for the How We Work section (CAP-009).
 *
 * Zero DOM, zero React, zero browser globals so the entire 5-phase motion
 * model can be verified exhaustively across thousands of positions and frame
 * rates directly in Node.
 *
 * `u` runs along the sticky scroll track:
 *   - ENTER_FROM (-0.56) .. ENTER_TO (-0.15): staggered 3-line arrival
 *   - ENTER_TO .. OFF_TO (-0.05): unlit rest ("three lines and nothing else")
 *   - 0..1, 1..2, 2..3: beats 1, 2, 3 (sliding light band + one active explanation)
 *   - EXIT_FROM (2.7) .. EXIT_TO (3.05): light fades out and all 3 lines lift away
 *   - 3..4: closing relationship sentence alone at the optical center
 */

export const LINES = 3;
export const CLOSING = LINES;
export const BEATS = LINES + 1;

export const LEAD = 0.18;
export const QUIET = 0.5;
export const IDLE_MS = 140;
export const IDLE_FRAMES = 5;

export const SPRING_MS = 55;
export const MAX_SPEED = 1 / 500;
export const RAMP_MS = 110;
export const CALM_MS = 70;
export const CALM_OUT_MS = 40;
export const SUBSTEP_MS = 4;
export const MAX_FRAME_MS = 250;

const TEXT_IN_FROM = 0.05;
const TEXT_IN_TO = 0.3;
const TEXT_OUT_FROM = 0.7;
const TEXT_OUT_TO = 0.95;
const LAMP_FROM = 0.72;
const LAMP_TO = 1.28;

export const ENTER_FROM = -0.56;
export const ENTER_STAGGER = 0.07;
export const ENTER_LEN = 0.27;
export const ENTER_TO = ENTER_FROM + (LINES - 1) * ENTER_STAGGER + ENTER_LEN;

export function rise(k: number, u: number) {
  const t = ease(0, 1, (u - ENTER_FROM - k * ENTER_STAGGER) / ENTER_LEN);
  return { opacity: t, y: 1 - t };
}

export const EXIT_FROM = LINES - 1 + TEXT_OUT_FROM;
export const EXIT_STAGGER = 0.04;
export const EXIT_LEN = 0.27;
export const EXIT_TO = EXIT_FROM + (LINES - 1) * EXIT_STAGGER + EXIT_LEN;
const GLOW_LEN = 0.27;

export function leave(k: number, u: number) {
  const t = ease(0, 1, (u - EXIT_FROM - k * EXIT_STAGGER) / EXIT_LEN);
  return { opacity: 1 - t, y: t };
}

export function plateau(k: number): [number, number] {
  if (k === 0) return [0.2, TEXT_OUT_FROM];
  if (k === CLOSING) return [CLOSING + TEXT_IN_TO, BEATS];
  return [k + TEXT_IN_TO, k + TEXT_OUT_FROM];
}

export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

export function ease(from: number, to: number, x: number) {
  const t = clamp((x - from) / (to - from), 0, 1);
  return t * t * (3 - 2 * t);
}

export type Frame = {
  lamp: number;
  lit: number[];
  fill: number[];
  ink: number;
  texts: Array<{ opacity: number; y: number }>;
  light: number;
  rise: Array<{ opacity: number; y: number }>;
  leave: Array<{ opacity: number; y: number }>;
};

function textBase(k: number, u: number) {
  if (k === CLOSING) return ease(EXIT_TO, CLOSING + TEXT_IN_TO, u);
  const arriving =
    k === 0 ? ease(OFF_TO, plateau(0)[0], u) : ease(k + TEXT_IN_FROM, k + TEXT_IN_TO, u);
  return arriving * (1 - ease(k + TEXT_OUT_FROM, k + TEXT_OUT_TO, u));
}

export function frame(u: number, caps: readonly number[] | null = null): Frame {
  const on = ease(OFF_TO, plateau(0)[0], u);
  const out = ease(EXIT_FROM, EXIT_FROM + GLOW_LEN, u);
  const last = ease(EXIT_TO, CLOSING + TEXT_IN_TO, u);

  let lamp = on - 1 + out;
  for (let k = 0; k < LINES - 1; k += 1) {
    lamp += ease(k + LAMP_FROM, k + LAMP_TO, u);
  }

  const fill: number[] = [];
  const lit: number[] = [];
  for (let k = 0; k < LINES; k += 1) {
    const offset = clamp(lamp - k, -1, 1);
    fill.push(offset);
    lit.push(1 - Math.abs(offset));
  }

  const ink = 1 - QUIET * on * (1 - last);
  const texts: Frame["texts"] = [];
  for (let k = 0; k < LINES; k += 1) {
    const arriving =
      k === 0 ? ease(OFF_TO, plateau(0)[0], u) : ease(k + TEXT_IN_FROM, k + TEXT_IN_TO, u);
    const leaving = ease(k + TEXT_OUT_FROM, k + TEXT_OUT_TO, u);
    texts.push({
      opacity: Math.min(arriving * (1 - leaving), caps ? caps[k] : 1),
      y: (1 - arriving) * 14 - leaving * 10,
    });
  }
  texts.push({ opacity: Math.min(last, caps ? caps[CLOSING] : 1), y: (1 - last) * 14 });

  const entrance: Frame["rise"] = [];
  const exit: Frame["leave"] = [];
  for (let k = 0; k < LINES; k += 1) {
    entrance.push(rise(k, u));
    exit.push(leave(k, u));
  }

  return { lamp, lit, fill, ink, texts, light: on * (1 - out), rise: entrance, leave: exit };
}

export const OFF_TO = -0.05;

export function rest(u: number, direction: -1 | 0 | 1 = 0) {
  if (u <= ENTER_FROM) return u;
  if (u < ENTER_TO) {
    if (direction === 1) return ENTER_TO;
    if (direction === -1) return ENTER_FROM;
    return u - ENTER_FROM <= ENTER_TO - u ? ENTER_FROM : ENTER_TO;
  }
  let lo = OFF_TO;
  if (u <= lo) return u;
  for (let k = 0; k <= CLOSING; k += 1) {
    const [from, to] = plateau(k);
    if (u < from) {
      if (direction === 1) return from;
      if (direction === -1) return lo;
      return u - lo <= from - u ? lo : from;
    }
    if (u <= to) return u;
    lo = to;
  }
  return lo;
}

export function beatOf(u: number, direction: -1 | 0 | 1 = 0): number | null {
  const r = rest(u, direction);
  if (r <= OFF_TO) return null;
  for (let k = 0; k <= CLOSING; k += 1) {
    if (r <= plateau(k)[1]) return k;
  }
  return CLOSING;
}

export function keyTarget(
  u: number,
  direction: 1 | -1,
  page: number,
  end: number,
  showing: number | null = beatOf(u)
): number | null {
  if (u > end) return direction === -1 && u - page < CLOSING + 0.5 ? CLOSING + 0.5 : null;
  if (showing === null) return direction === 1 && u + page > 0.5 ? 0.5 : null;
  const next = showing + direction;
  if (next < 0 || next > CLOSING) return null;
  return direction === 1 ? Math.min(next + 0.5, u + page) : Math.max(next + 0.5, u - page);
}

export const TURN = 0.04;

export type Reader = {
  position: number;
  movedAt: number;
  still: number;
  scrolling: boolean;
  direction: -1 | 0 | 1;
  turn: number;
  held: number | null;
  target: number;
};

export function readerAt(u: number): Reader {
  return {
    position: u,
    movedAt: 0,
    still: 0,
    scrolling: false,
    direction: 0,
    turn: u,
    held: null,
    target: rest(u),
  };
}

export function watch(reader: Reader, u: number, now: number, snap = false): Reader {
  const settle = () => {
    const r = rest(u, reader.direction);
    return reader.held !== null && (reader.held - r) * reader.direction > 0 ? reader.held : r;
  };
  if (u !== reader.position) {
    if (reader.direction === 0) reader.direction = u > reader.position ? 1 : -1;
    if ((u - reader.turn) * reader.direction >= 0) reader.turn = u;
    else if (Math.abs(u - reader.turn) > TURN) {
      reader.direction = reader.direction === 1 ? -1 : 1;
      reader.turn = u;
      reader.held = null;
    }
    reader.position = u;
    reader.movedAt = now;
    reader.still = 0;
    reader.scrolling = true;
    if (snap) {
      reader.held = settle();
      reader.target = reader.held;
    } else if (reader.held !== null && (reader.held - u) * reader.direction > 0) {
      reader.target = reader.held;
    } else {
      reader.held = null;
      reader.target = u;
    }
  } else if (reader.scrolling) {
    reader.still += 1;
    if (reader.still >= IDLE_FRAMES && now - reader.movedAt >= IDLE_MS) {
      reader.scrolling = false;
      reader.held = settle();
      reader.target = reader.held;
    }
  }
  return reader;
}

export function offsetOf(u: number, windowHeight: number, travel: number) {
  return u * (travel / BEATS) - windowHeight * LEAD;
}

export function positionOf(scrolled: number, windowHeight: number, travel: number) {
  return clamp((scrolled + windowHeight * LEAD) / (travel / BEATS), -1, BEATS);
}

export type Follower = {
  x: number;
  v: number;
  dir: -1 | 0 | 1;
  caps: number[];
  capV: number[];
  moving: boolean;
};

export function followerAt(u: number): Follower {
  return { x: u, v: 0, dir: 0, caps: [1, 1, 1, 1], capV: [0, 0, 0, 0], moving: false };
}

export function follow(state: Follower, target: number, dt: number): Follower {
  const total = Math.min(MAX_FRAME_MS, Math.max(0, dt));
  const steps = Math.max(1, Math.ceil(total / SUBSTEP_MS));
  const h = total / steps;
  const w = 1 / SPRING_MS;
  let settled = true;
  for (let i = 0; i < steps; i += 1) {
    const before = target - state.x;
    if (before !== 0) state.dir = before > 0 ? 1 : -1;
    let a = w * w * before - 2 * w * state.v;
    if (a * state.v >= 0) a = clamp(a, -MAX_SPEED / RAMP_MS, MAX_SPEED / RAMP_MS);
    state.v += a * h;
    state.v = clamp(state.v, -MAX_SPEED, MAX_SPEED);
    state.x += state.v * h;
    if (before * (target - state.x) <= 0) {
      state.x = target;
      state.v = 0;
    }
    if (
      i === steps - 1 &&
      Math.abs(target - state.x) < 0.0005 &&
      Math.abs(state.v) < 0.00001
    ) {
      state.x = target;
      state.v = 0;
    }
    settled = true;
    for (let k = 0; k <= CLOSING; k += 1) {
      const [from, to] = plateau(k);
      const wanted = state.dir === 0 || (state.dir > 0 ? target <= to : target >= from);
      let c = state.caps[k];
      if (wanted) {
        if (c < 1) {
          const wc = 1 / CALM_MS;
          state.capV[k] += (wc * wc * (1 - c) - 2 * wc * state.capV[k]) * h;
          c += state.capV[k] * h;
          if (c >= 0.998) {
            c = 1;
            state.capV[k] = 0;
          } else settled = false;
        }
      } else {
        if (state.capV[k] > 0) state.capV[k] = 0;
        const base = textBase(k, state.x);
        if (base < c) {
          c = base;
          state.capV[k] = 0;
        }
        if (c > 0 && c < base) {
          const wc = 1 / CALM_OUT_MS;
          state.capV[k] += (wc * wc * (0 - c) - 2 * wc * state.capV[k]) * h;
          c += state.capV[k] * h;
          if (c <= 0.002) {
            c = 0;
            state.capV[k] = 0;
          } else settled = false;
        } else state.capV[k] = 0;
      }
      state.caps[k] = clamp(c, 0, 1);
    }
  }
  state.moving = state.x !== target || !settled;
  return state;
}
