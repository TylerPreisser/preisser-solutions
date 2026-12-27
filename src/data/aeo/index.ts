import { siteConfig } from "@/data/site-config";
import { blogManifest } from "@/data/aeo/blog/manifest";
import type { AeoRouteEntry, AeoSectionGroup, BlogArticleMeta } from "@/types/aeo";

import { pageData as aiAgentsData } from "@/data/aeo/ai-agents";
import { pageData as blogAeoVsGeoVsSeoData } from "@/data/aeo/blog/aeo-vs-geo-vs-seo";
import { pageData as blogAiAutomationCostKansasData } from "@/data/aeo/blog/ai-automation-cost-kansas";
import { pageData as blogAiVsTraditionalWorkflowAutomationData } from "@/data/aeo/blog/ai-vs-traditional-workflow-automation";
import { pageData as blogAiWithoutReplacingStaffKansasData } from "@/data/aeo/blog/ai-without-replacing-staff-kansas";
import { pageData as blogBestAutomationsContractorsData } from "@/data/aeo/blog/best-automations-contractors";
import { pageData as blogBestAutomationsInsuranceData } from "@/data/aeo/blog/best-automations-insurance";
import { pageData as blogBestAutomationsTruckingData } from "@/data/aeo/blog/best-automations-trucking";
import { pageData as blogCustomCrmVsHubspotVsSalesforceData } from "@/data/aeo/blog/custom-crm-vs-hubspot-vs-salesforce";
import { pageData as blogGbpOptimizationGuideData } from "@/data/aeo/blog/gbp-optimization-guide";
import { pageData as blogHubData } from "@/data/aeo/blog/hub";
import { pageData as blogLocalSeoChecklistKansasData } from "@/data/aeo/blog/local-seo-checklist-kansas";
import { pageData as blogMissedCallRoiCalculatorData } from "@/data/aeo/blog/missed-call-roi-calculator";
import { pageData as blogReactivateOldLeadsData } from "@/data/aeo/blog/reactivate-old-leads";
import { pageData as blogTrackMarketingRoiData } from "@/data/aeo/blog/track-marketing-roi";
import { pageData as blogWebsiteForAiSearchData } from "@/data/aeo/blog/website-for-ai-search";
import { pageData as blogWebsiteRedesignChecklistData } from "@/data/aeo/blog/website-redesign-checklist";
import { pageData as blogWhatIsAiAutomationForSmallBusinessesData } from "@/data/aeo/blog/what-is-ai-automation-for-small-businesses";
import { pageData as blogWhatIsAiSearchOptimizationData } from "@/data/aeo/blog/what-is-ai-search-optimization";
import { pageData as blogWhatIsAnAiNativeWebsiteData } from "@/data/aeo/blog/what-is-an-ai-native-website";
import { pageData as blogWhatIsLlmsTxtData } from "@/data/aeo/blog/what-is-llms-txt";
import { pageData as blogWhenToBuildCustomDashboardData } from "@/data/aeo/blog/when-to-build-custom-dashboard";
import { pageData as blogWhySmallBusinessSitesDontConvertData } from "@/data/aeo/blog/why-small-business-sites-dont-convert";
import { pageData as businessAutomationData } from "@/data/aeo/business-automation";
import { pageData as compareAdamsBrownData } from "@/data/aeo/compare/adams-brown";
import { pageData as compareAiSearchOptimizationVsTraditionalSeoData } from "@/data/aeo/compare/ai-search-optimization-vs-traditional-seo";
import { pageData as compareAkeratosData } from "@/data/aeo/compare/akeratos";
import { pageData as compareBestWebDesignCompanyHaysKansasData } from "@/data/aeo/compare/best-web-design-company-hays-kansas";
import { pageData as compareBubbleVsCustomCodedData } from "@/data/aeo/compare/bubble-vs-custom-coded";
import { pageData as compareCsgMediaData } from "@/data/aeo/compare/csg-media";
import { pageData as compareFlutterflowVsCustomCodedData } from "@/data/aeo/compare/flutterflow-vs-custom-coded";
import { pageData as compareHubspotVsCustomCrmData } from "@/data/aeo/compare/hubspot-vs-custom-crm";
import { pageData as compareKcWebDesignerData } from "@/data/aeo/compare/kc-web-designer";
import { pageData as compareLocalSeoVsPaidAdsData } from "@/data/aeo/compare/local-seo-vs-paid-ads";
import { pageData as compareMakeComVsCustomAutomationData } from "@/data/aeo/compare/make-com-vs-custom-automation";
import { pageData as comparePlutoSitesData } from "@/data/aeo/compare/pluto-sites";
import { pageData as compareSalesforceVsCustomCrmData } from "@/data/aeo/compare/salesforce-vs-custom-crm";
import { pageData as compareShopifyVsCustomEcommerceData } from "@/data/aeo/compare/shopify-vs-custom-ecommerce";
import { pageData as compareSquarespaceVsCustomData } from "@/data/aeo/compare/squarespace-vs-custom";
import { pageData as compareVsKcAiProData } from "@/data/aeo/compare/vs-kc-ai-pro";
import { pageData as compareVsLithiumMarketingData } from "@/data/aeo/compare/vs-lithium-marketing";
import { pageData as compareVsMarketingAgencyData } from "@/data/aeo/compare/vs-marketing-agency";
import { pageData as compareVsOpinosisData } from "@/data/aeo/compare/vs-opinosis";
import { pageData as compareVsVirtualAssistantData } from "@/data/aeo/compare/vs-virtual-assistant";
import { pageData as compareWebflowVsCustomCodedData } from "@/data/aeo/compare/webflow-vs-custom-coded";
import { pageData as compareWixVsCustomData } from "@/data/aeo/compare/wix-vs-custom";
import { pageData as compareWordpressVsCustomCodedWebsiteData } from "@/data/aeo/compare/wordpress-vs-custom-coded-website";
import { pageData as compareZapierVsCustomAutomationSmallBusinessData } from "@/data/aeo/compare/zapier-vs-custom-automation-small-business";
import { pageData as faqData } from "@/data/aeo/faq";
import { pageData as industriesHvacData } from "@/data/aeo/industries/hvac";
import { pageData as industriesHvacAiReceptionistData } from "@/data/aeo/industries/hvac-ai-receptionist";
import { pageData as industriesHvacLocalSeoKansasData } from "@/data/aeo/industries/hvac-local-seo-kansas";
import { pageData as industriesInsuranceFinancialData } from "@/data/aeo/industries/insurance-financial";
import { pageData as industriesManufacturingData } from "@/data/aeo/industries/manufacturing";
import { pageData as industriesOilGasData } from "@/data/aeo/industries/oil-gas";
import { pageData as industriesRetailData } from "@/data/aeo/industries/retail";
import { pageData as industriesTruckingLogisticsData } from "@/data/aeo/industries/trucking-logistics";
import { pageData as insightsBusinessWebsiteNotGettingTrafficData } from "@/data/aeo/insights/business-website-not-getting-traffic";
import { pageData as insightsGetMoreLocalCustomersFromGoogleData } from "@/data/aeo/insights/get-more-local-customers-from-google";
import { pageData as insightsGoogleBusinessProfileNotGettingCallsData } from "@/data/aeo/insights/google-business-profile-not-getting-calls";
import { pageData as insightsLlmsTxtSmallBusinessWebsiteData } from "@/data/aeo/insights/llms-txt-small-business-website";
import { pageData as insightsSmallBusinessWebsiteNotGeneratingLeadsData } from "@/data/aeo/insights/small-business-website-not-generating-leads";
import { pageData as insightsWebsiteLoadsSlowOnMobileData } from "@/data/aeo/insights/website-loads-slow-on-mobile";
import { pageData as insightsWebsiteNotShowingUpOnGoogleData } from "@/data/aeo/insights/website-not-showing-up-on-google";
import { pageData as integrationsData } from "@/data/aeo/integrations";
import { pageData as preisserSolutionsData } from "@/data/aeo/preisser-solutions";
import { pageData as premiumWebDevelopmentKansasData } from "@/data/aeo/premium-web-development-kansas";
import { pageData as pressData } from "@/data/aeo/press";
import { pageData as pricingData } from "@/data/aeo/pricing";
import { pageData as privacyData } from "@/data/aeo/privacy";
import { pageData as processData } from "@/data/aeo/process";
import { pageData as resourcesData } from "@/data/aeo/resources";
import { pageData as securityData } from "@/data/aeo/security";
import { pageData as servicesAiAutomationData } from "@/data/aeo/services/ai-automation";
import { pageData as servicesAiAutomationHaysKsData } from "@/data/aeo/services/ai-automation-hays-ks";
import { pageData as servicesAiConsultingHaysKsData } from "@/data/aeo/services/ai-consulting-hays-ks";
import { pageData as servicesAiCustomerServiceData } from "@/data/aeo/services/ai-customer-service";
import { pageData as servicesAiInvoicingData } from "@/data/aeo/services/ai-invoicing";
import { pageData as servicesAiSearchOptimizationData } from "@/data/aeo/services/ai-search-optimization";
import { pageData as servicesApiIntegrationData } from "@/data/aeo/services/api-integration";
import { pageData as servicesBusinessAutomationHaysKsData } from "@/data/aeo/services/business-automation-hays-ks";
import { pageData as servicesClientPortalData } from "@/data/aeo/services/client-portal";
import { pageData as servicesConversionOptimizationData } from "@/data/aeo/services/conversion-optimization";
import { pageData as servicesCrmSystemsData } from "@/data/aeo/services/crm-systems";
import { pageData as servicesCustomAiAgentsHaysKsData } from "@/data/aeo/services/custom-ai-agents-hays-ks";
import { pageData as servicesCustomCrmSmallBusinessKansasData } from "@/data/aeo/services/custom-crm-small-business-kansas";
import { pageData as servicesCustomWebsitesData } from "@/data/aeo/services/custom-websites";
import { pageData as servicesCustomerReactivationData } from "@/data/aeo/services/customer-reactivation";
import { pageData as servicesDashboardsAndAnalyticsData } from "@/data/aeo/services/dashboards-and-analytics";
import { pageData as servicesDigitalMarketingHaysKsData } from "@/data/aeo/services/digital-marketing-hays-ks";
import { pageData as servicesGoogleAdsLocalSeoServiceBusinessData } from "@/data/aeo/services/google-ads-local-seo-service-business";
import { pageData as servicesLocalSeoData } from "@/data/aeo/services/local-seo";
import { pageData as servicesLocalSeoHaysKsData } from "@/data/aeo/services/local-seo-hays-ks";
import { pageData as servicesPaidAdsData } from "@/data/aeo/services/paid-ads";
import { pageData as servicesSeoHaysKsData } from "@/data/aeo/services/seo-hays-ks";
import { pageData as servicesWebsiteMigrationData } from "@/data/aeo/services/website-migration";
import { pageData as servicesWebsiteRedesignData } from "@/data/aeo/services/website-redesign";
import { pageData as termsData } from "@/data/aeo/terms";
import { pageData as tylerPreisserData } from "@/data/aeo/tyler-preisser";
import { pageData as useCasesAfterHoursAiReceptionistSmallBusinessData } from "@/data/aeo/use-cases/after-hours-ai-receptionist-small-business";
import { pageData as useCasesAiInvoiceProcessingSmallBusinessData } from "@/data/aeo/use-cases/ai-invoice-processing-small-business";
import { pageData as useCasesAutomateCustomerFollowUpData } from "@/data/aeo/use-cases/automate-customer-follow-up";
import { pageData as useCasesAutomateDataEntrySmallBusinessData } from "@/data/aeo/use-cases/automate-data-entry-small-business";
import { pageData as webApplicationsData } from "@/data/aeo/web-applications";

