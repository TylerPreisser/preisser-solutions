import type { ReactNode } from "react";

/**
 * The security badges: six matching badges in the footer of every page. Each
 * names one thing every build is held to, and links to the section of
 * /security that spells the claim out with a way to check it.
 *
 * WHAT A BADGE MAY SAY. Only what /security backs up and what can be checked
 * from outside. Preisser Solutions holds no certification of its own (no SOC 2,
 * no ISO 27001), so this must never grow a certificate logo, an auditor's mark,
 * or an absolute such as "quantum-proof", "AI-proof" or "unhackable". A new
 * badge needs its own section on /security first.
 *
 * Server-rendered, no JavaScript. Styles: src/styles/security-badge.css.
 */
const STROKE = {
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

const BADGES: ReadonlyArray<{ title: string; spec: string; href: string; icon: ReactNode }> = [
  {
    title: "Post-quantum secured",
    spec: "ML-KEM-768",
    href: "/security#post-quantum",
    // A shield holding a lattice cell: the maths ML-KEM is built on.
    icon: (
      <>
        <path d="M12 2.5 20 5.4v6c0 4.7-3.2 8.4-8 10.4-4.8-2-8-5.7-8-10.4v-6l8-2.9Z" {...STROKE} />
        <path d="M12 7.6 15.5 11.3 12 15 8.5 11.3 12 7.6Z" stroke="currentColor" strokeWidth="1" strokeLinejoin="round" opacity="0.55" />
        <circle cx="12" cy="7.6" r="1.15" fill="currentColor" />
        <circle cx="15.5" cy="11.3" r="1.15" fill="currentColor" />
        <circle cx="12" cy="15" r="1.15" fill="currentColor" />
        <circle cx="8.5" cy="11.3" r="1.15" fill="currentColor" />
      </>
    ),
  },
  {
    title: "AES-256 encryption",
    spec: "Data at rest",
    href: "/security#encryption",
    icon: (
      <>
        <rect x="4.5" y="10.5" width="15" height="10.5" rx="2.5" {...STROKE} />
        <path d="M8 10.5V7.6a4 4 0 0 1 8 0v2.9" {...STROKE} />
        <path d="M12 14.6v2.4" {...STROKE} />
      </>
    ),
  },
  {
    title: "AI-hardened",
    spec: "Injection defense",
    href: "/security#ai",
    // A chip with a tick: what the model produces is checked before it can act.
    icon: (
      <>
        <rect x="6" y="6" width="12" height="12" rx="2.5" {...STROKE} />
        <path d="M9.5 3v3M14.5 3v3M9.5 18v3M14.5 18v3M3 9.5h3M3 14.5h3M18 9.5h3M18 14.5h3" {...STROKE} />
        <path d="m9.6 12.2 1.7 1.7 3.2-3.6" {...STROKE} />
      </>
    ),
  },
  {
    title: "Multi-factor sign-in",
    spec: "Every portal",
    href: "/security#sign-in",
    icon: (
      <>
        <circle cx="8" cy="15.5" r="4" {...STROKE} />
        <path d="m11 12.5 8.5-8.5M16 7.5l2.6 2.6M13.4 10.1l2 2" {...STROKE} />
      </>
    ),
  },
  {
    title: "DDoS-protected edge",
    spec: "300+ cities",
    href: "/security#network",
    icon: (
      <>
        <circle cx="12" cy="12" r="9" {...STROKE} />
        <path d="M3 12h18M12 3c2.6 2.4 3.9 5.4 3.9 9s-1.3 6.6-3.9 9c-2.6-2.4-3.9-5.4-3.9-9S9.4 5.4 12 3Z" {...STROKE} />
      </>
    ),
  },
  {
    title: "No AI training",
    spec: "On your data",
    href: "/security#ai",
    // A database with a line through it: your records are not training
    // material. The first, wider line is the footer's own colour, so the
    // stroke reads as cutting through the drawing rather than lying on it.
    icon: (
      <>
        <ellipse cx="12" cy="6.5" rx="7" ry="3" {...STROKE} />
        <path d="M5 6.5v11c0 1.7 3.1 3 7 3s7-1.3 7-3v-11M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" {...STROKE} />
        <path d="M3.5 20.5 20.5 3.5" stroke="var(--ps-secbadge-cut)" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M3.5 20.5 20.5 3.5" {...STROKE} />
      </>
    ),
  },
];

export function SecurityBadge() {
  return (
    <ul className="ps-secbadges" aria-label="Security standard on every build">
      {BADGES.map((badge) => (
        <li key={badge.title}>
          <a
            href={badge.href}
            className="ps-secbadge"
            aria-label={`${badge.title}: ${badge.spec}. Read how on our security page.`}
          >
            <svg
              className="ps-secbadge__mark"
              viewBox="0 0 24 24"
              width="24"
              height="24"
              fill="none"
              aria-hidden="true"
              focusable="false"
            >
              {badge.icon}
            </svg>
            <span className="ps-secbadge__text">
              <span className="ps-secbadge__title">{badge.title}</span>
              <span className="ps-secbadge__spec">{badge.spec}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
