import type {
  CaseStudyData,
  CaseStudyRouteEntry,
  CaseStudySummary,
} from "@/types/case-study";

// 0. Flagship platforms
import { caseStudy as farmbooks } from "./farmbooks";

// 1. Named client engagements
import { caseStudy as nwksEncounter } from "./nwks-encounter";
import { caseStudy as cassidyReactivation } from "./cassidy-hvac-reactivation";
import { caseStudy as cassidyMarketing } from "./cassidy-hvac-marketing-engine";
import { caseStudy as hgOilInventory } from "./hg-oil-inventory-system";
import { caseStudy as hgOilInvoice } from "./hg-oil-ai-invoice-processing";
import { caseStudy as alliantMgu } from "./alliant-mgu-insurance";
import { caseStudy as chicagoBus } from "./chicago-bus-operator";
import { caseStudy as ironAndOak } from "./iron-and-oak-podcast";
import { caseStudy as wifeSupply } from "./wife-supply-co";

// 2. Internal AI platforms
import { caseStudy as marcommand } from "./marcommand";
import { caseStudy as marcommandEngine } from "./marcommand-engine";
import { caseStudy as agenticCoding } from "./agentic-coding-specialists";
import { caseStudy as alphaMatrix } from "./alpha-matrix";
import { caseStudy as queryDominance } from "./query-dominance";

// 3. Internal operational tools
import { caseStudy as emailDigest } from "./ai-email-digest";
import { caseStudy as hiringRobin } from "./hiring-pipeline-robin";
import { caseStudy as contactFormPipeline } from "./contact-form-crm-pipeline";

// 4. Pure capability offerings
import { caseStudy as afterHoursTriage } from "./after-hours-call-triage";
import { caseStudy as invoiceProcessingPlatform } from "./ai-invoice-processing-platform";
import { caseStudy as documentAnalysis } from "./ai-document-analysis";
import { caseStudy as localAiModels } from "./custom-local-ai-models";
import { caseStudy as trendAnalysis } from "./ai-trend-behavioral-analysis";

// 5. Proof of concept
import { caseStudy as fitnessAgent } from "./ai-fitness-wellness-agent";

// 6. Website builds
import { caseStudy as preisserSolutionsSite } from "./preisser-solutions-site";
import { caseStudy as tylerPreisserSite } from "./tyler-preisser-site";

// 7. Own business (ADR-0018)
import { caseStudy as preisserBackOffice } from "./preisser-back-office";

/**
 * Every published case study: all 27 /case-studies/<slug> routes.
 *
 * This is the full registry, NOT the hub grid. The curated hub grid is
 * `hubSlugs` below. Entries left off the hub remain live, indexed routes and
 * back internal lookups across product pages, related cards, /site-map, and
 * build-time sitemap/RSS/llms artifact generation.
 */
export const caseStudies: CaseStudyData[] = [
  // 0. Flagship platforms
  farmbooks,

  // 1. Named client engagements
  nwksEncounter,
  cassidyReactivation,
  cassidyMarketing,
  hgOilInventory,
  hgOilInvoice,
  alliantMgu,
  chicagoBus,
  ironAndOak,
  wifeSupply,

  // 2. Internal AI platforms
  marcommand,
  marcommandEngine,
  agenticCoding,
  alphaMatrix,
  queryDominance,

  // 3. Internal operational tools
  emailDigest,
  hiringRobin,
  contactFormPipeline,

  // 4. Pure capability offerings
  afterHoursTriage,
  invoiceProcessingPlatform,
  documentAnalysis,
  localAiModels,
  trendAnalysis,

  // 5. Proof of concept
  fitnessAgent,

  // 6. Website builds
  preisserSolutionsSite,
  tylerPreisserSite,

  // 7. Own business (ADR-0018)
  preisserBackOffice,
];

export const caseStudyBySlug: Record<string, CaseStudyData> = Object.fromEntries(
  caseStudies.map((cs) => [cs.slug, cs]),
);

export function getCaseStudy(slug: string): CaseStudyData | undefined {
  return caseStudyBySlug[slug];
}

/**
 * What appears on the /case-studies hub grid, and nothing else (DEC-034).
 * Order = display order. `preisser-back-office` sits third so the two HG Oil
 * engagements stay non-adjacent.
 */
export const hubSlugs: string[] = [
  "farmbooks",
  "nwks-encounter",
  "preisser-back-office",
  "hg-oil-inventory-system",
  "alliant-mgu-insurance",
  "chicago-bus-operator",
  "hg-oil-ai-invoice-processing",
  "cassidy-hvac-reactivation",
  "iron-and-oak-podcast",
  "wife-supply-co",
];

export const hubCaseStudies: CaseStudyData[] = hubSlugs
  .map((slug) => caseStudyBySlug[slug])
  .filter((cs): cs is CaseStudyData => Boolean(cs));

export function toSummary(cs: CaseStudyData): CaseStudySummary {
  return {
    slug: cs.slug,
    category: cs.category,
    clientNameDisplay: cs.clientNameDisplay,
    industry: cs.industry,
    h1: cs.h1,
    oneLine: cs.oneLine,
    headlineResults: cs.headlineResults,
    hub: cs.hub,
    demo: Boolean(cs.demo && cs.demo.length > 0),
  };
}

/** Summaries for the hub grid (the curated 10-card roster). */
export const caseStudySummaries: CaseStudySummary[] = hubCaseStudies.map(toSummary);

/** Every published case study summary (all 27 routes). */
export const allCaseStudySummaries: CaseStudySummary[] = caseStudies.map(toSummary);

/** Canonical hub entry for /site-map and artifact generators. */
export const CASE_STUDIES_HUB_ENTRY: CaseStudyRouteEntry = {
  slug: "",
  path: "/case-studies",
  title: "Case Studies",
  metaTitle: "Case Studies",
  description:
    "Named-client outcomes from Preisser Solutions: HVAC reactivation, oil and gas operations, insurance AI, transportation dashboards, media brands, and AI commerce.",
  category: "Case Studies",
};

/**
 * Route entries for all 27 /case-studies/<slug> pages, aggregated alongside
 * CASE_STUDIES_HUB_ENTRY (/case-studies) for Wave 4B's /site-map and
 * generate-artifacts.mjs (28 routes total).
 */
export const caseStudyEntries: CaseStudyRouteEntry[] = caseStudies.map((cs) => ({
  slug: cs.slug,
  path: `/case-studies/${cs.slug}`,
  title: cs.h1,
  metaTitle: cs.metaTitle,
  description: cs.metaDescription,
  category: cs.category,
  datePublished: cs.datePublished,
  dateModified: cs.dateModified,
}));
