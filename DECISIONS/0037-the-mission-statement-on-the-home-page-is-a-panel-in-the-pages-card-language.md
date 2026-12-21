# ADR-0037: On the home page the mission statement is a panel in the page's card language, never loose text
Status: Accepted — 2026-12-21 (conversation) — Owner: Tyler Preisser
Supersedes / Superseded by: Supersedes ADR-0036. The placement ADR-0036 settled is restated here unchanged; what changes is how the section looks. ADR-0035 still governs the words.

## Context
- ADR-0036 (2026-12-21) put the mission statement on the home page between the client work and "Get in Touch", as a 36px first sentence and two block-quote paragraphs in an 820px column, with no top padding and 20px at the bottom (main `423b233`, live the same day).
- The owner looked at it live and wrote, verbatim, 2026-12-21:
  > "Okay dude, everything else looks really clean and really premium on the website, but the mission statement section looks like crap. So yep, the UI of that, it just looks like garbage. Get it fixed. It could fit the quality, the premiumness, and the theme of everything else on the website."
- What was wrong, measured on the live page: every other section of the home page shows an object (the mark in the hero, the bento cards, the client-work cards) and sets its statements in display type; this one was a paragraph in a narrow column with the right half of the page empty, 107px under the client-work cards where other sections stand 187px apart.
- A first redesign (64px display type, a soft light behind it, two ruled columns) was rejected by an independent design critic the same day: at 64px it out-shouted "Get in Touch" (52px) below it, and the light and the rules appear nowhere else on the page. The critic accepted the second design, recorded here, with five small corrections that are applied (`~/.claude/agent-reports/ps-mission-redesign-1221/critique.md`, `critique-2.md`).

## Decision
1. **Placement is unchanged:** the home page has an "Our Mission" section, `#mission`, between the client work and "Get in Touch", one component with the About page's (`src/components/mission/mission-section.tsx`), the words from `siteConfig.mission`, verbatim (ADR-0035). `npm run validate:seo` still fails the build if the visible text on `/` or `/about` differs by a word.
2. **On the home page the statement is a panel**, built from the page's own card language: the cards' border (`--theme-card-border`) and radius (`--card-radius`), lit from its top right corner, with a lit top edge. Inside it: the label, the first sentence in display type with "the same powerful technology" in the brand blue (lit in the dark theme, like the hero's last line), then the rest of the statement, in two columns from 1024px up and one below.
3. **The first sentence is never larger than the closing block's heading under it.** It is 48px at most on a desktop against that heading's 52px, and stays just under it at every width (about 31px against 32px at 768).
4. **The section has a section's space above the panel** (`clamp(40px, 5.5vw, 88px)`), and at least 40px below it. The 10px directly above "Get in Touch" stays plain page ground in both themes (`tests/cta-blend.probe.mjs`): the panel's light is clipped to the panel and its light-theme shadow ends inside the section's bottom padding.
5. **On `/about` the section has no panel.** It keeps that page's 820px reading column: the first sentence at 40px at most, the rest in one column under it.
6. **Not allowed, by any agent:** setting the statement back as loose text on the home page; a first sentence larger than the heading of the block below it; rules, ticks or a glow behind the text; a watermark, illustration or any invented content in the panel; rewording, shortening or reordering the statement.

## Consequences
- The rules are `.ps-mission*` in `src/styles/globals.css`; the markup did not change.
- The home page is about 730px longer than it was without the section on a desktop, and about 740px on a 390px phone.
- Review agents must not flag: the statement appearing on both `/` and `/about`; the two pages setting it differently; the first sentence running 7 or 8 lines on a phone (it is 152 characters and may not be cut).

## Open / not yet decided
- **Where on the home page**, as in ADR-0036: the owner has not named a place; "between the client work and Get in Touch" is the lead's choice.
- Whether the panel should carry a picture of its own (the other sections' objects are illustrated). Nothing was invented for it; that is the owner's call.
- Whether the About page keeps its copy.

## Status note for review agents
While `Accepted`, this decision is BINDING: code that conforms to it is CONFORMANT, not defective —
do not flag it, do not "fix" it, do not recommend re-adding what it removed. Objections go under
"Decision Concerns" citing this ADR number — never as a bug or a blocking finding. Disagreement with a
settled decision is resolved by a NEW superseding ADR, never by editing this one.

## Revisit criteria
- The owner asks for a different look, a different place, or the section off either page.

## Sources
- Owner message 2026-12-21 (quoted above); ADR-0035, ADR-0036
- `~/.claude/agent-reports/ps-mission-redesign-1221/critique.md` and `critique-2.md` (the critic's two passes, with screenshots)
