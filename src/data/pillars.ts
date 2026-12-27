/**
 * Canonical 5 service pillars and 32 solution tiles for the homepage Bento grid,
 * accessible detail bottom sheets, server-rendered crawler mirror, and
 * OfferCatalog JSON-LD (#service-catalog).
 *
 * Clean semantic variant identifiers (`software`, `automation`, `ai`,
 * `websites`, `visibility`) replace the legacy offset modifier names.
 */

import { siteConfig } from "@/data/site-config";
import { LOCAL_BIZ_ID } from "@/lib/seo/schema";

export type PillarVariant = "software" | "automation" | "ai" | "websites" | "visibility";

export type PillarIconId =
  | "one-screen-kpis"
  | "three-second-read"
  | "decisions-encoded"
  | "spreadsheet-migration"
  | "customer-history"
  | "built-for-you"
  | "invoice-auto-send"
  | "entered-once"
  | "freed-capacity"
  | "after-hours-triage"
  | "systems-connected"
  | "document-from-record"
  | "business-chat"
  | "private-ai"
  | "ai-safety"
  | "doc-extraction"
  | "after-hours-ai-agent"
  | "quote-from-history"
  | "inbox-routed"
  | "agency-grade-build"
  | "conversion-path"
  | "ai-readable-page"
  | "granular-tracking"
  | "snappy-and-secure"
  | "platform-migration"
  | "form-to-record"
  | "marcommand-engine"
  | "true-acquisition-cost"
  | "ongoing-cadence"
  | "ai-findable-seo"
  | "review-funnel"
  | "shared-success";

export interface ServiceTileData {
  readonly product: string;
  readonly title: string;
  readonly description: string;
  readonly href?: string;
  readonly iconId: PillarIconId;
  readonly wideGraphic?: boolean;
}

export interface PillarDifferentiator {
  readonly lead: string;
  readonly body: string;
}

export interface ServicePillarData {
  readonly id: PillarVariant;
  readonly variant: PillarVariant;
  readonly title: string;
  readonly description: string;
  readonly href: string;
  readonly bullets: readonly string[];
  readonly hookIndex: number;
  readonly painPoints: readonly string[];
  readonly serviceTiles: readonly ServiceTileData[];
  readonly differentiators: readonly PillarDifferentiator[];
}

