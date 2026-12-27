// Case Study data contract.
//
// Every case study page on /case-studies/[slug] reads a CaseStudyData object
// and renders it through src/components/case-study/CaseStudyPage.astro. The
// hub at /case-studies reads the same objects to build its grid.
//
// Privacy + voice rules:
// - No dollar amounts in any string, with ONE exception: invented amounts
//   from a stage fixture inside a labeled Proof Stage (`demo`, ADR-0016 §4).
//   Never in copy, metadata, JSON-LD, the hub card or the results row.
// - No em dashes, no emoji, no exclamation marks, no marketing cliches.
// - "Tyler" is not the subject of body copy: Preisser Solutions / we.
// - Anonymized clients: "an MGU within the Alliant Insurance ecosystem" and
//   "a Chicago-area bus transportation operator".

import type { DemoStage } from "./demo-stage";

export interface HeadlineResult {
  /** The big number, e.g. "60%+", "5x", "75%". Kept short. */
  value: string;
  /** One-line context for the number, e.g. "Reactivated in 6 weeks". */
  label: string;
}

export interface ExpandedResult {
  /** The big number (matches headline form). */
  value: string;
  /** Short label, sentence fragment. */
  label: string;
  /** Single sentence of additional context. */
  context: string;
}

export interface SpecSubsection {
  title: string;
  items: string[];
}

export interface CaseStudyFaq {
  question: string;
  answer: string;
}

export interface CaseStudyRelatedLink {
  label: string;
  href: string;
}

/**
 * The four questions a buyer actually asks of a case study card:
 * who was this, what was broken, what got built, what changed.
 * Rendered by CaseStudiesHub in exactly that order.
 */
export interface HubCardCopy {
  /** What was broken: the before-state, one plain sentence. */
  problem: string;
  /** What got built: one plain sentence. */
  built: string;
  /** What changed, in the business's terms. Never engineering trivia. */
  outcome: string;
}

export interface CaseStudySummary {
  slug: string;
  category: string;
  clientNameDisplay: string;
  industry: string;
  h1: string;
  oneLine: string;
  headlineResults: HeadlineResult[];
  hub?: HubCardCopy;
  /** True when the page carries a Proof Stage (ADR-0016). */
  demo?: boolean;
}

export interface CaseStudyRouteEntry {
  slug: string;
  path: string;
  title: string;
  metaTitle: string;
  description: string;
  category: string;
  datePublished?: string;
  dateModified?: string;
}

export interface CaseStudyData {
  // Routing / SEO
  slug: string;
  metaTitle: string;
  metaDescription: string;
  datePublished?: string;
  dateModified?: string;
  /** Optional dedicated Open Graph image path (e.g. Proof Stage routes). */
  ogImage?: string;

  // Identity
  category: string;
  clientName: string;
  clientNameDisplay: string;
  industry: string;

  // Hero
  h1: string;
  subheadline: string;
  oneLine: string;
  headlineResults: HeadlineResult[];

  // Hub card
  hub?: HubCardCopy;

  // Live product link (outbound, only where live & non-anonymized)
  liveLink?: {
    label: string;
    href: string;
  };

  // Body sections
  before: {
    heading: string;
    body: string[];
  };

  built: {
    heading: string;
    body: string[];
  };

  specifications: {
    heading: string;
    bullets: string[];
    subsections?: SpecSubsection[];
  };

  results: ExpandedResult[];

  techStack: string[];

  // Optional FAQ accordion & extra internal links (e.g. marcommand-engine)
  faq?: CaseStudyFaq[];
  relatedLinks?: CaseStudyRelatedLink[];

  // Closing
  relatedSlugs: string[];
  cta: {
    heading: string;
    subcopy: string;
    buttonLabel: string;
    buttonHref: string;
  };

  statusNote?: string;

  // Proof Stage (ADR-0016)
  demo?: readonly DemoStage[];
}
