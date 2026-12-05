"use client";

import { startTransition, useCallback, useEffect, useRef, useState } from "react";
import { loadShowcase, peekShowcase, warmShowcase, type ShowcaseSlug } from "@/data/showcase";
import type { LayerMode } from "../showcase/ShowcaseLayer";
import { ShowcaseBoundary } from "../showcase/ShowcaseBoundary";
import { ShowcaseShell } from "../showcase/ShowcaseShell";

// What the shell needs before the client's data is here: the window's title, the Website tab's domain and the
// site's ground colour under the picture area (the same the window then shows, from src/data/showcase/clients/
// <slug>.ts `short`, `live.src` and the website still's `edge`, desk and phone), so even this window is never white.
const SHELL: Record<string, { name: string; domain: string; ground: { desk: string; phone: string } }> = {
  farmbooks: { name: "FarmBooks", domain: "farm-books.com", ground: { desk: "#ede0bc", phone: "#ece1c0" } },
  "nwks-encounter": { name: "NWKS Encounter", domain: "nwksencounter.com", ground: { desk: "#f3f3ec", phone: "#fbf8f2" } },
  "hays-academy": { name: "Hays Academy", domain: "haysacademy.edu", ground: { desk: "#e6cdda", phone: "#fdfbf7" } },
  "duffer-golf": { name: "Duffer Golf", domain: "duffergolf.net", ground: { desk: "#13331c", phone: "#111111" } },
  "hg-oil": { name: "HG Oil", domain: "hgoilholdings.com", ground: { desk: "#060606", phone: "#050505" } },
};

// The showcase window (ADR-0020) is its own chunk, fetched on the first sign of
// intent (a pointer resting on a showcase card, a tap, a key press), so the
// home page pays nothing for it up front and nothing on it shifts.
// Held by hand, not through next/dynamic: a lazy component suspends on its first render even when its chunk
// is already here, and React holds a revealed Suspense boundary back ~300 ms, which was most of the delay
// between a phone tap and the sheet (critic r2 W2: 413 ms click -> sheet in Chromium; 21 ms once warm).
type ShowcaseLayerModule = typeof import("../showcase/ShowcaseLayer");
let showcaseLayerModule: ShowcaseLayerModule | null = null;
const loadShowcaseLayer = () =>
  import("../showcase/ShowcaseLayer").then((m) => {
    showcaseLayerModule = m;
    return m;
  });

interface CaseStudyCard {
  title: string;
  tags: string;
  description: string;
  gradient: string;
  image?: string;
  // Intrinsic pixel dimensions of `image` — required alongside `image` so the
  // <img> can carry width/height and reserve layout space before it loads.
  imageWidth?: number;
  imageHeight?: number;
  caseLogo?: string;
  // Intrinsic pixel dimensions of `caseLogo`.
  caseLogoWidth?: number;
  caseLogoHeight?: number;
  svgIcon?: React.ReactNode;
  lightCard?: boolean;
  /** Extra class on the logo img — lets one card opt out of the shared silhouette treatment. */
  logoClass?: string;
  /** Wordmark set under the logo, for marks that are an icon with no type in them. */
  logoWordmark?: string;
  /** Our own internal case-study page. Never a third-party destination. */
  href?: string;
  /**
   * The client's own public site, opened in a new tab from the bottom of the
   * revealed panel. Governed by DECISIONS/0002: a card only gets one when the
   * URL resolves 2xx AND the client is not one we anonymize. Deliberately a
   * separate field from `href` — several cards depend on `href` meaning "our
   * case-study page", and overloading it would send visitors off-site from a
   * link that reads as internal.
   */
  liveUrl?: string;
  /**
   * One outcome line shown on the CLOSED card face. Stage 2 of the conversion
   * plan: the section is headed "Real Projects. Real Results." but a closed
   * card showed only a logo and a tap affordance, putting every result one tap
   * deep.
   *
   * Every value is a VERBATIM substring of that card's own `description` — no
   * new copy is written here (ADR-0009). It is a separate field rather than a
   * truncation of `description` for two reasons: `data-density` is computed
   * from `description.length`, so a separate field leaves the size buckets
   * untouched by construction; and a truncated description reads as a sentence
   * cut off rather than a claim made.
   *
   * FarmBooks deliberately has none: every outcome sentence in it carries one
   * of the three frozen claims, and repeating one on the closed face would
   * change their built-HTML counts.
   */
  outcome?: string;
  /**
   * Per-icon vertical ink correction, as a length (e.g. "-7.32%").
   *
   * The icon BOX is centred exactly (verified: geomDY 0.00 on all 18 cards),
   * but a few inline SVGs draw their artwork off-centre inside their own
   * viewBox, so the drawn pixels land off-centre while the box is perfect.
   * Only set this where the icon is a SINGLE visual mass that genuinely sits
   * high or low. Do NOT set it to cancel an ink-bbox offset caused by a small
   * badge or foot in one corner — on those the primary shape is already
   * centred and a nudge would visibly push it off (After-Hours Call Triage,
   * AI Invoice Processing, AI Document Analysis, Agentic AI Coding Specialists
   * and Custom Local AI Models are all that case; measured, then confirmed by
   * eye against a centre crosshair, 2026-09-05).
   *
   * Named rather than numbered since 2026-09-18: this list used to read
   * "cards 9, 10, 11, 15 and 16" as zero-based indices into the array below,
   * which silently went stale the moment a card was inserted above them.
   *
   * Expressed in PERCENT of the icon's own box so it stays correct at both
   * the 100px mobile and 120px desktop icon sizes.
   */
  iconNudgeY?: string;
  /**
   * The card opens the product showcase instead of the in-card panel
   * (ADR-0020): the beats in src/data/showcase/clients/<slug>.ts (their
   * website, then what we built), in a glass window on desktop and a sheet on
   * a phone. Only for a named client (ADR-0002 still holds).
   */
  showcase?: ShowcaseSlug;
}

/** "https://farm-books.com/" -> "farm-books.com", for a link label that says where it goes. */
function liveUrlLabel(url: string): string {
  return url
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/+$/, "");
}

