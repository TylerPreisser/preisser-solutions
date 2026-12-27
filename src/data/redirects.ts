/**
 * Single source of truth for all 171 permanent redirects (169 static + 2 wildcard)
 * and the 10 legacy-host path mappings used by 1-hop host consolidation.
 *
 * Consumed by:
 * - worker/redirects.ts (runtime O(1) lookup + wildcard matching)
 * - build artifact generators (dist/_redirects, sitemap exclusion)
 */

export interface StaticRedirect {
  readonly from: string;
  readonly to: string;
  readonly includeTrailingSlash?: boolean;
}

export interface WildcardRedirect {
  readonly prefix: string;
  readonly toPrefix: string;
}

export const LEGACY_PATH_REDIRECTS: Readonly<Record<string, string>> = {
  "/index.html": "/",
  "/home": "/",
  "/contact.html": "/contact",
  "/services.html": "/services",
  "/about.html": "/about",
  "/why-automation.html": "/why-automation",
  "/roi-calculator.html": "/roi-calculator",
  "/pricing.html": "/pricing",
  "/process.html": "/process",
  "/faq.html": "/faq",
};

export const STATIC_REDIRECTS: readonly StaticRedirect[] = [
  // Unshipped work pulled from site
  { from: "/case-studies/c3-studio", to: "/case-studies" },

  // Agents -> Products rename (2026-05-21)
  { from: "/agents", to: "/products", includeTrailingSlash: true },
  { from: "/agents/customer-reactivation-agent", to: "/products/customer-reactivation-agent" },
  { from: "/agents/social-marketing-agent", to: "/products/social-marketing-agent" },
  { from: "/agents/marcommand-engine", to: "/products/marcommand-engine" },
  { from: "/agents/inventory-operations-agent", to: "/products/intelligent-inventory-monitoring" },
  { from: "/agents/invoice-processing-agent", to: "/products/invoice-processing-agent" },
  { from: "/agents/after-hours-call-triage", to: "/products/business-triage-agent" },
  { from: "/agents/submission-processing-agent", to: "/products/industry-specific-agent" },
  { from: "/agents/email-digest-agent", to: "/products/ai-digital-receptionist" },
  { from: "/agents/agentic-coding-specialists", to: "/products/agentic-coding-specialists" },
  { from: "/agents/local-ai-deployment-agent", to: "/products/local-ai-deployment-agent" },
  { from: "/agents/fitness-wellness-agent", to: "/products" },
  { from: "/agents/gifting-recommendation-agent", to: "/products" },
  { from: "/products/fitness-wellness-agent", to: "/products" },
  { from: "/products/gifting-recommendation-agent", to: "/products" },
  { from: "/agents/document-analysis-agent", to: "/products" },
  { from: "/agents/lead-pipeline-agent", to: "/products/business-triage-agent" },
  { from: "/agents/bol-rate-confirmation-agent", to: "/products" },
  { from: "/agents/query-dominance-agent-system", to: "/products" },
  { from: "/agents/alpha-matrix", to: "/products" },
  { from: "/agents/trend-behavioral-analysis-agent", to: "/products" },
  { from: "/agents/robin-hiring-screener", to: "/case-studies/hiring-pipeline-robin" },

  // GSC Wave 3 location cuts (6 pairs)
  { from: "/locations/russell-kansas-web-design", to: "/locations/hays-kansas", includeTrailingSlash: true },
  { from: "/locations/smith-center-kansas-web-design", to: "/locations/western-kansas-web-design", includeTrailingSlash: true },
  { from: "/locations/scott-city-kansas-web-design", to: "/locations/garden-city-kansas", includeTrailingSlash: true },
  { from: "/locations/north-platte-nebraska-web-design", to: "/locations/hays-kansas", includeTrailingSlash: true },
  { from: "/locations/burlington-colorado-web-design", to: "/locations/goodland-kansas-web-design", includeTrailingSlash: true },
  { from: "/locations/concordia-kansas-web-design", to: "/locations/salina-kansas", includeTrailingSlash: true },

  // GSC Wave 3 compare cuts (4 pairs)
  { from: "/compare/lost-highway-media", to: "/case-studies", includeTrailingSlash: true },
  { from: "/compare/imagemakers", to: "/compare/vs-marketing-agency", includeTrailingSlash: true },
  { from: "/compare/toucan-design", to: "/compare/vs-marketing-agency", includeTrailingSlash: true },
  { from: "/compare/conceptualized-design", to: "/compare/vs-marketing-agency", includeTrailingSlash: true },

  // GSC Wave 3 use-case cut (1 pair)
  { from: "/use-cases/ai-customer-reactivation-campaigns", to: "/products/customer-reactivation-agent", includeTrailingSlash: true },

  // Privacy anonymization case-study redirects (5 pairs)
  { from: "/case-studies/astrus-insurance", to: "/case-studies/alliant-mgu-insurance", includeTrailingSlash: true },
  { from: "/case-studies/sunrise-transportation", to: "/case-studies/chicago-bus-operator", includeTrailingSlash: true },
  { from: "/case-studies/cassidy-hvac", to: "/case-studies/cassidy-hvac-reactivation", includeTrailingSlash: true },
  { from: "/case-studies/customer-reactivation", to: "/case-studies/cassidy-hvac-reactivation", includeTrailingSlash: true },
  { from: "/case-studies/hg-oil-holdings", to: "/case-studies/hg-oil-inventory-system", includeTrailingSlash: true },

  // Phase 4.5 service consolidation (3 pairs)
  { from: "/services/custom-crm", to: "/services/crm-systems", includeTrailingSlash: true },
  { from: "/dashboards-and-analytics", to: "/services/dashboards-and-analytics", includeTrailingSlash: true },
  { from: "/custom-websites", to: "/services/custom-websites", includeTrailingSlash: true },

  // Legacy .html URLs and /home (10 entries)
  { from: "/contact.html", to: "/contact" },
  { from: "/services.html", to: "/services" },
  { from: "/about.html", to: "/about" },
  { from: "/why-automation.html", to: "/why-automation" },
  { from: "/roi-calculator.html", to: "/roi-calculator" },
  { from: "/index.html", to: "/" },
  { from: "/pricing.html", to: "/pricing" },
  { from: "/process.html", to: "/process" },
  { from: "/faq.html", to: "/faq" },
  { from: "/home", to: "/" },

  // Bare hub redirects (2 pairs)
  { from: "/industries", to: "/services", includeTrailingSlash: true },
  { from: "/use-cases", to: "/services", includeTrailingSlash: true },

  // Brand-defense rename
  { from: "/preisser-technology", to: "/preisser-solutions" },

  // Wave 2 use-case deletions (4 pairs)
  { from: "/use-cases/ai-chatbot-small-business", to: "/services/ai-automation", includeTrailingSlash: true },
  { from: "/use-cases/automate-invoice-processing-small-business", to: "/use-cases/ai-invoice-processing-small-business", includeTrailingSlash: true },
  { from: "/use-cases/lead-tracking-website-google-ads", to: "/services/local-seo", includeTrailingSlash: true },
  { from: "/use-cases/quickbooks-servicetitan-dashboard", to: "/services/dashboards-and-analytics", includeTrailingSlash: true },

  // Wave 2 industry deletions (14 pairs)
  { from: "/industries/agriculture", to: "/services", includeTrailingSlash: true },
  { from: "/industries/auto-service", to: "/services", includeTrailingSlash: true },
  { from: "/industries/construction", to: "/services", includeTrailingSlash: true },
  { from: "/industries/dental", to: "/services", includeTrailingSlash: true },
  { from: "/industries/electrical", to: "/services", includeTrailingSlash: true },
  { from: "/industries/garage-door", to: "/services", includeTrailingSlash: true },
  { from: "/industries/healthcare", to: "/services", includeTrailingSlash: true },
  { from: "/industries/landscaping", to: "/services", includeTrailingSlash: true },
  { from: "/industries/pest-control", to: "/services", includeTrailingSlash: true },
  { from: "/industries/plumbing", to: "/services", includeTrailingSlash: true },
  { from: "/industries/real-estate", to: "/services", includeTrailingSlash: true },
  { from: "/industries/restaurants", to: "/services", includeTrailingSlash: true },
  { from: "/industries/roofing", to: "/services", includeTrailingSlash: true },
  { from: "/industries/veterinary", to: "/services", includeTrailingSlash: true },

  // SEO Wave A duplicate compare consolidation (3 pairs)
  { from: "/compare/wix-vs-custom-website-small-business", to: "/compare/wix-vs-custom", includeTrailingSlash: true },
  { from: "/compare/zapier-vs-custom-automation", to: "/compare/zapier-vs-custom-automation-small-business", includeTrailingSlash: true },
  { from: "/compare/wordpress-vs-custom", to: "/compare/wordpress-vs-custom-coded-website", includeTrailingSlash: true },

  // SEO Wave A Tier-3 small-city location consolidation (25 pairs)
  { from: "/locations/atchison-kansas", to: "/locations/topeka-kansas", includeTrailingSlash: true },
  { from: "/locations/beloit-kansas", to: "/locations/salina-kansas", includeTrailingSlash: true },
  { from: "/locations/coffeyville-kansas", to: "/locations/wichita-kansas", includeTrailingSlash: true },
  { from: "/locations/colby-kansas", to: "/locations/garden-city-kansas", includeTrailingSlash: true },
  { from: "/locations/concordia-kansas", to: "/locations/salina-kansas", includeTrailingSlash: true },
  { from: "/locations/emporia-kansas", to: "/locations/topeka-kansas", includeTrailingSlash: true },
  { from: "/locations/goodland-kansas", to: "/locations/garden-city-kansas", includeTrailingSlash: true },
  { from: "/locations/hill-city-kansas", to: "/locations/hays-kansas", includeTrailingSlash: true },
  { from: "/locations/hutchinson-kansas", to: "/locations/wichita-kansas", includeTrailingSlash: true },
  { from: "/locations/junction-city-kansas", to: "/locations/manhattan-kansas", includeTrailingSlash: true },
  { from: "/locations/lawrence-kansas", to: "/locations/topeka-kansas", includeTrailingSlash: true },
  { from: "/locations/liberal-kansas", to: "/locations/garden-city-kansas", includeTrailingSlash: true },
  { from: "/locations/mcpherson-kansas", to: "/locations/salina-kansas", includeTrailingSlash: true },
  { from: "/locations/newton-kansas", to: "/locations/wichita-kansas", includeTrailingSlash: true },
  { from: "/locations/norton-kansas", to: "/locations/hays-kansas", includeTrailingSlash: true },
  { from: "/locations/olathe-kansas", to: "/locations/topeka-kansas", includeTrailingSlash: true },
  { from: "/locations/ottawa-kansas", to: "/locations/topeka-kansas", includeTrailingSlash: true },
  { from: "/locations/overland-park-kansas", to: "/locations/topeka-kansas", includeTrailingSlash: true },
  { from: "/locations/parsons-kansas", to: "/locations/wichita-kansas", includeTrailingSlash: true },
  { from: "/locations/phillipsburg-kansas", to: "/locations/hays-kansas", includeTrailingSlash: true },
  { from: "/locations/pittsburg-kansas", to: "/locations/wichita-kansas", includeTrailingSlash: true },
  { from: "/locations/plainville-kansas", to: "/locations/hays-kansas", includeTrailingSlash: true },
  { from: "/locations/pratt-kansas", to: "/locations/wichita-kansas", includeTrailingSlash: true },
  { from: "/locations/russell-kansas", to: "/locations/hays-kansas", includeTrailingSlash: true },
  { from: "/locations/smith-center-kansas", to: "/locations/hays-kansas", includeTrailingSlash: true },
];

export const WILDCARD_REDIRECTS: readonly WildcardRedirect[] = [
  { prefix: "/agents/", toPrefix: "/products/" },
  { prefix: "/preisser-technology/", toPrefix: "/preisser-solutions/" },
];

export interface ExpandedRedirectRule {
  readonly from: string;
  readonly to: string;
}

/**
 * Expands STATIC_REDIRECTS into exact flat rules (169 entries matching public/_redirects).
 */
export function expandStaticRedirects(): ExpandedRedirectRule[] {
  const out: ExpandedRedirectRule[] = [];
  for (const rule of STATIC_REDIRECTS) {
    out.push({ from: rule.from, to: rule.to });
    if (rule.includeTrailingSlash) {
      out.push({ from: `${rule.from}/`, to: rule.to });
    }
  }
  return out;
}

/** O(1) lookup map of all 169 static redirect sources to canonical targets. */
export const STATIC_REDIRECT_MAP: ReadonlyMap<string, string> = new Map(
  expandStaticRedirects().map((rule) => [rule.from, rule.to])
);
