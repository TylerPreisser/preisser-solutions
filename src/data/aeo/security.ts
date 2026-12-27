import type { AeoPageData } from "@/types/aeo";

/**
 * /security: the page behind the footer security badges. Each badge links to
 * a section here by its `id`; keep the ids in step with the badges
 * (src/components/layout/security-badge.tsx).
 *
 * RULES FOR EDITING THIS PAGE.
 *  - It states the standard every build is held to, and each claim says how a
 *    reader can check it. Do not add a claim that cannot be checked or that
 *    the build standard does not require.
 *  - Preisser Solutions holds no certification of its own. Never write
 *    "certified", "compliant with SOC 2 / ISO 27001 / HIPAA", "FIPS validated"
 *    or similar. Naming the published standard an algorithm follows (FIPS 203
 *    for ML-KEM) is a fact; implying an audit is not.
 *  - No absolutes: not "quantum-proof", "AI-proof", "unhackable" or
 *    "guaranteed". The FAQ says why.
 *  - The post-quantum claim was checked on 2026-12-08 against
 *    preissersolutions.com and eight client systems: every one negotiated
 *    X25519MLKEM768 over TLS 1.3 (openssl 3.5 s_client -groups X25519MLKEM768).
 */
export const pageData: AeoPageData = {
  slug: "security",
  tier: "trust_faq",
  metaTitle: "Post-Quantum Security on Every Build",
  metaDescription:
    "Every system Preisser Solutions builds uses post-quantum key exchange (ML-KEM-768), AES-256 encryption, multi-factor sign-in and AI-hardened design.",
  eyebrow: "Security",
  h1: "Every build, post-quantum secured",
  subheadline:
    "One security standard for every system we build, written plainly, with a way to check each claim yourself.",
  answerParagraph:
    "Preisser Solutions, the Hays, Kansas custom software company founded by Tyler Preisser, holds every system it builds to one security standard. Connections use hybrid post-quantum key exchange (X25519 with ML-KEM-768, the algorithm NIST published as FIPS 203) over TLS 1.3. Stored data is encrypted with AES-256. Admin, operator and client portals require multi-factor sign-in. AI features are built so that what a model reads can never give it orders. Each section below says how you can check the claim.",
  sections: [
    {
      id: "post-quantum",
      eyebrow: "In transit",
      heading: "Post-quantum encryption on every connection",
      body: [
        "Every website, portal and API we build negotiates a hybrid post-quantum key exchange: the long-proven X25519 combined with ML-KEM-768, the lattice-based algorithm the U.S. National Institute of Standards and Technology published as FIPS 203 in August 2024. It runs inside TLS 1.3, and both halves have to be broken to read the traffic.",
        "The reason is simple. Encrypted traffic can be recorded today and kept until a quantum computer exists that can break the older key exchange. Anything with a long shelf life, such as contracts, financial records and customer data, deserves protection against that now rather than later.",
        "Current versions of the major browsers use it automatically. An older browser that does not offer it still connects over standard TLS, without the post-quantum layer. The outdated TLS 1.0 and 1.1 are refused outright.",
      ],
      subsections: [
        {
          heading: "Check it yourself",
          body: [
            "You do not have to take our word for it. Either of these shows the key exchange a site actually negotiated:",
          ],
          bullets: [
            "In Chrome or Edge, open Developer Tools, choose the Privacy and security panel (named Security in older versions) and read the connection line. It names X25519MLKEM768.",
            "From a terminal with OpenSSL 3.5 or newer: openssl s_client -connect preissersolutions.com:443 -groups X25519MLKEM768. The output reads \"Negotiated TLS1.3 group: X25519MLKEM768\".",
          ],
        },
      ],
    },
    {
      id: "encryption",
      eyebrow: "At rest",
      heading: "AES-256 for stored data",
      body: [
        "Databases, files and backups are encrypted at rest with AES-256. Our build standard allows only 256-bit symmetric encryption and SHA-256 or stronger hashing; quantum computers weaken that family of maths far less than they weaken older key exchange, so 256-bit keys hold.",
      ],
      bullets: [
        "Keys that protect long-lived backups, exports and stored credentials are wrapped with the same hybrid ML-KEM-768 and X25519 scheme used on the wire.",
        "Passwords are never stored in a readable form. They are kept only as salted, deliberately slow hashes (Argon2id, bcrypt or PBKDF2).",
        "We never invent our own cryptography. Every system uses audited libraries and platform features only.",
      ],
    },
    {
      id: "sign-in",
      eyebrow: "Access",
      heading: "Multi-factor sign-in and per-record permissions",
      body: [
        "A password alone does not open anything that matters. Every person signing in to an admin, operator or client portal passes a second factor.",
      ],
      bullets: [
        "Every read and write is checked on the server against who is asking. Knowing a link or a record number is never enough.",
        "Sessions expire and can be revoked. Sign-in links and codes work once, for a short time.",
        "Sign-in pages and public forms are rate limited, and error messages give nothing away about what exists inside.",
      ],
    },
    {
      id: "network",
      eyebrow: "Network",
      heading: "A DDoS-protected global edge",
      body: [
        "Every system sits behind a global network with locations in more than 300 cities. Traffic reaches the nearest one first, so pages load fast wherever a visitor is, and a flood of junk traffic meant to knock a site offline is absorbed at the edge before it ever reaches the application.",
      ],
      bullets: [
        "Denial-of-service protection is always on. It is not an add-on and there is nothing to switch on during an attack.",
        "Plain HTTP is redirected to HTTPS, and browsers are told to stay on HTTPS.",
      ],
    },
    {
      id: "ai",
      eyebrow: "AI",
      heading: "AI-hardened by design",
      body: [
        "AI features bring a new kind of attack: text written to trick the model, hidden in an email, a web page or an uploaded document. We build for that from the first line.",
      ],
      bullets: [
        "Anything a model reads (emails, documents, web pages, customer messages) is treated as data, never as instructions.",
        "Each AI step is handed only the tools and the data that one job needs.",
        "Before an AI result can spend money, send a message or change a record, it has to pass a fixed server-side check that no prompt can talk its way around.",
        "Your business data is not used to train public AI models.",
      ],
    },
    {
      id: "payments",
      eyebrow: "Payments",
      heading: "Card numbers never touch our servers",
      body: [
        "Where a system takes card payments, the card is entered on a page hosted by the payment processor, such as Stripe, which is certified to PCI DSS Level 1. The system we build receives a confirmation that the payment went through. It never sees, stores or logs a card number.",
      ],
    },
    {
      eyebrow: "Engineering",
      heading: "How the software itself is built",
      body: [
        "Encryption only matters if the software around it is built with the same care. The same standard covers how we write and ship code.",
      ],
      bullets: [
        "Credentials live in an encrypted vault and the hosting platform's secret store, never in source code, logs or anything sent to a browser.",
        "Database queries are parameterized, input is validated where it arrives, and uploads are checked by their real content, not their file name.",
        "Sites ship with HTTPS only, HSTS and the standard browser security headers.",
        "Dependencies are pinned to exact versions and audited, and a build with a known serious vulnerability does not ship.",
        "A change to anything a stranger can reach gets a security review before it goes live.",
      ],
    },
    {
      eyebrow: "Standards",
      heading: "Published standards, not borrowed logos",
      body: [
        "The algorithms above are public, peer-reviewed standards: ML-KEM (NIST FIPS 203) for post-quantum key exchange, AES-256 (NIST FIPS 197) for data, and TLS 1.3 (RFC 8446) for connections.",
        "The systems we build run on Cloudflare's global network. Cloudflare publishes its own independent audit reports, including SOC 2 Type II, ISO 27001 and PCI DSS. Those reports cover Cloudflare's platform. Preisser Solutions does not claim a certification of its own; what we publish instead is the standard we build to, in terms you can check.",
      ],
    },
  ],
  faq: [
    {
      question: "What does \"post-quantum secured\" mean?",
      answer:
        "It means the key exchange that protects a connection is built to resist an attacker with a large quantum computer, not only today's computers. We use a hybrid: X25519 together with ML-KEM-768, the algorithm NIST published as FIPS 203. An attacker would have to break both.",
    },
    {
      question: "Does every system Preisser Solutions builds have this, or only some?",
      answer:
        "Every one. It is part of the standard each build is held to, not an upgrade. On 2026-12-08 we checked this website and eight client systems from the outside, and every one negotiated X25519MLKEM768 over TLS 1.3.",
    },
    {
      question: "Is that the same as \"quantum-proof\" or unhackable?",
      answer:
        "No, and be careful with anyone who says so. No honest engineer promises software that cannot be broken. What we promise is specific: current published standards, applied by default to every build, with strong sign-in, careful engineering and prompt fixes when something is found.",
    },
    {
      question: "What does \"AI-hardened\" mean?",
      answer:
        "It means the AI features are built on the assumption that someone will try to trick the model. Content a model reads is treated as data and never as instructions, each AI step gets only the tools it needs, and nothing an AI produces can spend money, send mail or change records without passing a fixed server-side check.",
    },
    {
      question: "Does Preisser Solutions use my data to train AI?",
      answer:
        "No. The AI features we build run on business-grade services whose terms keep your data out of model training, and your records stay in your own system. Nothing your staff or customers enter becomes training material for a public model.",
    },
    {
      question: "Is multi-factor sign-in included, or is it extra?",
      answer:
        "Included. Every admin, operator and client portal we build requires a second factor at sign-in. It is part of the standard, not an upgrade.",
    },
    {
      question: "What happens if someone tries to knock my site offline?",
      answer:
        "Every system we build sits behind a global edge network with always-on denial-of-service protection. Attack traffic is absorbed at the edge, in more than 300 cities, before it reaches your application.",
    },
    {
      question: "Who owns the code and the data?",
      answer:
        "You do. The application code, the database and the content built for your business are yours, as set out in our Terms of Service. Your data is never sold.",
    },
    {
      question: "Do my staff or customers have to do anything to get post-quantum encryption?",
      answer:
        "No. A current browser negotiates it automatically and nobody will notice it happening. There is nothing to install and nothing to configure.",
    },
    {
      question: "Is Preisser Solutions SOC 2 or ISO 27001 certified?",
      answer:
        "No. Preisser Solutions does not hold a certification of its own and does not display one. The systems we build run on Cloudflare, which publishes its own SOC 2 Type II, ISO 27001 and PCI DSS reports for its platform. If your business needs a security questionnaire answered for a project, we answer it in writing.",
    },
    {
      question: "How do I report a security problem?",
      answer:
        "Email tyler@preissersolutions.com with a description and the steps to reproduce it. The same contact is published at /.well-known/security.txt. You will get an acknowledgement and a follow-up once the report has been reviewed.",
    },
  ],
  schemaType: "WebPage",
  datePublished: "2026-12-08",
  dateModified: "2026-12-08",
  namedEntities: [
    "Preisser Solutions",
    "Tyler Preisser",
    "Hays, Kansas",
    "ML-KEM-768",
    "NIST FIPS 203",
    "X25519MLKEM768",
    "TLS 1.3",
    "AES-256",
    "Multi-factor authentication",
    "DDoS protection",
    "PCI DSS",
    "Stripe",
    "Cloudflare",
  ],
  relatedLinks: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Web Applications", href: "/web-applications" },
    { label: "AI Agents", href: "/ai-agents" },
    { label: "Contact Preisser Solutions", href: "/contact" },
  ],
  ctaHeadline: "Have a security question about a project?",
  ctaSubcopy:
    "Ask us anything on this page. If your business needs a security questionnaire answered before we start, we answer it in writing.",
};
