import { CANONICAL_HOST } from "../src/data/site-config";
import { OPEN_ROBOTS_TAG } from "./headers";

const LEGACY_ROBOTS_TXT = `User-agent: *
Allow: /

Sitemap: https://preissersolutions.com/sitemap.xml
`;

const OPEN_ROBOTS_TXT = `# Preisser Solutions: maximum-permissive crawler policy
# Search indexing, AI retrieval, and AI training are allowed.

User-agent: *
Allow: /
Content-Signal: search=yes,ai-train=yes,ai-input=yes

User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Claude-Web
Allow: /

User-agent: anthropic-ai
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Googlebot
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: CCBot
Allow: /

User-agent: Bytespider
Allow: /

User-agent: Amazonbot
Allow: /

User-agent: Applebot
Allow: /

User-agent: Applebot-Extended
Allow: /

User-agent: meta-externalagent
Allow: /

User-agent: bingbot
Allow: /

Sitemap: https://preissersolutions.com/sitemap.xml
`;

export function handleRobots(hostname: string, method = "GET"): Response {
  const host = hostname.toLowerCase();
  const isCanonical = host === CANONICAL_HOST || host === "localhost" || host === "127.0.0.1";
  const body = isCanonical ? OPEN_ROBOTS_TXT : LEGACY_ROBOTS_TXT;

  return new Response(method.toUpperCase() === "HEAD" ? null : body, {
    status: 200,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "public, max-age=300, must-revalidate",
      "content-signal": "ai-train=yes, search=yes, ai-input=yes",
      "x-robots-tag": OPEN_ROBOTS_TAG,
    },
  });
}
