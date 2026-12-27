import type {
  ProductCategory,
  ProductData,
  ProductRouteEntry,
  ProductSummary,
} from "@/types/product";

export {
  CATEGORY_TO_SLUG,
  PRODUCT_CATEGORIES,
  PRODUCT_CATEGORY_META,
  type ProductCategoryMeta,
} from "./constants";

// Marketing & Growth
import { product as customerReactivationAgent } from "./customer-reactivation-agent";
import { product as socialMarketingAgent } from "./social-marketing-agent";
import { product as customerResearchAgent } from "./customer-research-agent";
import { product as outboundSalesAgent } from "./outbound-sales-agent";
import { product as marcommandEngine } from "./marcommand-engine";

// Operations & Back-Office
import { product as invoiceProcessingAgent } from "./invoice-processing-agent";
import { product as intelligentInventoryMonitoring } from "./intelligent-inventory-monitoring";
import { product as aiBookkeeper } from "./ai-bookkeeper";
import { product as complianceAgent } from "./compliance-agent";

// Sales & Customer Service
import { product as businessTriageAgent } from "./business-triage-agent";
import { product as industrySpecificAgent } from "./industry-specific-agent";
import { product as aiDigitalReceptionist } from "./ai-digital-receptionist";

// Decision Intelligence
import { product as businessForecastAgent } from "./business-forecast-agent";

// Custom Builds
import { product as customAgentDevelopment } from "./custom-agent-development";
import { product as localAiDeploymentAgent } from "./local-ai-deployment-agent";
import { product as agenticCodingSpecialists } from "./agentic-coding-specialists";

/**
 * All 16 products in display order across the 5 catalog categories:
 *   1. Marketing & Growth
 *   2. Operations & Back-Office
 *   3. Sales & Customer Service
 *   4. Decision Intelligence
 *   5. Custom Builds
 */
export const products: readonly ProductData[] = [
  // 1. Marketing & Growth
  customerReactivationAgent,
  socialMarketingAgent,
  customerResearchAgent,
  outboundSalesAgent,
  marcommandEngine,

  // 2. Operations & Back-Office
  invoiceProcessingAgent,
  intelligentInventoryMonitoring,
  aiBookkeeper,
  complianceAgent,

  // 3. Sales & Customer Service
  businessTriageAgent,
  industrySpecificAgent,
  aiDigitalReceptionist,

  // 4. Decision Intelligence
  businessForecastAgent,

  // 5. Custom Builds
  customAgentDevelopment,
  localAiDeploymentAgent,
  agenticCodingSpecialists,
];

export const productBySlug: Readonly<Record<string, ProductData>> = Object.fromEntries(
  products.map((p) => [p.slug, p])
);

export function getProduct(slug: string): ProductData | undefined {
  return productBySlug[slug];
}

export function productsByCategory(category: ProductCategory): ProductData[] {
  return products.filter((p) => p.category === category);
}

export function toSummary(p: ProductData): ProductSummary {
  return {
    slug: p.slug,
    name: p.name,
    tagline: p.tagline,
    category: p.category,
    status: p.status,
    ...(p.headlineMetric ? { headlineMetric: p.headlineMetric } : {}),
  };
}

export const productSummaries: readonly ProductSummary[] = products.map(toSummary);

export const PRODUCTS_HUB_DESCRIPTION =
  "Production-grade AI products built from real client engagements: packaged capabilities you can deploy.";

/**
 * Route entries for all 16 product detail pages, consumed by /site-map
 * and build-time artifact generators alongside the /products hub.
 */
export const productEntries: readonly ProductRouteEntry[] = products.map((p) => ({
  slug: p.slug,
  path: `/products/${p.slug}`,
  title: p.name,
  description: p.metaDescription,
  category: p.category,
}));
