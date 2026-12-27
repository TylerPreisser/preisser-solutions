import { forwardRef, type CSSProperties } from "react";

/** Sheet cells: 0 idle, 1-3 reach (arm out, then back), 4-7 walk. */
export type ElaraFrame = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;
export const ELARA_IDLE: ElaraFrame = 0;
export const ELARA_REACH: readonly ElaraFrame[] = [1, 2, 3];
export const ELARA_WALK: readonly ElaraFrame[] = [4, 5, 6, 7];

/**
 * The sheet is 8 cells of 192 x 232. Widths that land on whole source pixels
 * under `image-rendering: pixelated` are 96 (half), 72 (3/8), and 48 (quarter).
 */
export type ElaraWidth = 96 | 72 | 48;
export const elaraHeight = (w: ElaraWidth) => Math.round((w * 232) / 192);

export interface ElaraProps {
  /** Rendered cell width in CSS px. */
  width?: ElaraWidth;
  /** Which cell shows on the current tick. */
  frame?: ElaraFrame;
  /** 1 faces right (as drawn), -1 faces left. */
  flip?: 1 | -1;
  /** The card colour behind the sprite for its knockout halo. */
  halo?: string;
  /** Position via transform on a parent, or left/top here; origin is feet centre. */
  style?: CSSProperties;
  className?: string;
}

/**
 * Pixel robot sprite driven by the showcase beat timelines.
 * Styles live in src/styles/showcase/window.css (.sc-elara).
 */
export const Elara = forwardRef<HTMLDivElement, ElaraProps>(function Elara(
  { width = 96, frame = 0, flip = 1, halo, style, className },
  ref,
) {
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={className ? `sc-elara ${className}` : "sc-elara"}
      style={
        {
          "--el-w": `${width}px`,
          "--el-frame": frame,
          "--el-flip": flip,
          ...(halo ? { "--el-halo": halo } : { "--el-halo": "var(--card, #fff)" }),
          ...style,
        } as CSSProperties
      }
    />
  );
});
