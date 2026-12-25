# State and life pages

Pages: `/states/` (Lagos, Abuja FCT, Rivers, Kano) and `/life/` (student, NYSC, trader, parent).
Content lives in `lib/places.ts`; rendering in `components/PlacePages.tsx`.

## Update ritual
- Review with the twice-daily news scan; update "What to know now" and the checked date when a material fact changes.
- Never invent a rent, fare, fee or market price. A single-market price must name the market and date and say it is not a state-wide price.
- Keep every page linked to guides, tools, opportunities, today, help, community and the other state/life pages.
- Plain reader words only on the site. No implementation language.
- Add a new state or life page only when it can be resourceful on day one: current notes, three useful sections, checklist, warnings, questions and real links. No thin pages.
- Sitemap entries come from `lib/places.ts` in `app/sitemap.ts`.