// Order is deliberate: the three client cards lead (owner, 2026-12-04), then the shipped internal platforms, then the
// operational client wins, then the internal tooling. Every claim below is
// verified in docs/plans/2026-08-02-three-pillar-reposition.md §9 — do not add
// a number that is not on that list. The two anonymized clients stay anonymized.
const caseStudyCards: CaseStudyCard[] = [
  // Owner, 2026-12-04: Duffer Golf first, HG Oil Holdings second, Hays Academy
  // third; the rest follow in their earlier order.
  // Hays Academy, Duffer Golf and HG Oil: added on the owner's ask, 2026-10-13
  // ("add a Hays Hair Academy card ... a Duffer Golf card ... an HG Oil card";
  // "just have the most eye-catching, high-end description and then the website
  // link"). Same shape as FarmBooks and NWKS: description plus one live link, no
  // case-study link, no See it work. Every claim below is sourced; do not add a
  // number that is not in the source named next to it.
  //
  // Duffer Golf. Sources: duffergolf-site (live on duffergolf.net since the
  // 2026-10-05 cutover; the Lighthouse mobile scores 94/96/100 are from that
  // cutover's measured pass), duffer-partner-program (partner program, QR
  // course displays, Command Center) and the MarCommand Duffer notes.
  {
    title: "Duffer Golf",
    showcase: "duffer-golf",
    tags: "E-Commerce | Partner Program | MarCommand",
    description:
      "Duffer Golf builds golf simulator enclosures in Hoxie, Kansas. Preisser Solutions replaced their old site with a custom storefront on live Stripe payments that scores 94 to 100 on Google's mobile audit, then built the business behind it: a partner program with QR-tracked course displays and a MarCommand engine that follows every visitor to the sale.",
    // Duffer's own fabric and turf tokens (site/src/styles/global.css). Dark,
    // because the mark is light grey (#E1E1E1) on transparent.
    gradient: "linear-gradient(150deg, #17181A 0%, #1B2A1F 55%, #1B5A2C 100%)",
    // duffer-logo-light.png from duffergolf-site, trimmed to ink.
    image: "duffer-golf-12083041.webp",
    imageWidth: 680,
    imageHeight: 233,
    // Verified 2026-10-13: https://duffergolf.net -> 200, serving our build
    // (build.json). duffergolf.com is NOT theirs. DECISIONS/0002.
    liveUrl: "https://duffergolf.net",
  },
  // HG Oil Holdings. One card per client (it replaced the old "Automated
  // Inventory System" card). The OWNER chose what it describes, 2026-10-13:
  // "The hg oil one should be the coo [COI] engine and SWD engine"
  // (DECISIONS/0019). Sources: HG Oil/hg-swd README (74 disposal agreements;
  // one calculation feeds the A/P import, GL journal and owner statements) and
  // the ps-admin COI engine (AI reads each vendor's ACORD certificate, watches
  // expirations, chases renewals; its purpose is that a premium audit never
  // bills HG for an uninsured vendor). No outcome number: none is measured.
  {
    title: "HG Oil Holdings",
    showcase: "hg-oil",
    tags: "Oil + Gas | Saltwater Disposal Engine | COI Engine",
    description:
      "HG Oil Holdings runs 74 saltwater disposal agreements and a long roster of field vendors. Preisser Solutions built the two engines behind them: one turns each month's disposal volumes into the A/P import, GL journal and owner statements from a single calculation; the other reads every vendor's insurance certificate with AI and chases renewals before an audit can.",
    gradient: "linear-gradient(150deg, #FFFFFF 0%, #F0F4F8 55%, #DCE8F0 100%)",
    lightCard: true,
    // HG Oil's own header logo from hgoilholdings.com, restacked (pumpjack over
    // the wordmark) because the 10:1 original renders too small to read.
    image: "hg-oil-holdings-cd1a49d8.webp",
    imageWidth: 900,
    imageHeight: 265,
    // Verified 2026-10-13: https://hgoilholdings.com -> 200 (www). Their own
    // site, not built by us; it is the client link. DECISIONS/0002.
    liveUrl: "https://hgoilholdings.com",
  },
  // Hays Academy of Hair Design. Sources: hays-academy-redesign (site, lead
  // relay, compliance rehost) and the MarCommand Hays go-live notes (GA4, Meta,
  // Google Ads, client portal at portal.haysacademy.edu). No outcome number on
  // purpose: the redesign has not replaced the production domain yet, so there
  // is no before/after to quote.
  {
    title: "Hays Academy of Hair Design",
    showcase: "hays-academy",
    tags: "Beauty School | Website + CRM | MarCommand",
    description:
      "Hays Academy of Hair Design trains stylists on two Kansas campuses. Preisser Solutions rebuilt their web presence from the ground up, piped every inquiry straight into the school's CRM, and wired Google, Meta and Analytics into one MarCommand marketing engine, with a private portal where leadership sees which marketing actually produces leads.",
    // Hays' own cream and blush tokens (site/src/styles/tokens.css), so the
    // black lockup reads as it does on their site.
    gradient: "linear-gradient(150deg, #FDFBF8 0%, #FAF6F0 55%, #F7DCE7 100%)",
    lightCard: true,
    // ha-lockup.png from the redesign, trimmed to ink. Content-hashed name.
    image: "hays-academy-551b04de.webp",
    imageWidth: 440,
    imageHeight: 108,
    // The production domain now serves our redesign (cut over from the old
    // WordPress site). Verified 2026-10-31: https://haysacademy.edu -> 200,
    // Cloudflare, no wp-content. DECISIONS/0002.
    liveUrl: "https://haysacademy.edu",
  },
  // FarmBooks — flagship. Document pipeline + Schedule-F-ready books.
  {
    title: "FarmBooks",
    showcase: "farmbooks",
    outcome: "Tax season stopped being a data-entry month.",
    tags: "Farming | Document Pipeline | Bookkeeping",
    description:
      "A farm bookkeeper was retyping every co-op and dealer bill into a spreadsheet by hand, line by line, field by field, ahead of every tax season. Now a phone photo of the bill becomes categorized, Schedule-F-ready books. Anything the system is not certain about, and anything handwritten, goes to a person instead of being guessed at. Tax season stopped being a data-entry month.",
    // FarmBooks' own palette, not ours: its manifest declares #F2F2F7 and the
    // mark is gold #C9A227. Card runs light so the gold reads as the gold.
    gradient: "linear-gradient(150deg, #FDFCF7 0%, #F2F2F7 55%, #E8E4D6 100%)",
    lightCard: true,
    // No `href` on purpose. The card used to carry a "Read the case study"
    // link to /case-studies/farmbooks alongside the live link; the owner asked
    // for the case-study link off this card (2026-09-03) — with the real
    // product one tap away, a write-up about it is the weaker destination.
    // The /case-studies/farmbooks ROUTE still exists and stays in the sitemap;
    // only the card's link to it is gone. Do not "restore" this href.
    // Verified 2026-09-03: https://farm-books.com -> 200. See DECISIONS/0002.
    liveUrl: "https://farm-books.com",
    // Real FarmBooks mark — the actual PWA icon shipped at farm-books.com
    // (web/app/icon.svg, declared in web/app/manifest.ts).
    caseLogo: "/images/case-studies/farmbooks-logo.svg",
    caseLogoWidth: 48,
    caseLogoHeight: 48,
    logoClass: "ps-work-card-logo--farmbooks",
    logoWordmark: "FarmBooks",
  },
  // NWKS Encounter — the retreat website AND the administration system behind
  // it. Sits second because it is the widest client engagement on this grid:
  // the public site and the back office, both shipped.
  //
  // Named with the owner's approval, 2026-09-18 (docs/CANONICAL-PROJECTS.md).
  // The ministry is nameable; the people in it are NOT. No attendee, volunteer
  // or leader name, and no count read out of the live database, belongs on this
  // card or in any copy derived from it.
  {
    title: "NWKS Encounter",
    showcase: "nwks-encounter",
    outcome: "Executive visibility into the ministry, and 90% of the busy work automated.",
    tags: "Ministry | Admin Panel | AI + Automation",
    // OWNER-SUPPLIED FRAMING, 2026-09-18. He rejected the agent-authored
    // version outright ("the executive summary there is horrible... your
    // wording's awful") and dictated the substance: who they are, that
    // Preisser Solutions mapped their processes and busy work into one
    // custom-built administration panel, executive visibility, AI integrations,
    // and 90% of the busy work automated. Same precedent as ADR-0009 — the
    // owner's own copy ships. The 90% is HIS figure about HIS engagement, not a
    // measurement taken from the repository; do not attach a source to it and
    // do not "correct" it.
    //
    // 345 chars -> the "long" density bucket (>=300), and under FarmBooks' 377,
    // which is the longest description this panel is proven to hold. A
    // 607-character draft rendered clipped mid-sentence and never showed the
    // outcome line; the reveal panel does not scroll. Re-check the bucket and
    // the 320x568 clipping check if you edit this.
    description:
      "Northwest Kansas Encounter is a ministry in Northwest Kansas. Preisser Solutions mapped their business processes, use cases and busy work into one seamless, custom-built administration panel, with artificial intelligence integrations across the back office. The result: executive visibility into the ministry, and 90% of the busy work automated.",
    // A soft prairie-sage light card. It has to carry BOTH marks: the women's
    // lockup is solid black line art and the men's badge is yellow-and-white on
    // its own olive disc, so only a light face lets both read. It also stays
    // clear of FarmBooks' cream-and-gold directly above it.
    gradient: "linear-gradient(135deg, #F7F8F5 0%, #EBEEE6 55%, #DCE1D2 100%)",
    lightCard: true,
    // The two real Encounter marks stacked, men's above women's (owner,
    // 2026-09-18: "the actual men's and women's encounter logos on this, on top
    // of one another, not just the words"). Composed from the ministry's own
    // assets/men-logo-trim.jpg and assets/womens-mark.png: the men's stamp is
    // masked to a circle so its square olive plate does not read as a block on
    // the card, the women's mark is already transparent line art. 1:1.94 is far
    // taller than any other card asset, so it gets its own box in
    // work-card-reveal.css — the shared max-height: 50% would shrink it to ~92px
    // wide and make both marks illegible.
    // CONTENT-HASHED FILENAME, and it must stay that way. Shipped first as a
    // bare "nwks-encounter.webp": the original wordmark had already been served
    // under that name with `cache-control: public, max-age=2592000`, so after
    // the deploy the edge kept answering HIT with the OLD 1,318-byte / 296x47
    // wordmark (age 509s) while a cache-busted request returned the new
    // 76,080-byte / 700x1359 lockup. Every real visitor saw the old mark, and
    // the build, the deploy and a plain fetch all looked correct. Same fix as
    // 580f1c8 on the elara sprite: new bytes get a new name, so the cache key
    // changes with them. Re-hash the file if you ever regenerate it.
    image: "nwks-encounter-c4ccac09.webp",
    imageWidth: 700,
    imageHeight: 1359,
    // Verified 2026-09-18: https://nwksencounter.com -> 200, on the ministry's
    // own domain since the 2026-08-19 custom-domain cutover. Satisfies both
    // limbs of DECISIONS/0002 — the URL resolves 2xx and this client is not one
    // we anonymize.
    // No `href`, matching FarmBooks and Iron and Oak: every card that carries a
    // live product link has its case-study link removed, per the owner's
    // 2026-09-03 call that with the real thing one tap away a write-up about it
    // is the weaker destination. /case-studies/nwks-encounter still exists, is
    // in the sitemap, and is linked from the /case-studies grid.
    liveUrl: "https://nwksencounter.com",
  },
  // Alliant Insurance ecosystem MGU: AI Submission Processing (anonymized per privacy rules)
  // The Preisser Solutions back office — our own administration panel, on the
  // hub by ADR-0018. Invented data only on the stage; no client, amount or
  // bank descriptor here (ADR-0018 §4).
  {
    title: "The Preisser Solutions Back Office",
    outcome: "A deposit that will not guess: money is matched on evidence or held for a person.",
    tags: "Our Own Business | Bookkeeping | Automation",
    description:
      "Our own back office runs on the same kind of system we build for clients. Bank deposits arrive with almost nothing identifying who sent them, and an amount alone is not evidence of who paid. The matcher ties a deposit to an invoice only on the bank's own text plus an exact amount, and anything ambiguous waits for a person instead of being guessed at.",
    gradient: "linear-gradient(150deg, #0A1628 0%, #14243F 60%, #1F3558 100%)",
    href: "/case-studies/preisser-back-office",
    svgIcon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {/* Ledger card */}
        <rect x="8" y="10" width="32" height="28" rx="3" strokeOpacity="0.6" />
        <path d="M14 18h12M14 24h12M14 30h8" strokeOpacity="0.5" />
        {/* Matched amount tick */}
        <circle cx="33" cy="27" r="6" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeOpacity="0.9" />
        <path d="M30.5 27l1.8 1.8L36 25.5" strokeOpacity="0.9" />
      </svg>
    ),
  },
  {
    title: "An MGU Within the Alliant Insurance Ecosystem",
    outcome: "Zero missed renewals in the first six months.",
    tags: "AI Submission Processing | Insurance | Salesforce + Azure AI",
    description:
      "AI engine reads broker submissions (7–15 documents per submission), extracts structured data using dual competing AI models (Claude Opus + GPT cross-validation), and auto-populates Salesforce records. Eliminated manual data entry across systems where the same data was previously entered 3–5 times. Zero missed renewals in the first six months.",
    gradient: "linear-gradient(135deg, #0a1f3c 0%, #1590FF 100%)",
    caseLogo: "/images/case-studies/astrus-logo.png",
    caseLogoWidth: 2066,
    caseLogoHeight: 530,
  },
  // Chicago-area bus transportation operator: Power BI + Ops Automation (anonymized per privacy rules)
  {
    title: "A Chicago-Area Bus Transportation Operator",
    outcome: "Weekly reconciliation dropped from a full day",
    tags: "Power BI Dashboards | Ops Automation | Dispatch + AI Parsing",
    description:
      "Five Power BI dashboards (workforce planning, revenue/EBITDA, safety scorecard, FY26 goals, and routes/runs), plus AI BOL parsing, rate-confirmation parsing, and back-office reconciliation automation. Weekly reconciliation dropped from a full day to a 15-minute exception queue, with real-time load-level profitability for the first time.",
    gradient: "linear-gradient(135deg, #0F2744 0%, #1a3a6e 100%)",
    caseLogo: "/images/case-studies/sunrise-transportation-logo.svg",
    caseLogoWidth: 150,
    caseLogoHeight: 64,
  },
  // Iron and Oak Podcast
  {
    title: "The Iron and Oak Podcast",
    outcome: "Designed and built the full cinematic media brand",
    tags: "Custom Media Brand | 134 Pages | GSAP Cinematic",
    description:
      "Designed and built the full cinematic media brand from concept to launch: custom design system, 134 pre-rendered pages, GSAP-powered smooth scroll, dark and light modes, and a content architecture spanning 12 episodes and 109 questions.",
    gradient: "linear-gradient(135deg, #0d0d0d 0%, #1a1a1a 50%, #0f2010 100%)",
    image: "iron-oak.webp",
    imageWidth: 2048,
    imageHeight: 2048,
    // Verified 2026-09-03: https://theironandoakpodcast.com -> 200. See DECISIONS/0002.
    liveUrl: "https://theironandoakpodcast.com",
  },
  // Cassidy HVAC: Customer Reactivation
  {
    title: "AI Customer Reactivation Engine",
    outcome: "Reactivated 60%+ of dormant Cassidy HVAC customers within six weeks.",
    tags: "AI Outreach | Cassidy HVAC | Revenue Recovery",
    description:
      "Reactivated 60%+ of dormant Cassidy HVAC customers within six weeks. CRM-integrated AI generated hyper-personalized SMS and email outreach using each customer's service history, equipment age, and seasonal context, driving a 45%+ booking conversion lift.",
    gradient: "linear-gradient(135deg, #FFFFFF 0%, #F1F5F9 100%)",
    image: "cassidy-hvac-nobg.webp",
    imageWidth: 505,
    imageHeight: 100,
    lightCard: true,
  },
  // Wife Supply Co
  {
    title: "Wife Supply Co",
    outcome: "Built the entire AI-powered gifting platform",
    tags: "AI Commerce | Custom Build | Full Deployment",
    description:
      "Built the entire AI-powered gifting platform from concept to launch: a custom AI gift-matching engine, custom commerce front end, conversion-optimized funnels, and a brand-engineered design system that doesn't look like another Shopify store.",
    gradient: "linear-gradient(135deg, #F8FAFC 0%, #E2E8F0 100%)",
    image: "wife-supply.webp",
    imageWidth: 1024,
    imageHeight: 996,
    lightCard: true,
  },
  // Our own site (Preisser Solutions)
  {
    title: "PreisserSolutions.com",
    outcome: "A website built to work as a sales tool.",
    tags: "Custom Website | Lead Pipeline | Local + AI SEO",
    description:
      "Our own flagship site, built the same way we build yours: custom-coded in Next.js, React, and TypeScript, engineered for local SEO and AI search citation, and connected straight into the lead pipeline. A website built to work as a sales tool.",
    gradient: "linear-gradient(135deg, #0A1628 0%, #0F1D30 100%)",
    image: "preisser-solutions.webp",
    imageWidth: 1024,
    imageHeight: 1024,
  },
  // Alpha Matrix
  {
    title: "Alpha Matrix: Multi-Agent AI",
    outcome: "Six autonomous AI agents running in parallel",
    tags: "AI Architecture | Multi-Agent | Autonomous",
    description:
      "Six autonomous AI agents running in parallel: scanning, analyzing, scoring, and producing strategic output without human intervention. Developed in-house at Preisser Solutions as a working demonstration of multi-agent analytical infrastructure.",
    gradient: "linear-gradient(135deg, #0A1628 0%, #1a1040 50%, #0A1628 100%)",
    image: "preisser-solutions.webp",
    imageWidth: 1024,
    imageHeight: 1024,
    href: "/case-studies/alpha-matrix",
  },
  // After-Hours Call Triage
  {
    title: "After-Hours Call Triage",
    outcome: "This system answers calls, handles texts, qualifies urgency",
    tags: "AI Automation | Lead Capture | Routing",
    description:
      "Every call that goes to voicemail after 5 PM is a customer choosing your competitor by 8 AM. This system answers calls, handles texts, qualifies urgency, and routes the right ones to you, so you stop losing jobs while you sleep.",
    gradient: "linear-gradient(135deg, #1590FF 0%, #00D4AA 100%)",
    svgIcon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {/* Phone handset */}
        <path d="M14 6h20a2 2 0 0 1 2 2v26a2 2 0 0 1-2 2H14a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" strokeOpacity="0.6" />
        <circle cx="24" cy="33" r="1.5" fill="currentColor" stroke="none" />
        <path d="M20 10h8" strokeOpacity="0.5" />
        {/* Clock overlay */}
        <circle cx="35" cy="13" r="7" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeOpacity="0.9" />
        <path d="M35 10v3.5l2 1.5" strokeOpacity="0.9" />
      </svg>
    ),
  },
  // AI Invoice Processing
  {
    title: "AI Invoice Processing",
    outcome: "A proven pattern that eliminates the invoice backlog",
    tags: "Document Processing | AI Automation | Back-Office",
    description:
      "AI extracts vendor, line items, totals, and GL codes from any invoice format in seconds: no manual data entry, no missed approvals, no need to hire additional office staff to keep up with volume. A proven pattern that eliminates the invoice backlog without adding headcount.",
    gradient: "linear-gradient(135deg, #F59E0B 0%, #EF4444 100%)",
    svgIcon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {/* Receipt body */}
        <path d="M10 6h28v36l-4-3-4 3-4-3-4 3-4-3-4 3-4-3V6z" strokeOpacity="0.7" />
        <path d="M17 16h14" />
        <path d="M17 22h14" />
        <path d="M17 28h8" />
        {/* Checkmark badge */}
        <circle cx="36" cy="34" r="6" fill="currentColor" fillOpacity="0.2" stroke="currentColor" />
        <path d="M33 34l2 2 4-4" />
      </svg>
    ),
  },
  // AI Document Analysis
  {
    title: "AI Document Analysis",
    outcome: "Stop paying skilled people to do copy-paste work.",
    tags: "AI Automation | Workflow Integration | Efficiency",
    description:
      "This system reads contracts, invoices, permits, and any other document your team currently re-types by hand, then extracts the data and puts it exactly where it needs to go. Stop paying skilled people to do copy-paste work.",
    gradient: "linear-gradient(135deg, #1E293B 0%, #334155 100%)",
    svgIcon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {/* Document with folded corner */}
        <path d="M12 4h20l8 8v32H12V4z" strokeOpacity="0.7" />
        <path d="M32 4v8h8" strokeOpacity="0.5" />
        <path d="M18 20h12" strokeOpacity="0.6" />
        <path d="M18 26h8" strokeOpacity="0.6" />
        {/* Magnifying glass */}
        <circle cx="30" cy="34" r="6" strokeOpacity="0.9" />
        <path d="M34.5 38.5L39 43" strokeOpacity="0.9" />
      </svg>
    ),
  },
  // Custom AI Fitness Agent
  {
    title: "Custom AI Fitness Agent",
    // Ink measured +8.68px off the card centre at 390x844; the artwork sits
    // low inside its own viewBox while the box itself is centred exactly.
    iconNudgeY: "-8.68%",
    outcome: "We built an AI agent that generates personalized fitness and nutrition regimens",
    tags: "Custom AI Agent | Personalization | Data",
    description:
      "We built an AI agent that generates personalized fitness and nutrition regimens, work that previously required a human expert for every client. This is a proof of concept for any business where expert knowledge gets repeated hundreds of times a day.",
    gradient: "linear-gradient(135deg, #10B981 0%, #059669 100%)",
    svgIcon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {/* Heartbeat line */}
        <polyline points="4,26 12,26 16,16 20,36 24,22 28,26 44,26" strokeOpacity="0.9" />
        {/* Dumbbell */}
        <path d="M10 38h6" />
        <rect x="7" y="36" width="3" height="4" rx="1" fill="currentColor" fillOpacity="0.2" stroke="currentColor" />
        <rect x="16" y="36" width="3" height="4" rx="1" fill="currentColor" fillOpacity="0.2" stroke="currentColor" />
        <path d="M32 38h6" />
        <rect x="29" y="36" width="3" height="4" rx="1" fill="currentColor" fillOpacity="0.2" stroke="currentColor" />
        <rect x="38" y="36" width="3" height="4" rx="1" fill="currentColor" fillOpacity="0.2" stroke="currentColor" />
      </svg>
    ),
  },
  // AI Email Digest System
  {
    title: "AI Email Digest System",
    outcome: "One briefing. Every morning.",
    tags: "AI Automation | Email Management | Productivity",
    description:
      "One briefing. Every morning. Every important email from the last 24 hours: summarized, prioritized, and ready for decisions. Built for the business owner who loses their first productive hour to an inbox full of noise.",
    gradient: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
    svgIcon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {/* Open envelope */}
        <rect x="4" y="12" width="40" height="28" rx="3" strokeOpacity="0.7" />
        <path d="M4 15l20 14 20-14" strokeOpacity="0.8" />
        {/* Sparkle marks */}
        <path d="M36 6l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" fill="currentColor" fillOpacity="0.8" stroke="none" />
        <path d="M42 10l0.6 1.8 1.8 0.6-1.8 0.6-0.6 1.8-0.6-1.8-1.8-0.6 1.8-0.6z" fill="currentColor" fillOpacity="0.6" stroke="none" />
      </svg>
    ),
  },
  // Hiring Pipeline & AI Screener
  {
    title: "Hiring Pipeline & AI Screener",
    // Ink measured -7.32px off the card centre at 390x844; the artwork sits
    // high inside its own viewBox while the box itself is centred exactly.
    iconNudgeY: "7.32%",
    outcome: "Applications come in, the AI ranks and screens them against your criteria",
    tags: "Google Workspace | Apps Script | AI Agent",
    description:
      "Applications come in, the AI ranks and screens them against your criteria, and qualified candidates surface to the top, automatically. No more spreadsheet tracking, no more \"I think we already called that one,\" no more losing good applicants because nobody followed up fast enough.",
    gradient: "linear-gradient(135deg, #0EA5E9 0%, #2563EB 100%)",
    svgIcon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {/* Funnel */}
        <path d="M8 10h32l-12 14v14l-8-4V24L8 10z" strokeOpacity="0.7" fill="currentColor" fillOpacity="0.1" />
        {/* Person silhouettes at top of funnel */}
        <circle cx="16" cy="5" r="2.5" strokeOpacity="0.8" />
        <path d="M12 10c0-2.2 1.8-4 4-4s4 1.8 4 4" strokeOpacity="0.5" />
        <circle cx="32" cy="5" r="2.5" strokeOpacity="0.8" />
        <path d="M28 10c0-2.2 1.8-4 4-4s4 1.8 4 4" strokeOpacity="0.5" />
      </svg>
    ),
  },
  // Agentic AI Coding Specialists
  {
    title: "Agentic AI Coding Specialists",
    outcome: "This is the toolset behind our speed.",
    tags: "AI Architecture | Agentic Coding | Claude Code",
    description:
      "Built specialized agentic coding models: AI systems that don\u2019t just generate code, they architect, debug, and ship entire projects autonomously. Each agent is tuned for a specific domain: web development, automation pipelines, data analysis. This is the toolset behind our speed.",
    gradient: "linear-gradient(135deg, #7C3AED 0%, #2563EB 50%, #1590FF 100%)",
    svgIcon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="6" y="8" width="36" height="28" rx="3" strokeOpacity="0.7" />
        <path d="M16 18l-5 5 5 5" strokeOpacity="0.9" />
        <path d="M32 18l5 5-5 5" strokeOpacity="0.9" />
        <path d="M27 16l-6 16" strokeOpacity="0.6" />
        <circle cx="24" cy="42" r="2" fill="currentColor" fillOpacity="0.5" stroke="none" />
        <path d="M20 44h8" strokeOpacity="0.4" />
      </svg>
    ),
  },
  // Custom Local AI Models
  {
    title: "Custom Local AI Models",
    outcome: "Designed and deployed custom AI models that run locally",
    tags: "AI Engineering | Local Deployment | Custom Training",
    description:
      "Designed and deployed custom AI models that run locally: no cloud dependency, no data leaving your network. Tuned for specific business operations with proprietary logic built in. When off-the-shelf AI doesn\u2019t fit the problem, we build one that does.",
    gradient: "linear-gradient(135deg, #0F172A 0%, #1E293B 40%, #7C3AED 100%)",
    svgIcon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="10" y="14" width="28" height="22" rx="2" strokeOpacity="0.7" />
        <path d="M10 20h28" strokeOpacity="0.4" />
        <circle cx="24" cy="30" r="4" strokeOpacity="0.8" />
        <path d="M24 26v-6" strokeOpacity="0.5" />
        <path d="M18 8h12" strokeOpacity="0.4" />
        <path d="M22 8v6" strokeOpacity="0.4" />
        <path d="M26 8v6" strokeOpacity="0.4" />
        <circle cx="15" cy="17" r="1" fill="currentColor" fillOpacity="0.6" stroke="none" />
        <circle cx="19" cy="17" r="1" fill="currentColor" fillOpacity="0.4" stroke="none" />
      </svg>
    ),
  },
  // AI Trend & Behavioral Analysis
  {
    title: "AI Trend & Behavioral Analysis",
    outcome: "Built AI models that calculate economic trends",
    tags: "AI Research | Predictive Modeling | Economics",
    description:
      "Built AI models that calculate economic trends and map psychological behavior patterns: systems that process market signals, consumer data, and behavioral indicators to surface insights no spreadsheet or manual analysis can produce.",
    gradient: "linear-gradient(135deg, #1590FF 0%, #6366F1 50%, #EC4899 100%)",
    svgIcon: (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 38l10-12 8 6 8-14 10-6" strokeOpacity="0.9" />
        <circle cx="16" cy="26" r="2" strokeOpacity="0.6" fill="currentColor" fillOpacity="0.15" />
        <circle cx="24" cy="32" r="2" strokeOpacity="0.6" fill="currentColor" fillOpacity="0.15" />
        <circle cx="32" cy="18" r="2" strokeOpacity="0.6" fill="currentColor" fillOpacity="0.15" />
        <circle cx="42" cy="12" r="2" strokeOpacity="0.6" fill="currentColor" fillOpacity="0.15" />
        <path d="M6 42h36" strokeOpacity="0.3" />
        <path d="M6 42V6" strokeOpacity="0.3" />
      </svg>
    ),
  },
];

