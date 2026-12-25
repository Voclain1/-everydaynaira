"use server";
import { revalidatePath } from "next/cache";
import { upcomingReminders } from "@/lib/alerts";
import { sendReminderEmail, sendReminderPush } from "@/lib/alerts-send";
import { getCurrentUser } from "@/lib/supabase/server";

async function requireAdmin(): Promise<{ email: string } | { error: string }> {
  const { supabase, user } = await getCurrentUser();
  if (!user || !supabase) return { error: "You are not signed in." };
  const { data: profile } = await supabase.from("profiles").select("is_admin").eq("id", user.id).maybeSingle();
  if (!profile?.is_admin) return { error: "Admin access required." };
  return { email: user.email ?? "" };
}
function find(key: string) { return upcomingReminders(undefined, 50).find((r) => r.key === key) ?? null; }

export async function testReminderEmail(key: string): Promise<{ ok: boolean; message: string }> {
  const auth = await requireAdmin();
  if ("error" in auth) return { ok: false, message: auth.error };
  const r = find(key);
  if (!r) return { ok: false, message: "That reminder is no longer upcoming." };
  return sendReminderEmail(r, auth.email, auth.email);
}
export async function approveReminderSend(input: { key: string; channel: "email" | "push"; confirmation: string }): Promise<{ ok: boolean; message: string }> {
  const auth = await requireAdmin();
  if ("error" in auth) return { ok: false, message: auth.error };
  if (input.confirmation !== "SEND") return { ok: false, message: "Type SEND to approve. Nothing was sent." };
  const r = find(input.key);
  if (!r) return { ok: false, message: "That reminder is no longer upcoming. Nothing was sent." };
  const result = input.channel === "email" ? await sendReminderEmail(r, auth.email) : await sendReminderPush(r, auth.email);
  revalidatePath("/admin/alerts/");
  return result;
}