export const standaloneAeoEntries: readonly AeoRouteEntry[] = [
  {
    path: "/ai-agents",
    routeSlug: "ai-agents",
    family: "standalone",
    canonicalPath: "/ai-agents",
    ogType: "website",
    data: aiAgentsData,
  },
  {
    path: "/business-automation",
    routeSlug: "business-automation",
    family: "standalone",
    canonicalPath: "/business-automation",
    ogType: "website",
    data: businessAutomationData,
  },
  {
    path: "/faq",
    routeSlug: "faq",
    family: "standalone",
    canonicalPath: "/faq",
    ogType: "website",
    data: faqData,
  },
  {
    path: "/integrations",
    routeSlug: "integrations",
    family: "standalone",
    canonicalPath: "/integrations",
    ogType: "website",
    data: integrationsData,
  },
  {
    path: "/preisser-solutions",
    routeSlug: "preisser-solutions",
    family: "standalone",
    canonicalPath: "/preisser-solutions",
    ogType: "website",
    data: preisserSolutionsData,
  },
  {
    path: "/premium-web-development-kansas",
    routeSlug: "premium-web-development-kansas",
    family: "standalone",
    canonicalPath: "/premium-web-development-kansas",
    ogType: "website",
    data: premiumWebDevelopmentKansasData,
  },
  {
    path: "/press",
    routeSlug: "press",
    family: "standalone",
    canonicalPath: "/press",
    ogType: "website",
    data: pressData,
  },
  {
    path: "/pricing",
    routeSlug: "pricing",
    family: "standalone",
    canonicalPath: "/pricing",
    ogType: "website",
    data: pricingData,
  },
  {
    path: "/privacy",
    routeSlug: "privacy",
    family: "standalone",
    canonicalPath: "/privacy",
    ogType: "website",
    data: privacyData,
  },
  {
    path: "/process",
    routeSlug: "process",
    family: "standalone",
    canonicalPath: "/process",
    ogType: "website",
    data: processData,
  },
  {
    path: "/resources",
    routeSlug: "resources",
    family: "standalone",
    canonicalPath: "/resources",
    ogType: "website",
    data: resourcesData,
  },
  {
    path: "/security",
    routeSlug: "security",
    family: "standalone",
    canonicalPath: "/security",
    ogType: "website",
    data: securityData,
  },
  {
    path: "/terms",
    routeSlug: "terms",
    family: "standalone",
    canonicalPath: "/terms",
    ogType: "website",
    data: termsData,
  },
  {
    path: "/tyler-preisser",
    routeSlug: "tyler-preisser",
    family: "standalone",
    canonicalPath: "/tyler-preisser",
    ogType: "profile",
    ogImage: "/images/tyler-preisser-headshot.jpg",
    data: tylerPreisserData,
  },
  {
    path: "/web-applications",
    routeSlug: "web-applications",
    family: "standalone",
    canonicalPath: "/web-applications",
    ogType: "website",
    data: webApplicationsData,
  },
];

