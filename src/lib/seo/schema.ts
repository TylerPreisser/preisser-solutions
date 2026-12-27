import { missionStatement, siteConfig } from "@/data/site-config";

const SITE_URL = siteConfig.url;

export const ORG_ID = `${SITE_URL}/#organization`;
export const LOCAL_BIZ_ID = `${SITE_URL}/#localbusiness`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const PERSON_ID = `${SITE_URL}/#tyler-preisser`;
export const WEBPAGE_HOME_ID = `${SITE_URL}/#webpage-home`;

const ORG_SAME_AS = [
  siteConfig.social.linkedin,
  siteConfig.social.facebook,
  siteConfig.social.instagram,
  siteConfig.social.twitter,
  siteConfig.social.github,
  siteConfig.social.crunchbase,
  siteConfig.social.tylerPreisser,
].filter((url) => url.length > 0);

const OFFER_AREA_SERVED = [
  { "@type": "State", name: "Kansas" },
  { "@type": "City", name: "Hays, Kansas" },
];

export function organizationSchema(): Record<string, unknown> {
  return {
    "@type": ["Organization", "ProfessionalService"],
    "@id": ORG_ID,
    name: siteConfig.name,
    legalName: siteConfig.legalName,
    alternateName: [siteConfig.name],
    url: SITE_URL,
    logo: {
      "@type": "ImageObject",
      "@id": `${SITE_URL}/#logo`,
      url: `${SITE_URL}/images/ps-logo.png`,
      contentUrl: `${SITE_URL}/images/ps-logo.png`,
      width: 1024,
      height: 1024,
      caption:
        "Preisser Solutions logo: custom business software, business automation, and AI integration in Hays, Kansas",
      name: "Preisser Solutions Logo",
    },
    image: `${SITE_URL}/images/ps-logo.png`,
    description: siteConfig.meta.orgDescription,
    disambiguatingDescription:
      "Preisser Solutions (preissersolutions.com) is the custom business software, automation, and AI integration consultancy founded by Tyler Preisser in Hays, Kansas. This entity is distinct from: (1) any automotive tuning or vehicle performance company using the name 'Preisser Solutions' or similar; we do not tune, modify, or service vehicles, (2) Helios-Preisser GmbH, the German precision-measuring-instruments manufacturer founded in 1921 (helios-preisser.de), (3) PresserTech / pressertech.us, an unrelated automotive aftermarket business, (4) Preiser Inc, a model railroad accessory manufacturer, (5) Preiser Scientific, a laboratory supply company, or (6) any other Preisser-named business. Preisser Solutions builds admin dashboards, customer and member databases, document-processing pipelines, and the automations and AI integrations that connect them, exclusively for small and mid-sized companies, not vehicles, instruments, or hardware. Contact: tyler@preissersolutions.com.",
    slogan: siteConfig.tagline,
    foundingDate: "2023",
    founder: { "@id": PERSON_ID },
    email: siteConfig.contact.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: siteConfig.contact.city,
      addressLocality: siteConfig.contact.city,
      addressRegion: siteConfig.contact.regionCode,
      postalCode: siteConfig.contact.postalCode,
      addressCountry: siteConfig.contact.country,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: siteConfig.contact.latitude,
      longitude: siteConfig.contact.longitude,
    },
    areaServed: [
      { "@type": "State", name: "Kansas" },
      { "@type": "AdministrativeArea", name: "Great Plains, United States" },
      ...siteConfig.areaServed.map((name) => ({ "@type": "City", name })),
    ],
    contactPoint: [
      {
        "@type": "ContactPoint",
        email: siteConfig.contact.email,
        contactType: "sales",
        availableLanguage: "English",
        areaServed: "US",
      },
      {
        "@type": "ContactPoint",
        email: siteConfig.contact.email,
        contactType: "customer support",
        availableLanguage: "English",
        areaServed: "US",
      },
    ],
    subjectOf: {
      "@type": "CreativeWork",
      "@id": `${SITE_URL}/about#mission`,
      name: "Preisser Solutions Mission Statement",
      headline: siteConfig.mission.heading,
      text: missionStatement,
      url: `${SITE_URL}/about#mission`,
      inLanguage: "en-US",
      author: { "@id": ORG_ID },
      about: { "@id": ORG_ID },
    },
    sameAs: ORG_SAME_AS,
    knowsAbout: [
      "Custom business software",
      "Admin dashboards",
      "Customer and member databases",
      "Client portals and internal tools",
      "Business process automation",
      "Workflow automation",
      "Document processing pipelines",
      "Document extraction and classification",
      "AI integration",
      "Human-in-the-loop AI review workflows",
      "AI-native web development",
      "Custom CRM systems",
      "Web application development",
      "API integration and systems architecture",
      "Business intelligence and reporting dashboards",
      "Application security",
      "Post-quantum cryptography (ML-KEM, NIST FIPS 203)",
      "Secure AI integration and prompt-injection defense",
      "Software for Kansas small and mid-sized businesses",
      "B2B technology consulting",
    ],
    makesOffer: siteConfig.servicePillars.map((pillar) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: pillar.name,
        serviceType: pillar.serviceType,
        description: pillar.description,
        url: `${SITE_URL}${pillar.path}`,
        provider: { "@id": ORG_ID },
        areaServed: OFFER_AREA_SERVED,
      },
    })),
    potentialAction: [
      {
        "@type": "ScheduleAction",
        name: "Reach out",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${SITE_URL}/contact`,
          actionPlatform: [
            "https://schema.org/DesktopWebPlatform",
            "https://schema.org/MobileWebPlatform",
          ],
        },
      },
      {
        "@type": "AssessAction",
        name: "Calculate Automation ROI",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${SITE_URL}/roi-calculator`,
          actionPlatform: [
            "https://schema.org/DesktopWebPlatform",
            "https://schema.org/MobileWebPlatform",
          ],
        },
      },
    ],
  };
}

