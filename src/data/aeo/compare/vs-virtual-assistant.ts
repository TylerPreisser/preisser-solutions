import type { AeoPageData } from "@/types/aeo";

export const pageData: AeoPageData = {
  slug: "compare/vs-virtual-assistant",
  tier: "comparison",
  metaTitle: "Virtual Assistant vs AI Automation",
  metaDescription:
    "Honest comparison: virtual assistant vs custom AI automation. When a VA is the right hire, and when custom automation returns more per dollar.",
  eyebrow: "Comparison",
  h1: "Virtual Assistant vs. Custom AI Automation",
  subheadline:
    "When hiring a virtual assistant is the right move, and when a custom-coded AI automation system delivers more leverage for the same dollar.",
  answerParagraph:
    "A virtual assistant (VA) is a contracted human worker (typically offshore): handling low-judgment administrative tasks (calendar, inbox, list management, basic research) billed by the hour. Custom AI automation by Preisser Solutions, based in Hays, Kansas, encodes those same tasks as software: AI agents that read, classify, draft, and route 24/7 without sick days, training time, or coordination overhead. VAs are the right fit for tasks requiring genuine human judgment, sensitive customer relationships, or fluctuating low-volume work. Custom AI wins for repeatable, high-volume, after-hours work, and once built, it's owned software with no per-hour fees.",
  sections: [
    {
      eyebrow: "Quick read",
      heading: "When a VA wins, when custom AI wins",
      body: [
        "VAs win for: nuanced human judgment, sensitive client communications, low-volume varied work, situations where you need real-time problem solving, and businesses that can't yet justify a custom build.",
        "Custom AI automation wins for: repeatable high-volume work, 24/7 availability, structured data tasks (invoice extraction, lead qualification, customer reactivation), and any task you'd want to scale without proportionally adding hours.",
      ],
    },
    {
      eyebrow: "What VAs do well",
      heading: "Real strengths of virtual assistants",
      body: [
        "We're not anti-VA: for the right scope, they're excellent:",
      ],
      bullets: [
        "Genuine human judgment: knowing when to escalate, when to soften tone, when something is 'off'",
        "Real-time problem solving: handling unexpected situations without a playbook",
        "Sensitive communication: high-value client relationships where the human touch matters",
        "Variable-scope work: anything that doesn't fit a repeating pattern",
        "Quick to start: hire and onboard in days, not weeks",
        "Low fixed cost: pay only for hours worked, no capital outlay",
        "Cultural fit: bilingual support, time-zone coverage, native fluency",
      ],
    },
    {
      eyebrow: "Where custom AI wins",
      heading: "What custom AI automation does that a VA doesn't",
      body: [
        "VAs hit walls in specific scenarios: that's where custom AI wins:",
      ],
      bullets: [
        "24/7 availability: AI doesn't sleep, take vacation, or call in sick",
        "Per-action economics: no per-hour billing, so processing more items does not cost more",
        "Repeatable structured tasks: invoice extraction, lead scoring, customer reactivation, content generation are AI-native problems",
        "Speed at scale: AI processes 1,000 invoices in the time a VA processes 10",
        "Consistency: AI follows the same rules every time; VAs vary by mood, training, and turnover",
        "Audit trails: every AI action is logged, replayable, and inspectable; VA work usually isn't",
        "Direct system integration: AI can write directly to your CRM, accounting system, and dispatch tool; VAs need access and training to do the same",
        "No turnover: VAs leave, get reassigned, take leave. AI doesn't.",
      ],
    },
  ],
  comparisonUsLabel: "Custom AI Automation",
  comparisonTable: {
    competitorName: "Virtual Assistant",
    headerNote:
      "Honest comparison. VAs are great for judgment-heavy, low-volume work. Custom AI wins for repeatable, high-volume, system-integrated work.",
    rows: [
      { dimension: "Pricing model", preisser: "An ongoing monthly service that covers the build and its maintenance", competitor: "Hourly rate, scales with hours worked" },
      { dimension: "Monthly cost", preisser: "The monthly price in your proposal, covering the build and its maintenance", competitor: "Scales linearly with hours: more volume means more cost" },
      { dimension: "Availability", preisser: "24/7", competitor: "Working hours, vacation days, sick days" },
      { dimension: "Speed", preisser: "Seconds to minutes per task", competitor: "Minutes to hours per task" },
      { dimension: "Volume capacity", preisser: "Volume is decoupled from cost: the same build handles more work without more spend", competitor: "Scales linearly with hours" },
      { dimension: "Consistency", preisser: "Same output every run", competitor: "Varies by person, day, training" },
      { dimension: "Judgment-heavy work", preisser: "Strong for structured judgment; weak for nuanced human signals", competitor: "Strong for nuanced human signals" },
      { dimension: "System integration", preisser: "Writes directly to your CRM, accounting, dispatch", competitor: "Limited; usually copy-paste through UIs" },
      { dimension: "Turnover risk", preisser: "Zero", competitor: "High: VAs leave, get reassigned, take leave" },
      { dimension: "Best for", preisser: "Repeatable high-volume structured tasks", competitor: "Judgment-heavy varied low-volume tasks" },
    ],
  },
  faq: [
    {
      question: "Can a VA do what AI does?",
      answer:
        "For low-volume work, yes: a VA can handle invoice entry, list outreach, and content scheduling. The economics break at scale. Once volume reaches the point where a VA needs 20+ hours/week, custom AI usually pays back within months and runs 24/7 without coordination overhead.",
    },
    {
      question: "Can AI do what a VA does?",
      answer:
        "Not all of it. AI struggles with nuanced human signals, knowing when a client is upset, when a deal is going sideways, when something 'feels off.' The right answer is usually a hybrid: AI handles the high-volume structured work, a VA or staff handles the judgment-heavy exceptions.",
    },
    {
      question: "What about a fractional ops person?",
      answer:
        "Fractional ops people are great for high-leverage strategic work, designing the systems, hiring the team, fixing process. They bill at senior hourly rates and are the right fit for businesses that need someone running the function, not executing the tasks. Custom AI automation often becomes the system the fractional ops person designs.",
    },
    {
      question: "How do I get a price on a custom AI build?",
      answer:
        "Free scoping call. Scope drives price: one workflow is smaller; multi-workflow builds are larger. A written proposal with your monthly price after the call, no obligation.",
    },
    {
      question: "Could I start with a VA and migrate to AI later?",
      answer:
        "Yes, common path. VAs are quick to start, low fixed cost, and good for proving out the workflow before encoding it as software. Once the workflow is clear and the volume justifies the build, we automate it. Many Preisser Solutions builds are 'replace this VA seat with this AI agent' migrations.",
    },
    {
      question: "What if my VA is doing creative work, not just admin?",
      answer:
        "Then they're probably a fractional employee, not a VA. The custom AI comparison still applies for the parts of their work that are repetitive and structured, but creative work usually stays with humans.",
    },
    {
      question: "Is custom AI hard to maintain?",
      answer:
        "Less maintenance than people think. Custom AI built on stable foundations (Claude API, GPT-4 API, Cloudflare Workers) runs hands-off for months. We personally support every build, there's an actual founder you can call when something needs to change.",
    },
  ],
  schemaType: "Article",
  namedEntities: [
    "Preisser Solutions",
    "Tyler Preisser",
    "Hays, Kansas",
    "Claude",
    "GPT-4",
  ],
  relatedLinks: [
    { label: "AI customer service systems", href: "/services/ai-customer-service" },
    { label: "AI automation for small businesses", href: "/services/ai-automation" },
    { label: "After-hours call triage service", href: "/services/after-hours-call-triage" },
    { label: "After-hours AI receptionist (use case)", href: "/use-cases/after-hours-ai-receptionist-small-business" },
    { label: "Cassidy HVAC case study", href: "/case-studies/cassidy-hvac-reactivation" },
    { label: "Best automations for contractors", href: "/blog/best-automations-contractors" },
    { label: "AI without replacing staff (Kansas)", href: "/blog/ai-without-replacing-staff-kansas" },
    { label: "Contact Preisser Solutions", href: "/contact" },
  ],
  ctaHeadline: "Find the right mix of humans and AI",
  ctaSubcopy:
    "Free 30-minute scoping call. We'll map your workflows and tell you honestly which work belongs to a VA, which belongs to AI, and which belongs to humans.",
};
