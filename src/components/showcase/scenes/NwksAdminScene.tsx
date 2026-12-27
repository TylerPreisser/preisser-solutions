import type { FluidSceneProps } from "@/types/showcase";
import { NWKS_ADMIN } from "@/data/showcase/scenes/nwks-admin";
import { StillsWalkthrough } from "./StillsWalkthrough";

const loadNwksGeometry = () =>
  import("@/data/showcase/scenes/nwks-admin-boxes").then((m) => m.NWKS_ADMIN_GEOMETRY);

export function NwksAdminScene(props: FluidSceneProps) {
  return <StillsWalkthrough {...props} data={NWKS_ADMIN} scene="nwks-admin" loadGeometry={loadNwksGeometry} />;
}

export default NwksAdminScene;
