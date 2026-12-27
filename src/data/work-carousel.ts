/**
 * All 22 Client Work cards for the homepage carousel (CAP-012) plus inline
 * ShowcaseShell metadata so WorkCarousel has zero compile-time dependency on
 * showcase internals (`src/data/showcase/*`).
 *
 * Order is exact and owner-approved (DEC-004, DEC-014, DEC-036, DEC-041):
 *   1-5: Duffer Golf, HG Oil Holdings (client: SWD + COI engines),
 *        Hays Academy of Hair Design, FarmBooks, NWKS Encounter (5 showcases)
 *   6-22: 17 inline disclosure cards (anonymized clients stay anonymized;
 *         liveUrl only on verified 2xx non-anonymized domains).
 */

import type { ShowcaseClientId, ShowcaseShellProps } from "@/types/showcase";

export interface ShowcaseShellMeta {
  readonly name: string;
  readonly domain: string;
  readonly ground: NonNullable<ShowcaseShellProps["ground"]>;
}

export const SHOWCASE_SHELL_META: Readonly<Record<ShowcaseClientId, ShowcaseShellMeta>> = {
  "duffer-golf": {
    name: "Duffer Golf",
    domain: "duffergolf.net",
    ground: { desk: "#13331c", phone: "#111111" },
  },
  "hg-oil": {
    name: "HG Oil",
    domain: "hgoilholdings.com",
    ground: { desk: "#060606", phone: "#050505" },
  },
  "hays-academy": {
    name: "Hays Academy",
    domain: "haysacademy.edu",
    ground: { desk: "#e6cdda", phone: "#fdfbf7" },
  },
  farmbooks: {
    name: "FarmBooks",
    domain: "farm-books.com",
    ground: { desk: "#ede0bc", phone: "#ece1c0" },
  },
  "nwks-encounter": {
    name: "NWKS Encounter",
    domain: "nwksencounter.com",
    ground: { desk: "#f3f3ec", phone: "#fbf8f2" },
  },
};

export type WorkCardIconId =
  | "back-office"
  | "call-triage"
  | "invoice-processing"
  | "document-analysis"
  | "fitness-agent"
  | "email-digest"
  | "hiring-screener"
  | "coding-specialists"
  | "local-ai"
  | "trend-analysis";

export interface WorkCardData {
  readonly title: string;
  readonly tags: string;
  readonly description: string;
  readonly gradient: string;
  readonly image?: string;
  readonly imageWidth?: number;
  readonly imageHeight?: number;
  readonly caseLogo?: string;
  readonly caseLogoWidth?: number;
  readonly caseLogoHeight?: number;
  readonly iconId?: WorkCardIconId;
  readonly lightCard?: boolean;
  readonly logoClass?: string;
  readonly logoWordmark?: string;
  readonly href?: string;
  readonly liveUrl?: string;
  readonly outcome?: string;
  readonly iconNudgeY?: string;
  readonly showcase?: ShowcaseClientId;
}

export function liveUrlLabel(url: string): string {
  return url
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/+$/, "");
}

export function cardDensity(description: string): "short" | "mid" | "long" {
  const len = description.length;
  if (len >= 300) return "long";
  if (len >= 268) return "mid";
  return "short";
}

