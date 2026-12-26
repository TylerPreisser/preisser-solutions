"use client";

import type { SceneBeat as SceneBeatData } from "@/data/showcase/types";
import { FLUID_SCENES } from "@/components/showcase/scenes";
import { Chrome, themeStyle, type BeatProps } from "./shared";
import { fontVars } from "./fonts";

/**
 * A fluid product scene (src/components/showcase/scenes): HG Oil's vendor
 * insurance, FarmBooks's bills, Duffer's Command Center, and NWKS's Admin.
 * Not the MarCommand portal, so the chrome names the client, never "MarCommand".
 * Each scene lays itself out for the window, carries its own controls, and
 * reports its step captions through `onCaption`; using the controls tells the
 * window to stay on this tab (`onHold`).
 */
export function SceneBeat({ client, beat, variant, active, fill, reduced, quiet, onCaption, onHold }: BeatProps<SceneBeatData>) {
  const Scene = FLUID_SCENES[beat.scene];
  return (
    <figure
      className={`sc-frame sc-frame--portal sc-frame--${variant}${fill ? " sc-frame--fill" : ""}`}
      data-demo-stage={`${client.slug}-scene`}
      aria-hidden={quiet || undefined}
    >
      <Chrome label={variant === "desk" ? client.short : undefined} badge />
      <p className="ps-visually-hidden" data-demo-narration>
        {beat.narration}
      </p>
      <div className={`sc-frame__portal ${fontVars}`} style={{ ...themeStyle(client.theme), ...(fill ? null : { aspectRatio: "1.6 / 1" }) }}>
        <Scene variant={variant} active={active} reduced={reduced} onCaption={active ? onCaption : undefined} onHold={onHold} />
      </div>
    </figure>
  );
}
