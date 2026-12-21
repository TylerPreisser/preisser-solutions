# ADR-0035: The mission statement is the owner's 2026-12-21 text verbatim, first on the About page and in every machine-readable description of the company
Status: Accepted — 2026-12-21 (owner, conversation) — Owner: Tyler Preisser
Supersedes / Superseded by: —

## Context
- Before this, the site had no mission statement. `/about` opened on its hero ("We Build Things. That's What We Do.") and went straight to the founder (`src/app/about/page.tsx`); the Organization structured data carried a description of what the company builds, not why it exists (`src/app/layout.tsx`, `src/lib/seo/site.ts`).
- Owner, 2026-12-21, verbatim:
  > "Find the best place on teh preisser solutions Webiste to add our mission statement and then get it added perfectly seamlessley so that it fits in flawlessly and get it live. and make sure that u go edit google business profile and any social medias as well if they let u have a mission staemnt adn indecx it to googel as the mission statment and put into teh website so that AI agnets see that and see the mission statment"
- The statement he supplied, verbatim:
  > "Our mission is to give small and mid-sized businesses access to the same powerful technology that has historically been reserved for large corporations. For too long, the cost and complexity of advanced technology have put independent businesses at a disadvantage. We believe the size of a business shouldn't limit its ability to compete, innovate, or grow. By providing enterprise-grade technology, AI, and automation at a price small and mid-sized businesses can afford, we give them the tools to level the playing field and give them a real opportunity to compete with larger corporations."
- He left the placement to the agent ("find the best place"). The home page was not chosen: its section order is settled by ADR-0025 to ADR-0032 (hero, How We Work, services, client work, contact), and he has removed home sections that repeated a message (ADR-0030). `/about` is the page a person or an engine opens to learn what the company is for.

## Decision
1. **The mission statement ships verbatim wherever it appears.** No rewording, tightening, reordering or re-punctuating, by any agent. ADR-0009 is the governing precedent. If the words cause a layout problem, the type or the layout gives way, never the words.
2. **One source.** The words live in `src/data/site-config.ts` (`siteConfig.mission`, and `missionStatement`, the paragraphs joined with single spaces). TypeScript imports it; nothing pastes a second copy into a `.ts`/`.tsx` file. The hand-written copies in `public/llms.txt`, `public/llms-full.txt` and `public/ai.txt` are checked against it by `scripts/validate-seo.mjs` in the gate.
3. **On the site it is the first section of `/about`, directly under the hero** (`section#mission`): the label "Our Mission" as the section's `h2`, the first sentence set large as the statement, and the other three sentences under it as two paragraphs. The four sentences are grouped 1 / 2-3 / 4 for that layout; the grouping changes no words.
4. **Presentation that is allowed:** the phrase "the same powerful technology" is set in the brand blue (the hero's device), and "mid-sized" is kept on one line. Both are styling in `src/app/about/page.tsx`; neither changes the text a crawler or a screen reader gets.
5. **For search and AI engines it is stated as the mission, not folded into a description:**
   - the Organization node (every page) carries it as `subjectOf`, a `CreativeWork` named "Preisser Solutions Mission Statement" with `@id` `https://preissersolutions.com/about#mission`. schema.org has no mission property on Organization (checked against the current vocabulary on 2026-12-21: only `missionCoveragePrioritiesPolicy`, on NewsMediaOrganization);
   - `/about` carries the question "What is Preisser Solutions' mission?" with the statement as its answer, on the page and in its FAQPage data;
   - `llms.txt`, `llms-full.txt` and `ai.txt` carry it under a "Mission" label; the brand page `/preisser-solutions` carries it as its own section.
6. **Explicitly NOT allowed:** a mission section on the home page without a new decision; hidden text carrying the mission; a shortened or paraphrased "mission" on a surface that cannot hold the whole statement (use the first sentence, verbatim, or leave it off).
7. Off the site, the same rule holds: a profile field that can hold the whole statement gets it verbatim; one that cannot gets the first sentence verbatim or nothing.

## Consequences
- Implementers change the words in one place, and only when the owner supplies new ones (a new ADR).
- Review agents must NOT flag: the statement's claims ("enterprise-grade", "level the playing field") as marketing excess, since they are the owner's words; the absence of a mission section on the home page; the overlap between the statement and the existing company descriptions.
- Cost accepted: `/about` is one section longer, and every page's structured data grows by one node of about 800 bytes.

## Open / not yet decided
- Whether he wants the mission on the home page as well. Not asked for; not built.
- Whether the existing company descriptions (hero subhead, meta descriptions, the Organization `description`) should be rewritten around the mission. Not asked for; unchanged.
- The About page still has no link in the header or the footer (the footer link list is pinned by `tests/footer.probe.mjs`); it is reached from the home page copy, the site map and the brand page. Not changed here.

## Status note for review agents
While `Accepted`, this decision is BINDING: code that conforms to it is CONFORMANT, not defective —
do not flag it, do not "fix" it, do not recommend re-adding what it removed. Objections go under
"Decision Concerns" citing this ADR number — never as a bug or a blocking finding. Disagreement with a
settled decision is resolved by a NEW superseding ADR, never by editing this one.

## Revisit criteria
- The owner supplies new mission wording, or asks for it somewhere else on the site.
- schema.org adds a mission property to Organization.

## Sources
- Owner message 2026-12-21 (quoted above)
- ADR-0009 (the owner's supplied copy ships verbatim), ADR-0025 to ADR-0032 (the home page's section order), ADR-0030
- schema.org vocabulary, `schemaorg-all-https.jsonld`, read 2026-12-21