export const WORK_CARDS: readonly WorkCardData[] = [
  {
    title: "Duffer Golf",
    showcase: "duffer-golf",
    tags: "E-Commerce | Partner Program | MarCommand",
    description:
      "Duffer Golf builds golf simulator enclosures in Hoxie, Kansas. Preisser Solutions replaced their old site with a custom storefront on live Stripe payments that scores 94 to 100 on Google's mobile audit, then built the business behind it: a partner program with QR-tracked course displays and a MarCommand engine that follows every visitor to the sale.",
    gradient: "linear-gradient(150deg, #17181A 0%, #1B2A1F 55%, #1B5A2C 100%)",
    image: "duffer-golf-12083041.webp",
    imageWidth: 680,
    imageHeight: 233,
    liveUrl: "https://duffergolf.net",
  },
  {
    title: "HG Oil Holdings",
    showcase: "hg-oil",
    tags: "Oil + Gas | Saltwater Disposal Engine | COI Engine",
    description:
      "HG Oil Holdings runs 74 saltwater disposal agreements and a long roster of field vendors. Preisser Solutions built the two engines behind them: one turns each month's disposal volumes into the A/P import, GL journal and owner statements from a single calculation; the other reads every vendor's insurance certificate with AI and chases renewals before an audit can.",
    gradient: "linear-gradient(150deg, #FFFFFF 0%, #F0F4F8 55%, #DCE8F0 100%)",
    lightCard: true,
    image: "hg-oil-holdings-cd1a49d8.webp",
    imageWidth: 900,
    imageHeight: 265,
    liveUrl: "https://hgoilholdings.com",
  },
  {
    title: "Hays Academy of Hair Design",
    showcase: "hays-academy",
    tags: "Beauty School | Website + CRM | MarCommand",
    description:
      "Hays Academy of Hair Design trains stylists on two Kansas campuses. Preisser Solutions rebuilt their web presence from the ground up, piped every inquiry straight into the school's CRM, and wired Google, Meta and Analytics into one MarCommand marketing engine, with a private portal where leadership sees which marketing actually produces leads.",
    gradient: "linear-gradient(150deg, #FDFBF8 0%, #FAF6F0 55%, #F7DCE7 100%)",
    lightCard: true,
    image: "hays-academy-551b04de.webp",
    imageWidth: 440,
    imageHeight: 108,
    liveUrl: "https://haysacademy.edu",
  },
  {
    title: "FarmBooks",
    showcase: "farmbooks",
    outcome: "Tax season stopped being a data-entry month.",
    tags: "Farming | Document Pipeline | Bookkeeping",
    description:
      "A farm bookkeeper was retyping every co-op and dealer bill into a spreadsheet by hand, line by line, field by field, ahead of every tax season. Now a phone photo of the bill becomes categorized, Schedule-F-ready books. Anything the system is not certain about, and anything handwritten, goes to a person instead of being guessed at. Tax season stopped being a data-entry month.",
    gradient: "linear-gradient(150deg, #FDFCF7 0%, #F2F2F7 55%, #E8E4D6 100%)",
    lightCard: true,
    liveUrl: "https://farm-books.com",
    caseLogo: "/images/case-studies/farmbooks-logo.svg",
    caseLogoWidth: 48,
    caseLogoHeight: 48,
    logoClass: "ps-work-card-logo--farmbooks",
    logoWordmark: "FarmBooks",
  },
  {
    title: "NWKS Encounter",
    showcase: "nwks-encounter",
    outcome: "Executive visibility into the ministry, and 90% of the busy work automated.",
    tags: "Ministry | Admin Panel | AI + Automation",
    description:
      "Northwest Kansas Encounter is a ministry in Northwest Kansas. Preisser Solutions mapped their business processes, use cases and busy work into one seamless, custom-built administration panel, with artificial intelligence integrations across the back office. The result: executive visibility into the ministry, and 90% of the busy work automated.",
    gradient: "linear-gradient(135deg, #F7F8F5 0%, #EBEEE6 55%, #DCE1D2 100%)",
    lightCard: true,
    image: "nwks-encounter-c4ccac09.webp",
    imageWidth: 700,
    imageHeight: 1359,
    liveUrl: "https://nwksencounter.com",
  },
  {
    title: "The Preisser Solutions Back Office",
    outcome: "A deposit that will not guess: money is matched on evidence or held for a person.",
    tags: "Our Own Business | Bookkeeping | Automation",
    description:
      "Our own back office runs on the same kind of system we build for clients. Bank deposits arrive with almost nothing identifying who sent them, and an amount alone is not evidence of who paid. The matcher ties a deposit to an invoice only on the bank's own text plus an exact amount, and anything ambiguous waits for a person instead of being guessed at.",
    gradient: "linear-gradient(150deg, #0A1628 0%, #14243F 60%, #1F3558 100%)",
    href: "/case-studies/preisser-back-office",
    iconId: "back-office",
  },
  {
    title: "An MGU Within the Alliant Insurance Ecosystem",
    outcome: "Zero missed renewals in the first six months.",
    tags: "AI Submission Processing | Insurance | Salesforce + Azure AI",
    description:
      "AI engine reads broker submissions (7-15 documents per submission), extracts structured data using dual competing AI models (Claude Opus + GPT cross-validation), and auto-populates Salesforce records. Eliminated manual data entry across systems where the same data was previously entered 3-5 times. Zero missed renewals in the first six months.",
    gradient: "linear-gradient(135deg, #0a1f3c 0%, #1590FF 100%)",
    iconId: "document-analysis",
  },
  {
    title: "A Chicago-Area Bus Transportation Operator",
    outcome: "Weekly reconciliation dropped from a full day",
    tags: "Power BI Dashboards | Ops Automation | Dispatch + AI Parsing",
    description:
      "Five Power BI dashboards (workforce planning, revenue/EBITDA, safety scorecard, FY26 goals, and routes/runs), plus AI BOL parsing, rate-confirmation parsing, and back-office reconciliation automation. Weekly reconciliation dropped from a full day to a 15-minute exception queue, with real-time load-level profitability for the first time.",
    gradient: "linear-gradient(135deg, #0F2744 0%, #1a3a6e 100%)",
    iconId: "trend-analysis",
  },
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
    liveUrl: "https://theironandoakpodcast.com",
  },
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
  {
    title: "PreisserSolutions.com",
    outcome: "A website built to work as a sales tool.",
    tags: "Custom Website | Lead Pipeline | Local + AI SEO",
    description:
      "Our own flagship site, built the same way we build yours: custom-coded in Astro and TypeScript on Cloudflare Workers, engineered for local SEO and AI search citation, and connected straight into the lead pipeline. A website built to work as a sales tool.",
    gradient: "linear-gradient(135deg, #0A1628 0%, #0F1D30 100%)",
    image: "preisser-solutions.webp",
    imageWidth: 1024,
    imageHeight: 1024,
  },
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
  {
    title: "After-Hours Call Triage",
    outcome: "This system answers calls, handles texts, qualifies urgency",
    tags: "AI Automation | Lead Capture | Routing",
    description:
      "Every call that goes to voicemail after 5 PM is a customer choosing your competitor by 8 AM. This system answers calls, handles texts, qualifies urgency, and routes the right ones to you, so you stop losing jobs while you sleep.",
    gradient: "linear-gradient(135deg, #1590FF 0%, #00D4AA 100%)",
    iconId: "call-triage",
  },
  {
    title: "AI Invoice Processing",
    outcome: "A proven pattern that eliminates the invoice backlog",
    tags: "Document Processing | AI Automation | Back-Office",
    description:
      "AI extracts vendor, line items, totals, and GL codes from any invoice format in seconds: no manual data entry, no missed approvals, no need to hire additional office staff to keep up with volume. A proven pattern that eliminates the invoice backlog without adding headcount.",
    gradient: "linear-gradient(135deg, #F59E0B 0%, #EF4444 100%)",
    iconId: "invoice-processing",
  },
  {
    title: "AI Document Analysis",
    outcome: "Stop paying skilled people to do copy-paste work.",
    tags: "AI Automation | Workflow Integration | Efficiency",
    description:
      "This system reads contracts, invoices, permits, and any other document your team currently re-types by hand, then extracts the data and puts it exactly where it needs to go. Stop paying skilled people to do copy-paste work.",
    gradient: "linear-gradient(135deg, #1E293B 0%, #334155 100%)",
    iconId: "document-analysis",
  },
  {
    title: "Custom AI Fitness Agent",
    iconNudgeY: "-8.68%",
    outcome: "We built an AI agent that generates personalized fitness and nutrition regimens",
    tags: "Custom AI Agent | Personalization | Data",
    description:
      "We built an AI agent that generates personalized fitness and nutrition regimens, work that previously required a human expert for every client. This is a proof of concept for any business where expert knowledge gets repeated hundreds of times a day.",
    gradient: "linear-gradient(135deg, #10B981 0%, #059669 100%)",
    iconId: "fitness-agent",
  },
  {
    title: "AI Email Digest System",
    outcome: "One briefing. Every morning.",
    tags: "AI Automation | Email Management | Productivity",
    description:
      "One briefing. Every morning. Every important email from the last 24 hours: summarized, prioritized, and ready for decisions. Built for the business owner who loses their first productive hour to an inbox full of noise.",
    gradient: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
    iconId: "email-digest",
  },
  {
    title: "Hiring Pipeline & AI Screener",
    iconNudgeY: "7.32%",
    outcome: "Applications come in, the AI ranks and screens them against your criteria",
    tags: "Google Workspace | Apps Script | AI Agent",
    description:
      'Applications come in, the AI ranks and screens them against your criteria, and qualified candidates surface to the top, automatically. No more spreadsheet tracking, no more "I think we already called that one," no more losing good applicants because nobody followed up fast enough.',
    gradient: "linear-gradient(135deg, #0EA5E9 0%, #2563EB 100%)",
    iconId: "hiring-screener",
  },
  {
    title: "Agentic AI Coding Specialists",
    outcome: "This is the toolset behind our speed.",
    tags: "AI Architecture | Agentic Coding | Claude Code",
    description:
      "Built specialized agentic coding models: AI systems that don't just generate code, they architect, debug, and ship entire projects autonomously. Each agent is tuned for a specific domain: web development, automation pipelines, data analysis. This is the toolset behind our speed.",
    gradient: "linear-gradient(135deg, #7C3AED 0%, #2563EB 50%, #1590FF 100%)",
    iconId: "coding-specialists",
  },
  {
    title: "Custom Local AI Models",
    outcome: "Designed and deployed custom AI models that run locally",
    tags: "AI Engineering | Local Deployment | Custom Training",
    description:
      "Designed and deployed custom AI models that run locally: no cloud dependency, no data leaving your network. Tuned for specific business operations with proprietary logic built in. When off-the-shelf AI doesn't fit the problem, we build one that does.",
    gradient: "linear-gradient(135deg, #0F172A 0%, #1E293B 40%, #7C3AED 100%)",
    iconId: "local-ai",
  },
  {
    title: "AI Trend & Behavioral Analysis",
    outcome: "Built AI models that calculate economic trends",
    tags: "AI Research | Predictive Modeling | Economics",
    description:
      "Built AI models that calculate economic trends and map psychological behavior patterns: systems that process market signals, consumer data, and behavioral indicators to surface insights no spreadsheet or manual analysis can produce.",
    gradient: "linear-gradient(135deg, #1590FF 0%, #6366F1 50%, #EC4899 100%)",
    iconId: "trend-analysis",
  },
];