export const serviceAeoEntries: readonly AeoRouteEntry[] = [
  {
    path: "/services/after-hours-call-triage",
    routeSlug: "after-hours-call-triage",
    family: "services",
    canonicalPath: "/services/ai-customer-service",
    titleOverride: "After-Hours AI Call Answering",
    ogType: "website",
    data: servicesAiCustomerServiceData,
  },
  {
    path: "/services/ai-automation",
    routeSlug: "ai-automation",
    family: "services",
    canonicalPath: "/services/ai-automation",
    ogType: "website",
    data: servicesAiAutomationData,
  },
  {
    path: "/services/ai-automation-hays-ks",
    routeSlug: "ai-automation-hays-ks",
    family: "services",
    canonicalPath: "/services/ai-automation-hays-ks",
    ogType: "website",
    data: servicesAiAutomationHaysKsData,
  },
  {
    path: "/services/ai-consulting-hays-ks",
    routeSlug: "ai-consulting-hays-ks",
    family: "services",
    canonicalPath: "/services/ai-consulting-hays-ks",
    ogType: "website",
    data: servicesAiConsultingHaysKsData,
  },
  {
    path: "/services/ai-customer-service",
    routeSlug: "ai-customer-service",
    family: "services",
    canonicalPath: "/services/ai-customer-service",
    ogType: "website",
    data: servicesAiCustomerServiceData,
  },
  {
    path: "/services/ai-invoicing",
    routeSlug: "ai-invoicing",
    family: "services",
    canonicalPath: "/services/ai-invoicing",
    ogType: "website",
    data: servicesAiInvoicingData,
  },
  {
    path: "/services/ai-search-optimization",
    routeSlug: "ai-search-optimization",
    family: "services",
    canonicalPath: "/services/ai-search-optimization",
    ogType: "website",
    data: servicesAiSearchOptimizationData,
  },
  {
    path: "/services/api-integration",
    routeSlug: "api-integration",
    family: "services",
    canonicalPath: "/services/api-integration",
    ogType: "website",
    data: servicesApiIntegrationData,
  },
  {
    path: "/services/business-automation-hays-ks",
    routeSlug: "business-automation-hays-ks",
    family: "services",
    canonicalPath: "/services/business-automation-hays-ks",
    ogType: "website",
    data: servicesBusinessAutomationHaysKsData,
  },
  {
    path: "/services/client-portal",
    routeSlug: "client-portal",
    family: "services",
    canonicalPath: "/services/client-portal",
    ogType: "website",
    data: servicesClientPortalData,
  },
  {
    path: "/services/conversion-optimization",
    routeSlug: "conversion-optimization",
    family: "services",
    canonicalPath: "/services/conversion-optimization",
    ogType: "website",
    data: servicesConversionOptimizationData,
  },
  {
    path: "/services/crm-systems",
    routeSlug: "crm-systems",
    family: "services",
    canonicalPath: "/services/crm-systems",
    ogType: "website",
    data: servicesCrmSystemsData,
  },
  {
    path: "/services/custom-ai-agents-hays-ks",
    routeSlug: "custom-ai-agents-hays-ks",
    family: "services",
    canonicalPath: "/services/custom-ai-agents-hays-ks",
    ogType: "website",
    data: servicesCustomAiAgentsHaysKsData,
  },
  {
    path: "/services/custom-crm-small-business-kansas",
    routeSlug: "custom-crm-small-business-kansas",
    family: "services",
    canonicalPath: "/services/custom-crm-small-business-kansas",
    ogType: "website",
    data: servicesCustomCrmSmallBusinessKansasData,
  },
  {
    path: "/services/custom-websites",
    routeSlug: "custom-websites",
    family: "services",
    canonicalPath: "/services/custom-websites",
    ogType: "website",
    data: servicesCustomWebsitesData,
  },
  {
    path: "/services/customer-reactivation",
    routeSlug: "customer-reactivation",
    family: "services",
    canonicalPath: "/services/customer-reactivation",
    ogType: "website",
    data: servicesCustomerReactivationData,
  },
  {
    path: "/services/dashboards-and-analytics",
    routeSlug: "dashboards-and-analytics",
    family: "services",
    canonicalPath: "/services/dashboards-and-analytics",
    ogType: "website",
    data: servicesDashboardsAndAnalyticsData,
  },
  {
    path: "/services/digital-marketing-hays-ks",
    routeSlug: "digital-marketing-hays-ks",
    family: "services",
    canonicalPath: "/services/digital-marketing-hays-ks",
    ogType: "website",
    data: servicesDigitalMarketingHaysKsData,
  },
  {
    path: "/services/google-ads-local-seo-service-business",
    routeSlug: "google-ads-local-seo-service-business",
    family: "services",
    canonicalPath: "/services/google-ads-local-seo-service-business",
    ogType: "website",
    data: servicesGoogleAdsLocalSeoServiceBusinessData,
  },
  {
    path: "/services/local-seo",
    routeSlug: "local-seo",
    family: "services",
    canonicalPath: "/services/local-seo",
    ogType: "website",
    data: servicesLocalSeoData,
  },
  {
    path: "/services/local-seo-hays-ks",
    routeSlug: "local-seo-hays-ks",
    family: "services",
    canonicalPath: "/services/local-seo-hays-ks",
    ogType: "website",
    data: servicesLocalSeoHaysKsData,
  },
  {
    path: "/services/paid-ads",
    routeSlug: "paid-ads",
    family: "services",
    canonicalPath: "/services/paid-ads",
    ogType: "website",
    data: servicesPaidAdsData,
  },
  {
    path: "/services/seo-hays-ks",
    routeSlug: "seo-hays-ks",
    family: "services",
    canonicalPath: "/services/seo-hays-ks",
    ogType: "website",
    data: servicesSeoHaysKsData,
  },
  {
    path: "/services/website-migration",
    routeSlug: "website-migration",
    family: "services",
    canonicalPath: "/services/website-migration",
    ogType: "website",
    data: servicesWebsiteMigrationData,
  },
  {
    path: "/services/website-redesign",
    routeSlug: "website-redesign",
    family: "services",
    canonicalPath: "/services/website-redesign",
    ogType: "website",
    data: servicesWebsiteRedesignData,
  },
];

