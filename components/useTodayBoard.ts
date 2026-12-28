"use client";

import { useEffect, useState } from "react";
import {
  TODAY_BOARD,
  TODAY_BOARD_CHECKED,
  type TodayBoardItem,
} from "@/lib/hub";

export type TodayBoardState = {
  checkedAt: string;
  items: TodayBoardItem[];
};

/**
 * Board figures for client surfaces (homepage board, ticker). Renders
 * the last verified figures immediately, then swaps in the live board
 * from /api/today-board/ — that is where the official dollar refreshes
 * itself from CBN and stale flags are applied. If the request fails,
 * the verified figures stay, with their dates showing.
 */
export function useTodayBoard(initial?: TodayBoardState): TodayBoardState {
  const [state, setState] = useState<TodayBoardState>(
    initial ?? { checkedAt: TODAY_BOARD_CHECKED, items: TODAY_BOARD },
  );

  useEffect(() => {
    let cancelled = false;
    fetch("/api/today-board/")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data || !Array.isArray(data.items)) return;
        setState({
          checkedAt:
            typeof data.checkedAt === "string"
              ? data.checkedAt
              : TODAY_BOARD_CHECKED,
          items: data.items as TodayBoardItem[],
        });
      })
      .catch(() => {
        // Keep the last verified figures already on screen.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
