import history from "@/data/board-history.json";
import { absUrl } from "@/lib/site";
import { getTodayBoard } from "@/lib/today-board-server";

/**
 * Recorded Today Board snapshots, plus the live board right now.
 *
 * The recorded snapshots are the honest history: one entry per day,
 * added only after that day's figures were checked (see
 * docs/TODAY-BOARD-HISTORY.md). Days nobody recorded stay missing —
 * this route never fills a gap with a guess. The live board is
 * returned separately and labelled as live, because it only becomes
 * history once it has been recorded.
 */
export async function GET() {
  const board = await getTodayBoard();
  return Response.json(
    {
      name: "EverydayNaira Today Board history",
      about:
        "Dated snapshots of the Today Board figures, recorded after each day's checks. Every figure keeps its own date and source. Days with no snapshot were not recorded and are not estimated.",
      board: absUrl("/today/"),
      credit:
        "Source: EverydayNaira Today Board (https://www.everydaynaira.com/today/), with the date the figure was checked.",
      recordedSnapshots: history.snapshots,
      liveBoard: {
        note: "The board as it stands right now. This is not a recorded snapshot until it is added to the history after the day's checks.",
        checkedAt: board.checkedAt,
        items: board.items,
      },
    },
    {
      headers: {
        "Cache-Control":
          "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
      },
    },
  );
}
