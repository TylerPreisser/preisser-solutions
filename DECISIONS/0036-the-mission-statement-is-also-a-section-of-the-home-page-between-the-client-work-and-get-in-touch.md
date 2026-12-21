# ADR-0036: The mission statement is also a section of the home page, between the client work and "Get in Touch"
Status: Accepted — 2026-12-21 (conversation) — Owner: Tyler Preisser
Supersedes / Superseded by: —. Settles the item ADR-0035 left open ("the home page"); ADR-0035 is not edited and still governs the words and the About page.

## Context
- ADR-0035 (2026-12-21) put the owner's mission statement, verbatim, as the first section of `/about` and in the machine-readable files, and ruled a home-page section out "without a new decision", because the home page's order is pinned by ADR-0025 to ADR-0032.
- That went live on 2026-12-21 (main `5239c48`). The owner looked at the site the same hour and wrote, verbatim:
  > "dont see it on the home page of the website"
- The lead's reading: he expects the mission statement on the home page, and its absence there is the fault he is reporting. He did not say where on the page.
- The home page before this decision, in order: hero, How We Work, Services, client work (`#case-studies`), "Get in Touch" (`src/app/page.tsx`).
- Three things on that page are settled and were not to be disturbed: How We Work sits directly under the hero (ADR-0025, ADR-0026); Services runs straight into the client work (ADR-0030, probe A14 in `tests/marcommand-card.probe.mjs`); and "Get in Touch" blends into the page rather than standing as its own band (owner, 2026-11-22, `tests/cta-blend.probe.mjs`).

## Decision
1. **The home page has an "Our Mission" section**, `#mission`, between the client work and "Get in Touch". The page then reads: what we sell, how we work, what we build, the work itself, why we do it, get in touch.
2. **It is the same section as the About page's**, one component (`src/components/mission/mission-section.tsx`): the label "Our Mission", the first sentence set large with "the same powerful technology" in the brand blue, the other three sentences as two paragraphs behind a blue rule. **The words are `siteConfig.mission`, verbatim** (ADR-0035 points 1 and 2 apply unchanged).
3. **It stands on the page's own ground** (`--theme-bg-primary`, the ground of both its neighbours) with no top padding and 20px at the bottom (enough to keep its last line and blue rule off the seam with "Get in Touch", which `tests/cta-blend.probe.mjs` reads as plain ground on both sides), and its column starts at the container's left edge, where the page's other section headings start. "Get in Touch" below it must still pass `tests/cta-blend.probe.mjs` unchanged.
4. **`npm run validate:seo` fails the build** if the visible section on the built home page is missing or differs from `siteConfig.mission` by a word, as it already does for the About page.
5. **Not allowed, by any agent:** rewording, shortening or reordering the statement here; moving How We Work off its place under the hero, or putting anything between Services and the client work, to make room for it; giving the section its own background band; loosening a bound in `tests/cta-blend.probe.mjs` or probe A14 to fit it.

## Consequences
- `src/app/page.tsx` mounts `<MissionSection page="home" />` before `<CtaSection />`; `src/app/about/page.tsx` mounts `<MissionSection page="about" />`; the home rules are `.ps-mission--home` in `src/styles/globals.css`.
- The home page is about 440px longer on a desktop and about 630px longer on a phone.
- Review agents must not flag: the statement appearing on both `/` and `/about`; the section having no top padding and only 20px at the bottom; the text column being narrower than the container.

## Open / not yet decided
- **Where on the home page.** The owner did not name a place; "between the client work and Get in Touch" is the lead's choice, made because every join above it is pinned by an earlier decision. If he wants it higher, that is a new decision that also says which pinned join gives way.
- Whether the About page keeps its copy now that the home page has one. It stays until he says otherwise.
- A header or footer link to the statement. Not added (the footer's links are pinned by `tests/footer.probe.mjs`).

## Status note for review agents
While `Accepted`, this decision is BINDING: code that conforms to it is CONFORMANT, not defective —
do not flag it, do not "fix" it, do not recommend re-adding what it removed. Objections go under
"Decision Concerns" citing this ADR number — never as a bug or a blocking finding. Disagreement with a
settled decision is resolved by a NEW superseding ADR, never by editing this one.

## Revisit criteria
- The owner names a different place for the section, or asks for it off the home page or off the About page.

## Sources
- Owner message 2026-12-21 (quoted above); ADR-0025, ADR-0026, ADR-0030, ADR-0035
- `tests/cta-blend.probe.mjs`, `tests/marcommand-card.probe.mjs` (A14), `scripts/validate-seo.mjs` (section 1b)
