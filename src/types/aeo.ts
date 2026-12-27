/**
 * Typed contracts for the AEO (Answer Engine Optimization) page corpus.
 * Pure TypeScript interfaces with zero runtime or module dependencies.
 */

export interface FAQItem {
  readonly question: string;
  readonly answer: string;
}

export interface AeoSubsection {
  readonly heading: string;
  readonly body: readonly string[];
  readonly bullets?: readonly string[];
}

export interface AeoSection {
  /** Optional anchor id so another page can link straight to this section (e.g. /security#network). */
  readonly id?: string;
  /** H2 heading */
  readonly heading: string;
  /** Optional eyebrow tag above heading */
  readonly eyebrow?: string;
  /** Paragraph(s) of body copy. Each item renders as a <p>. */
  readonly body: readonly string[];
  /** Optional bullet list rendered after body */
  readonly bullets?: readonly string[];
  /** Optional sub-sections (rendered as H3s) */
  readonly subsections?: readonly AeoSubsection[];
}

export interface ComparisonRow {
  readonly dimension: string;
  readonly preisser: string;
  readonly competitor: string;
}

export interface ComparisonTable {
  readonly competitorName: string;
  readonly headerNote?: string;
  readonly rows: readonly ComparisonRow[];
}

export interface PricingTier {
  readonly name: string;
  readonly priceRange?: string;
  readonly tagline: string;
  readonly deliverables: readonly string[];
  readonly useCase: string;
  readonly cta: { readonly label: string; readonly href: string };
}

export interface AeoReview {
  readonly reviewBody: string;
  readonly ratingValue: number;
  readonly authorName: string;
  readonly authorType: "Organization" | "Person";
  readonly itemReviewedName?: string;
}

export interface AeoHowToStep {
  readonly name: string;
  readonly text: string;
}

export interface AeoHowTo {
  readonly name: string;
  readonly description: string;
  readonly steps: readonly AeoHowToStep[];
}

export interface AeoHeadshot {
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
}

export interface AeoLink {
  readonly label: string;
  readonly href: string;
}

export type AeoSchemaType =
  | "WebPage"
  | "Service"
  | "Article"
  | "BlogPosting"
  | "FAQPage"
  | "Organization"
  | "Person"
  | "ProfessionalService"
  | "AboutPage";

export type AeoTier =
  | "brand_defense"
  | "service_detail"
  | "industry"
  | "location"
  | "comparison"
  | "aeo_seo"
  | "trust_faq"
  | "blog";

export interface AeoPageData {
  /** URL slug without leading slash */
  readonly slug: string;
  /** Raw page title (formatPageTitle appends " | Preisser Solutions" once) */
  readonly metaTitle: string;
  /** Meta description (80-170 chars) */
  readonly metaDescription: string;
  /** Hero eyebrow label */
  readonly eyebrow: string;
  /** Main H1 page heading */
  readonly h1: string;
  /** Sub-headline under H1 */
  readonly subheadline: string;
  /** Answer-first summary paragraph engineered for human scanners and AI extraction */
  readonly answerParagraph: string;
  /** Structured body sections (H2 blocks) */
  readonly sections: readonly AeoSection[];
  /** Optional side-by-side comparison table */
  readonly comparisonTable?: ComparisonTable;
  /** Optional override for the comparison section H2 heading (defaults to "{comparisonUsLabel} vs {competitorName}") */
  readonly comparisonHeading?: string;
  /** Optional override for column 2 header in comparisonTable (defaults to "Preisser Solutions") */
  readonly comparisonUsLabel?: string;
  /** Structured FAQ list (also emitted as FAQPage JSON-LD) */
  readonly faq: readonly FAQItem[];
  /** Primary Schema.org entity type */
  readonly schemaType: AeoSchemaType;
  /** Named entities referenced on the page */
  readonly namedEntities?: readonly string[];
  /** Related internal links rendered before the CTA */
  readonly relatedLinks?: readonly AeoLink[];
  /** ISO-8601 first-published date */
  readonly datePublished?: string;
  /** ISO-8601 last-modified date */
  readonly dateModified?: string;
  /** Optional Schema.org Review block */
  readonly review?: AeoReview;
  /** Optional Schema.org HowTo block for step-based checklists and guides */
  readonly howTo?: AeoHowTo;
  /** Final CTA heading */
  readonly ctaHeadline: string;
  /** Final CTA supporting paragraph */
  readonly ctaSubcopy: string;
  /** Optional 3-column tier card grid */
  readonly tiers?: readonly PricingTier[];
  /** Optional override for the bottom CTA button */
  readonly primaryCta?: AeoLink;
  /** Organizational tier label */
  readonly tier: AeoTier;
  /** Optional headshot displayed beside the hero copy */
  readonly headshot?: AeoHeadshot;
}

export interface BlogManifestEntry {
  readonly slug: string;
  readonly title: string;
  readonly excerpt: string;
  readonly datePublished: string;
  readonly category: string;
}

export interface BlogArticleMeta {
  readonly slug: string;
  readonly path: string;
  readonly title: string;
  readonly description: string;
  readonly excerpt: string;
  readonly publishedAt: string;
  readonly updatedAt: string;
  readonly category: string;
  readonly author: string;
}

export type AeoRouteFamily =
  | "standalone"
  | "services"
  | "blog"
  | "compare"
  | "industries"
  | "insights"
  | "use-cases";

export type AeoOgType = "website" | "article" | "profile";

export interface AeoRouteEntry {
  /** Served path starting with "/", e.g. "/security" or "/services/after-hours-call-triage" */
  readonly path: string;
  /** Dynamic [slug] param for its family route ("" for "/blog" hub) */
  readonly routeSlug: string;
  /** Route family identifier */
  readonly family: AeoRouteFamily;
  /** Canonical path starting with "/". Differs from `path` on cross-canonical alias routes (CAP-020). */
  readonly canonicalPath: string;
  /** Optional distinct page title for cross-canonical alias routes */
  readonly titleOverride?: string;
  /** Open Graph type for the route */
  readonly ogType: AeoOgType;
  /** Optional Open Graph image override */
  readonly ogImage?: string;
  /** Full page content payload */
  readonly data: AeoPageData;
}

export interface AeoSectionGroup {
  readonly key: "standalone" | "services" | "blog" | "compare" | "industries" | "insights" | "useCases";
  readonly label: string;
  readonly entries: readonly AeoRouteEntry[];
}
