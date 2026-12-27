import type { Beat } from "@/types/showcase";
import { AiAskBeat, aiMs } from "./AiAskBeat";
import { EngineBeat, engineMs } from "./EngineBeat";
import { ImpactBeat, impactMs } from "./ImpactBeat";
import { SceneBeat } from "./SceneBeat";
import { SCENE_MS } from "./scenes";
import { WebsiteBeat, websiteMs } from "./WebsiteBeat";
import type { BeatProps } from "./shared";

export type { Variant } from "./shared";

/** Dispatches any active Round-2 beat kind to its component. */
export function BeatView(p: BeatProps<Beat>) {
  const b = p.beat;
  switch (b.kind) {
    case "website":
      return <WebsiteBeat {...p} beat={b} />;
    case "ai-ask":
      return <AiAskBeat {...p} beat={b} />;
    case "scene":
      return <SceneBeat {...p} beat={b} />;
    case "impact":
      return <ImpactBeat {...p} beat={b} />;
    case "engine":
      return <EngineBeat {...p} beat={b} />;
  }
}

/** Nominal playback length of a beat in milliseconds. */
export function beatMs(b: Beat, phone: boolean): number {
  switch (b.kind) {
    case "website":
      return websiteMs(b, phone);
    case "ai-ask":
      return aiMs(b);
    case "scene":
      return SCENE_MS[b.scene];
    case "impact":
      return impactMs(b);
    case "engine":
      return engineMs();
  }
}