export const blogIndexEntry: AeoRouteEntry = {
  path: "/blog",
  routeSlug: "",
  family: "blog",
  canonicalPath: "/blog",
  ogType: "website",
  data: blogHubData,
};

export const blogArticleEntries: readonly AeoRouteEntry[] = [
  {
    path: "/blog/aeo-vs-geo-vs-seo",
    routeSlug: "aeo-vs-geo-vs-seo",
    family: "blog",
    canonicalPath: "/blog/aeo-vs-geo-vs-seo",
    ogType: "article",
    data: blogAeoVsGeoVsSeoData,
  },
  {
    path: "/blog/ai-automation-cost-kansas",
    routeSlug: "ai-automation-cost-kansas",
    family: "blog",
    canonicalPath: "/blog/ai-automation-cost-kansas",
    ogType: "article",
    data: blogAiAutomationCostKansasData,
  },
  {
    path: "/blog/ai-vs-traditional-workflow-automation",
    routeSlug: "ai-vs-traditional-workflow-automation",
    family: "blog",
    canonicalPath: "/blog/ai-vs-traditional-workflow-automation",
    ogType: "article",
    data: blogAiVsTraditionalWorkflowAutomationData,
  },
  {
    path: "/blog/ai-without-replacing-staff-kansas",
    routeSlug: "ai-without-replacing-staff-kansas",
    family: "blog",
    canonicalPath: "/blog/ai-without-replacing-staff-kansas",
    ogType: "article",
    data: blogAiWithoutReplacingStaffKansasData,
  },
  {
    path: "/blog/best-automations-contractors",
    routeSlug: "best-automations-contractors",
    family: "blog",
    canonicalPath: "/blog/best-automations-contractors",
    ogType: "article",
    data: blogBestAutomationsContractorsData,
  },
  {
    path: "/blog/best-automations-insurance",
    routeSlug: "best-automations-insurance",
    family: "blog",
    canonicalPath: "/blog/best-automations-insurance",
    ogType: "article",
    data: blogBestAutomationsInsuranceData,
  },
  {
    path: "/blog/best-automations-trucking",
    routeSlug: "best-automations-trucking",
    family: "blog",
    canonicalPath: "/blog/best-automations-trucking",
    ogType: "article",
    data: blogBestAutomationsTruckingData,
  },
  {
    path: "/blog/custom-crm-vs-hubspot-vs-salesforce",
    routeSlug: "custom-crm-vs-hubspot-vs-salesforce",
    family: "blog",
    canonicalPath: "/blog/custom-crm-vs-hubspot-vs-salesforce",
    ogType: "article",
    data: blogCustomCrmVsHubspotVsSalesforceData,
  },
  {
    path: "/blog/gbp-optimization-guide",
    routeSlug: "gbp-optimization-guide",
    family: "blog",
    canonicalPath: "/blog/gbp-optimization-guide",
    ogType: "article",
    data: blogGbpOptimizationGuideData,
  },
  {
    path: "/blog/local-seo-checklist-kansas",
    routeSlug: "local-seo-checklist-kansas",
    family: "blog",
    canonicalPath: "/blog/local-seo-checklist-kansas",
    ogType: "article",
    data: blogLocalSeoChecklistKansasData,
  },
  {
    path: "/blog/missed-call-roi-calculator",
    routeSlug: "missed-call-roi-calculator",
    family: "blog",
    canonicalPath: "/blog/missed-call-roi-calculator",
    ogType: "article",
    data: blogMissedCallRoiCalculatorData,
  },
  {
    path: "/blog/reactivate-old-leads",
    routeSlug: "reactivate-old-leads",
    family: "blog",
    canonicalPath: "/blog/reactivate-old-leads",
    ogType: "article",
    data: blogReactivateOldLeadsData,
  },
  {
    path: "/blog/track-marketing-roi",
    routeSlug: "track-marketing-roi",
    family: "blog",
    canonicalPath: "/blog/track-marketing-roi",
    ogType: "article",
    data: blogTrackMarketingRoiData,
  },
  {
    path: "/blog/website-for-ai-search",
    routeSlug: "website-for-ai-search",
    family: "blog",
    canonicalPath: "/blog/website-for-ai-search",
    ogType: "article",
    data: blogWebsiteForAiSearchData,
  },
  {
    path: "/blog/website-redesign-checklist",
    routeSlug: "website-redesign-checklist",
    family: "blog",
    canonicalPath: "/blog/website-redesign-checklist",
    ogType: "article",
    data: blogWebsiteRedesignChecklistData,
  },
  {
    path: "/blog/what-is-ai-automation-for-small-businesses",
    routeSlug: "what-is-ai-automation-for-small-businesses",
    family: "blog",
    canonicalPath: "/blog/what-is-ai-automation-for-small-businesses",
    ogType: "article",
    data: blogWhatIsAiAutomationForSmallBusinessesData,
  },
  {
    path: "/blog/what-is-ai-search-optimization",
    routeSlug: "what-is-ai-search-optimization",
    family: "blog",
    canonicalPath: "/blog/what-is-ai-search-optimization",
    ogType: "article",
    data: blogWhatIsAiSearchOptimizationData,
  },
  {
    path: "/blog/what-is-an-ai-native-website",
    routeSlug: "what-is-an-ai-native-website",
    family: "blog",
    canonicalPath: "/blog/what-is-an-ai-native-website",
    ogType: "article",
    data: blogWhatIsAnAiNativeWebsiteData,
  },
  {
    path: "/blog/what-is-llms-txt",
    routeSlug: "what-is-llms-txt",
    family: "blog",
    canonicalPath: "/blog/what-is-llms-txt",
    ogType: "article",
    data: blogWhatIsLlmsTxtData,
  },
  {
    path: "/blog/when-to-build-custom-dashboard",
    routeSlug: "when-to-build-custom-dashboard",
    family: "blog",
    canonicalPath: "/blog/when-to-build-custom-dashboard",
    ogType: "article",
    data: blogWhenToBuildCustomDashboardData,
  },
  {
    path: "/blog/why-small-business-sites-dont-convert",
    routeSlug: "why-small-business-sites-dont-convert",
    family: "blog",
    canonicalPath: "/blog/why-small-business-sites-dont-convert",
    ogType: "article",
    data: blogWhySmallBusinessSitesDontConvertData,
  },
];

