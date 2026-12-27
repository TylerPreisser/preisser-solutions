import {
  LEGACY_PATH_REDIRECTS,
  STATIC_REDIRECT_MAP,
  WILDCARD_REDIRECTS,
} from "../src/data/redirects";
import { CANONICAL_HOST } from "../src/data/site-config";

const LEGACY_HOSTS = new Set(["preissertech.com", "www.preissertech.com"]);
const DUPLICATE_HOSTS = new Set([
  "www.preissersolutions.com",
  "preisser-solutions.pages.dev",
  // The rebuild's preview address (2026-12-27): links to it now land on the live site.
  "preview.preissersolutions.com",
]);

export function isApiRequest(pathname: string): boolean {
  return (
    pathname === "/api" ||
    pathname.startsWith("/api/") ||
    pathname === "/mcp" ||
    pathname.startsWith("/mcp/")
  );
}

export function isDuplicateHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return (
    DUPLICATE_HOSTS.has(host) ||
    host.endsWith(".preisser-solutions.pages.dev") ||
    host.endsWith(".pages.dev") ||
    host.endsWith(".workers.dev")
  );
}

/**
 * Resolves any static or wildcard path redirect to its final canonical path.
 * Guarantees 1-hop resolution even for trailing-slash variants of bare rules.
 */
export function resolveRedirectPath(pathname: string): string | null {
  const exact = STATIC_REDIRECT_MAP.get(pathname);
  if (exact) return exact;

  if (pathname.length > 1 && pathname.endsWith("/")) {
    const bare = pathname.replace(/\/+$/, "") || "/";
    const bareMatch = STATIC_REDIRECT_MAP.get(bare);
    if (bareMatch) return bareMatch;
  }

  for (const wild of WILDCARD_REDIRECTS) {
    if (pathname.startsWith(wild.prefix) && pathname.length > wild.prefix.length) {
      const splat = pathname.slice(wild.prefix.length).replace(/\/+$/, "");
      if (splat.length > 0) {
        return `${wild.toPrefix}${splat}`;
      }
      const rootBare = wild.prefix.replace(/\/+$/, "");
      const rootTarget = STATIC_REDIRECT_MAP.get(rootBare) ?? wild.toPrefix.replace(/\/+$/, "");
      if (rootTarget) return rootTarget;
    }
  }

  return null;
}

function redirectToCanonical(url: URL, pathname: string): Response {
  const destination = new URL(url.toString());
  destination.protocol = "https:";
  destination.hostname = CANONICAL_HOST;
  destination.port = "";
  destination.pathname = pathname;
  return new Response(null, {
    status: 301,
    headers: {
      location: destination.toString(),
    },
  });
}

export function matchHostRedirect(url: URL, effectiveHost: string): Response | null {
  const host = effectiveHost.toLowerCase();
  const stripTrailing = (p: string) => (p.length > 1 ? p.replace(/\/+$/, "") || "/" : p);

  if (LEGACY_HOSTS.has(host)) {
    const mapped = stripTrailing(
      LEGACY_PATH_REDIRECTS[url.pathname] ??
        resolveRedirectPath(url.pathname) ??
        url.pathname
    );
    return redirectToCanonical(url, mapped);
  }

  if (isDuplicateHost(host) && !isApiRequest(url.pathname)) {
    const mapped = stripTrailing(resolveRedirectPath(url.pathname) ?? url.pathname);
    return redirectToCanonical(url, mapped);
  }

  return null;
}

export function matchPathRedirect(url: URL): Response | null {
  const target = resolveRedirectPath(url.pathname);
  if (!target) return null;

  return new Response(null, {
    status: 301,
    headers: {
      location: `${target}${url.search}`,
    },
  });
}

export function matchTrailingSlashRedirect(url: URL): Response | null {
  const { pathname } = url;
  if (pathname.length <= 1 || !pathname.endsWith("/")) {
    return null;
  }
  if (isApiRequest(pathname)) {
    return null;
  }
  const clean = pathname.replace(/\/+$/, "") || "/";
  return new Response(null, {
    status: 301,
    headers: {
      location: `${clean}${url.search}`,
    },
  });
}
