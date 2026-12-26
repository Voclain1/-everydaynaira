# State and life pages

Pages: `/states/` (Lagos, Abuja FCT, Rivers, Kano) and `/life/` (student, NYSC, trader, parent).
Content lives in `lib/places.ts`; rendering in `components/PlacePages.tsx`.

## Quality bar (set by Voclain, 26 Dec 2026)
Pages must be justified by quality: very resourceful, valuable, up to date, properly SEO optimised and interlinked. A page that cannot meet this bar does not ship.

Every detail page must have:
- At least about 1,400 words of unique, page-specific content. No template filler repeated across pages.
- A dated "What to know now" section and a snapshot table of figures/dates with what each figure means and its limits.
- Five resourceful sections with concrete points, not general advice alone.
- A worked example with real arithmetic, labelled as an example, showing the method readers reuse with their own figures.
- A step-by-step plan, quick checklist, warnings, and six questions people ask.
- A "Check before you pay or apply" verification box.
- At least ten useful next-step links: specific guides, calculators, compare/help/community, grants, today, and across state and life pages. Every link must resolve to a live page.
- SEO: search-intent title (cost of living / money help + place or stage + year), plain description, canonical address, breadcrumb and question structured data, sitemap entry, header/footer/homepage links.
- Plain reader words only. No implementation or developer language on the site.

## Update ritual
- Review with the twice-daily news scan; update "What to know now", the snapshot table and the checked date when a material fact changes. A stale snapshot is worse than no snapshot.
- Never invent a rent, fare, fee or market price. A single-market price must name the market and date and say it is not a state-wide price. Worked examples must be labelled as examples with round figures.
- Verify every deadline and figure against a dated source before updating; flag unconfirmed claims as unconfirmed on the page.
- Keep every page interlinked: guides, tools, opportunities, today, help, community, other state pages and life pages.
- Add a new state or life page only when it can meet the full quality bar on day one. No thin pages.
- Sitemap entries come from `lib/places.ts` in `app/sitemap.ts`.
