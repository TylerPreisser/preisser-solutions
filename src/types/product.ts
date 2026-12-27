export type ProductCategory =
  | "Marketing & Growth"
  | "Operations & Back-Office"
  | "Sales & Customer Service"
  | "Decision Intelligence"
  | "Custom Builds";

export type ProductStatus =
  | "production"
  | "proof-of-concept"
  | "deployable"
  | "service";

export interface ProductCapability {
  readonly title: string;
  readonly description: string;
}

export interface ProductIO {
  readonly label: string;
  readonly format?: string;
}

export interface ProductHowItWorksStep {
  readonly step: string;
  readonly description: string;
}

export interface ProductHeadlineMetric {
  readonly value: string;
  readonly label: string;
}

export interface ProductCTA {
  readonly heading: string;
  readonly subcopy: string;
  readonly buttonLabel: string;
  readonly buttonHref: string;
}

export interface ProductLinkedCaseStudy {
  readonly slug: string;
  readonly title: string;
  readonly oneLine?: string;
  readonly metric?: string;
}

export interface ProductSummary {
  readonly slug: string;
  readonly name: string;
  readonly tagline: string;
  readonly category: ProductCategory;
  readonly status: ProductStatus;
  readonly headlineMetric?: ProductHeadlineMetric;
}

export interface ProductRouteEntry {
  readonly slug: string;
  readonly path: string;
  readonly title: string;
  readonly description: string;
  readonly category: ProductCategory;
}

export interface ProductData {
  // Routing / SEO
  readonly slug: string;
  readonly metaTitle: string;
  readonly metaDescription: string;
  readonly datePublished?: string;
  readonly dateModified?: string;

  // Identity
  readonly name: string;
  readonly tagline: string;
  readonly category: ProductCategory;
  readonly status: ProductStatus;
  readonly industries: readonly string[];

  // Hero
  readonly h1: string;
  readonly subheadline: string;
  readonly oneLine: string;
  readonly headlineMetric?: ProductHeadlineMetric;

  // Body
  readonly whatItDoes: readonly string[];
  readonly capabilities: readonly ProductCapability[];
  readonly inputs: readonly ProductIO[];
  readonly outputs: readonly ProductIO[];
  readonly howItWorks: readonly ProductHowItWorksStep[];
  readonly useCases: readonly string[];

  // Provenance
  readonly techStack: readonly string[];
  readonly linkedCaseStudySlug?: string;
  readonly linkedCaseStudy?: ProductLinkedCaseStudy;

  // Closing
  readonly relatedSlugs: readonly string[];
  readonly cta: ProductCTA;
  readonly statusNote?: string;
}
