export interface Service {
  readonly title: string;
  readonly description: string;
}

export interface ServiceLink {
  readonly title: string;
  readonly href: string;
  readonly description: string;
}

export interface ServiceGroup {
  readonly id: string;
  readonly category: string;
  readonly intro: string;
  readonly items: readonly ServiceLink[];
}

export interface AutomationBenefit {
  readonly title: string;
  readonly description: string;
}

export interface RoiJobRole {
  readonly id: string;
  readonly label: string;
  readonly defaultPeople: number;
  readonly defaultSalary: number;
  readonly defaultBenefits: number;
  readonly automationPercentage: number;
}

export const services: readonly Service[] = [
  {
    title: "Business Software",
    description:
      "Admin dashboards, customer and member databases, client portals, and internal tools built from scratch for how your business actually works.",
  },
  {
    title: "Business Automation",
    description:
      "Workflow automation for document pipelines, scheduled jobs, notifications and confirmations, and the system integrations that connect them.",
  },
  {
    title: "AI Integration",
    description:
      "Document extraction and classification, AI-assisted drafting with a human approval gate, and putting AI into an existing workflow where it earns its place.",
  },
  {
    title: "Dashboards & Business Intelligence",
    description:
      "Real-time dashboards, reporting, forecasting, and data integration that show you what is actually happening in the business.",
  },
  {
    title: "System Fixes & Efficiency",
    description:
      "If something is slow, broken, disconnected, or redundant, we figure out why and fix it with better systems.",
  },
];

export const serviceHubGroups: readonly ServiceGroup[] = [
  {
    id: "group-websites-and-applications",
    category: "Websites & Applications",
    intro:
      "Custom-coded websites, web applications, and conversion-focused builds. No templates.",
    items: [
      {
        title: "Custom Websites",
        href: "/services/custom-websites",
        description:
          "Custom-coded sites engineered for speed, SEO, and AI search visibility.",
      },
      {
        title: "Website Redesign",
        href: "/services/website-redesign",
        description:
          "Modern redesigns that keep what works and fix what does not.",
      },
      {
        title: "Website Migration",
        href: "/services/website-migration",
        description:
          "Move off WordPress, Wix, Squarespace, or a custom legacy stack without breaking SEO.",
      },
      {
        title: "Conversion Rate Optimization",
        href: "/services/conversion-optimization",
        description:
          "Audit and rebuild the parts of your site that decide whether visitors become leads.",
      },
      {
        title: "Client Portals",
        href: "/services/client-portal",
        description:
          "Branded customer-facing portals for accounts, documents, scheduling, and self-service.",
      },
      {
        title: "Web Applications",
        href: "/web-applications",
        description:
          "Internal tools, booking systems, calculators, intake flows, and custom web platforms.",
      },
    ],
  },
  {
    id: "group-ai-automation",
    category: "AI Automation",
    intro:
      "AI-driven automation for the manual workflows costing your team time every week.",
    items: [
      {
        title: "AI Automation",
        href: "/services/ai-automation",
        description:
          "Custom AI agents and automation systems that remove manual work end-to-end.",
      },
      {
        title: "AI Invoicing",
        href: "/services/ai-invoicing",
        description:
          "AI-powered invoice generation, parsing, and reconciliation tied to your accounting stack.",
      },
      {
        title: "AI Customer Service",
        href: "/services/ai-customer-service",
        description:
          "AI agents that triage support, answer routine questions, and route what needs a human.",
      },
      {
        title: "Customer Reactivation",
        href: "/services/customer-reactivation",
        description:
          "SMS and email reactivation engines that pull revenue out of past customers.",
      },
      {
        title: "Business Automation",
        href: "/business-automation",
        description:
          "Process automation across operations, scheduling, intake, follow-up, and reporting.",
      },
    ],
  },
  {
    id: "group-local-seo-and-ai-search",
    category: "Local SEO & AI Search",
    intro:
      "Be cited by Google's local pack AND by ChatGPT, Perplexity, Gemini, and Claude.",
    items: [
      {
        title: "Local SEO",
        href: "/services/local-seo",
        description:
          "Google Business Profile, citations, reviews, local schema, and ranking strategy for Kansas markets.",
      },
      {
        title: "AI Search Optimization (GEO)",
        href: "/services/ai-search-optimization",
        description:
          "Generative engine optimization so AI engines cite your business by name.",
      },
      {
        title: "Paid Ads (Google, Meta, LinkedIn)",
        href: "/services/paid-ads",
        description:
          "Accountable paid acquisition with conversion tracking and weekly optimization.",
      },
      {
        title: "Google Ads + Local SEO (Service Businesses)",
        href: "/services/google-ads-local-seo-service-business",
        description:
          "The combined paid-plus-organic playbook for service-area businesses across Kansas.",
      },
    ],
  },
  {
    id: "group-crm-integrations-and-dashboards",
    category: "CRM, Integrations & Dashboards",
    intro:
      "Connect what you already pay for, see what is actually happening, and stop running the business out of a spreadsheet.",
    items: [
      {
        title: "Custom CRM",
        href: "/services/crm-systems",
        description:
          "Custom CRM systems built for how your team actually works, not how HubSpot says they should.",
      },
      {
        title: "API Integration",
        href: "/services/api-integration",
        description:
          "Wire QuickBooks, ServiceTitan, HubSpot, Salesforce, Square, and Stripe together so data flows once.",
      },
      {
        title: "Dashboards & Analytics",
        href: "/services/dashboards-and-analytics",
        description:
          "Real-time operational dashboards, reporting, and business intelligence wired directly into your live systems.",
      },
    ],
  },
];

