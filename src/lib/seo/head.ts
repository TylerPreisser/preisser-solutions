import { siteConfig } from "@/data/site-config";

export type ExtraFontKey = "fraunces" | "figtree" | "bricolage";

export interface PageHeadProps {
  /** Raw page title without "| Preisser Solutions" unless already containing the exact brand suffix. */
  title: string;
  /** Meta description (target 80-170 chars). */
  description: string;
  /** Root-relative canonical path starting with "/" (supports cross-canonical aliases). */
  canonicalPath: string;
  /** Root-relative or absolute OG image URL. Defaults to "/images/og-image-v2.jpg". */
  ogImage?: string;
  ogType?: "website" | "article" | "profile";
  /** Optional ISO date string for <meta property="article:published_time"> when ogType === "article". */
  publishedTime?: string;
  /** Optional ISO date string for <meta property="article:modified_time"> when ogType === "article". */
  modifiedTime?: string;
  /** Emits #webpage-home JSON-LD only when true (FIX-11). */
  isHome?: boolean;
  /** Custom 404 page: still emits open index/follow robots (never noindex, CAP-019). */
  isNotFound?: boolean;
  /** Route-specific JSON-LD nodes appended alongside the global entity graph. */
  jsonLd?: Record<string, unknown>[];
  /** Optional route-scoped variable font preloads (FarmBooks / Showcase). */
  extraFonts?: readonly ExtraFontKey[];
}

const BRAND_SUFFIX = ` | ${siteConfig.name}`;

/**
 * Formats a page title with a single "| Preisser Solutions" suffix, preventing
 * accidental doubled suffixes while preserving exact home/absolute titles.
 */
export function formatPageTitle(rawTitle: string): string {
  const trimmed = rawTitle.trim();
  if (!trimmed) {
    return siteConfig.meta.title;
  }
  const suffixPattern = /\s*\|\s*Preisser Solutions$/i;
  const base = trimmed.replace(suffixPattern, "").trim();
  if (!base || base.toLowerCase() === siteConfig.name.toLowerCase()) {
    return siteConfig.meta.title;
  }
  return `${base}${BRAND_SUFFIX}`;
}

export function buildCanonicalUrl(canonicalPath: string): string {
  if (/^https?:\/\//i.test(canonicalPath)) {
    return canonicalPath;
  }
  const normalized = canonicalPath.startsWith("/") ? canonicalPath : `/${canonicalPath}`;
  if (normalized === "/") {
    return siteConfig.url;
  }
  return `${siteConfig.url}${normalized.replace(/\/+$/, "")}`;
}

export function buildOgImageUrl(ogImage?: string): string {
  const target = ogImage || siteConfig.meta.ogImage;
  if (/^https?:\/\//i.test(target)) {
    return target;
  }
  const normalized = target.startsWith("/") ? target : `/${target}`;
  return `${siteConfig.url}${normalized}`;
}

export const EXTRA_FONT_FILES: Readonly<Record<ExtraFontKey, string>> = {
  fraunces: "/fonts/fraunces-latin-wght-normal.woff2",
  figtree: "/fonts/figtree-latin-wght-normal.woff2",
  bricolage: "/fonts/bricolage-grotesque-latin-wght-normal.woff2",
};
