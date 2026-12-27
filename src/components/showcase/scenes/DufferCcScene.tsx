import type { FluidSceneProps } from "@/types/showcase";
import { DUFFER_CC } from "@/data/showcase/scenes/duffer-cc";
import { StillsWalkthrough } from "./StillsWalkthrough";

const loadDufferGeometry = () =>
  import("@/data/showcase/scenes/duffer-cc-boxes").then((m) => m.DUFFER_CC_GEOMETRY);

export function DufferCcScene(props: FluidSceneProps) {
  return <StillsWalkthrough {...props} data={DUFFER_CC} scene="duffer-cc" loadGeometry={loadDufferGeometry} />;
}

export default DufferCcScene;
