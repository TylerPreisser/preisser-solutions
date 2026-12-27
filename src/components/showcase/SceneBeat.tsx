import type { SceneBeat as SceneBeatData } from "@/types/showcase";
import { FLUID_SCENES } from "./scenes";
import { Chrome, themeStyle, type BeatProps } from "./shared";

/**
 * Fluid product scene beat: HG Oil vendor insurance, FarmBooks bills,
 * Duffer Golf Command Center, and NWKS Encounter Admin.
 * Framed as a labelled Proof Stage with client chrome and narration.
 */
export function SceneBeat({
  client,
  beat,
  variant,
  active,
  fill,
  reduced,
  quiet,
  onCaption,
  onHold,
}: BeatProps<SceneBeatData>) {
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
      <div
        className="sc-frame__portal"
        style={{
          ...themeStyle(client.theme),
          ...(fill ? null : { aspectRatio: "1.6 / 1" }),
        }}
      >
        <Scene
          variant={variant}
          active={active}
          reduced={reduced}
          onCaption={active ? onCaption : undefined}
          onHold={onHold}
        />
      </div>
    </figure>
  );
}
