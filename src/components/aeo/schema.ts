import { siteConfig } from "@/data/site-config";
import { buildCanonicalUrl, buildOgImageUrl } from "@/lib/seo/head";
import { ORG_ID, PERSON_ID, WEBSITE_ID, breadcrumbSchema, faqSchema } from "@/lib/seo/schema";
import type { AeoRouteEntry, BlogArticleMeta } from "@/types/aeo";

const SITE_URL = siteConfig.url;

/**
 * Schema.org types that descend from CreativeWork and legitimately accept
 * `inLanguage`, `headline`, `isPartOf`, and `about` (CAP-023).
 * Service and Person do NOT admit these properties.
 */
const CREATIVE_WORK_TYPES: ReadonlySet<string> = new Set([
  "WebPage",
  "AboutPage",
  "ContactPage",
  "CollectionPage",
  "ProfilePage",
  "FAQPage",
  "QAPage",
  "Article",
  "BlogPosting",
  "NewsArticle",
  "TechArticle",
  "HowTo",
  "ItemPage",
]);

/**
 * Builds route-specific JSON-LD nodes appended into BaseLayout's global @graph.
 * Guarantees isHome=false pages never leak #webpage-home and Service/Person
 * nodes never emit CreativeWork-only properties.
 */
export function buildAeoJsonLd(
  entry: AeoRouteEntry,
  extraNodes: readonly Record<string, unknown>[] = []
): Record<string, unknown>[] {
  const { data } = entry;
  const canonicalUrl = buildCanonicalUrl(entry.canonicalPath);
  const ogImageUrl = buildOgImageUrl(entry.ogImage);

  // If schemaType is FAQPage (e.g. /faq), emit WebPage as the primary node so
  // the dedicated FAQPage node below is the sole FAQPage block on the page.
  const pageSchemaType = data.schemaType === "FAQPage" ? "WebPage" : data.schemaType;
  const isCanonicalPerson = pageSchemaType === "Person" && data.slug === "tyler-preisser";
  const isCreativeWork = CREATIVE_WORK_TYPES.has(pageSchemaType);
  const isArticleLike = pageSchemaType === "Article" || pageSchemaType === "BlogPosting";

  const nodes: Record<string, unknown>[] = [];

  if (isCanonicalPerson) {
    // Merge with the global #tyler-preisser Person node and emit a ProfilePage
    // linking this canonical biography page to #tyler-preisser.
    nodes.push({
      "@type": "Person",
      "@id": PERSON_ID,
      url: canonicalUrl,
      name: data.h1,
      description: data.metaDescription,
    });
    nodes.push({
      "@type": "ProfilePage",
      "@id": `${canonicalUrl}#main`,
      url: canonicalUrl,
      name: data.h1,
      headline: data.h1,
      description: data.metaDescription,
      inLanguage: "en-US",
      mainEntity: { "@id": PERSON_ID },
      isPartOf: { "@id": WEBSITE_ID },
      about: { "@id": ORG_ID },
    });
  } else {
    const pageNode: Record<string, unknown> = {
      "@type": pageSchemaType,
      "@id": `${canonicalUrl}#main`,
      url: canonicalUrl,
      name: data.h1,
      description: data.metaDescription,
    };

    if (isCreativeWork) {
      pageNode.inLanguage = "en-US";
    }

    if (pageSchemaType === "Service") {
      pageNode.provider = { "@id": ORG_ID };
      pageNode.serviceType = data.h1;
      pageNode.areaServed = [
        { "@type": "State", name: "Kansas" },
        { "@type": "AdministrativeArea", name: "Great Plains, United States" },
      ];
      pageNode.audience = {
        "@type": "BusinessAudience",
        audienceType: "Small and mid-sized businesses",
      };
      pageNode.isRelatedTo = { "@id": ORG_ID };
    } else if (isArticleLike) {
      pageNode.headline = data.h1;
      pageNode.image = ogImageUrl;
      pageNode.author = { "@id": PERSON_ID };
      pageNode.publisher = { "@id": ORG_ID };
      pageNode.datePublished = data.datePublished ?? "2026-05-04";
      pageNode.dateModified = data.dateModified ?? data.datePublished ?? "2026-05-04";
      pageNode.mainEntityOfPage = { "@type": "WebPage", "@id": canonicalUrl };
      pageNode.isPartOf = { "@id": WEBSITE_ID };
      pageNode.about = { "@id": ORG_ID };
    } else if (isCreativeWork) {
      pageNode.headline = data.h1;
      pageNode.isPartOf = { "@id": WEBSITE_ID };
      pageNode.about = { "@id": ORG_ID };
      if (data.datePublished) {
        pageNode.datePublished = data.datePublished;
      }
      if (data.dateModified ?? data.datePublished) {
        pageNode.dateModified = data.dateModified ?? data.datePublished;
      }
    }

    nodes.push(pageNode);
  }

  if (data.faq.length > 0) {
    nodes.push({
      ...faqSchema(data.faq),
      "@id": `${canonicalUrl}#faq`,
    });
  }

  // Breadcrumb trail: include parent hub ONLY when that hub is a canonical 200 route.
  const crumbs: { name: string; url: string }[] = [];
  if (entry.family === "services") {
    crumbs.push({ name: "Services", url: `${SITE_URL}/services` });
  } else if (entry.family === "blog" && entry.routeSlug.length > 0) {
    crumbs.push({ name: "Blog", url: `${SITE_URL}/blog` });
  }
  crumbs.push({ name: data.h1, url: canonicalUrl });
  nodes.push(breadcrumbSchema(crumbs));

  if (data.review) {
    nodes.push({
      "@type": "Review",
      "@id": `${canonicalUrl}#review`,
      itemReviewed: {
        "@type": "Service",
        name: data.review.itemReviewedName ?? data.h1,
        provider: { "@id": ORG_ID },
      },
      reviewRating: {
        "@type": "Rating",
        ratingValue: data.review.ratingValue,
        bestRating: 5,
      },
      reviewBody: data.review.reviewBody,
      author: {
        "@type": data.review.authorType,
        name: data.review.authorName,
      },
      ...(data.datePublished ? { datePublished: data.datePublished } : {}),
      publisher: { "@id": ORG_ID },
    });
  }

  if (data.howTo) {
    nodes.push({
      "@type": "HowTo",
      "@id": `${canonicalUrl}#howto`,
      name: data.howTo.name,
      description: data.howTo.description,
      step: data.howTo.steps.map((step, index) => ({
        "@type": "HowToStep",
        position: index + 1,
        name: step.name,
        text: step.text,
      })),
    });
  }

  for (const extra of extraNodes) {
    nodes.push(extra);
  }

  return nodes;
}

export function buildBlogItemListSchema(
  articles: readonly BlogArticleMeta[]
): Record<string, unknown> {
  return {
    "@type": "ItemList",
    "@id": `${SITE_URL}/blog#posts`,
    name: "Preisser Solutions Blog Posts",
    numberOfItems: articles.length,
    itemListElement: articles.map((article, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${SITE_URL}${article.path}`,
      name: article.title,
    })),
  };
}