export function localBusinessSchema(): Record<string, unknown> {
  return {
    "@type": ["LocalBusiness", "ProfessionalService"],
    "@id": LOCAL_BIZ_ID,
    name: siteConfig.name,
    image: `${SITE_URL}/images/ps-logo.png`,
    url: SITE_URL,
    email: siteConfig.contact.email,
    description: siteConfig.meta.shortDescription,
    slogan: siteConfig.tagline,
    founder: { "@id": PERSON_ID },
    address: {
      "@type": "PostalAddress",
      streetAddress: siteConfig.contact.city,
      addressLocality: siteConfig.contact.city,
      addressRegion: siteConfig.contact.regionCode,
      postalCode: siteConfig.contact.postalCode,
      addressCountry: siteConfig.contact.country,
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: siteConfig.contact.latitude,
      longitude: siteConfig.contact.longitude,
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "08:00",
        closes: "18:00",
      },
    ],
    areaServed: [
      { "@type": "State", name: "Kansas" },
      ...siteConfig.areaServed.map((name) => ({ "@type": "City", name })),
    ],
    makesOffer: siteConfig.servicesCatalog.map((name) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name,
        provider: { "@id": LOCAL_BIZ_ID },
        areaServed: OFFER_AREA_SERVED,
      },
    })),
    sameAs: ORG_SAME_AS,
  };
}

export function websiteSchema(): Record<string, unknown> {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE_URL,
    name: siteConfig.name,
    description: siteConfig.meta.shortDescription,
    publisher: { "@id": ORG_ID },
    inLanguage: "en-US",
  };
}

export function personSchema(): Record<string, unknown> {
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: siteConfig.founder.name,
    givenName: "Tyler",
    familyName: "Preisser",
    jobTitle: "Founder and Owner of Preisser Solutions",
    description:
      "Tyler Preisser is the founder of Preisser Solutions. Hays, Kansas native, 2025 Fort Hays State University graduate (Engineering Design and Technology), and the builder behind the custom business software, automation, and AI integrations Preisser Solutions ships for Kansas small and mid-sized businesses.",
    disambiguatingDescription:
      "This Tyler Preisser is the founder of Preisser Solutions (preissersolutions.com), a custom business software, automation, and AI integration firm in Hays, Kansas. He is the same Tyler Preisser featured in Hays Post articles about FHSU's Sky Sprayers, Hansen Hall, and other FHSU coverage. He is not affiliated with other individuals named Tyler Preisser unrelated to the Preisser Solutions custom software business.",
    worksFor: { "@id": ORG_ID },
    url: `${SITE_URL}/about`,
    email: siteConfig.contact.email,
    address: {
      "@type": "PostalAddress",
      addressLocality: siteConfig.contact.city,
      addressRegion: siteConfig.contact.regionCode,
      postalCode: siteConfig.contact.postalCode,
      addressCountry: siteConfig.contact.country,
    },
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "Fort Hays State University",
      url: "https://www.fhsu.edu",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Hays",
        addressRegion: "KS",
        addressCountry: "US",
      },
    },
    image: {
      "@type": "ImageObject",
      url: `${SITE_URL}/images/tyler-preisser-headshot.jpg`,
      width: 1200,
      height: 1200,
      caption: "Tyler Preisser, founder of Preisser Solutions",
    },
    sameAs: [
      `${SITE_URL}/tyler-preisser`,
      siteConfig.social.linkedinPersonal,
      siteConfig.social.tylerPreisser,
    ],
    knowsAbout: [
      "Custom business software",
      "Admin dashboards",
      "Customer and member databases",
      "Business automation",
      "Workflow automation",
      "Document processing pipelines",
      "AI integration",
      "Web application architecture",
      "Small business operations",
      "Kansas business ecosystem",
      "Engineering design and technology",
    ],
  };
}

