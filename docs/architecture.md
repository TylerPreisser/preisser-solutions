# Architecture Overview

`preissersolutions.com` is a single Cloudflare Worker with Static Assets deployable combining an Astro 5 static build (`./dist`) and a lean stateless edge Worker (`worker/index.ts`).

## Module Map

- `worker/`: Stateless Cloudflare Worker (`index.ts`, `types.ts`, `headers.ts`, `robots.ts`, `redirects.ts`, `markdown.ts`, `mcp.ts`, `contact.ts`). Handles `/robots.txt`, canonical host and legacy path redirects, `/mcp`, `/api/contact`, `Accept: text/markdown` negotiation, HTML `Vary: Accept` / homepage `Link` headers, and guaranteed `Cache-Control: no-store` on every `status >= 400`.
- `src/types/`: Pure TypeScript interfaces with zero internal dependencies.
- `src/data/`: Canonical structured data (`site-config.ts`, `redirects.ts`, and domain modules). Single source of truth shared by Astro pages and the Worker.
- `src/lib/`: Pure helpers (`seo/head.ts`, `seo/schema.ts`, and interactive engines).
- `src/styles/`: Modular layered CSS (`@layer reset, tokens, base, chrome, components, pages;`), zero `!important`, dark/light semantic tokens, self-hosted `@font-face` rules.
- `src/components/`: Zero-JS Astro layout/content components (`layout/Header.astro`, `Footer.astro`, `SecurityBadge.astro`, `SeoHead.astro`, `ThemeInit.astro`) plus focused React 19 interactive islands where needed.
- `src/layouts/`: `BaseLayout.astro` root HTML document shell.
- `src/pages/`: Static Astro routes compiling to flat `.html` files in `dist/`.
- `public/`: Runtime-served static assets only (`_headers`, self-hosted variable `.woff2` fonts in `fonts/`, active images in `images/`, favicons, `agent-tools.js`, AI/agent discovery files).

## Dependency Direction Rules

1. `src/types/*` imports nothing.
2. `src/data/*` imports only `src/types/*` and sibling data foundations (`site-config.ts`). Never imports components, DOM, or Node `fs`.
3. `src/lib/*` imports only `src/types/*` and `src/data/*`.
4. `src/components/*` imports `src/types/*`, `src/data/*`, `src/lib/*`, and colocated styles. Sibling page domains never import from each other.
5. `src/layouts/*` imports `src/components/layout/*`, `src/lib/seo/*`, and `src/data/site-config.ts`.
6. `src/pages/*` imports `src/layouts/*`, `src/components/*`, `src/data/*`, and `src/lib/*`.
7. `worker/*` imports only `src/data/redirects.ts` and `src/data/site-config.ts` (zero React, Astro, DOM, or Node `fs`).
