/**
 * Ethical habit-loop logic for EverydayNaira.
 *
 * Design rules (see docs/RETENTION.md):
 * - One small, useful action a day — never an endless feed.
 * - Rest days count. Missing a day never wipes progress or shames anyone.
 * - The weekly goal is 5 of 7 days, so life can happen.
 * - No points, prizes, leaderboards or loss-framed copy. The reward is
 *   seeing your own money habit grow.
 */

export type CheckInAnswer = "saved" | "spent_wisely" | "rest";

export const CHECK_IN_ANSWERS: { value: CheckInAnswer; label: string; hint: string }[] = [
  { value: "saved", label: "I saved something", hint: "Any amount counts, even ₦100." },
  { value: "spent_wisely", label: "I spent with a plan", hint: "You checked before you paid." },
  { value: "rest", label: "Rest day", hint: "No money moves today. That counts too." },
];

/** One rotating prompt per day — same for everyone, changes at Lagos midnight. */
const DAILY_PROMPTS = [
  "Check one bank charge from this week. Do you know what it was for?",
  "Move any small amount to savings before you spend today.",
  "Look at yesterday's biggest spend. Was it planned?",
  "Check your data or airtime balance before it surprises you.",
  "Read one guide on a money problem you actually have.",
  "Write down what you owe and what is owed to you.",
  "Compare one price before you buy — market, app or transfer fee.",
  "Check when your next bill, rent or school fee is due.",
  "Say no to one impulse buy today and note what you saved.",
  "Review one subscription. Is it still earning its keep?",
  "Put today's transport money aside before you leave home.",
  "Check your account balance — knowing the number is the habit.",
  "Plan tomorrow's spending in one minute, on paper or in your head.",
  "Ask: what is one fee I can avoid this month?",
];

export function lagosToday(now = new Date()): string {
  // en-CA gives YYYY-MM-DD; Africa/Lagos is the reader's day boundary.
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(now);
}

export function dailyPrompt(dateKey: string): string {
  const dayNumber = Math.floor(Date.parse(`${dateKey}T00:00:00Z`) / 86_400_000);
  return DAILY_PROMPTS[((dayNumber % DAILY_PROMPTS.length) + DAILY_PROMPTS.length) % DAILY_PROMPTS.length];
}

function shiftDay(dateKey: string, delta: number): string {
  const d = new Date(`${dateKey}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

/**
 * Forgiving streak: consecutive check-in days ending today (or yesterday,
 * so the streak is still alive before today's check-in), with one missed
 * day forgiven in any rolling 7-day window. Rest days are check-ins.
 */
export function forgivingStreak(checkInDates: string[], today: string): number {
  const days = new Set(checkInDates);
  let cursor = days.has(today) ? today : shiftDay(today, -1);
  if (!days.has(cursor)) return 0;
  let streak = 0;
  let missesUsed = 0;
  let windowStart = cursor;
  for (;;) {
    if (days.has(cursor)) {
      streak += 1;
      cursor = shiftDay(cursor, -1);
    } else if (missesUsed === 0 && streak > 0) {
      // One grace day, then the allowance resets after 7 counted days.
      missesUsed = 1;
      cursor = shiftDay(cursor, -1);
      if (!days.has(cursor)) break;
    } else {
      break;
    }
    if (streak > 0 && streak % 7 === 0 && cursor !== windowStart) {
      missesUsed = 0;
      windowStart = cursor;
    }
    if (streak > 3650) break;
  }
  return streak;
}

/** Check-ins in the current Lagos week (Monday–Sunday). Goal: 5 of 7. */
export function weeklyProgress(
  checkInDates: string[],
  today: string,
): { done: number; goal: 5; days: { date: string; done: boolean; isToday: boolean }[] } {
  const days = new Set(checkInDates);
  const dow = new Date(`${today}T00:00:00Z`).getUTCDay(); // 0 = Sunday
  const monday = shiftDay(today, -((dow + 6) % 7));
  const week = Array.from({ length: 7 }, (_, i) => {
    const date = shiftDay(monday, i);
    return { date, done: days.has(date), isToday: date === today };
  });
  return { done: week.filter((d) => d.done).length, goal: 5, days: week };
}

export type Challenge = {
  id: string;
  title: string;
  days: number;
  summary: string;
};

/** Opt-in, self-paced challenges. No prizes, no ranking, quit anytime. */
export const CHALLENGES: Challenge[] = [
  {
    id: "save-small-7",
    title: "7 days of small saving",
    days: 7,
    summary: "Save any amount on 5 of the next 7 days. ₦100 counts.",
  },
  {
    id: "charge-check-7",
    title: "Know your charges",
    days: 7,
    summary: "Check one bank or transfer charge a day for a week.",
  },
  {
    id: "no-impulse-3",
    title: "3-day impulse pause",
    days: 3,
    summary: "Wait one day before any unplanned buy, three days running.",
  },
];

export function milestoneMessage(streak: number): string | null {
  if (streak >= 100) return "100 days of showing up for your money.";
  if (streak >= 30) return "A full month of daily money check-ins.";
  if (streak >= 14) return "Two weeks in — this is becoming a habit.";
  if (streak >= 7) return "One week of check-ins. Well done.";
  if (streak >= 3) return "Three days running. Keep it gentle.";
  return null;
}