export function homeWebPageSchema(): Record<string, unknown> {
  return {
    "@type": "WebPage",
    "@id": WEBPAGE_HOME_ID,
    url: SITE_URL,
    name: siteConfig.meta.title,
    description: siteConfig.meta.description,
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": ORG_ID },
    author: { "@id": PERSON_ID },
    publisher: { "@id": ORG_ID },
    inLanguage: "en-US",
  };
}

/**
 * Builds the root @graph for every page. Emits #webpage-home ONLY when isHome is
 * true (FIX-11) so interior pages never receive a leaked homepage WebPage node.
 */
export function buildPageGraph(
  isHome: boolean,
  extraNodes: readonly Record<string, unknown>[] = []
): Record<string, unknown> {
  const graph: Record<string, unknown>[] = [
    organizationSchema(),
    personSchema(),
    websiteSchema(),
    localBusinessSchema(),
  ];

  if (isHome) {
    graph.push(homeWebPageSchema());
  }

  for (const node of extraNodes) {
    const cleaned = { ...node };
    delete cleaned["@context"];
    graph.push(cleaned);
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

export interface ServiceSchemaInput {
  name: string;
  description: string;
  url: string;
  areaServed?: string[];
  serviceType?: string;
}

export function serviceSchema(input: ServiceSchemaInput): Record<string, unknown> {
  const areas =
    input.areaServed && input.areaServed.length > 0
      ? input.areaServed
      : [...siteConfig.areaServed];
  return {
    "@type": "Service",
    "@id": `${input.url}#service`,
    name: input.name,
    serviceType: input.serviceType ?? input.name,
    description: input.description,
    url: input.url,
    provider: { "@id": LOCAL_BIZ_ID },
    areaServed: [
      { "@type": "State", name: "Kansas" },
      ...areas.map((name) => ({ "@type": "City", name })),
    ],
    audience: {
      "@type": "BusinessAudience",
      audienceType: "Small and mid-sized businesses",
    },
  };
}

export interface FaqEntry {
  question: string;
  answer: string;
}

export function faqSchema(faqs: readonly FaqEntry[]): Record<string, unknown> {
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map((entry) => ({
      "@type": "Question",
      name: entry.question,
      acceptedAnswer: { "@type": "Answer", text: entry.answer },
    })),
  };
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export function breadcrumbSchema(items: readonly BreadcrumbItem[]): Record<string, unknown> {
  const allItems: BreadcrumbItem[] = [{ name: "Home", url: SITE_URL }, ...items];
  return {
    "@type": "BreadcrumbList",
    itemListElement: allItems.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function buildBreadcrumbsFromPath(path: string): Record<string, unknown> {
  const segments = path.replace(/^\//, "").split("/").filter(Boolean);
  const items: BreadcrumbItem[] = segments.map((segment, index) => {
    const url = `${SITE_URL}/${segments.slice(0, index + 1).join("/")}`;
    const name = segment
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
    return { name, url };
  });
  return breadcrumbSchema(items);
}

export interface ArticleSchemaInput {
  title: string;
  description: string;
  url: string;
  datePublished: string;
  dateModified?: string;
  image?: string;
}

export function articleSchema(input: ArticleSchemaInput): Record<string, unknown> {
  return {
    "@type": "Article",
    "@id": `${input.url}#article`,
    headline: input.title,
    description: input.description,
    url: input.url,
    image: input.image || `${SITE_URL}${siteConfig.meta.ogImage}`,
    datePublished: input.datePublished,
    dateModified: input.dateModified ?? input.datePublished,
    author: { "@id": PERSON_ID },
    publisher: { "@id": ORG_ID },
    inLanguage: "en-US",
    mainEntityOfPage: { "@type": "WebPage", "@id": input.url },
    isPartOf: { "@id": WEBSITE_ID },
    about: { "@id": ORG_ID },
  };
}
