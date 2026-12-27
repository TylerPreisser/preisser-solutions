import { useEffect, useState } from "react";

const GOLD_MARK = "#C9A227";
const AMBER_EYES = "#A85800";

const STEM = "M24 32V9";
const AWN = {
  legL: "M24 28.5l-5-4.2",
  legR: "M24 28.5l5-4.2",
  midL: "M24 22.5l-4.6-3.9",
  midR: "M24 22.5l4.6-3.9",
  armL: "M24 16.5l-4-3.4",
  armR: "M24 16.5l4-3.4",
} as const;
const BOOK = "M7 33.5c5-2.2 12-2.2 17 1 5-3.2 12-3.2 17-1v6.8c-5-2.2-12-2.2-17 1-5-3.2-12-3.2-17-1z";
const BOOK_SPINE = "M24 34.5v6.8";

export type WheatAgentState = "idle" | "walk" | "read" | "scan" | "flag" | "stamp";

export interface WheatAgentProps {
  state: WheatAgentState;
  size?: number;
  className?: string;
  still?: boolean;
}

const FLAG_SETTLE_MS = 4600;

const POSES: Record<WheatAgentState, { legL: number; legR: number; midL: number; midR: number; armL: number; armR: number; headX: number; headY: number }> = {
  idle: { legL: 0, legR: 0, midL: 0, midR: 0, armL: 0, armR: 0, headX: 0, headY: 0 },
  walk: { legL: 14, legR: 8, midL: -4, midR: -8, armL: 10, armR: -2, headX: 0, headY: -0.4 },
  read: { legL: 2, legR: 8, midL: -6, midR: -6, armL: 14, armR: 4, headX: 1, headY: 0.8 },
  scan: { legL: 0, legR: 0, midL: 3, midR: -3, armL: 8, armR: -8, headX: 2.4, headY: 0 },
  flag: { legL: 6, legR: -6, midL: 22, midR: -22, armL: 30, armR: -30, headX: 1.5, headY: -0.6 },
  stamp: { legL: -12, legR: 12, midL: -10, midR: 10, armL: -6, armR: 6, headX: 0, headY: 0 },
};

/**
 * Pure React + CSS SVG WheatAgent mark (no external motion library).
 * Matches the shipped FarmBooks wheat-agent geometry and settles to its
 * still pose after one cycle, respecting prefers-reduced-motion.
 */
export function WheatAgent({ state, size = 96, className, still = false }: WheatAgentProps) {
  const [settled, setSettled] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setSettled(false);
    if (state !== "flag") return;
    const t = window.setTimeout(() => setSettled(true), FLAG_SETTLE_MS);
    return () => window.clearTimeout(t);
  }, [state]);

  const isStill = reduced || still || settled;
  const pose = POSES[state];
  const stalk = state === "flag" ? AMBER_EYES : GOLD_MARK;

  return (
    <svg
      data-agent-state={state}
      data-agent-motion={isStill ? "still" : "animated"}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className ? `fb-wheat ${className}` : "fb-wheat"}
      aria-hidden="true"
      focusable="false"
    >
      <g stroke={GOLD_MARK}>
        <path d={BOOK} strokeWidth="2.2" />
        <path d={BOOK_SPINE} strokeWidth="2.2" />
      </g>

      <g className="fb-wheat__body" stroke={stalk}>
        <path d={STEM} strokeWidth="2.4" />
        <path d={AWN.legL} strokeWidth="2.2" transform={`rotate(${pose.legL} 24 28.5)`} />
        <path d={AWN.legR} strokeWidth="2.2" transform={`rotate(${pose.legR} 24 28.5)`} />
        <path d={AWN.midL} strokeWidth="2.2" transform={`rotate(${pose.midL} 24 22.5)`} />
        <path d={AWN.midR} strokeWidth="2.2" transform={`rotate(${pose.midR} 24 22.5)`} />
        <path d={AWN.armL} strokeWidth="2.2" transform={`rotate(${pose.armL} 24 16.5)`} />
        <path d={AWN.armR} strokeWidth="2.2" transform={`rotate(${pose.armR} 24 16.5)`} />
        <circle
          cx={24 + pose.headX}
          cy={7.2 + pose.headY}
          r={2.1}
          fill={stalk}
          stroke="none"
          className="fb-wheat__head"
        />
      </g>
    </svg>
  );
}
