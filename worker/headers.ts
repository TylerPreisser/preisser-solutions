import type { Env } from "./types";

export const OPEN_ROBOTS_TAG =
  "index, follow, archive, snippet, max-snippet:-1, max-image-preview:large, max-video-preview:-1";

export const CSP_REPORT_ONLY =
  "default-src 'self'; script-src 'self' 'unsafe-inline' https://marcommand.preissersolutions.com https://www.googletagmanager.com https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self' data:; media-src 'self' blob:; connect-src 'self' https://marcommand.preissersolutions.com https://cloudflareinsights.com https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com; frame-src https://www.hgoilholdings.com https://hgoilholdings.com https://duffergolf.net https://haysacademy.edu https://nwksencounter.com https://www.nwksencounter.com https://farm-books.com https://www.farm-books.com; object-src 'none'; base-uri 'self'; form-action 'self'";

export const SECURITY_HEADERS: Readonly<Record<string, string>> = {
  "x-frame-options": "SAMEORIGIN",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(), microphone=(), geolocation=()",
  "strict-transport-security": "max-age=31536000",
  "x-xss-protection": "1; mode=block",
  "content-security-policy-report-only": CSP_REPORT_ONLY,
  "x-robots-tag": OPEN_ROBOTS_TAG,
  "content-signal": "ai-train=yes, search=yes, ai-input=yes",
};

export const AGENT_DISCOVERY_LINKS = [
  '</.well-known/api-catalog>; rel="api-catalog"; type="application/linkset+json"',
  '</openapi.json>; rel="service-desc"; type="application/openapi+json"',
  '</docs/agent-api.md>; rel="service-doc"; type="text/markdown"',
  '</.well-known/oauth-protected-resource>; rel="oauth-protected-resource"; type="application/json"',
  '</.well-known/mcp/server-card.json>; rel="mcp-server-card"; type="application/json"',
  '</.well-known/agent-card.json>; rel="agent-card"; type="application/json"',
  '</.well-known/agent-skills/index.json>; rel="agent-skills"; type="application/json"',
  '</llms.txt>; rel="alternate"; type="text/markdown"',
].join(", ");

/**
 * Resolves the effective request hostname. In production, strictly trusts
 * request.url; under local wrangler dev (localhost/127.0.0.1), respects an
 * explicit Host or X-Forwarded-Host header for host-routing verification.
 */
export function getRequestHost(request: Request): string {
  const urlHost = new URL(request.url).hostname.toLowerCase();
  if (urlHost === "localhost" || urlHost === "127.0.0.1") {
    const forwarded = request.headers.get("x-forwarded-host") || request.headers.get("host");
    if (forwarded) {
      return forwarded.split(",")[0].trim().replace(/:\d+$/, "").toLowerCase();
    }
  }
  return urlHost;
}

export function isAssetPath(pathname: string): boolean {
  if (
    pathname.startsWith("/_astro/") ||
    pathname.startsWith("/fonts/") ||
    pathname.startsWith("/images/")
  ) {
    return true;
  }
  const lastSegment = pathname.split("/").pop() || "";
  return lastSegment.includes(".") && !pathname.endsWith(".html");
}

function appendVaryAccept(headers: Headers): void {
  const existing = headers.get("vary");
  if (!existing) {
    headers.set("vary", "Accept");
    return;
  }
  const tokens = existing
    .split(",")
    .map((part) => part.trim().toLowerCase())
    .filter(Boolean);
  if (!tokens.includes("accept")) {
    headers.append("vary", "Accept");
  }
}

export function applyHtmlHeaders(res: Response, isHome: boolean): Response {
  const headers = new Headers(res.headers);

  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    if (!headers.has(key)) {
      headers.set(key, value);
    }
  }

  if (res.status >= 400) {
    headers.set("cache-control", "no-store");
  } else {
    appendVaryAccept(headers);
    if (!headers.has("cache-control")) {
      headers.set("cache-control", "public, max-age=0, must-revalidate");
    }
    if (isHome && !headers.get("link")?.includes('rel="api-catalog"')) {
      headers.append("link", AGENT_DISCOVERY_LINKS);
    }
  }

  return new Response(res.body, {
    status: res.status,
    statusText: res.statusText,
    headers,
  });
}

export async function notFoundResponse(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const isHead = request.method.toUpperCase() === "HEAD";

  if (isAssetPath(url.pathname)) {
    return new Response(isHead ? null : "Not Found", {
      status: 404,
      headers: {
        ...SECURITY_HEADERS,
        "content-type": "text/plain; charset=utf-8",
        "cache-control": "no-store",
      },
    });
  }

  const pageUrl = new URL("/404.html", url.origin);
  const assetRes = await env.ASSETS.fetch(
    new Request(pageUrl.toString(), {
      method: isHead ? "HEAD" : "GET",
    })
  );

  if (assetRes.ok) {
    return new Response(isHead ? null : assetRes.body, {
      status: 404,
      headers: {
        ...SECURITY_HEADERS,
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
        vary: "Accept",
      },
    });
  }

  return new Response(
    isHead ? null : "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><title>Page Not Found | Preisser Solutions</title></head><body><h1>404</h1><p>Page not found.</p></body></html>",
    {
      status: 404,
      headers: {
        ...SECURITY_HEADERS,
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
        vary: "Accept",
      },
    }
  );
}
