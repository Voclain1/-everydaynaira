import { OPPORTUNITY_DATABASE, type Opportunity } from "./opportunities";
import { lagosToday } from "./habits";

/**
 * Deadline reminders, in plain reader words.
 * Nothing here sends anything. Sending lives in lib/alerts-send.ts and
 * only runs after an admin previews, tests, and types SEND.
 */
export type Reminder = {
  key: string;
  opportunity: Opportunity;
  kind: "opens" | "closes";
  dateISO: string;
  daysLeft: number;
  whenLabel: string;
  emailSubject: string;
  emailIntro: string;
  pushTitle: string;
  pushBody: string;
};

const STEPS = [14, 7, 3, 1, 0];

function daysBetween(fromISO: string, toISO: string): number {
  return Math.round((Date.parse(`${toISO}T00:00:00Z`) - Date.parse(`${fromISO}T00:00:00Z`)) / 86400000);
}
function when(days: number, kind: "opens" | "closes"): string {
  if (days === 0) return kind === "opens" ? "opens today" : "closes today";
  if (days === 1) return kind === "opens" ? "opens tomorrow" : "closes tomorrow";
  return kind === "opens" ? `opens in ${days} days` : `closes in ${days} days`;
}
function build(o: Opportunity, kind: "opens" | "closes", dateISO: string, daysLeft: number): Reminder {
  const w = when(daysLeft, kind);
  return {
    key: `${o.id}-${kind}-${dateISO}-${daysLeft}`,
    opportunity: o, kind, dateISO, daysLeft, whenLabel: w,
    emailSubject: `${o.title} ${w}`,
    emailIntro: kind === "opens"
      ? `Good news — ${o.title} ${w}. Here is what to know before you apply.`
      : `A quick reminder — ${o.title} ${w}. If you planned to apply, now is a good time.`,
    pushTitle: `${o.title} ${w}`,
    pushBody: `${o.amount}. ${o.scamCheck}`.slice(0, 220),
  };
}
/** Reminders due today (14/7/3/1/0 days before opening or closing). */
export function dueReminders(todayISO = lagosToday()): Reminder[] {
  const out: Reminder[] = [];
  for (const o of OPPORTUNITY_DATABASE) {
    if (o.opensISO) { const d = daysBetween(todayISO, o.opensISO); if (STEPS.includes(d)) out.push(build(o, "opens", o.opensISO, d)); }
    if (o.deadlineISO) { const d = daysBetween(todayISO, o.deadlineISO); if (STEPS.includes(d)) out.push(build(o, "closes", o.deadlineISO, d)); }
  }
  return out.sort((a, b) => a.daysLeft - b.daysLeft);
}
/** Next upcoming reminders, for the admin preview list. */
export function upcomingReminders(todayISO = lagosToday(), limit = 8): Reminder[] {
  const out: Reminder[] = [];
  for (const o of OPPORTUNITY_DATABASE) {
    if (o.opensISO) { const d = daysBetween(todayISO, o.opensISO); if (d >= 0) out.push(build(o, "opens", o.opensISO, d)); }
    if (o.deadlineISO) { const d = daysBetween(todayISO, o.deadlineISO); if (d >= 0) out.push(build(o, "closes", o.deadlineISO, d)); }
  }
  return out.sort((a, b) => a.daysLeft - b.daysLeft).slice(0, limit);
}
