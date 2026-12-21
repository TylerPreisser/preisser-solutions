import { siteConfig } from "@/data/site-config";

// Our Mission (ADR-0035, ADR-0036). One section, used by the About page and the
// home page. Presentation only: the words are siteConfig.mission's and are never
// edited here. The phrase the statement turns on is set in the brand blue, the
// way the hero sets its last line, and "mid-sized" is kept on one line so a wrap
// can never leave "mid-" hanging at a line end. If the phrase is ever absent
// from the text, the sentence renders plain.
const MISSION_ACCENT = "the same powerful technology";

function keepTogether(text: string) {
  return text.split("mid-sized").flatMap((part, i) =>
    i === 0
      ? [part]
      : [
          <span key={i} style={{ whiteSpace: "nowrap" }}>
            mid-sized
          </span>,
          part,
        ],
  );
}

function MissionLead({ text }: { text: string }) {
  const at = text.indexOf(MISSION_ACCENT);
  if (at === -1) return <>{keepTogether(text)}</>;
  return (
    <>
      {keepTogether(text.slice(0, at))}
      <span className="ps-mission__accent">{MISSION_ACCENT}</span>
      {keepTogether(text.slice(at + MISSION_ACCENT.length))}
    </>
  );
}

/**
 * `page` picks the ground and the spacing the section needs where it stands:
 * "about" is the first section under that page's hero; "home" stands between
 * the client work and the closing "Get in Touch" block, on the same ground as
 * both, so that block still blends into the page (tests/cta-blend.probe.mjs).
 */
export function MissionSection({ page }: { page: "about" | "home" }) {
  const [lead, ...rest] = siteConfig.mission.paragraphs;
  return (
    <section
      id="mission"
      className={page === "home" ? "ps-mission ps-mission--home" : "ps-section-white ps-mission"}
      aria-labelledby="mission-heading"
    >
      <div className="ps-container">
        <div className="ps-mission__inner">
          <h2 id="mission-heading" className="ps-eyebrow-light ps-mission__label">
            {siteConfig.mission.heading}
          </h2>
          <p className="ps-mission__lead">
            <MissionLead text={lead} />
          </p>
          <div className="ps-mission__body">
            {rest.map((paragraph) => (
              <p key={paragraph}>{keepTogether(paragraph)}</p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
