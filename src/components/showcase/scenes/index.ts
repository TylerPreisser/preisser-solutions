import type { ComponentType } from "react";
import type { FluidSceneProps, SceneId } from "@/types/showcase";
import { HgVendorScene } from "./HgVendorScene";
import { FarmbooksBillsScene } from "./FarmbooksBillsScene";
import { DufferCcScene } from "./DufferCcScene";
import { NwksAdminScene } from "./NwksAdminScene";
import { DUFFER_CC } from "@/data/showcase/scenes/duffer-cc";
import { NWKS_ADMIN } from "@/data/showcase/scenes/nwks-admin";
import { VENDOR_TOTAL_MS } from "@/data/showcase/scenes/hg-vendor";
import { BILLS_TOTAL_MS } from "@/data/showcase/scenes/farmbooks-bills";

export type { FluidSceneProps, SceneId };

export const FLUID_SCENES: Record<SceneId, ComponentType<FluidSceneProps>> = {
  "hg-vendor": HgVendorScene,
  "farmbooks-bills": FarmbooksBillsScene,
  "duffer-cc": DufferCcScene,
  "nwks-admin": NwksAdminScene,
};

export const SCENE_MS: Record<SceneId, number> = {
  "hg-vendor": VENDOR_TOTAL_MS,
  "farmbooks-bills": BILLS_TOTAL_MS,
  "duffer-cc": DUFFER_CC.totalMs,
  "nwks-admin": NWKS_ADMIN.totalMs,
};
