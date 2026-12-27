import { getTodayBoard } from "@/lib/today-board-server";

/**
 * Today Board figures as JSON. The homepage board and the ticker read
 * this so the official dollar (and every stale flag) stays current
 * without a deploy. Cached at the CDN for an hour; the CBN fetch
 * behind it is cached for an hour too.
 */
export async function GET() {
  const board = await getTodayBoard();
  return Response.json(board, {
    headers: {
      "Cache-Control":
        "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
