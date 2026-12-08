/**
 * The security badge: one small, quiet seal that says every build is held to
 * the post-quantum standard, and links to /security where each claim is
 * spelled out with a way to check it.
 *
 * WHAT IT MAY SAY. Only what /security backs up and what can be checked from
 * outside: hybrid post-quantum key exchange (ML-KEM-768, NIST FIPS 203),
 * AES-256, and AI features built so model input is never an instruction.
 * Preisser Solutions holds no certification of its own (no SOC 2, no ISO
 * 27001), so this must never grow a certificate logo, an auditor's mark, or an
 * absolute such as "quantum-proof", "AI-proof" or "unhackable".
 *
 * Under the seal sit three plain marks: the other things a buyer asks about
 * first, each one true of every build and each one explained on /security.
 * Keep it to three. A fourth turns a seal into a sticker sheet.
 *
 * Server-rendered, no JavaScript. Styles: src/styles/security-badge.css.
 */
const POINTS = ["Multi-factor sign-in", "DDoS-protected edge", "No AI training on your data"];

export function SecurityBadge() {
  return (
    <>
    <a
      href="/security"
      className="ps-secbadge"
      aria-label="Every build, post-quantum secured: ML-KEM-768, AES-256, AI-hardened. Read our security standard."
    >
      <svg
        className="ps-secbadge__mark"
        viewBox="0 0 28 28"
        width="28"
        height="28"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        {/* The shield. */}
        <path
          d="M14 2.6 23.4 6v7.1c0 5.6-3.7 10-9.4 12.3C8.3 23.1 4.6 18.7 4.6 13.1V6L14 2.6Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* A lattice cell: the maths ML-KEM is built on. */}
        <path
          d="M14 8.4 18.3 13 14 17.6 9.7 13 14 8.4Z"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinejoin="round"
          opacity="0.55"
        />
        <circle cx="14" cy="8.4" r="1.35" fill="currentColor" />
        <circle cx="18.3" cy="13" r="1.35" fill="currentColor" />
        <circle cx="14" cy="17.6" r="1.35" fill="currentColor" />
        <circle cx="9.7" cy="13" r="1.35" fill="currentColor" />
        <circle cx="14" cy="13" r="1.6" fill="currentColor" />
      </svg>
      <span className="ps-secbadge__text">
        <span className="ps-secbadge__title">Every build, post-quantum secured</span>
        <span className="ps-secbadge__spec">
          {/* Each separator is bound to the term that follows it, so a wrap
              on a very narrow phone never strands a lone dot at a line end. */}
          <span>ML-KEM-768</span>
          <span>
            <span aria-hidden="true">&middot; </span>AES-256
          </span>
          <span>
            <span aria-hidden="true">&middot; </span>AI-hardened
          </span>
        </span>
      </span>
      <svg
        className="ps-secbadge__go"
        viewBox="0 0 16 16"
        width="14"
        height="14"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M3 8h9.5M8.5 4l4 4-4 4"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </a>
    <ul className="ps-secpoints" aria-label="Also standard on every build">
      {POINTS.map((point) => (
        <li key={point}>
          <svg viewBox="0 0 12 12" width="12" height="12" fill="none" aria-hidden="true" focusable="false">
            <path d="M2.2 6.4 4.9 9l4.9-5.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {point}
        </li>
      ))}
    </ul>
    </>
  );
}
