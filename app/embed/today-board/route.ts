import { boardDate, boardDisplay } from "@/lib/hub";
import { absUrl } from "@/lib/site";
import { getTodayBoard } from "@/lib/today-board-server";

/**
 * The Today Board as a small standalone page other sites can show on
 * their own pages (the copy-and-paste block lives on /press/). It is
 * served as plain HTML with no site header, footer or popups, so it
 * sits neatly inside another page and loads fast.
 *
 * It is not a page for search engines — /today/ is the board's home —
 * so it carries a noindex note, and next.config.ts lets other sites
 * frame this one route while the rest of the site stays same-origin.
 * The credit line at the foot is part of the board: figures travel
 * with their source and date, or not at all.
 */

const escapeHtml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

export async function GET() {
  const board = await getTodayBoard();
  const cards = board.items
    .map((item) => {
      const display = boardDisplay(item);
      return `<a class="card" href="${escapeHtml(absUrl(item.href))}" target="_top">
        <span class="label">${escapeHtml(item.label)}${display.stale ? ' <span class="checking">checking</span>' : ""}</span>
        <span class="value">${escapeHtml(display.value)}</span>
        <span class="note">${escapeHtml(display.note)}</span>
        <span class="source">${escapeHtml(boardDate(item.asOf))} · ${escapeHtml(item.sourceName)}</span>
      </a>`;
    })
    .join("\n");

  const html = `<!doctype html>
<html lang="en-NG">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>EverydayNaira Today Board</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; background: #1a2329; color: #f3f2ed; }
  .board { padding: 14px; }
  .head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 4px 12px; }
  .head p { margin: 0; font-size: 11px; font-weight: 700; letter-spacing: 0.18em; text-transform: uppercase; color: #d4ee4a; }
  .head .checked { font-weight: 600; letter-spacing: normal; text-transform: none; color: rgba(243,242,237,0.75); }
  .head a { font-size: 12px; font-weight: 700; color: #d4ee4a; text-decoration: none; }
  .head a:hover { text-decoration: underline; text-underline-offset: 3px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 6px; margin-top: 10px; }
  .card { display: block; border: 1px solid rgba(255,255,255,0.16); border-radius: 12px; background: rgba(255,255,255,0.05); padding: 9px 11px; color: inherit; text-decoration: none; }
  .card:hover { border-color: rgba(212,238,74,0.65); }
  .label { display: block; font-size: 10px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: rgba(243,242,237,0.72); }
  .checking { border-radius: 999px; background: #fbbf24; color: #000; padding: 1px 6px; font-size: 9px; letter-spacing: normal; text-transform: none; }
  .value { display: block; margin-top: 3px; font-size: 19px; font-weight: 800; line-height: 1.15; color: #d4ee4a; }
  .note { display: block; margin-top: 3px; font-size: 11px; line-height: 1.4; color: rgba(243,242,237,0.82); }
  .source { display: block; margin-top: 5px; font-size: 10px; line-height: 1.35; color: rgba(243,242,237,0.55); }
  .credit { margin: 11px 2px 0; font-size: 12px; color: rgba(243,242,237,0.78); }
  .credit a { color: #d4ee4a; font-weight: 700; }
</style>
</head>
<body>
<section class="board" aria-label="EverydayNaira Today Board">
  <div class="head">
    <p>Today Board <span class="checked">· check before you pay · checked ${escapeHtml(boardDate(board.checkedAt))}</span></p>
    <a href="${escapeHtml(absUrl("/today/"))}" target="_top">Open the full board</a>
  </div>
  <div class="grid">
${cards}
  </div>
  <p class="credit">Figures from the <a href="${escapeHtml(absUrl("/today/"))}" target="_top">EverydayNaira Today Board</a> — each figure carries its own date and source. Prices move during the day, so confirm the exact price before you pay.</p>
</section>
</body>
</html>`;

  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control":
        "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
