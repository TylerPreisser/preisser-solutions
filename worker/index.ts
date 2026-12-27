import type { Env } from "./types";
import { applyHtmlHeaders, getRequestHost, notFoundResponse } from "./headers";
import { handleRobots } from "./robots";
import {
  matchHostRedirect,
  matchPathRedirect,
  matchTrailingSlashRedirect,
} from "./redirects";
import { serveMarkdown, shouldServeMarkdown } from "./markdown";
import { handleMcp } from "./mcp";
import { handleContact } from "./contact";

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const effectiveHost = getRequestHost(request);
    const { pathname } = url;

    // 1. Dynamic /robots.txt (always 200, never 301)
    if (pathname === "/robots.txt") {
      return handleRobots(effectiveHost, request.method);
    }

    // 2. Host consolidation (legacy hosts always 301; duplicate hosts exempt /api* and /mcp*)
    const hostRedirect = matchHostRedirect(url, effectiveHost);
    if (hostRedirect) {
      return hostRedirect;
    }

    // 2b. Yandex search verification file must serve 200 OK directly (never 307 from html_handling)
    if (pathname === "/yandex_9f19081f7abbbb70.html") {
      const yandexUrl = new URL("/yandex_9f19081f7abbbb70", url);
      const yandexRes = await env.ASSETS.fetch(new Request(yandexUrl, request));
      if (yandexRes.ok) {
        return applyHtmlHeaders(yandexRes, false);
      }
      return new Response(
        "<html>\n    <head>\n        <meta http-equiv=\"Content-Type\" content=\"text/html; charset=UTF-8\">\n    </head>\n    <body>Verification: 9f19081f7abbbb70</body>\n</html>\n",
        {
          status: 200,
          headers: {
            "content-type": "text/html; charset=utf-8",
            "cache-control": "public, max-age=3600",
          },
        }
      );
    }

    // 3. Hardened JSON-RPC 2.0 MCP endpoint
    if (pathname === "/mcp" || pathname.startsWith("/mcp/")) {
      return handleMcp(request);
    }

    // 4. Hardened serverless contact endpoint
    if (pathname === "/api/contact") {
      return handleContact(request, env);
    }

    // Unknown /api/* routes return 404 JSON no-store
    if (pathname === "/api" || pathname.startsWith("/api/")) {
      return new Response(JSON.stringify({ ok: false, error: "Not found." }), {
        status: 404,
        headers: {
          "content-type": "application/json; charset=utf-8",
          "cache-control": "no-store",
        },
      });
    }

    // 5. Legacy path redirects (1-hop 301)
    const pathRedirect = matchPathRedirect(url);
    if (pathRedirect) {
      return pathRedirect;
    }

    // 6. Trailing-slash normalization on non-root HTML paths
    const slashRedirect = matchTrailingSlashRedirect(url);
    if (slashRedirect) {
      return slashRedirect;
    }

    // 7. Accept: text/markdown negotiation on GET/HEAD HTML routes
    if (shouldServeMarkdown(request, pathname)) {
      const mdResponse = await serveMarkdown(request, env);
      if (mdResponse) {
        return mdResponse;
      }
    }

    // 8. Static asset lookup via Cloudflare Workers Static Assets binding
    const assetRes = await env.ASSETS.fetch(request);

    if (assetRes.status >= 400) {
      return notFoundResponse(request, env);
    }

    const contentType = (assetRes.headers.get("content-type") || "").toLowerCase();
    if (contentType.includes("text/html")) {
      const isHome = pathname === "/" || pathname === "/index.html";
      return applyHtmlHeaders(assetRes, isHome);
    }

    return assetRes;
  },
};