export const compareAeoEntries: readonly AeoRouteEntry[] = [
  {
    path: "/compare/adams-brown",
    routeSlug: "adams-brown",
    family: "compare",
    canonicalPath: "/compare/adams-brown",
    ogType: "website",
    data: compareAdamsBrownData,
  },
  {
    path: "/compare/ai-search-optimization-vs-traditional-seo",
    routeSlug: "ai-search-optimization-vs-traditional-seo",
    family: "compare",
    canonicalPath: "/compare/ai-search-optimization-vs-traditional-seo",
    ogType: "website",
    data: compareAiSearchOptimizationVsTraditionalSeoData,
  },
  {
    path: "/compare/akeratos",
    routeSlug: "akeratos",
    family: "compare",
    canonicalPath: "/compare/akeratos",
    ogType: "website",
    data: compareAkeratosData,
  },
  {
    path: "/compare/best-web-design-company-hays-kansas",
    routeSlug: "best-web-design-company-hays-kansas",
    family: "compare",
    canonicalPath: "/compare/best-web-design-company-hays-kansas",
    ogType: "website",
    data: compareBestWebDesignCompanyHaysKansasData,
  },
  {
    path: "/compare/bubble-vs-custom-coded",
    routeSlug: "bubble-vs-custom-coded",
    family: "compare",
    canonicalPath: "/compare/bubble-vs-custom-coded",
    ogType: "website",
    data: compareBubbleVsCustomCodedData,
  },
  {
    path: "/compare/csg-media",
    routeSlug: "csg-media",
    family: "compare",
    canonicalPath: "/compare/csg-media",
    ogType: "website",
    data: compareCsgMediaData,
  },
  {
    path: "/compare/flutterflow-vs-custom-coded",
    routeSlug: "flutterflow-vs-custom-coded",
    family: "compare",
    canonicalPath: "/compare/flutterflow-vs-custom-coded",
    ogType: "website",
    data: compareFlutterflowVsCustomCodedData,
  },
  {
    path: "/compare/hubspot-vs-custom-crm",
    routeSlug: "hubspot-vs-custom-crm",
    family: "compare",
    canonicalPath: "/compare/hubspot-vs-custom-crm",
    ogType: "website",
    data: compareHubspotVsCustomCrmData,
  },
  {
    path: "/compare/kc-web-designer",
    routeSlug: "kc-web-designer",
    family: "compare",
    canonicalPath: "/compare/kc-web-designer",
    ogType: "website",
    data: compareKcWebDesignerData,
  },
  {
    path: "/compare/local-seo-vs-paid-ads",
    routeSlug: "local-seo-vs-paid-ads",
    family: "compare",
    canonicalPath: "/compare/local-seo-vs-paid-ads",
    ogType: "website",
    data: compareLocalSeoVsPaidAdsData,
  },
  {
    path: "/compare/make-com-vs-custom-automation",
    routeSlug: "make-com-vs-custom-automation",
    family: "compare",
    canonicalPath: "/compare/make-com-vs-custom-automation",
    ogType: "website",
    data: compareMakeComVsCustomAutomationData,
  },
  {
    path: "/compare/pluto-sites",
    routeSlug: "pluto-sites",
    family: "compare",
    canonicalPath: "/compare/pluto-sites",
    ogType: "website",
    data: comparePlutoSitesData,
  },
  {
    path: "/compare/salesforce-vs-custom-crm",
    routeSlug: "salesforce-vs-custom-crm",
    family: "compare",
    canonicalPath: "/compare/salesforce-vs-custom-crm",
    ogType: "website",
    data: compareSalesforceVsCustomCrmData,
  },
  {
    path: "/compare/shopify-vs-custom-ecommerce",
    routeSlug: "shopify-vs-custom-ecommerce",
    family: "compare",
    canonicalPath: "/compare/shopify-vs-custom-ecommerce",
    ogType: "website",
    data: compareShopifyVsCustomEcommerceData,
  },
  {
    path: "/compare/squarespace-vs-custom",
    routeSlug: "squarespace-vs-custom",
    family: "compare",
    canonicalPath: "/compare/squarespace-vs-custom",
    ogType: "website",
    data: compareSquarespaceVsCustomData,
  },
  {
    path: "/compare/vs-kc-ai-pro",
    routeSlug: "vs-kc-ai-pro",
    family: "compare",
    canonicalPath: "/compare/vs-kc-ai-pro",
    ogType: "website",
    data: compareVsKcAiProData,
  },
  {
    path: "/compare/vs-lithium-marketing",
    routeSlug: "vs-lithium-marketing",
    family: "compare",
    canonicalPath: "/compare/vs-lithium-marketing",
    ogType: "website",
    data: compareVsLithiumMarketingData,
  },
  {
    path: "/compare/vs-marketing-agency",
    routeSlug: "vs-marketing-agency",
    family: "compare",
    canonicalPath: "/compare/vs-marketing-agency",
    ogType: "website",
    data: compareVsMarketingAgencyData,
  },
  {
    path: "/compare/vs-opinosis",
    routeSlug: "vs-opinosis",
    family: "compare",
    canonicalPath: "/compare/vs-opinosis",
    ogType: "website",
    data: compareVsOpinosisData,
  },
  {
    path: "/compare/vs-virtual-assistant",
    routeSlug: "vs-virtual-assistant",
    family: "compare",
    canonicalPath: "/compare/vs-virtual-assistant",
    ogType: "website",
    data: compareVsVirtualAssistantData,
  },
  {
    path: "/compare/webflow-vs-custom-coded",
    routeSlug: "webflow-vs-custom-coded",
    family: "compare",
    canonicalPath: "/compare/webflow-vs-custom-coded",
    ogType: "website",
    data: compareWebflowVsCustomCodedData,
  },
  {
    path: "/compare/wix-vs-custom",
    routeSlug: "wix-vs-custom",
    family: "compare",
    canonicalPath: "/compare/wix-vs-custom",
    ogType: "website",
    data: compareWixVsCustomData,
  },
  {
    path: "/compare/wordpress-vs-custom-coded-website",
    routeSlug: "wordpress-vs-custom-coded-website",
    family: "compare",
    canonicalPath: "/compare/wordpress-vs-custom-coded-website",
    ogType: "website",
    data: compareWordpressVsCustomCodedWebsiteData,
  },
  {
    path: "/compare/zapier-vs-custom-automation-small-business",
    routeSlug: "zapier-vs-custom-automation-small-business",
    family: "compare",
    canonicalPath: "/compare/zapier-vs-custom-automation-small-business",
    ogType: "website",
    data: compareZapierVsCustomAutomationSmallBusinessData,
  },
];

