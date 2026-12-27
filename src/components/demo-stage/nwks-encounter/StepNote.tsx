import { stages } from "@/data/demos/nwks-encounter";

type TabId = "dashboard" | "attendees" | "org-sheet" | "cabins" | "email" | "lookout";

const beat = stages[0].beats[0];
function captionOf(tab: TabId, k: number): string {
  if (beat.kind !== "screen" || !beat.tabs) throw new Error("[nwks StepNote] the panel beat is not tabbed");
  const t = beat.tabs.find((x) => x.id === tab);
  const step = t?.steps[k - 1];
  if (!step) throw new Error(`[nwks StepNote] tab "${tab}" has no step ${k}`);
  return step.caption;
}

/**
 * FIX-10: StepNote never drops into muddy low-opacity ghost washout; nwks.css
 * keeps upcoming notes readable (>=7:1 AA), active notes crisp white-on-#0A5CAD
 * (6.59:1 AA), and reached/resting notes crisp dark-on-#E8F2FC (13.8:1 AA).
 */
export function StepNote({ tab, k }: { tab: TabId; k: number }) {
  return (
    <p className="nwks-note" data-stage-step={k} data-note={k}>
      <span className="nwks-note-n">{k}</span>
      <span>{captionOf(tab, k)}</span>
    </p>
  );
}
