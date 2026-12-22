"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/supabase/use-auth";
import { getSupabaseBrowser } from "@/lib/supabase/client";
import {
  CHECK_IN_ANSWERS,
  CHALLENGES,
  dailyPrompt,
  forgivingStreak,
  lagosToday,
  milestoneMessage,
  weeklyProgress,
  type CheckInAnswer,
} from "@/lib/habits";

type State =
  | { kind: "loading" }
  | { kind: "signed-out" }
  | { kind: "unavailable" }
  | { kind: "ready"; dates: string[]; todayAnswer: CheckInAnswer | null; challenge: string | null };

/**
 * Daily money check-in: one tap, once a day, rest days count.
 * Signed-in readers only; renders nothing for everyone else, so public
 * pages are unchanged. If the daily_checkins table has not been created
 * yet (migration pending), it quietly hides instead of erroring.
 */
export function DailyCheckIn({ variant = "full" }: { variant?: "full" | "compact" }) {
  const { loading, user } = useAuth();
  const [state, setState] = useState<State>({ kind: "loading" });
  const [saving, setSaving] = useState(false);
  const today = lagosToday();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      setState({ kind: "signed-out" });
      return;
    }
    const client = getSupabaseBrowser();
    if (!client) {
      setState({ kind: "unavailable" });
      return;
    }
    let mounted = true;
    void (async () => {
      const [checkIns, enrolment] = await Promise.all([
        client
          .from("daily_checkins")
          .select("checkin_date, answer")
          .order("checkin_date", { ascending: false })
          .limit(120),
        client
          .from("challenge_enrolments")
          .select("challenge_id")
          .is("completed_at", null)
          .order("started_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
      ]);
      if (!mounted) return;
      if (checkIns.error) {
        setState({ kind: "unavailable" });
        return;
      }
      const rows = (checkIns.data ?? []) as { checkin_date: string; answer: CheckInAnswer }[];
      setState({
        kind: "ready",
        dates: rows.map((r) => r.checkin_date),
        todayAnswer: rows.find((r) => r.checkin_date === today)?.answer ?? null,
        challenge: enrolment.error ? null : (enrolment.data?.challenge_id ?? null),
      });
    })();
    return () => {
      mounted = false;
    };
  }, [loading, user, today]);

  if (state.kind === "loading" || state.kind === "signed-out" || state.kind === "unavailable") {
    return null;
  }

  const streak = forgivingStreak(state.dates, today);
  const week = weeklyProgress(state.dates, today);
  const milestone = milestoneMessage(streak);
  const activeChallenge = CHALLENGES.find((c) => c.id === state.challenge) ?? null;

  const checkIn = async (answer: CheckInAnswer) => {
    if (!user || saving) return;
    const client = getSupabaseBrowser();
    if (!client) return;
    setSaving(true);
    const { error } = await client.from("daily_checkins").upsert(
      { user_id: user.id, checkin_date: today, answer },
      { onConflict: "user_id,checkin_date" },
    );
    setSaving(false);
    if (!error) {
      setState((prev) =>
        prev.kind === "ready"
          ? {
              ...prev,
              dates: prev.dates.includes(today) ? prev.dates : [today, ...prev.dates],
              todayAnswer: answer,
            }
          : prev,
      );
    }
  };

  const joinChallenge = async (challengeId: string) => {
    if (!user) return;
    const client = getSupabaseBrowser();
    if (!client) return;
    const { error } = await client
      .from("challenge_enrolments")
      .insert({ user_id: user.id, challenge_id: challengeId });
    if (!error) {
      setState((prev) => (prev.kind === "ready" ? { ...prev, challenge: challengeId } : prev));
    }
  };

  const body = (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="display text-[1.7rem]">Today&apos;s money check-in</h2>
        {streak > 0 && (
          <p className="text-sm font-semibold" aria-label={`${streak} day streak`}>
            {streak}-day streak
          </p>
        )}
      </div>
      <p className="mt-2 max-w-prose leading-relaxed text-ink-2">{dailyPrompt(today)}</p>

      <div className="mt-4 flex items-center gap-1.5" aria-label={`${week.done} of ${week.goal} check-ins this week`}>
        {week.days.map((d) => (
          <span
            key={d.date}
            title={d.date}
            className={`h-2.5 w-8 rounded-full border border-ink ${
              d.done ? "bg-lime-deep" : d.isToday ? "bg-paper-2" : "bg-transparent opacity-40"
            }`}
          />
        ))}
        <span className="ml-2 text-sm text-ink-2">
          {week.done}/{week.goal} this week — rest days count
        </span>
      </div>

      {state.todayAnswer ? (
        <p className="mt-5 leading-relaxed">
          <strong>Checked in for today.</strong>{" "}
          <span className="text-ink-2">
            {milestone ?? "Come back tomorrow — one small money move at a time."}
          </span>
        </p>
      ) : (
        <div className="mt-5 flex flex-wrap gap-2">
          {CHECK_IN_ANSWERS.map((option) => (
            <button
              key={option.value}
              type="button"
              disabled={saving}
              onClick={() => void checkIn(option.value)}
              className="btn btn-ghost !py-2.5 text-sm"
              title={option.hint}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}

      {variant === "full" && (
        <div className="mt-6 border-t border-line pt-5">
          {activeChallenge ? (
            <p className="leading-relaxed">
              <strong>Your challenge:</strong> {activeChallenge.title}.{" "}
              <span className="text-ink-2">{activeChallenge.summary} No prizes, no pressure — quit anytime.</span>
            </p>
          ) : (
            <>
              <p className="font-semibold">Try a short challenge (optional)</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {CHALLENGES.map((challenge) => (
                  <button
                    key={challenge.id}
                    type="button"
                    onClick={() => void joinChallenge(challenge.id)}
                    className="btn btn-ghost !py-2 !px-3 text-sm"
                    title={challenge.summary}
                  >
                    {challenge.title}
                  </button>
                ))}
              </div>
            </>
          )}
          <p className="mt-4 text-sm text-ink-3">
            Missing a day never wipes your streak — one grace day a week is built in.{" "}
            <Link href="/tools/" prefetch={false} className="link font-medium text-ink">
              Run a calculator
            </Link>{" "}
            or{" "}
            <Link href="/guides/" prefetch={false} className="link font-medium text-ink">
              read a guide
            </Link>
            .
          </p>
        </div>
      )}
    </>
  );

  if (variant === "compact") {
    return (
      <section className="border-b border-line">
        <div className="wrap py-10 md:py-14">
          <div className="max-w-3xl border border-line bg-card p-6">{body}</div>
        </div>
      </section>
    );
  }
  return (
    <section aria-labelledby="daily-check-in" className="mt-12">
      <div className="max-w-3xl border border-line bg-card p-6">{body}</div>
    </section>
  );
}