export const industryAeoEntries: readonly AeoRouteEntry[] = [
  {
    path: "/industries/hvac",
    routeSlug: "hvac",
    family: "industries",
    canonicalPath: "/industries/hvac",
    ogType: "website",
    data: industriesHvacData,
  },
  {
    path: "/industries/hvac-ai-receptionist",
    routeSlug: "hvac-ai-receptionist",
    family: "industries",
    canonicalPath: "/industries/hvac-ai-receptionist",
    ogType: "website",
    data: industriesHvacAiReceptionistData,
  },
  {
    path: "/industries/hvac-local-seo-kansas",
    routeSlug: "hvac-local-seo-kansas",
    family: "industries",
    canonicalPath: "/industries/hvac-local-seo-kansas",
    ogType: "website",
    data: industriesHvacLocalSeoKansasData,
  },
  {
    path: "/industries/insurance-financial",
    routeSlug: "insurance-financial",
    family: "industries",
    canonicalPath: "/industries/insurance-financial",
    ogType: "website",
    data: industriesInsuranceFinancialData,
  },
  {
    path: "/industries/manufacturing",
    routeSlug: "manufacturing",
    family: "industries",
    canonicalPath: "/industries/manufacturing",
    ogType: "website",
    data: industriesManufacturingData,
  },
  {
    path: "/industries/oil-gas",
    routeSlug: "oil-gas",
    family: "industries",
    canonicalPath: "/industries/oil-gas",
    ogType: "website",
    data: industriesOilGasData,
  },
  {
    path: "/industries/retail",
    routeSlug: "retail",
    family: "industries",
    canonicalPath: "/industries/retail",
    ogType: "website",
    data: industriesRetailData,
  },
  {
    path: "/industries/trucking-logistics",
    routeSlug: "trucking-logistics",
    family: "industries",
    canonicalPath: "/industries/trucking-logistics",
    ogType: "website",
    data: industriesTruckingLogisticsData,
  },
];