export const automationBenefits: readonly AutomationBenefit[] = [
  {
    title: "Runs Outside Business Hours",
    description:
      "Once deployed, automated systems can run nights, weekends, and holidays without paying overtime, provided the workflow is well defined and the inputs and integrations stay healthy. Most clients see the biggest gains on routine after-hours tasks like lead replies, scheduling, and report generation.",
  },
  {
    title: "Consistent Execution When the Rules Are Clear",
    description:
      "Automation reduces repetitive manual errors when the workflow, inputs, and exceptions are defined correctly. The same task runs the same way the ten-thousandth time as the first. Edge cases still need human review; automation handles the routine 90% so people can focus on the 10% that requires judgment.",
  },
  {
    title: "Minimal Training Overhead for Your Team",
    description:
      "Most Preisser Solutions builds are designed to fit existing workflows so staff don't need extensive retraining. A short onboarding call usually covers it. The system handles its own work; your team just keeps doing what they were already doing, with less manual data entry in the loop.",
  },
  {
    title: "Coverage When Staff Are Out",
    description:
      "When a key employee is on PTO or out sick, automated processes keep moving on the parts they own (notifications, follow-ups, status updates, scheduled reports). Anything that genuinely requires human judgment still needs a human, but the routine work doesn't stall.",
  },
  {
    title: "Lower Long-Term Cost Than Adding Headcount",
    description:
      "For repetitive functions, an ongoing custom automation service is typically less expensive over 3-5 years than hiring, training, and retaining staff to do the same task by hand. The break-even point depends on volume; automation rarely pays off below a certain throughput, and we'll tell you honestly if that's your situation.",
  },
  {
    title: "Focused on a Defined Workflow",
    description:
      "Each automated system does one well-scoped job: process this invoice, route this lead, send this follow-up. That focus is what makes it reliable. The flip side is that automations don't multitask or improvise; when the workflow changes, the system needs to be updated.",
  },
  {
    title: "Scales With Volume",
    description:
      "As volume grows, automation scales with it. Doubling your invoice count next month usually doesn't mean doubling your staff; the system absorbs the throughput at near-flat cost. Caveats: integrations have rate limits, AI usage has per-call costs, and very large volumes may require infrastructure upgrades.",
  },
  {
    title: "Frees People for Higher-Value Work",
    description:
      "When automation handles repetitive tasks, your team can focus on strategy, customer relationships, and the work that genuinely requires their judgment. The goal isn't replacing people; it's removing the manual chasing so the people you already have can do the work you actually hired them for.",
  },
  {
    title: "Surfaces Operational Data You Didn't Have",
    description:
      "Most Preisser Solutions automation systems collect data as a side effect (response times, conversion rates, error rates, throughput). That data feeds dashboards and reports that let you make decisions on what's actually happening, not what people remember happening. Quality of the data depends on quality of the inputs.",
  },
];

export const roiJobRoles: readonly RoiJobRole[] = [
  {
    id: "office_admin",
    label: "General Office Admin Overload",
    defaultPeople: 1,
    defaultSalary: 38000,
    defaultBenefits: 10000,
    automationPercentage: 0.6,
  },
  {
    id: "bookkeeping",
    label: "Bookkeeping & Financial Chores",
    defaultPeople: 1,
    defaultSalary: 45000,
    defaultBenefits: 12000,
    automationPercentage: 0.7,
  },
  {
    id: "customer_service",
    label: "Repetitive Customer Service Tasks",
    defaultPeople: 1,
    defaultSalary: 35000,
    defaultBenefits: 9000,
    automationPercentage: 0.5,
  },
  {
    id: "data_entry",
    label: "Data Entry & Reporting Burden",
    defaultPeople: 1,
    defaultSalary: 36000,
    defaultBenefits: 9500,
    automationPercentage: 0.8,
  },
  {
    id: "hr_admin",
    label: "HR Admin & Employee Paperwork",
    defaultPeople: 1,
    defaultSalary: 42000,
    defaultBenefits: 11000,
    automationPercentage: 0.55,
  },
  {
    id: "marketing",
    label: "Routine Marketing & Online Upkeep",
    defaultPeople: 1,
    defaultSalary: 40000,
    defaultBenefits: 10500,
    automationPercentage: 0.65,
  },
  {
    id: "inventory",
    label: "Inventory & Stock Headaches",
    defaultPeople: 1,
    defaultSalary: 37000,
    defaultBenefits: 9800,
    automationPercentage: 0.75,
  },
];

export const contactInterests = [
  "General Inquiry",
  "Business Software",
  "Business Automation",
  "AI Integration",
  "Dashboards & Business Intelligence",
  "System Fixes & Efficiency",
  "Partnership / Referral",
  "Other",
] as const;

export type ContactInterest = (typeof contactInterests)[number];
