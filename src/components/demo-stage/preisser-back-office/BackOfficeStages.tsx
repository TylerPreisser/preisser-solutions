import "@/styles/demo-stage/back-office.css";
import { DemoStage } from "../DemoStage";
import { stages } from "@/data/demos/preisser-back-office";
import { BankStatement } from "./BankStatement";
import { MatchingRead } from "./MatchingRead";
import { HeldCards } from "./HeldCards";
import { ReviewScreen } from "./ReviewScreen";

/**
 * The Proof Stage entry for /case-studies/preisser-back-office (ADR-0016, ADR-0018).
 * Mounted only as a client:visible island on that route.
 */
export function BackOfficeStages() {
  const [depositMatcher] = stages;
  return (
    <DemoStage
      stage={depositMatcher}
      slots={{
        statement: <BankStatement />,
        matching: <MatchingRead />,
        held: <HeldCards />,
        review: <ReviewScreen />,
      }}
    />
  );
}