export const insightAeoEntries: readonly AeoRouteEntry[] = [
  {
    path: "/insights/business-website-not-getting-traffic",
    routeSlug: "business-website-not-getting-traffic",
    family: "insights",
    canonicalPath: "/insights/business-website-not-getting-traffic",
    ogType: "article",
    data: insightsBusinessWebsiteNotGettingTrafficData,
  },
  {
    path: "/insights/get-more-local-customers-from-google",
    routeSlug: "get-more-local-customers-from-google",
    family: "insights",
    canonicalPath: "/insights/get-more-local-customers-from-google",
    ogType: "article",
    data: insightsGetMoreLocalCustomersFromGoogleData,
  },
  {
    path: "/insights/google-business-profile-not-getting-calls",
    routeSlug: "google-business-profile-not-getting-calls",
    family: "insights",
    canonicalPath: "/insights/google-business-profile-not-getting-calls",
    ogType: "article",
    data: insightsGoogleBusinessProfileNotGettingCallsData,
  },
  {
    path: "/insights/llms-txt-small-business-website",
    routeSlug: "llms-txt-small-business-website",
    family: "insights",
    canonicalPath: "/insights/llms-txt-small-business-website",
    ogType: "article",
    data: insightsLlmsTxtSmallBusinessWebsiteData,
  },
  {
    path: "/insights/small-business-website-not-generating-leads",
    routeSlug: "small-business-website-not-generating-leads",
    family: "insights",
    canonicalPath: "/insights/small-business-website-not-generating-leads",
    ogType: "article",
    data: insightsSmallBusinessWebsiteNotGeneratingLeadsData,
  },
  {
    path: "/insights/website-loads-slow-on-mobile",
    routeSlug: "website-loads-slow-on-mobile",
    family: "insights",
    canonicalPath: "/insights/website-loads-slow-on-mobile",
    ogType: "article",
    data: insightsWebsiteLoadsSlowOnMobileData,
  },
  {
    path: "/insights/website-not-showing-up-on-google",
    routeSlug: "website-not-showing-up-on-google",
    family: "insights",
    canonicalPath: "/insights/website-not-showing-up-on-google",
    ogType: "article",
    data: insightsWebsiteNotShowingUpOnGoogleData,
  },
];

