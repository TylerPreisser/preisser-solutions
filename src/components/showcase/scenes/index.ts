// The showcase scenes (ADR-0028 Round 2): all four are fluid scenes that lay
// themselves out for the window, carry their own controls, and render their
// resting frame first (no JS, reduced motion, the privacy probe).
import type { ComponentType } from "react";
import { HgVendorScene } from "./HgVendorScene";
import { FarmbooksBillsScene } from "./FarmbooksBillsScene";
import { stillsScene } from "./StillsWalkthrough";
import { DUFFER_CC } from "@/data/showcase/scenes/duffer-cc";
import { NWKS_ADMIN } from "@/data/showcase/scenes/nwks-admin";
import { VENDOR_TOTAL_MS } from "@/data/showcase/scenes/hg-vendor";
import { BILLS_TOTAL_MS } from "@/data/showcase/scenes/farmbooks-bills";

export interface FluidSceneProps {
  variant: "desk" | "phone";
  /** The beat's tab is on screen: the story restarts from the top each time this turns true. */
  active: boolean;
  reduced: boolean;
  onCaption?: (line: string) => void;
  /** The visitor took the controls: the window stops moving to the next tab. */
  onHold?: () => void;
}

export type SceneId = "hg-vendor" | "farmbooks-bills" | "duffer-cc" | "nwks-admin";

/** Scenes that lay themselves out for the window (no camera, no native size). */
export type FluidSceneId = SceneId;

export const FLUID_SCENES: Record<SceneId, ComponentType<FluidSceneProps>> = {
  "hg-vendor": HgVendorScene,
  "farmbooks-bills": FarmbooksBillsScene,
  "duffer-cc": stillsScene(DUFFER_CC, "duffer-cc"),
  "nwks-admin": stillsScene(NWKS_ADMIN, "nwks-admin"),
};

/** How long each scene plays once: its last beat plus the hold on the final frame. */
export const SCENE_MS: Record<SceneId, number> = {
  // Four steps (Arrives, Checks, Good to go, Filed), 13 s, then the window moves to Impact.
  "hg-vendor": VENDOR_TOTAL_MS,
  "farmbooks-bills": BILLS_TOTAL_MS,
  "duffer-cc": DUFFER_CC.totalMs,
  "nwks-admin": NWKS_ADMIN.totalMs,
};
