"use server";

import { redirect } from "next/navigation";

import { revalidatePath } from "next/cache";

import { subscribeNewsletter, unsubscribeNewsletter } from "@/lib/newsletter";

import { getSupabaseServer } from "@/lib/supabase/server";

import { TOPICS } from "@/lib/topics";

const TOPIC_CATEGORIES = new Set<string>(TOPICS.map((t) => t.category));

export async function updatePreferences(prefs: {
  newsletter: boolean;
  notify_new_posts: boolean;
  daily_reminder?: boolean;
  weekly_digest?: boolean;
  interests: string[];
}) {
  const supabase = await getSupabaseServer();

  if (!supabase) return;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return;

  const interests = (prefs.interests ?? []).filter((c) => TOPIC_CATEGORIES.has(c));

  const { data: previous } = await supabase
    .from("preferences")
    .select("newsletter")
    .eq("user_id", user.id)
    .maybeSingle();

  await supabase.from("preferences").upsert(
    {
      user_id: user.id,
      newsletter: prefs.newsletter,
      notify_new_posts: prefs.notify_new_posts,
      daily_reminder: prefs.daily_reminder ?? false,
      weekly_digest: prefs.weekly_digest ?? false,
      interests,
    },
    { onConflict: "user_id" },
  );

  // The account toggle is real consent: record it in the newsletter ledger
  // and sync Brevo in both directions. Before 24 Dec 2026 this preference
  // synced nowhere, so opt-ins could not actually be emailed.
  if (user.email && previous?.newsletter !== prefs.newsletter) {
    if (prefs.newsletter) {
      await subscribeNewsletter({
        email: user.email,
        source: "account-preference",
        userId: user.id,
      });
    } else {
      await unsubscribeNewsletter(user.email);
    }
  }

  revalidatePath("/dashboard/");
}

export async function updateDisplayName(formData: FormData) {
  const supabase = await getSupabaseServer();

  if (!supabase) return;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return;

  const name = String(formData.get("display_name") ?? "")
    .trim()
    .slice(0, 80);

  await supabase
    .from("profiles")
    .upsert({ id: user.id, display_name: name || null }, { onConflict: "id" });

  await supabase.auth.updateUser({ data: { display_name: name || undefined } });

  revalidatePath("/dashboard/");
}

/**
 * Deletes the reader's whole account: the Sprint 7 migration's
 * delete_current_user() function removes every stored row AND the
 * auth.users sign-in record in one step. If that function is missing
 * (the migration has not been run yet), fall back to removing the data
 * rows directly, as Sprint 6 did.
 *
 * Newsletter consent is withdrawn first either way, so a deleted account
 * never keeps receiving campaign email.
 */
export async function deleteAccount() {
  const supabase = await getSupabaseServer();

  if (!supabase) return;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/sign-in/");

  if (user.email) await unsubscribeNewsletter(user.email);

  const { error } = await supabase.rpc("delete_current_user");

  if (error) {
    const tables: { name: string; key: string }[] = [
      { name: "daily_checkins", key: "user_id" },
      { name: "challenge_enrolments", key: "user_id" },
      { name: "push_subscriptions", key: "user_id" },
      { name: "calculator_snapshots", key: "user_id" },
      { name: "reading_history", key: "user_id" },
      { name: "saved_guides", key: "user_id" },
      { name: "preferences", key: "user_id" },
      { name: "profiles", key: "id" },
    ];

    for (const table of tables) {
      await supabase.from(table.name).delete().eq(table.key, user.id);
    }
  }

  await supabase.auth.signOut();

  redirect("/sign-in/?deleted=1");
}