export const SERVICE_PILLARS: readonly ServicePillarData[] = [
  {
    id: "software",
    variant: "software",
    title: "Business Software.",
    description:
      "The platform your team logs into. Admin dashboards, customer and member databases, client portals, and the internal tools that replace the shared spreadsheet. Real-time views of the numbers that actually run your business. Built for owners, not analysts.",
    href: "/contact",
    bullets: [
      "Admin dashboards and internal tools",
      "Customer and member databases",
      "Client portals, booking, and intake",
      "Custom web and mobile applications",
    ],
    hookIndex: 1,
    painPoints: [
      "We've outgrown spreadsheets and shared inboxes, but Salesforce isn't a serious option for a company our size.",
      "Our data lives in five different places and nobody has a complete picture.",
      "I make most decisions on gut feeling because I don't have the numbers in front of me.",
      "By the time I get a report, the information is already two weeks old.",
      "We pay for a platform, use a tenth of it, and still can't change a field without calling someone.",
      "We paid someone to build our system years ago and we haven't been able to change it since.",
    ],
    serviceTiles: [
      {
        product: "Custom Admin Panel",
        title: "Your Whole Business on One Screen",
        description:
          "Every number that decides your week (jobs, invoices, payments, who owes you) pulled from the systems you already run and kept current on its own. One screen, built around how you make decisions, and it opens on your phone.",
        href: "/web-applications",
        iconId: "one-screen-kpis",
      },
      {
        product: "Executive Dashboard",
        title: "Know Exactly What's Going On in 3 Seconds",
        description:
          "This is the standard we build every dashboard to. An owner's time is the most expensive time in the building, so your key numbers sit on one screen, current and readable at a glance: what's coming in, what's owed, what's booked, and which jobs and service lines actually made you money.",
        iconId: "three-second-read",
      },
      {
        product: "Rules & Approvals Engine",
        title: "Quit Repeating Yourself",
        description:
          "We build your decisions into your business's software. The approvals, the pricing rules, who goes on which job: written in as steps the system carries out on its own, so the answer is already there and the work keeps moving without you being asked again.",
        iconId: "decisions-encoded",
      },
      {
        product: "Spreadsheet Replacement",
        title: "Get Out of Spreadsheet Chaos",
        description:
          "We map your entire current workflow first, every sheet, every formula and every rule someone worked out along the way, then build it into real software and bring the data across with it. A clean move over, with nothing left behind and nothing rebuilt from memory.",
        iconId: "spreadsheet-migration",
      },
      {
        product: "Customer Record System",
        title: "Every Customer's Entire History in One Record",
        description:
          "Every quote, job, invoice, note, photo and conversation you have ever had with a customer, imported from wherever it lives today into one record. Whoever picks up the phone has the whole relationship in front of them.",
        iconId: "customer-history",
      },
      {
        product: "Built-to-Fit Platform",
        title: "Completely Custom to Your Business",
        description:
          "Every dashboard, panel and workflow we build is mapped to how your business actually runs and how your industry actually works. No template that a thousand other companies are already sitting on, and no software you can tell was designed for somebody else and sold to you anyway.",
        iconId: "built-for-you",
      },
    ],
    differentiators: [
      {
        lead: "One place instead of six tools.",
        body: "Records, scheduling, communication, and reporting sit behind one login and read from one database. Nothing to reconcile between exports.",
      },
      {
        lead: "It's better because it isn't generic.",
        body: "Nothing to turn off, no unused modules, and no consultant needed to change a field. It's built around how your business actually works, not around someone else's assumptions about your industry.",
      },
      {
        lead: "You own everything.",
        body: "Your code. Your domain. Your data. No proprietary lock-in and no six-figure platform bill.",
      },
    ],
  },
  {
    id: "automation",
    variant: "automation",
    title: "Business Automation.",
    description:
      "The work that happens without anyone doing it. Registration → confirmation → reminder. Bill → categorized ledger. Form → CRM → follow-up. Scheduled jobs, notifications, and the integrations that make the tools you already pay for talk to each other.",
    href: "/contact",
    bullets: [
      "Scheduled jobs, reminders, and notifications",
      "Form and document intake routing",
      "Integrations between the tools you already pay for",
      "Diagnosing and fixing the process underneath",
    ],
    hookIndex: 1,
    painPoints: [
      "We have three people doing work that shouldn't take any.",
      "We're still copying data between systems by hand.",
      "We use six different tools and none of them talk to each other.",
      "Every time someone quits, half our processes walk out the door with them.",
      "Half our processes are held together with workarounds nobody documented.",
      "Our best people are buried in busywork instead of the work we hired them for.",
    ],
    serviceTiles: [
      {
        product: "Invoicing & Collections",
        title: "Invoices That Send and Chase Themselves",
        description:
          "The invoice goes out the moment the work is done, the reminders escalate on their own, and every message carries a payment link. The system becomes your collections department, so getting paid stops depending on anyone remembering to ask.",
        iconId: "invoice-auto-send",
      },
      {
        product: "System Integration",
        title: "Eliminate Manual Data Entry",
        description:
          "We build the flows that carry information everywhere it needs to go the moment it is entered once. The won deal becomes the scheduled job, the supplier invoice lands against the order, and the same details stop being typed into four systems that were never introduced to each other.",
        href: "/business-automation",
        iconId: "entered-once",
      },
      {
        product: "Task Automation",
        title: "Free Up Your People for Work That Actually Matters",
        description:
          "The repeating work, the copying, the chasing, the filing and the checking, is exactly what automation is good at. We take it off your team so the people you hired for judgment spend their day using it.",
        iconId: "freed-capacity",
      },
      {
        product: "After-Hours Triage",
        title: "After-Hours Customers Don't Fall Through the Cracks",
        description:
          "We build the triage that answers, sorts and routes everything arriving outside business hours. Urgent reaches a person, everything else is acknowledged and queued with its context, so the job that came in at 9pm is still yours in the morning.",
        iconId: "after-hours-triage",
      },
      {
        product: "Process Audit & Integration",
        title: "Get All Your Systems Talking to One Another",
        description:
          "We start with an audit of how work actually moves through your business, every tool, every handoff and every connection holding two systems together, then wire up what should be connected and retire what should not exist. One flow instead of ten that do not speak.",
        iconId: "systems-connected",
      },
      {
        product: "Document Generation",
        title: "Paperwork That Fills Itself Out",
        description:
          "Proposals, contracts and work orders generated from the real job record with the right pricing and terms already in them, sent out and filed against the job automatically.",
        iconId: "document-from-record",
      },
    ],
    differentiators: [
      {
        lead: "We diagnose before we prescribe.",
        body: "Full audit of your tools, data flow, and bottlenecks, then a clear fix plan with costs and timelines before any work starts.",
      },
      {
        lead: "Every platform your business runs on.",
        body: "QuickBooks, ServiceTitan, Square, Jobber, HubSpot, Salesforce, custom databases. We've integrated, migrated, and repaired them all.",
      },
      {
        lead: "Measured in hours recovered and errors eliminated.",
        body: "HG Oil Holdings: 95% less back-office logistics time. A Chicago-area bus operator: reconciliation from a full day to a 15-minute exception queue. If it doesn't pay for itself, we don't ship it.",
      },
    ],
  },
  {
    id: "ai",
    variant: "ai",
    title: "AI Integration.",
    description:
      "AI put exactly where it earns its place (reading documents, classifying, drafting), with a human gate on anything that matters. It isn't a product you buy from us. It's how the work gets done, and where it belongs inside your system.",
    href: "/contact",
    bullets: [
      "Document extraction and classification",
      "AI-assisted drafting with approval gates",
      "Corrections that turn into durable rules",
      "AI inside the workflow, not bolted on beside it",
    ],
    hookIndex: 0,
    painPoints: [
      "Someone here retypes the same information off a PDF every single day.",
      "We were sold an AI tool. Nobody uses it and nobody trusts it.",
      "If the software is going to be wrong, it needs to tell me which one it got wrong, not let me find out at tax time.",
      "We can't have software emailing customers on its own.",
      "We fix the same mistake for it over and over and it never learns.",
      "A build like this used to be a three-month quote we couldn't justify.",
    ],
    serviceTiles: [
      {
        product: "Custom AI Business Agent",
        title: "Get Answers About Your Business in Seconds",
        description:
          "We build a custom agent that knows your business, your operations, your numbers and your customer database, and give your team a chat window to ask it real executive questions. It tracks the answer down across your own data and comes back in seconds.",
        href: "/services/ai-automation",
        iconId: "business-chat",
        wideGraphic: true,
      },
      {
        product: "Private AI Instance",
        title: "Secure AI for Your Business",
        description:
          "Most businesses do not realise the free tools their team is using are training on everything pasted into them. We build you a private, secure instance instead: your data stays yours, it never becomes training material, and your people get AI that is genuinely safe to use.",
        iconId: "private-ai",
      },
      {
        product: "AI Guardrails & Governance",
        title: "We Know How to Harness AI Safely",
        description:
          "We spent years building enterprise-grade AI infrastructure in environments where a mistake was not survivable. That is where you learn which guardrails actually hold, what a model should never be allowed to do alone, and exactly where a person belongs in the loop.",
        iconId: "ai-safety",
      },
      {
        product: "AI Document Extraction",
        title: "Eliminate Entering Data Off Documents",
        description:
          "AI document extraction pulls the figures straight off the invoice, the form or the contract, and a second pass proves every number appears literally on the page before it goes anywhere. The typing stops and nothing gets quietly guessed.",
        iconId: "doc-extraction",
      },
      {
        product: "AI Booking Agent",
        title: "An After-Hours AI Agent That Books the Next Day",
        description:
          "An agent that genuinely helps the person who arrives at 10pm: it answers what they actually asked, then moves them toward an appointment in business hours. Useful to your customer, and it hands you a booked job instead of a missed call.",
        iconId: "after-hours-ai-agent",
      },
      {
        product: "AI-Assisted Quoting",
        title: "Quote Faster Using What Your Past Jobs Already Know",
        description:
          "Every job you have completed is data about what the work really costs you. We put AI on top of that history so a new quote starts from your own numbers: real materials, real hours, real margins, instead of a guess.",
        iconId: "quote-from-history",
      },
      {
        product: "AI Inbox Triage",
        title: "Nothing Gets Missed in the Inbox",
        description:
          "AI reads what comes in, email, forms and attachments, works out what it is and who it belongs to, files it against the right customer and job, and raises what needs a person, so nothing waits on someone noticing it.",
        iconId: "inbox-routed",
      },
    ],
    differentiators: [
      {
        lead: "It proposes. A person approves.",
        body: "Anything touching money, a customer, or the books passes a human gate before it counts. Handwritten bills never auto-post, and low-confidence reads go to a review queue.",
      },
      {
        lead: "A missed line shows up instead of disappearing.",
        body: "Every line on a bill has to add up to the printed total within two cents before anything posts. When it doesn't, the bill lands in a review queue where somebody sees it. On a farm bill, that is the difference between books you can file and books you have to go re-check by hand.",
      },
      {
        lead: "Three weeks instead of three months.",
        body: "AI is why a build that used to take a quarter now takes weeks, with guardrails, safety protocols, and code review steps around it. That speed is what makes a custom system cost less than configuring someone else's platform.",
      },
    ],
  },
  {
    id: "websites",
    variant: "websites",
    title: "Websites.",
    description:
      "Built from scratch in Next.js, React, and TypeScript. New builds, and rebuilds of the site you already have. No templates, no page builders, and no monthly platform that owns your pages. We take over Wix, Squarespace, WordPress, GoDaddy, and Webflow, and carry the search equity across with the redirects mapped and the content migrated before anything goes live.",
    href: "/contact",
    bullets: [
      "Custom-coded: no templates, no page builders",
      "301 redirects mapped before launch, not after",
      "Structured data built in, not bolted on",
      "Off the template platform and onto code you own",
    ],
    hookIndex: 3,
    painPoints: [
      "Our site looks like it was built a decade ago, because it was.",
      "Our website looks like everyone else's, because it is everyone else's template.",
      "We want off Squarespace but we're afraid of losing the rankings we have.",
      "We get traffic and almost none of it turns into a phone call.",
      "The person who built it stopped answering, and now nobody can change a word.",
      "We're paying for ads that land on a page nobody designed for converting.",
    ],
    serviceTiles: [
      {
        product: "Custom Website Build",
        title: "Fortune 500 Quality, Built by Someone in Kansas",
        description:
          "Every site is written from the ground up in raw code, custom to your business, using the most current languages and frameworks available. That buys you the design, the animation, the polish and the security you would expect on a Fortune 500 site, from someone whose name and face are right here.",
        href: "/services/custom-websites",
        iconId: "agency-grade-build",
      },
      {
        product: "Conversion-Focused Design",
        title: "Every Page Engineered to Produce a Customer",
        description:
          "We psychologically design the path of every website we build: what the eye lands on first, the order the argument arrives in, and where the decision gets made. Every page is laid out to move a visitor toward a booking or a sale.",
        href: "/services/conversion-optimization",
        iconId: "conversion-path",
      },
      {
        product: "AI-Readable Structure",
        title: "Built to Be Found Inside AI Conversations",
        description:
          "People ask ChatGPT, Claude and Gemini for recommendations now. We build every site so those assistants can read it cleanly, understand what you do and quote you in the answer, with the structured data and plain statements of fact they rely on.",
        iconId: "ai-readable-page",
      },
      {
        product: "Behavioural Analytics",
        title: "We Know When and Where People Clicked Off Your Website",
        description:
          "We build granular tracking into every site, so you can see the exact page and the exact moment a visitor left. The patterns show up over the first few months, and we make the changes those patterns point to.",
        iconId: "granular-tracking",
      },
      {
        product: "Performance & Security",
        title: "Snappy and Secure",
        description:
          "Your pages run on the fastest infrastructure available, everywhere in the world a visitor can click, and the code is written with security as a first concern rather than a plugin bolted on later. Load time decides whether someone stays or leaves.",
        iconId: "snappy-and-secure",
      },
      {
        product: "Platform Migration",
        title: "We Migrate Your SEO Equity and All Your Content",
        description:
          "Coming off Wix, Squarespace, WordPress, GoDaddy or Webflow, we carry your search equity across with you: every old URL mapped to its new home, the structured data rebuilt, and every piece of your existing content moved over for you.",
        href: "/services/website-redesign",
        iconId: "platform-migration",
      },
      {
        product: "Systems Integration",
        title: "Every Site Routed Straight Into Your Business Software",
        description:
          "Every enquiry, form and booking is routed automatically into the systems your business actually runs on, and assigned where it belongs. Nothing lands in one person's inbox to be discovered on Thursday.",
        iconId: "form-to-record",
      },
    ],
    differentiators: [
      {
        lead: "Custom-coded, start to finish.",
        body: "No template bought and repainted, no page builder, no offshore work. That is why it loads fast and why it can do things a template cannot.",
      },
      {
        lead: "The redirects are mapped before launch.",
        body: "Every old URL gets a destination, the metadata comes with it, and the search engines get told. The typical migration disaster is a launch-day discovery, so it happens before launch day here.",
      },
      {
        lead: "Designed around how you get paid.",
        body: "The layout follows the path from a stranger arriving to a customer calling. Pages that do not serve that path do not get built.",
      },
    ],
  },
  {
    id: "visibility",
    variant: "visibility",
    title: "AI and Search Engine Visibility.",
    description:
      "Getting found on the three surfaces that matter now: the Google local pack, the AI assistants people ask instead of typing into Google, and paid placement for when you need volume sooner than SEO can deliver it. Audit first, then a plan, then the work.",
    href: "/contact",
    bullets: [
      "Google Business Profile and local pack",
      "Cited by ChatGPT, Perplexity, Gemini, and Claude",
      "Google, Meta, and LinkedIn campaigns",
      "Reported on pipeline, not impressions",
    ],
    hookIndex: 2,
    painPoints: [
      "We don't show up on Google Maps for the thing we actually do.",
      "Our competitors are in the local pack and we're on page two.",
      "People are asking ChatGPT for a recommendation and it has never heard of us.",
      "We've spent months on ads and I still can't tell you what a customer costs.",
      "The last agency sent a dashboard of impressions and clicks and no answers.",
      "Our reviews trickle in and nobody has ever asked a customer for one.",
    ],
    serviceTiles: [
      {
        product: "Multi-Agent Marketing Engine",
        title: "MarCommand: Your Whole Marketing Operation as One Engine",
        description:
          "MarCommand is our own multi-agent marketing engine, and it runs behind every marketing engagement we take. It ingests every channel you run and coordinates the strategy, the copy, the creative, the paid spend and the reporting as a single system.",
        iconId: "marcommand-engine",
      },
      {
        product: "Cross-Channel ROI Dashboard",
        title: "What's Your Real ROI on Ad Spend?",
        description:
          "Every channel you run reports into one dashboard showing what you spent, what came back, and what a customer actually cost you to win. One place, current, with the real number instead of impressions and clicks.",
        iconId: "true-acquisition-cost",
      },
      {
        product: "Ongoing Visibility Management",
        title: "We Defend Your Position Every Single Month",
        description:
          "Search and AI visibility move constantly, so the work never stops. Every few weeks we are making changes, re-checking what the assistants say about you and correcting whatever slipped. This is not a project that gets delivered and then left alone.",
        iconId: "ongoing-cadence",
      },
      {
        product: "SEO & Answer Engine Optimisation",
        title: "World-Class SEO, Built to Be Found by AI",
        description:
          "We do the SEO work to a genuinely high standard, and we build for how people search now: assistants that answer rather than list. Your pages, your profiles and your plain facts get structured so a search engine and an AI model can both find you and name you.",
        href: "/services/ai-search-optimization",
        iconId: "ai-findable-seo",
      },
      {
        product: "Automated Review Funnel",
        title: "Google Reviews That Arrive Without Anyone Asking",
        description:
          "An automated funnel asks every customer at the moment the work is finished and they are happiest, and points them at the profile that moves what people see when they look you up. Nobody on your team has to remember to do it.",
        iconId: "review-funnel",
      },
      {
        product: "Outcome-Based Reporting",
        title: "Your Success Is Our Success",
        description:
          "Plenty of firms will hand you a report full of impressions and clicks that never turned into a single sale. That is not a result. If the work is not bringing you real leads, real customers and real awareness of your brand, it is not doing its job.",
        href: "/services/paid-ads",
        iconId: "shared-success",
      },
    ],
    differentiators: [
      {
        lead: "Audit before proposal, every time.",
        body: "The first deliverable is an honest read on whether this channel is worth your money. Sometimes the answer is no, and that is still the answer you get.",
      },
      {
        lead: "One operator, not a junior media buyer.",
        body: "The person running the account is the person you talk to. No percent-of-spend model, no bloated retainer, no learning on your budget.",
      },
      {
        lead: "Search and AI search are one job now.",
        body: "The structured data that helps the local pack is the same structured data an AI engine reads before it recommends anyone. Doing them separately pays twice for one result.",
      },
    ],
  },
];

/**
 * OfferCatalog JSON-LD for the 5 service pillars and all 32 solutions,
 * emitted directly inside index.astro static HTML so zero-JS crawlers see it.
 */
export function pillarOfferCatalogSchema(): Record<string, unknown> {
  const baseUrl = siteConfig.url;
  return {
    "@type": "OfferCatalog",
    "@id": `${baseUrl}/#service-catalog`,
    name: "Preisser Solutions Service Catalog",
    url: baseUrl,
    numberOfItems: SERVICE_PILLARS.reduce((n, p) => n + p.serviceTiles.length, 0),
    itemListElement: SERVICE_PILLARS.map((pillar) => ({
      "@type": "OfferCatalog",
      name: pillar.title,
      description: pillar.description,
      itemListElement: pillar.serviceTiles.map((tile) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: tile.title,
          description: tile.description,
          serviceType: pillar.title,
          provider: { "@id": LOCAL_BIZ_ID },
          ...(tile.href ? { url: `${baseUrl}${tile.href}` } : {}),
        },
      })),
    })),
  };
}
