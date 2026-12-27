export interface SecurityBadgeDescriptor {
  readonly id: string;
  readonly title: string;
  readonly spec: string;
  readonly href: string;
  readonly icon: "post-quantum" | "encryption" | "ai-hardened" | "mfa" | "ddos" | "no-ai-training";
}

export interface ServicePillarSeo {
  readonly type: "software" | "automation" | "ai" | "web" | "search-ads";
  readonly name: string;
  readonly serviceType: string;
  readonly description: string;
  readonly path: string;
}

export const CANONICAL_HOST = "preissersolutions.com";
export const CONTACT_EMAIL = "tyler@preissersolutions.com";

export const siteConfig = {
  name: "Preisser Solutions",
  legalName: "Preisser Solutions",
  tagline: "Business Software. Business Automation. AI Integration.",
  url: `https://${CANONICAL_HOST}`,
  canonicalHost: CANONICAL_HOST,
  contact: {
    email: CONTACT_EMAIL,
    phone: "+1-620-352-3296",
    location: "Hays, Kansas",
    city: "Hays",
    region: "Kansas",
    regionCode: "KS",
    postalCode: "67601",
    country: "US",
    latitude: 38.8794,
    longitude: -99.3268,
  },
  social: {
    linkedin: "https://www.linkedin.com/company/preisser-tech",
    facebook: "https://www.facebook.com/preissertech",
    instagram: "https://www.instagram.com/preissersolutions/",
    twitter: "",
    github: "",
    crunchbase: "https://www.crunchbase.com/organization/preisser-solutions",
    linkedinPersonal: "https://www.linkedin.com/in/tyler-preisser",
    tylerPreisser: "https://tylerpreisser.com",
  },
  // Verbatim owner mission statement (ADR-0035, CAP-001). Never reword, tighten, or reorder.
  mission: {
    heading: "Our Mission",
    paragraphs: [
      "Our mission is to give small and mid-sized businesses access to the same powerful technology that has historically been reserved for large corporations.",
      "For too long, the cost and complexity of advanced technology have put independent businesses at a disadvantage. We believe the size of a business shouldn't limit its ability to compete, innovate, or grow.",
      "By providing enterprise-grade technology, AI, and automation at a price small and mid-sized businesses can afford, we give them the tools to level the playing field and give them a real opportunity to compete with larger corporations.",
    ],
  },
  founder: {
    name: "Tyler Preisser",
    title: "Founder & Owner",
    headshot: {
      src: "/images/tyler-preisser-headshot.jpg",
      alt: "Tyler Preisser, Founder of Preisser Solutions",
      width: 1200,
      height: 1200,
    },
    bio: {
      lead:
        "Tyler Preisser is the founder of Preisser Solutions. He is a Hays, Kansas native, a 2025 Fort Hays State University graduate in Engineering Design and Technology, and a working inventor whose portfolio spans hydroelectric water purification, drone docking infrastructure, electromagnetic motor design, residential construction tooling, automotive protection systems, and CAD-driven custom jewelry. His day-to-day work is building AI agents, automation systems, and custom web platforms for Kansas small and mid-sized businesses through Preisser Solutions.",
      sections: [
        {
          heading: "Origin: Hays, Kansas",
          paragraphs: [
            "Tyler was born and raised in Hays, Kansas, in the agricultural and oil-producing corridor of western Kansas. Hays sits at the intersection of US-183 and Interstate 70 in Ellis County, surrounded by the wheat fields and rangeland of the High Plains and the Hugoton-Panhandle natural gas basin to the south. It is a market that runs on hard work, narrow margins, and personal trust: the kind of place where a handshake still closes a deal and a vendor's reputation travels faster than any marketing campaign.",
            "Growing up in this part of the state shaped how Preisser Solutions operates today. The businesses Tyler serves (independent HVAC operators, oil and gas holdings, rural healthcare practices, construction outfits, family-owned retailers) are the same kinds of businesses he grew up around. He understands the operational realities of running a business in a market where you cannot afford a six-month software project that ships late and over budget, where the owner is also the operator, and where most agency-style consulting feels like it was designed for someone else's economy.",
            "Hays is also home to Fort Hays State University, the regional research university where Tyler completed his engineering degree, and a growing technology and startup community that he is now an active part of. He has chosen to build his consultancy here on purpose: Kansas businesses deserve the same engineering, custom software, and AI work that coastal firms charge ten times the price for, delivered by a builder who actually lives in the same region they do.",
          ],
        },
        {
          heading: "Education: FHSU Engineering Design and Technology, 2025",
          paragraphs: [
            "Tyler graduated from Fort Hays State University in 2025 with a Bachelor of Science in Engineering Design and Technology. The program emphasizes applied engineering across mechanical, electrical, manufacturing, and product-development disciplines: design through prototyping, CAD-driven modeling, materials selection, and full lifecycle ownership of physical and digital products.",
            "During his time at FHSU, Tyler received the Hansen Hall scholarship, an FHSU-named award recognizing students with a track record of building and shipping work beyond the classroom. He also competed in the Faulkner Challenge, FHSU's flagship student startup competition, with the Sky Sprayers drone docking station project. The project, a docking and recharging infrastructure concept for agricultural spray drones, placed second in the Kansas Startup category, validating the engineering and the business case for autonomous ag infrastructure in the high plains.",
            "The Faulkner Challenge experience is one of several through-lines that connect Tyler's engineering education to his current work: take a hard, ambiguous problem; build a working prototype quickly; defend the design against people who know the domain; iterate. That cadence (research, build, ship, defend) is the same operating loop Preisser Solutions uses with software and AI clients today.",
          ],
        },
        {
          heading: "Industries: farming, aviation, oil field, and technology",
          paragraphs: [
            "Before founding Preisser Solutions, Tyler worked across industries that look, on the surface, like they have nothing in common: production agriculture, general aviation, oilfield services, and high-growth technology startups. In practice they share a great deal. All four are operationally complex, require precise execution under time pressure, and reward operators who can solve problems with their hands as well as with their heads.",
            "Farming taught him the rhythm of a business where the calendar is non-negotiable, equipment failure costs real money the same day it happens, and the spreadsheet has to match what is actually in the bin. Aviation taught him the discipline of checklists, redundancy, and the difference between a system that is convenient and a system that is safe. Oilfield work taught him how field operations actually run: pump jacks, lease roads, manual inventory, hauler logistics, and the importance of a simple dashboard that anyone in the field can read on a phone.",
            "Technology, the world he now spends most of his time in, taught him how the tools that automate all of the above are actually built. The combination is unusual: most software consultants have never set foot in a pumper's truck, and most field operators have never written a line of production code. Tyler has done both. That breadth is the reason Preisser Solutions can walk into a Kansas business, understand the workflow within an hour, and ship a working automation system in weeks rather than quarters.",
          ],
        },
        {
          heading: "Inventions: six working products across six industries",
          paragraphs: [
            "Tyler is an active inventor and product designer. His portfolio of original inventions reflects the same applied-engineering instinct that drives the consultancy: find a real-world problem, design a system that solves it, build a prototype, and prove it works. The six current projects span agriculture, aerospace, energy, construction, automotive, and consumer goods.",
          ],
          bullets: [
            "Bia AgTech: a hydroelectric water purification system designed to deliver clean water using locally available flow energy, targeted at agricultural and off-grid applications.",
            "Sky Sprayers: an autonomous drone docking and recharging station for agricultural spray drones, recognized with second place in the Kansas Startup category of FHSU's Faulkner Challenge.",
            "Electromagnetic Pulsation Motor: an original motor architecture exploring pulsed electromagnetic actuation as an alternative to conventional rotating-field designs.",
            "Roof Truss Optimization: a design and tooling system for residential roof truss configuration aimed at reducing material waste and accelerating framing in production homebuilding.",
            "Car Bubble: an automotive protection product that shields a parked vehicle from environmental damage in storage and outdoor conditions.",
            "Custom Jewelry CAD: a parametric CAD workflow for designing and manufacturing custom jewelry, bridging traditional jeweler craft with modern computer-aided manufacturing.",
          ],
        },
        {
          heading: "AI, software, and consulting: Preisser Solutions",
          paragraphs: [
            "Preisser Solutions, founded in 2023, is Tyler's flagship custom software and AI consultancy. It serves Kansas businesses and a small number of out-of-state clients with custom websites, web applications, business automation, AI agents, dashboards, CRM systems, and local SEO. Over twenty-two client projects have been delivered to date across HVAC, oil and gas, healthcare, media, ecommerce, and professional services.",
            "Two in-house systems anchor the consultancy's technical capability. Alpha Matrix is a six-agent autonomous analysis architecture, a coordinated multi-agent system for deep research, scoring, and decision support, developed inside Preisser Solutions and used to support client engagements that require sustained analytical work at machine scale. MarCommand is an internal multi-agent system, a coordinated set of agents that compounds research, content, and outreach work across a client's funnel. Both are real, working systems, not slideware, and both are why Preisser Solutions can deliver custom software and automation work in weeks rather than quarters.",
          ],
        },
        {
          heading: "Operating philosophy: founder-led, no subcontractors, AI-first",
          paragraphs: [
            "Preisser Solutions runs on three rules that have not changed since the day Tyler founded it. First: every engagement is founder-led. Clients work with Tyler directly from the first conversation through delivery and ongoing support. There are no account managers, no project coordinators inserted between the client and the work, and no quality cliff after the sales call.",
            "Second: no subcontractors. Preisser Solutions does not white-label other agencies' work, does not subcontract development to overseas shops, and does not resell template builds. Every line of code, every agent, every automation, and every published page is built in-house by Tyler. The cost and time savings of that model are passed through to the client; the accountability stays with the builder.",
            "Third: AI-first delivery. The consultancy uses AI tooling, including its own Alpha Matrix and MarCommand systems, as a core part of how work is produced, not as a marketing label. That is what makes single-operator delivery viable at the scope and quality clients expect. It is also what allows Preisser Solutions to ship in weeks what comparable firms quote in quarters.",
            "Geographically, the service area is Kansas first. Preisser Solutions builds for Hays, Wichita, Topeka, Kansas City, Salina, Manhattan, Garden City, Dodge City, and the rural communities in between. A small number of remote engagements outside Kansas are accepted when the work is a fit, but the consultancy is intentionally rooted in the state, and the bias is toward serving the businesses that operate in the same region the founder lives in.",
            "If you are a Kansas business that needs a custom website, an AI agent that actually works, a dashboard that reflects reality, or an automation system that removes a manual workflow, and you want to talk to the person who will design it, build it, and stand behind it, that is what Preisser Solutions is for.",
          ],
        },
      ],
    },
  },
  meta: {
    title: "Business Software, Automation & AI | Preisser Solutions",
    description:
      "Preisser Solutions builds custom business software, automation, and AI integrations for Kansas businesses: dashboards, databases, and document pipelines.",
    shortDescription:
      "Custom business software, workflow automation, and AI integration: admin dashboards, databases, and document pipelines for Kansas businesses.",
    orgDescription:
      "Preisser Solutions is a founder-led custom business software, automation, and AI integration company based in Hays, Kansas.",
    themeColor: "#1590FF",
    ogImage: "/images/og-image-v2.jpg",
    yandexVerification: "9f19081f7abbbb70",
  },
  telemetry: {
    mcScriptSrc: "https://marcommand.preissersolutions.com/mc.js",
    defaultMcWriteKey: "mcw_jHsUyqYDp3pcH4z5d9MdnX_CQYAwTW5V",
  },
  hero: {
    h1: "Business Software. Business Automation. AI Integration.",
    lines: ["Business Software.", "Business Automation.", "AI Integration."] as const,
  },
  footerLinks: [
    { href: "/products", label: "Products" },
    { href: "/locations", label: "Locations" },
    { href: "/privacy", label: "Privacy" },
    { href: "/terms", label: "Terms" },
    { href: "/site-map", label: "Site Map" },
  ] as const,
  securityBadges: [
    {
      id: "post-quantum",
      title: "Post-quantum secured",
      spec: "ML-KEM-768",
      href: "/security#post-quantum",
      icon: "post-quantum",
    },
    {
      id: "encryption",
      title: "AES-256 encryption",
      spec: "Data at rest",
      href: "/security#encryption",
      icon: "encryption",
    },
    {
      id: "ai-hardened",
      title: "AI-hardened",
      spec: "Injection defense",
      href: "/security#ai",
      icon: "ai-hardened",
    },
    {
      id: "mfa",
      title: "Multi-factor sign-in",
      spec: "Every portal",
      href: "/security#sign-in",
      icon: "mfa",
    },
    {
      id: "ddos",
      title: "DDoS-protected edge",
      spec: "300+ cities",
      href: "/security#network",
      icon: "ddos",
    },
    {
      id: "no-ai-training",
      title: "No AI training",
      spec: "On your data",
      href: "/security#ai",
      icon: "no-ai-training",
    },
  ] as readonly SecurityBadgeDescriptor[],
  areaServed: [
    "Hays, Kansas",
    "Ellis County, Kansas",
    "Russell, Kansas",
    "Great Bend, Kansas",
    "WaKeeney, Kansas",
    "Colby, Kansas",
    "Dodge City, Kansas",
    "Salina, Kansas",
    "Manhattan, Kansas",
    "Garden City, Kansas",
    "Wichita, Kansas",
    "Topeka, Kansas",
    "Kansas City, Kansas",
    "Western Kansas",
    "Central Kansas",
  ] as const,
  servicesCatalog: [
    "Business Software",
    "Admin Dashboards & Business Intelligence",
    "Custom Databases & Client Portals",
    "Business Automation",
    "Document Processing Pipelines",
    "AI Integration",
    "Document Extraction & Classification",
    "Custom Web Applications",
    "Custom CRM Systems",
    "API Integrations",
  ] as const,
  servicePillars: [
    {
      type: "software",
      name: "Business Software",
      serviceType: "Custom business software development",
      description:
        "Admin dashboards, customer and member databases, client portals, and internal tools: the platform your team actually logs into, built for how your business works.",
      path: "/web-applications",
    },
    {
      type: "automation",
      name: "Business Automation",
      serviceType: "Business process automation",
      description:
        "Workflow automation for document pipelines, scheduled jobs, notifications and confirmations, and the system integrations that connect them: the work that happens without anyone doing it.",
      path: "/business-automation",
    },
    {
      type: "ai",
      name: "AI Integration",
      serviceType: "AI integration",
      description:
        "AI put exactly where it earns its place: reading and classifying documents, drafting with a human approval gate, and joining an existing workflow, never replacing judgment on anything that matters.",
      path: "/services/ai-automation",
    },
    {
      type: "web",
      name: "Websites",
      serviceType: "Custom website design and development",
      description:
        "Custom-coded sites built for speed and clarity. New builds and rebuilds of an existing site, including migrations off Wix, Squarespace, WordPress, GoDaddy, and Webflow with redirects mapped and search equity carried across before launch.",
      path: "/services/custom-websites",
    },
    {
      type: "search-ads",
      name: "AI and Search Engine Visibility",
      serviceType: "Search engine optimization and answer engine optimization",
      description:
        "Getting found on the surfaces that matter now: the Google local pack, the AI assistants people ask instead of searching, and paid placement when volume is needed sooner than SEO can deliver it. Audit first, then a plan, then the work.",
      path: "/services/ai-search-optimization",
    },
  ] as readonly ServicePillarSeo[],
} as const;

/** The verbatim mission statement joined as one string (ADR-0035, CAP-001). */
export const missionStatement: string = /* @__PURE__ */ siteConfig.mission.paragraphs.join(" ");
