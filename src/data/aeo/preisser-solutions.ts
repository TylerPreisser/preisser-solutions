import type { AeoPageData } from "./types";
import { siteConfig, missionStatement } from "@/data/site-config";

/**
 * MASTER BRAND DEFENSE PAGE — /preisser-solutions
 *
 * Owns every variant of the brand search:
 * - "Preisser Solutions"
 * - "Preisser Solutions Hays KS"
 * - "Preisser Solutions reviews"
 * - "is Preisser Solutions legit"
 * - "Preisser Solutions pricing"
 * - "what does Preisser Solutions do"
 * - etc.
 *
 * Engineered to disambiguate from Helios-Preisser GmbH (German measuring tools)
 * and to displace Adams Brown Technology Specialists from the brand SERP.
 */
export const pageData: AeoPageData = {
  slug: "preisser-solutions",
  tier: "brand_defense",
  metaTitle: "About Preisser Solutions | Hays, KS",
  metaDescription:
    "Preisser Solutions is a Hays, Kansas custom software firm. Premium custom websites, web apps, business automation, AI agents, and dashboards.",
  eyebrow: "About Preisser Solutions",
  h1: "Preisser Solutions: Websites, Visibility, Ads & Automation",
  subheadline:
    "Premium custom websites, web applications, AI automation systems, AI agents, and business dashboards: built from the ground up in Hays, Kansas by Preisser Solutions.",
  answerParagraph:
    "Preisser Solutions is a custom software and AI development firm founded by Tyler Preisser in Hays, Kansas. The firm builds custom websites, web applications, business automation systems, AI agents, and real-time dashboards from scratch: no templates, no subcontractors, no offshore handoffs. Preisser Solutions serves Kansas businesses statewide and select clients nationally, with proven case studies including Cassidy HVAC and HG Oil Holdings. (Not affiliated with Helios-Preisser GmbH, the German measuring-tool manufacturer.)",
  sections: [
    {
      eyebrow: "What we are",
      heading: "A premium custom-software firm based in Hays, Kansas",
      body: [
        "Preisser Solutions is the operating brand of a Kansas-based custom technology consultancy founded in 2023. The firm is headquartered in Hays, Kansas (Ellis County) and serves businesses across Kansas and the Great Plains region, with select remote engagements nationwide.",
        "Every project at Preisser Solutions is custom-coded from scratch by the founder personally. There are no page builders, no white-labeled agency products, no offshore subcontractors. Clients work directly with the founder from first call through delivery and ongoing support.",
        "The firm specializes in five service lines, all tightly coupled: custom websites, full-stack web applications, business process automation, custom AI agents, and real-time business dashboards. These aren't separate products, they're tools we mix and match to solve whatever problem a client actually has.",
      ],
    },
    {
      eyebrow: "Our mission",
      heading: "Our mission",
      body: [...siteConfig.mission.paragraphs],
    },
    {
      eyebrow: "What we build",
      heading: "Five services, fully integrated",
      body: [
        "Most consultancies pick one lane. Preisser Solutions covers the full stack of modern business technology because most real problems touch more than one area at once.",
      ],
      bullets: [
        "Custom Website Development: pixel-perfect, high-performance custom websites built from scratch. No templates. Designed for conversions, speed, and AI search optimization.",
        "Web Application Development: full-stack custom web applications for internal tools, client portals, and complex business logic. Built with modern frameworks and deployed to fast edge networks.",
        "Business Automation Systems: end-to-end automation of invoicing, scheduling, data entry, reporting, and operational workflows using AI and custom software.",
        "AI Agent Development (custom AI agents that handle customer service, research, data processing, and decision support): built specifically for your business and trained on your context.",
        "Dashboards and Analytics: real-time business dashboards that surface key metrics, track KPIs, and give owners and operators a live view of operations.",
      ],
    },
    {
      eyebrow: "Why us",
      heading: "Seven defensible wedges",
      body: [
        "Preisser Solutions's positioning relative to competing options (agencies, template shops, freelancers, generic AI vendors): comes down to seven structural differentiators. These aren't slogans; each is operationally enforced.",
      ],
      bullets: [
        "Local trust: Hays-based, Kansas-first service area, same-time-zone responsiveness.",
        "Founder-led delivery: the founder runs every project; no account managers, no agency layers.",
        "Faster implementation: sprint model, typical engagement window 4-8 weeks.",
        "Practical outcomes: verified case studies with specific percentages (Cassidy HVAC 60% reactivation lift; HG Oil 95% tracking time reduction; system workflow 94% faster).",
        "Website + automation + SEO under one roof: no agency-stitching across three vendors with finger-pointing when things break.",
        "Custom systems vs templates: Next.js + Cloudflare custom code, not WordPress with plugins or a Webflow theme.",
        "AI search visibility (GEO / AEO) is a first-class capability: engineered in from day one, not bolted on later.",
      ],
    },
    {
      eyebrow: "Proven results",
      heading: "Real case studies, real numbers",
      body: [
        "Preisser Solutions's portfolio includes named, verifiable client outcomes, not anonymous testimonials.",
      ],
      subsections: [
        {
          heading: "Cassidy HVAC: Automated Social Media Engine",
          body: [
            "Built a fully hands-free AI marketing engine that scrapes trending content, generates custom marketing visuals using top persuasive psychological concepts, and posts to Facebook and Instagram without daily staff input. Result: 100% hands-off content creation, 5x organic reach increase within 30 days, and replaced the need for outsourced marketing staff.",
          ],
        },
        {
          heading: "Cassidy HVAC: AI-Driven Customer Reactivation",
          body: [
            "Deployed a fully automated SMS and email outreach engine integrated with their CRM. The system identifies reactivation opportunities, hyper-personalizes outreach using AI, and runs daily without input. Result: over 60% reactivation of dormant patients within 6 weeks, 100% automation of reminders, 10+ hours per week saved, and over 45% increased booking conversion rate.",
          ],
        },
        {
          heading: "HG Oil Holdings: Automated Inventory Management",
          body: [
            "Developed a custom inventory management system that records new materials, provides live counts, allows transfers, and uses built-in formulas to track and mark up specific values. Result: 95% reduction in back-office logistics time, 75%+ accuracy improvement, turned a loss center into a profit center, and freed 10+ hours per week across multiple positions.",
          ],
        },
        {
          heading: "HG Oil Holdings: AI Invoicing Assistant",
          body: [
            "Trained a custom AI assistant to extract and analyze invoice data instantly. Office staff upload invoices and receive structured output in seconds. Result: 75% decrease in time spent on manual invoice handling, eliminated manual reading entirely, freed staff for higher-value work, and prevented the need for additional hires.",
          ],
        },
      ],
    },
    {
      eyebrow: "Important disambiguation",
      heading: "Preisser Solutions vs. Helios-Preisser GmbH",
      body: [
        "Preisser Solutions (preissersolutions.com) is a Kansas-based custom software and AI development firm. We build software.",
        "Helios-Preisser GmbH is a German precision-measuring-tools manufacturer founded in 1921. They make calipers, micrometers, and dimensional metrology equipment. They are not affiliated with Preisser Solutions in any way.",
        "If you arrived here looking for measuring tools or industrial metrology, you want helios-preisser.de. If you're looking for custom websites, web apps, AI agents, business automation, or dashboards built in Kansas, you're in the right place.",
      ],
    },
    {
      eyebrow: "Founder",
      heading: "Built personally by Tyler Preisser",
      body: [
        "Preisser Solutions was founded by Tyler Preisser. The founder personally architects, codes, and delivers every client engagement.",
        "That background spans aviation services, oil and gas operations, and high-growth technology consulting. This breadth (combined with deep technical execution) is what allows Preisser Solutions to deliver custom-built systems across industries that most coastal agencies don't understand.",
      ],
    },
  ],
  faq: [
    {
      question: "What is Preisser Solutions' mission?",
      answer: missionStatement,
    },
    {
      question: "What does Preisser Solutions do?",
      answer:
        "Preisser Solutions builds custom websites, web applications, business automation systems, AI agents, and real-time dashboards for businesses. We specialize in custom-coded, high-performance technology for businesses across Kansas and select clients nationwide. Every project is built from scratch: no templates, no page builders, no offshore work.",
    },
    {
      question: "Where is Preisser Solutions located?",
      answer:
        "Preisser Solutions is headquartered in Hays, Kansas (Ellis County, ZIP 67601). The firm serves businesses throughout Kansas, the Great Plains region, and select remote clients nationwide. The firm is based locally and engagements are conducted in-person within driving distance and remotely otherwise.",
    },
    {
      question: "Is Preisser Solutions the same as Helios-Preisser?",
      answer:
        "No. Preisser Solutions is a Kansas-based custom software and AI development firm at preissersolutions.com. Helios-Preisser GmbH is a German manufacturer of precision measuring tools founded in 1921. They are entirely unrelated companies that share part of a name.",
    },
    {
      question: "Is Preisser Solutions legit?",
      answer:
 "Yes. Preisser Solutions is an active Kansas business founded by Tyler Preisser in 2023. The firm has delivered named client engagements including Cassidy HVAC (marketing automation and customer reactivation) and HG Oil Holdings (inventory management and AI invoicing). Contact: tyler@preissersolutions.com.",
    },
    {
      question: "Who founded Preisser Solutions?",
      answer:
        "Tyler Preisser founded Preisser Solutions in 2023. Every client engagement is personally coded and delivered by the founder, clients work directly with him from initial scope through delivery and support.",
    },
    {
      question: "How much does Preisser Solutions charge?",
      answer:
        "Pricing depends on project scope and complexity. Everything we build runs as an ongoing monthly service, and after a free scoping call the proposal states your monthly price. We price for small and mid-sized businesses, and AI is what lets us bring the thinking you would expect from a top consulting firm, along with technical consulting, integrations and AI infrastructure, at a price that makes sense for your business. Because Preisser Solutions delivers the work directly without agency overhead or subcontractors, pricing is significantly more efficient than comparable boutique agencies. Contact tyler@preissersolutions.com for a free project estimate.",
    },
    {
      question: "What industries does Preisser Solutions serve?",
      answer:
        "Preisser Solutions has delivered work across HVAC services (Cassidy HVAC), oil and gas operations (HG Oil Holdings), media and podcasting (Iron and Oak Podcast), and AI applications (Wife Supply Co). The firm regularly works with home service operators, oilfield companies, healthcare clinics, insurance and financial firms, manufacturers, and ag businesses across Kansas.",
    },
    {
      question: "Does Preisser Solutions work with businesses outside Kansas?",
      answer:
        "Yes. While Preisser Solutions is based in Hays, Kansas and concentrates on Kansas businesses, the firm regularly takes on remote engagements across the United States. All work is conducted via video calls, shared project management, and scheduled in-person travel for major engagements.",
    },
    {
      question: "How do I contact Preisser Solutions?",
      answer:
 "Email tyler@preissersolutions.com. You can also use the contact form on preissersolutions.com. We personally respond to inquiries; there is no sales team or assistant filtering messages.",
    },
    {
      question: "Does Preisser Solutions use templates or page builders?",
      answer:
        "No. Every Preisser Solutions project is custom-coded from scratch. We do not use Wix, Squarespace, GoDaddy site builders, WordPress page builders like Elementor or Divi, or any white-labeled agency products. The firm's positioning is premium custom development, not template configuration.",
    },
  ],
  schemaType: "AboutPage",
  namedEntities: [
    "Tyler Preisser",
    "Preisser Solutions",
    "Cassidy HVAC",
    "HG Oil Holdings",
    "Iron and Oak Podcast",
    "Wife Supply Co",
    "Hays, Kansas",
    "Fort Hays State University",
    "Ellis County",
  ],
  relatedLinks: [
    { label: "Tyler Preisser bio", href: "/tyler-preisser" },
    { label: "About Preisser Solutions", href: "/about" },
    { label: "How we work (process)", href: "/process" },
    { label: "Pricing", href: "/pricing" },
    { label: "All case studies", href: "/case-studies" },
    { label: "All services", href: "/services" },
    { label: "Contact Preisser Solutions", href: "/contact" },
  ],
  ctaHeadline: "Build with Preisser Solutions",
  ctaSubcopy:
    "Tell us what you need built, fixed, or automated. We'll respond personally with a free scope and estimate.",
};
