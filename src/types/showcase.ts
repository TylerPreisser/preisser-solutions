/**
 * Frozen Showcase Props & Round-2 Beat/Scene Contract.
 * Zero internal imports so Phase 3B builders (@builder-home-core and @builder-showcase)
 * compile cleanly in parallel against one shared interface.
 */

export type ShowcaseClientId =
  | "duffer-golf"
  | "hg-oil"
  | "hays-academy"
  | "farmbooks"
  | "nwks-encounter";

export type ShowcaseSlug = ShowcaseClientId;

export type ShowcaseLayerMode = "hover" | "pinned";

export interface ShowcaseLayerProps {
  slug: ShowcaseClientId;
  /** The home work card element the desktop glass window grows out of. */
  anchor: HTMLElement;
  mode: ShowcaseLayerMode;
  /** Mounted ahead of hover intent completing: invisible and inert until opened. */
  armed?: boolean;
  /** Takes over from ShowcaseShell already on screen: mounts at rest, no entrance. */
  handoff?: boolean;
  onClose: () => void;
}

export interface ShowcaseShellProps {
  name: string;
  domain: string;
  /** Site ground colour under the picture area, per variant (website still edge). */
  ground?: { desk: string; phone: string };
  anchor: HTMLElement;
  onClose: () => void;
  /** Fired once the shell entrance completes so ShowcaseLayer may hand off cleanly. */
  onEntered: () => void;
}

export type SceneId = "hg-vendor" | "farmbooks-bills" | "duffer-cc" | "nwks-admin";

export type FluidSceneId = SceneId;

export interface FluidSceneProps {
  variant: "desk" | "phone";
  /** The beat tab is on screen: the story restarts when this turns true. */
  active: boolean;
  reduced: boolean;
  onCaption?: (line: string) => void;
  /** Fired when the visitor interacts with controls directly. */
  onHold?: () => void;
}

export type PortalMark =
  | { kind: "img"; src: string }
  | { kind: "golf-ball" }
  | { kind: "letters"; text: string };

export type PortalFont = "fraunces" | "figtree" | "bricolage" | "inter";

export interface PortalTheme {
  ground: string;
  groundDeep: string;
  card: string;
  ink: string;
  inkSoft: string;
  accent: string;
  accentText: string;
  chart1: string;
  chart2: string;
  display: PortalFont;
  body: PortalFont;
  mark: PortalMark;
}

interface BeatBase {
  tab: string;
  caption: string;
}

export type Rect = readonly [number, number, number, number];

export interface LoadingStill {
  src: string;
  width: number;
  height: number;
  edge?: string;
  captured?: string;
}

export interface SiteCapture {
  stops: readonly {
    y: number;
    holdMs: number;
    toEnd?: boolean;
    avoid?: readonly (readonly [number, number])[];
    keep?: readonly [number, number];
  }[];
  first: LoadingStill;
  firstAt?: readonly LoadingStill[];
}

export interface WebsiteLive {
  src: string;
  origins: readonly string[];
  frame: "handshake" | "load" | "off";
  revealMs?: number;
}

export interface WebsiteBeat extends BeatBase {
  kind: "website";
  live: WebsiteLive;
  desk: SiteCapture;
  phone: SiteCapture;
}

export type RailIcon =
  | "ads"
  | "social-ads"
  | "search"
  | "direct"
  | "maps"
  | "social"
  | "sites"
  | "flag"
  | "flags";

export interface AiStep {
  label: string;
  phase: 0 | 1 | 2 | 3 | 4;
  ms: number;
  chip?: string;
}

export interface AiAnswer {
  headline: string;
  figures: readonly { value: string; label: string }[];
  chart: {
    title: string;
    money: boolean;
    bars: readonly { label: string; value: number }[];
    ticks: readonly number[];
  };
  means: readonly string[];
  next: readonly string[];
  sources: readonly { label: string; detail?: string }[];
}

