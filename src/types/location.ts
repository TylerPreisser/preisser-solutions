/**
 * Location page data contract.
 *
 * Every /locations/[slug] page reads a LocationPageData object and renders
 * through src/components/location/LocationPage.astro. The hub at /locations
 * reads the same catalog to build its regional directory, and /site-map plus
 * build artifact generators read locationEntries from src/data/locations/index.ts.
 */

export type LocationServiceIcon =
  | "dashboard"
  | "automation"
  | "website"
  | "ai-agent"
  | "integration"
  | "seo"
  | "document";

export interface LocationServiceCard {
  readonly icon: LocationServiceIcon;
  readonly title: string;
  readonly bullets: readonly string[];
  readonly href?: string;
}

export interface LocationNearbyArea {
  readonly name: string;
  readonly href?: string;
  readonly distanceLabel?: string;
}

export interface LocationProcessStep {
  readonly title: string;
  readonly description: string;
}

export interface LocationCaseStudyCard {
  readonly slug: string;
  readonly clientDisplay: string;
  readonly headlineNumber: string;
  readonly oneLine: string;
  readonly category: string;
}

export interface LocationFaqItem {
  readonly question: string;
  readonly answer: string;
}

export interface LocationSummary {
  readonly slug: string;
  readonly city: string;
  readonly state: string;
  readonly region: string;
  readonly title: string;
  readonly eyebrow: string;
  readonly subheadline: string;
}

export interface LocationRegion {
  readonly name: string;
  readonly blurb: string;
  readonly slugs: readonly string[];
}

export interface LocationRouteEntry {
  readonly slug: string;
  readonly path: string;
  readonly title: string;
  readonly description: string;
  readonly region: string;
}

export interface LocationPageData {
  readonly slug: string;
  readonly city: string;
  readonly state: string;
  readonly region?: string;
  readonly coordinates?: { readonly lat: number; readonly lng: number };

  readonly metaTitle: string;
  readonly metaDescription: string;

  readonly datePublished?: string;
  readonly dateModified?: string;

  readonly hero: {
    readonly eyebrow: string;
    readonly h1: string;
    readonly subheadline: string;
    readonly answerParagraph: string;
  };

  readonly nearbyAreas: readonly LocationNearbyArea[];
  readonly serviceCards: readonly LocationServiceCard[];
  readonly process: readonly LocationProcessStep[];
  readonly caseStudies?: readonly LocationCaseStudyCard[];
  readonly whyLocal?: readonly string[];
  readonly industriesServed?: readonly string[];
  readonly faq: readonly LocationFaqItem[];

  readonly cta: {
    readonly headline: string;
    readonly subcopy: string;
    readonly primaryButton: { readonly label: string; readonly href: string };
    readonly secondaryLink?: { readonly label: string; readonly href: string };
  };

  readonly relatedLocations?: readonly string[];
}
