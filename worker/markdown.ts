import type { Env } from "./types";
import { AGENT_DISCOVERY_LINKS, OPEN_ROBOTS_TAG, SECURITY_HEADERS } from "./headers";
import { isApiRequest } from "./redirects";

function isPageRequest(pathname: string): boolean {
  const lastSegment = pathname.split("/").pop() || "";
  return pathname === "/" || !lastSegment.includes(".") || pathname.endsWith(".html");
}

function estimateMarkdownTokens(markdown: string): number {
  return Math.max(1, Math.ceil(markdown.trim().split(/\s+/).length * 1.35));
}

export function shouldServeMarkdown(request: Request, pathname: string): boolean {
  const method = request.method.toUpperCase();
  if (method !== "GET" && method !== "HEAD") {
    return false;
  }
  if (isApiRequest(pathname) || !isPageRequest(pathname)) {
    return false;
  }
  const accept = request.headers.get("accept") || "";
  return accept.toLowerCase().includes("text/markdown");
}

export async function serveMarkdown(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url);
  const assetUrl = new URL("/llms.txt", url.origin);
  const assetRes = await env.ASSETS.fetch(
    new Request(assetUrl.toString(), {
      method: "GET",
      headers: { accept: "text/markdown" },
    })
  );

  if (!assetRes.ok) {
    return null;
  }

  const markdown = await assetRes.text();
  const isHead = request.method.toUpperCase() === "HEAD";

  return new Response(isHead ? null : markdown, {
    status: 200,
    headers: {
      ...SECURITY_HEADERS,
      "content-type": "text/markdown; charset=utf-8",
      "cache-control": "public, max-age=3600",
      "content-location": "/llms.txt",
      vary: "Accept",
      "x-markdown-tokens": String(estimateMarkdownTokens(markdown)),
      "content-signal": "ai-train=yes, search=yes, ai-input=yes",
      "x-robots-tag": OPEN_ROBOTS_TAG,
      link: AGENT_DISCOVERY_LINKS,
    },
  });
}