export const useCaseAeoEntries: readonly AeoRouteEntry[] = [
  {
    path: "/use-cases/after-hours-ai-receptionist-small-business",
    routeSlug: "after-hours-ai-receptionist-small-business",
    family: "use-cases",
    canonicalPath: "/use-cases/after-hours-ai-receptionist-small-business",
    ogType: "website",
    data: useCasesAfterHoursAiReceptionistSmallBusinessData,
  },
  {
    path: "/use-cases/ai-invoice-processing-small-business",
    routeSlug: "ai-invoice-processing-small-business",
    family: "use-cases",
    canonicalPath: "/use-cases/ai-invoice-processing-small-business",
    ogType: "website",
    data: useCasesAiInvoiceProcessingSmallBusinessData,
  },
  {
    path: "/use-cases/automate-customer-follow-up",
    routeSlug: "automate-customer-follow-up",
    family: "use-cases",
    canonicalPath: "/use-cases/automate-customer-follow-up",
    ogType: "website",
    data: useCasesAutomateCustomerFollowUpData,
  },
  {
    path: "/use-cases/automate-data-entry-small-business",
    routeSlug: "automate-data-entry-small-business",
    family: "use-cases",
    canonicalPath: "/use-cases/automate-data-entry-small-business",
    ogType: "website",
    data: useCasesAutomateDataEntrySmallBusinessData,
  },
];

const blogArticleBySlug: ReadonlyMap<string, AeoRouteEntry> = new Map(
  blogArticleEntries.map((entry) => [entry.routeSlug, entry])
);

/**
 * Ordered blog article metadata (newest first) for /blog, /site-map, and dist/feed.xml.
 */
export const blogArticles: readonly BlogArticleMeta[] = blogManifest.map((item) => {
  const entry = blogArticleBySlug.get(item.slug);
  const publishedAt = entry?.data.datePublished ?? item.datePublished;
  const updatedAt = entry?.data.dateModified ?? publishedAt;
  return {
    slug: item.slug,
    path: `/blog/${item.slug}`,
    title: item.title,
    description: entry?.data.metaDescription ?? item.excerpt,
    excerpt: item.excerpt,
    publishedAt,
    updatedAt,
    category: item.category,
    author: siteConfig.founder.name,
  };
});

/**
 * All 105 AEO routes grouped by section for /site-map, feed.xml, and llms.txt generators.
 */
export const aeoEntries = {
  standalone: standaloneAeoEntries,
  services: serviceAeoEntries,
  blog: [blogIndexEntry, ...blogArticleEntries] as readonly AeoRouteEntry[],
  compare: compareAeoEntries,
  industries: industryAeoEntries,
  insights: insightAeoEntries,
  useCases: useCaseAeoEntries,
} as const;

export const aeoSections: readonly AeoSectionGroup[] = [
  { key: "standalone", label: "Core Pages & Guides", entries: aeoEntries.standalone },
  { key: "services", label: "Service Details", entries: aeoEntries.services },
  { key: "blog", label: "Blog", entries: aeoEntries.blog },
  { key: "compare", label: "Comparisons", entries: aeoEntries.compare },
  { key: "industries", label: "Industries", entries: aeoEntries.industries },
  { key: "insights", label: "Insights & Diagnostics", entries: aeoEntries.insights },
  { key: "useCases", label: "Use Cases", entries: aeoEntries.useCases },
];

export const allAeoEntries: readonly AeoRouteEntry[] = [
  ...aeoEntries.standalone,
  ...aeoEntries.services,
  ...aeoEntries.blog,
  ...aeoEntries.compare,
  ...aeoEntries.industries,
  ...aeoEntries.insights,
  ...aeoEntries.useCases,
];

export { blogManifest };