export interface AiSource {
  icon: "scan" | "visit" | "lead" | "order" | "ads" | "social-ads" | "search" | "enroll";
  label: string;
  short?: string;
  chip: string;
  step: number;
}

export interface AiAskBeat extends BeatBase {
  kind: "ai-ask";
  narration: string;
  question: string;
  steps: readonly AiStep[];
  sources?: readonly AiSource[];
  worked: readonly {
    kind: "Pulled" | "Calculated" | "Compared" | "Recalled" | "Concluded";
    lines: readonly { text: string; chip?: string }[];
  }[];
  answer: AiAnswer;
}

export interface SceneBeat extends BeatBase {
  kind: "scene";
  scene: SceneId;
  narration: string;
}

declare const sourced: unique symbol;

export interface ImpactFact {
  readonly [sourced]: true;
  readonly kind: "fact";
  readonly text: string;
}

export type ImpactCopy = string | ImpactFact;

export interface ImpactFigure {
  readonly [sourced]: true;
  readonly kind: "figure";
  readonly value: string;
  readonly label: string;
}

export interface EngineChannel {
  icon: RailIcon | "displays";
  label: string;
  delta?: { text: string; tone: "up" | "down" };
}

export interface EngineDial {
  label: string;
  from: string;
  to?: string;
  r0: number;
  r1?: number;
}

export interface EngineBeat extends BeatBase {
  kind: "engine";
  channels: readonly EngineChannel[];
  dials: readonly EngineDial[];
  pick: number;
  turns: readonly number[];
  learned: readonly { text: string; when: string; isNew?: boolean }[];
  result: { label: string; from: string; to: string };
  narration: string;
}

export interface VendorSceneData {
  vendor: string;
  cert: { src: string; thumb: string; alt: string; width: number; height: number };
  checks: readonly {
    id: "coverage" | "dates" | "limits" | "holder";
    label: string;
    value: string;
    short: string;
    region: Rect;
  }[];
  verdict: string;
  files: readonly { name: string; open?: boolean }[];
  filed: { title: string; detail: string };
}

export interface BillsSceneData {
  supplier: string;
  invoice: string;
  date: string;
  lines: readonly {
    text: string;
    plain: string;
    amount: number;
    category: string;
    split?: readonly { field: string; acres: number; amount: number }[];
  }[];
  total: number;
  summary: {
    kpis: readonly { label: string; value: string }[];
    categories: readonly { label: string; value: number }[];
    perAcre: readonly { field: string; acres: number; perAcre: number }[];
  };
}

export interface Still {
  id: string;
  desk: { src: string; width: number; height: number };
  phone: { src: string; width: number; height: number };
  alt: string;
}

export interface CursorTarget {
  x: number;
  y: number;
  click?: boolean;
}

export interface StillsWalkthroughData {
  stills: readonly Still[];
  cues: readonly {
    at: number;
    still: number;
    step: number;
    cursor?: CursorTarget;
    fadeMs?: number;
    overlay?: "feed-row" | "pin-drag";
  }[];
  steps: readonly string[];
  totalMs: number;
  manifest: readonly string[];
}

export interface DufferQrData {
  course: string;
  code: string;
  display: string;
}

export interface ImpactStat {
  now: ImpactFigure;
  before?: ImpactFigure;
  oldWay?: ImpactCopy;
  unit?: string;
}

export interface ImpactBeat extends BeatBase {
  kind: "impact";
  kicker: string;
  lead?: "qr-story";
  big: readonly ImpactStat[];
  rows: readonly ImpactStat[];
  text?: ImpactCopy;
  narration: string;
}

export type Beat = WebsiteBeat | AiAskBeat | SceneBeat | ImpactBeat | EngineBeat;
export type BeatKind = Beat["kind"];

export interface ShowcaseClient {
  slug: ShowcaseClientId;
  name: string;
  short: string;
  live: { url: string; label: string };
  theme: PortalTheme;
  beats: readonly Beat[];
}