export function CaseStudies() {
  const trackRef = useRef<HTMLDivElement>(null);
  // Which card's detail panel is open. One at a time, every viewport — the
  // reveal is no longer mobile-only, so this is not "activeMobileCard".
  const [openCard, setOpenCard] = useState<number | null>(null);
  // scrollLeft at the moment a card was opened. Focusing the toggle button can
  // make the browser scroll the card into view, which fires onScroll and used
  // to slam the panel shut on the very click that opened it. Only a real user
  // scroll (> 24px away from where we started) counts as "moving on".
  const scrollAtOpenRef = useRef(0);

  // Hover opens the panel on a real pointer; tap still toggles it on touch.
  //
  // Owner, 2026-09-18: "You shouldn't have to click for more when you hover on
  // those tiles on desktop. It should pull up the thing, and then you click the
  // actual link to go look at it."
  //
  // This drives the SAME `openCard` state a click does, deliberately, rather
  // than revealing the panel in CSS off `:hover`. The panel's links are inert
  // until the card is open — `pointer-events: auto` is gated on
  // `.ps-work-card--open` (work-card-reveal.css:247) and the component gives
  // them `tabIndex -1` / `aria-hidden` when closed. A CSS-only hover would
  // paint the panel while leaving every link unclickable and unfocusable,
  // which is precisely the failure being reported, pointed the other way.
  //
  // Gated on `(hover: hover) and (pointer: fine)` and read in an effect, not at
  // module scope, because matchMedia does not exist during the static export's
  // prerender. A coarse pointer keeps the tap-to-toggle behaviour, so nothing
  // depends on a :hover that touch never clears.
  const [hoverOpens, setHoverOpens] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const apply = () => setHoverOpens(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  // Entry fade for the bottom affordance + its scrim.
  //
  // A 240ms fade was authored on .ps-work-card__bob in globals.css, but its
  // ONLY triggers were :hover — gated behind `pointer: fine` — and
  // :focus-visible. On a phone neither ever fires, so the label and its
  // gradient simply translated in at the scroll's own speed (measured
  // 34.0px/frame, settled by t~293ms). The owner called that "it jerks one in
  // real quick instead of fading it in" (2026-09-04).
  //
  // A `data-` attribute, not a class: this element's className is a React
  // prop that CHANGES when the card opens (see the className array below), so
  // a class added via classList.add would be wiped on the very first tap and
  // — the observer having already unobserved — would never come back. React
  // does not touch attributes it did not set. Same reasoning and same idiom
  // as hero.tsx:137-139.
  //
  // The arming class goes on the TRACK so the hidden state cannot exist
  // without JS: no script, no `--reveal`, nothing is ever at opacity 0.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const cards = Array.from(
      track.querySelectorAll<HTMLElement>(".ps-work-card")
    );
    if (cards.length === 0) return;

    track.classList.add("ps-work-track--reveal");

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // Reduced motion short-circuits to the final state in the effect AND in
    // CSS, matching card-visuals.tsx:860-868.
    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      cards.forEach((card) => {
        card.dataset.revealed = "true";
      });
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          (entry.target as HTMLElement).dataset.revealed = "true";
          io.unobserve(entry.target);
        });
      },
      // Viewport, not the track: with the track as root, every card that is
      // horizontally in view would reveal while the section is still below
      // the fold, and the first fade would be spent unseen.
      { threshold: 0.35 }
    );

    cards.forEach((card) => io.observe(card));
    return () => io.disconnect();
  }, []);

  // ── Showcase window state (ADR-0020, ADR-0023) ─────────────────────
  // The window owns its own closing (hover: 400 ms after the pointer leaves it;
  // pinned: close button, Escape, scrim). The card only decides when to open.
  // `armed`: hover intent has BEGUN on this card (the pointer moved onto it) but not yet held for 280 ms.
  // The window is mounted then, invisible and untouchable, so it is built before it shows. (It used to start
  // the client's site loading too; that start-up now waits for the window to come in, see ShowcaseLayer.)
  // Intent dropped: it unmounts.
  const [ShowcaseLayer, setShowcaseLayer] = useState<ShowcaseLayerModule["default"] | null>(() => showcaseLayerModule?.default ?? null);
  // `shell`: tapped before the window's code or the client's data was here, so the home page's own shell
  // came up first; the window takes over once both are here and the shell has finished coming in.
  const [showcase, setShowcase] = useState<{ slug: ShowcaseSlug; anchor: HTMLElement; mode: LayerMode; armed?: boolean; shell?: boolean } | null>(null);
  const [, setArrived] = useState(0);
  const [shellIn, setShellIn] = useState(false);
  useEffect(() => {
    if (!showcase?.shell) return;
    let on = true;
    loadShowcase(showcase.slug).then(
      () => on && setArrived((n) => n + 1),
      () => on && setShowcase(null),
    );
    return () => {
      on = false;
    };
  }, [showcase]);
  // A window is wanted and its code is not held yet: fetch it, and if that fails the window does not open.
  useEffect(() => {
    if (!showcase || ShowcaseLayer) return;
    let on = true;
    loadShowcaseLayer().then(
      (m) => on && setShowcaseLayer(() => m.default),
      () => on && setShowcase(null),
    );
    return () => {
      on = false;
    };
  }, [showcase, ShowcaseLayer]);
  const intentTimer = useRef<number | undefined>(undefined);
  // Hover intent (design spec §2.2): 280 ms after a REAL pointermove over the card, and no wheel or
  // scroll in the last 400 ms. Without the last two, a visitor wheel-scrolling the page gets a
  // page-sized window popped under a pointer that never moved (browsers send a synthetic move
  // after a scroll), and the window then swallows the wheel.
  const lastScroll = useRef(0);
  // Hover intent needs the hand to move: a pointer merely resting on a card when the page loads, or when
  // the page moves under it, gets mousemoves from the browser at the same spot (critic r2: a parked
  // pointer opened the window as the page loaded). A move counts only if it is not where the last one was.
  const pointer = useRef<{ prev: { x: number; y: number } | null; cur: { x: number; y: number } | null }>({ prev: null, cur: null });
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      pointer.current.prev = pointer.current.cur;
      pointer.current.cur = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener("mousemove", onMove, { passive: true, capture: true });
    return () => window.removeEventListener("mousemove", onMove, { capture: true });
  }, []);
  // What pressed last (pointerdown): "touch" (or pen) opens the window in a transition, anything else at once.
  const lastPress = useRef<"touch" | "other">("other");
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      lastPress.current = e.pointerType === "mouse" ? "other" : "touch";
    };
    const onKey = () => {
      lastPress.current = "other";
    };
    window.addEventListener("pointerdown", onDown, { passive: true, capture: true });
    window.addEventListener("keydown", onKey, { passive: true, capture: true });
    return () => {
      window.removeEventListener("pointerdown", onDown, { capture: true });
      window.removeEventListener("keydown", onKey, { capture: true });
    };
  }, []);
  const handMoved = () => {
    const { prev, cur } = pointer.current;
    return !!(prev && cur && (prev.x !== cur.x || prev.y !== cur.y));
  };
  useEffect(() => {
    const mark = () => {
      lastScroll.current = performance.now();
      window.clearTimeout(intentTimer.current);
      intentTimer.current = undefined;
      setShowcase((cur) => (cur?.armed ? null : cur));
    };
    window.addEventListener("wheel", mark, { passive: true });
    window.addEventListener("scroll", mark, { passive: true, capture: true });
    return () => {
      window.removeEventListener("wheel", mark);
      window.removeEventListener("scroll", mark, { capture: true });
    };
  }, []);

  // The window's code and every client's data are fetched while the visitor is still scrolling toward the
  // cards (idle, once), not on the tap: fetched on the tap they put ~0.45 s (Chromium, Firefox) to ~0.9 s
  // (WebKit) between a phone tap and the first frame of the sheet (critic r2 W2). ~75 kB gzipped in all.
  useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof IntersectionObserver === "undefined") return;
    const slugs = caseStudyCards.map((c) => c.showcase).filter((x): x is ShowcaseSlug => !!x);
    let idle = 0;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        const fetchAll = () => {
          loadShowcaseLayer().then((m) => setShowcaseLayer(() => m.default), () => {});
          // each client's website still too, fetched and decoded, so the window grows already holding it (~250 kB for
          // the five at one width)
          slugs.forEach((slug) => warmShowcase(slug));
        };
        idle = window.requestIdleCallback ? window.requestIdleCallback(fetchAll, { timeout: 1500 }) : window.setTimeout(fetchAll, 200);
      },
      { rootMargin: "800px 0px" },
    );
    io.observe(track);
    return () => {
      io.disconnect();
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
    };
  }, []);

  const warm = useCallback((slug: ShowcaseSlug) => {
    loadShowcaseLayer().then((m) => setShowcaseLayer(() => m.default), () => {});
    warmShowcase(slug, true);
    // Warm the connection to the client's live site (spec §3.3 idle): a preconnect only, no frame yet.
    loadShowcase(slug)
      .then((c) => {
        const web = c.beats.find((b) => b.kind === "website");
        if (!web || web.kind !== "website" || web.live.frame === "off") return;
        const origin = new URL(web.live.src).origin;
        if (document.head.querySelector(`link[rel="preconnect"][href="${origin}"]`)) return;
        const link = document.createElement("link");
        link.rel = "preconnect";
        link.href = origin;
        document.head.appendChild(link);
      })
      .catch(() => {});
  }, []);

  function showcaseMove(slug: ShowcaseSlug, el: HTMLElement) {
    if (window.innerWidth < 900 || (showcase && !showcase.armed)) return;
    // A move this soon after a wheel or scroll is the browser's synthetic one, not the visitor's hand.
    if (performance.now() - lastScroll.current < 400) return;
    if (!handMoved()) return;
    if (intentTimer.current !== undefined) return;
    warm(slug);
    setShowcase((cur) => cur ?? { slug, anchor: el, mode: "hover", armed: true });
    intentTimer.current = window.setTimeout(() => {
      intentTimer.current = undefined;
      if (performance.now() - lastScroll.current < 400) {
        setShowcase((cur) => (cur?.armed ? null : cur));
        return;
      }
      setShowcase((cur) => (cur?.armed && cur.slug === slug ? { ...cur, armed: false } : cur ?? { slug, anchor: el, mode: "hover" }));
    }, 280);
  }

  function showcaseLeave() {
    window.clearTimeout(intentTimer.current);
    intentTimer.current = undefined;
    setShowcase((cur) => (cur?.armed ? null : cur));
  }

  function showcaseActivate(slug: ShowcaseSlug, el: HTMLElement) {
    window.clearTimeout(intentTimer.current);
    intentTimer.current = undefined;
    warm(slug);
    // Code and data here (the usual case): the window itself opens. Not yet: the shell answers now.
    const ready = !!showcaseLayerModule && !!peekShowcase(slug) && !!SHELL[slug];
    const next = { slug, anchor: el, mode: "pinned" as const, ...(ready || !SHELL[slug] ? {} : { shell: true }) };
    // The shell's "come in" flag is cleared HERE, before the shell mounts. Cleared in an effect after it, it wiped
    // the shell's own signal: under reduced motion the shell says it has come in during its mount effect, which runs
    // before this component's effects, and the phone stayed on the shell for good (lead 2026-11-22, bench g2).
    setShellIn(false);
    // After a touch, a transition rather than the click's own synchronous render: the card's pressed state (set at
    // pointerdown) gets its frame before the window's commit (WebKit: that render held the first frame 120-250 ms).
    // A mouse or a key opens at once (a transition yields, and there is no pressed state to show meanwhile:
    // desktop 4x CPU went 133 -> 195 ms to the first change).
    if (lastPress.current === "touch") startTransition(() => setShowcase(next));
    else setShowcase(next);
  }

  function scrollTrack(direction: "left" | "right") {
    if (!trackRef.current) return;
    const scrollAmount = 316; // card width (300) + gap (16)
    trackRef.current.scrollBy({
      left: direction === "right" ? scrollAmount : -scrollAmount,
      behavior: "smooth",
    });
  }

  function handleCardToggle(index: number) {
    scrollAtOpenRef.current = trackRef.current?.scrollLeft ?? 0;
    // Toggle: activate the same card to close, a different card to switch
    setOpenCard((prev) => (prev === index ? null : index));
  }

  // Close the panel when the user scrolls the track (they're moving on)
  function handleTrackScroll() {
    if (openCard === null) return;
    const now = trackRef.current?.scrollLeft ?? 0;
    if (Math.abs(now - scrollAtOpenRef.current) > 24) {
      setOpenCard(null);
    }
  }

  return (
    <section className="ps-work" id="case-studies" aria-labelledby="work-heading">
      <div className="ps-work-header">
        <div>
          <span className="ps-eyebrow ps-eyebrow--light">OUR WORK</span>
          {/*
            One heading, two colours. The h2's full text content is still
            "Real Projects. Real Results." — the whitespace between the two
            spans is preserved in the markup, so assistive tech announces one
            heading, not two fragments (verified: ariaSnapshot returns a
            single `heading "Real Projects. Real Results." [level=2]` in
            Chromium, Firefox and WebKit, both themes). Do NOT split this into two headings
            and do NOT add ARIA here; the accessible name is already correct.
            Same accent device as the hero's final pillar line
            (globals.css:1480) and the removed Why Us tagline (ADR-0030): first half keeps the
            heading's own colour, second half takes --theme-accent-text.
          */}
          <h2 id="work-heading" className="ps-section-heading ps-section-heading--light">
            <span className="ps-work-heading__lead">Real Projects.</span>{" "}
            <span className="ps-work-heading__accent">Real Results.</span>
          </h2>
        </div>
        {/* Nav arrows — hidden on mobile via CSS (touch scroll is native) */}
        <div className="ps-work-nav" aria-label="Scroll case studies">
          <button
            className="ps-work-nav-btn"
            onClick={() => scrollTrack("left")}
            aria-label="Scroll left"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M10 12L6 8L10 4"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <button
            className="ps-work-nav-btn"
            onClick={() => scrollTrack("right")}
            aria-label="Scroll right"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M6 4L10 8L6 12"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>

      <div className="ps-work-track" ref={trackRef} role="list" onScroll={handleTrackScroll}>
        {caseStudyCards.map((study, index) => {
          const isOpen = openCard === index;
          const panelId = `ps-work-panel-${index}`;
          // Per-card type scale, from the client's 2026-09-04 note: the
          // panel should be "sized to fit the card on a card by card basis".
          // Copy runs 219-377 characters across the eighteen cards, so one
          // fixed size has to serve the longest and leaves the other
          // fifteen under-set — which is what made the panel look
          // bottom-weighted and half-empty.
          //
          // Computed from the static data at render, so this is baked into
          // the SSG HTML: no runtime measuring, no reflow, no flash of
          // wrong size. Boundaries sit inside natural gaps in the length
          // distribution (290|339 and 261|275), not next to a real value,
          // so a copy edit of a character or two cannot flip a card into a
          // different size. If you change a description, re-check the
          // bucket AND re-run the 320x568 clipping check.
          const copyLength = study.description.length;
          const density =
            copyLength >= 300 ? "long" : copyLength >= 268 ? "mid" : "short";
          // NOTE: `outcome` deliberately does NOT feed `density` — density is
          // computed from `description.length` only, so adding an outcome line
          // cannot move a card between size buckets.
          // Defensive: `href` is meant to be an internal route, but if one is
          // ever absolute it must still get the new-tab treatment.
          const hrefIsExternal = study.href ? /^https?:\/\//.test(study.href) : false;
          return (
            <article
              key={`${study.title}-${index}`}
              className={[
                "ps-work-card",
                study.lightCard ? "ps-work-card--light" : "",
                isOpen ? "ps-work-card--open" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              data-density={density}
              data-has-outcome={study.outcome ? "true" : undefined}
              style={
                study.iconNudgeY
                  ? ({ "--ps-icon-nudge-y": study.iconNudgeY } as React.CSSProperties)
                  : undefined
              }
              role="listitem"
              onMouseMove={hoverOpens && study.showcase ? (e) => showcaseMove(study.showcase!, e.currentTarget) : undefined}
              onMouseEnter={hoverOpens ? (e) => {
                if (study.showcase) {
                  warm(study.showcase);
                  return;
                }
                scrollAtOpenRef.current = trackRef.current?.scrollLeft ?? 0;
                setOpenCard(index);
              } : undefined}
              onMouseLeave={hoverOpens ? () => {
                if (study.showcase) {
                  showcaseLeave();
                  return;
                }
                // Only close if this card is the one open, so a pointer leaving
                // card A after the user has already hovered card B cannot shut B.
                setOpenCard((prev) => (prev === index ? null : prev));
              } : undefined}
            >
              {/* Gradient background layer */}
              <div
                className="ps-work-card-bg"
                style={{ background: study.gradient }}
                aria-hidden="true"
              />

              {/* Logo/image centered on the card */}
              {study.caseLogo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}${study.caseLogo}`}
                  alt={study.title}
                  loading="lazy"
                  width={study.caseLogoWidth}
                  height={study.caseLogoHeight}
                  className={`ps-work-card-logo ps-work-card-logo--company${
                    study.logoClass ? ` ${study.logoClass}` : ""
                  }`}
                />
              ) : null}
              {study.caseLogo && study.logoWordmark ? (
                <span className="ps-work-card-wordmark" aria-hidden="true">
                  {study.logoWordmark}
                </span>
              ) : study.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/images/cases/${study.image}`}
                  alt={study.title}
                  loading="lazy"
                  width={study.imageWidth}
                  height={study.imageHeight}
                  className={`ps-work-card-logo${study.title === "TylerPreisser.com" ? " ps-work-card-logo--headshot" : ""}`}
                />
              ) : study.svgIcon ? (
                <div className="ps-work-card-icon" aria-hidden="true">{study.svgIcon}</div>
              ) : null}

              {/* The card is NOT an anchor any more. It used to be, on the two
                  cards with an `href`, which made a click navigate instead of
                  inform and made it impossible to put a link in the panel
                  without nesting <a> inside <a>. The whole card face is now a
                  disclosure button, and every link lives inside the panel as a
                  sibling of that button — so no anchor is ever nested. */}
              {study.showcase ? (
                <button
                  type="button"
                  className="ps-work-card__toggle"
                  aria-haspopup="dialog"
                  aria-expanded={showcase?.slug === study.showcase && !showcase.armed}
                  aria-label={`${study.title}: see their website and what we built them`}
                  onPointerEnter={(e) => {
                    if (e.pointerType !== "mouse") warm(study.showcase!);
                  }}
                  // The card gives under the finger at once (a frame, before anything else has to happen).
                  onPointerDown={(e) => {
                    if (e.pointerType === "mouse") return;
                    const card = e.currentTarget.closest("article");
                    if (!card) return;
                    card.setAttribute("data-pressed", "");
                    window.setTimeout(() => card.removeAttribute("data-pressed"), 450);
                  }}
                  onPointerCancel={(e) => e.currentTarget.closest("article")?.removeAttribute("data-pressed")}
                  onClick={(e) => showcaseActivate(study.showcase!, e.currentTarget.closest("article") as HTMLElement)}
                />
              ) : (
                <button
                  type="button"
                  className="ps-work-card__toggle"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  aria-label={`Details for ${study.title}`}
                  onClick={() => handleCardToggle(index)}
                />
              )}

              {/* Detail panel. Kept at opacity 0 rather than display:none so the
                  title and description stay in the SSG HTML for AI crawlers;
                  aria-hidden + tabIndex -1 keep the collapsed copy out of the
                  screen-reader flow and out of the tab order, so nothing is
                  focusable while invisible. */}
              <div id={panelId} className="ps-work-card__panel" aria-hidden={!isOpen || undefined}>
                <div className="ps-work-card__panel-scroll">
                  <h3 className="ps-work-card__panel-title">{study.title}</h3>
                  <span className="ps-visually-hidden">{study.tags}</span>
                  <p className="ps-work-card__panel-body">{study.description}</p>
                </div>

                {(study.href || study.liveUrl) && (
                  <div className="ps-work-card__panel-links">
                    {study.href && (
                      <a
                        className="ps-work-card__panel-link ps-work-card__panel-link--case"
                        href={study.href}
                        target={hrefIsExternal ? "_blank" : undefined}
                        rel={hrefIsExternal ? "noopener noreferrer" : undefined}
                        aria-label={`Read the ${study.title} case study`}
                        tabIndex={isOpen ? undefined : -1}
                      >
                        Read the case study
                        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                          <path d="M3 8h10M9 3l5 5-5 5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </a>
                    )}
                    {study.liveUrl && (
                      <a
                        className="ps-work-card__panel-link ps-work-card__panel-link--live"
                        href={study.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        tabIndex={isOpen ? undefined : -1}
                      >
                        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                          <path d="M6.5 9.5a3 3 0 0 0 4.24 0l2.12-2.12a3 3 0 0 0-4.24-4.24l-.7.7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                          <path d="M9.5 6.5a3 3 0 0 0-4.24 0L3.14 8.62a3 3 0 0 0 4.24 4.24l.7-.7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                        </svg>
                        Visit {liveUrlLabel(study.liveUrl)}
                        <span className="ps-visually-hidden"> (opens in a new tab)</span>
                      </a>
                    )}
                  </div>
                )}
              </div>

              {/* Affordance — bottom-left, text-only with a subtle vertical bob.
                  Reveal is click/tap driven on every viewport now, so the
                  pointer-device label says "Click for more"; touch devices get
                  "Tap for more" via CSS @media (hover: none).
                  Decorative only (aria-hidden); a11y is on the toggle button. */}
              <div className="ps-work-card__bob" aria-hidden="true">
                <span className="ps-work-card__bob-label ps-work-card__bob-label--hover">Click for more</span>
                <span className="ps-work-card__bob-label ps-work-card__bob-label--tap">Tap for more</span>
              </div>
            </article>
          );
        })}
      </div>

      <p className="ps-work-swipe-hint" aria-hidden="true">
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
          style={{ display: "inline-block", verticalAlign: "middle", marginRight: "4px" }}
        >
          <path
            d="M1 8h14M9 2l6 6-6 6"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        Swipe to explore
      </p>

      {showcase && showcase.shell && !(ShowcaseLayer && peekShowcase(showcase.slug) && shellIn) ? (
        <ShowcaseShell
          key={`shell:${showcase.slug}`}
          name={SHELL[showcase.slug].name}
          domain={SHELL[showcase.slug].domain}
          ground={SHELL[showcase.slug].ground}
          anchor={showcase.anchor}
          onClose={() => setShowcase(null)}
          onEntered={() => setShellIn(true)}
        />
      ) : null}
      {showcase && ShowcaseLayer && (!showcase.shell || (peekShowcase(showcase.slug) && shellIn)) ? (
        <ShowcaseBoundary key={`${showcase.slug}:${showcase.mode}`} onFail={() => setShowcase(null)}>
        <ShowcaseLayer
          key={`${showcase.slug}:${showcase.mode}`}
          slug={showcase.slug}
          anchor={showcase.anchor}
          mode={showcase.mode}
          armed={!!showcase.armed}
          handoff={!!showcase.shell}
          onClose={() => setShowcase(null)}
        />
        </ShowcaseBoundary>
      ) : null}
    </section>
  );
}
