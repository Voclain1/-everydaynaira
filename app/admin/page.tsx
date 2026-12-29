import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { formatDate, getAllPosts } from "@/lib/content";
import { ModerationQueue } from "@/components/ModerationQueue";
import { CommentActions } from "@/components/CommentActions";
import { lagosToday } from "@/lib/habits";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

/**
 * Owner admin dashboard (WordPress-style): overview stats, users,
 * posts, comments moderation and recent activity in one place.
 *
 * Security: the signed-in user's profiles.is_admin is checked with
 * their own session first; only then is the service-role client used
 * (server-only, secret key never sent to the browser) to read across
 * users. Non-admins get a 404 so the route does not advertise itself.
 */

type ProfileRow = { id: string; display_name: string | null; is_admin: boolean; created_at: string };
type CommentRow = {
  id: string;
  post_slug: string;
  display_name: string;
  body: string;
  status: string;
  created_at: string;
  parent_id?: string | null;
  is_editorial?: boolean;
};

function Stat({ label, value, hint }: { label: string; value: number | string; hint?: string }) {
  return (
    <div className="border border-line bg-card p-5">
      <p className="display text-[2rem]">{value}</p>
      <p className="mt-1 text-sm font-medium">{label}</p>
      {hint && <p className="mt-0.5 text-sm text-ink-3">{hint}</p>}
    </div>
  );
}

export default async function AdminPage() {
  if (!isSupabaseConfigured()) notFound();
  const { supabase, user } = await getCurrentUser();
  if (!user || !supabase) redirect("/sign-in/?next=/admin/");

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_admin")
    .eq("id", user.id)
    .maybeSingle();
  if (!profile?.is_admin) notFound();

  const admin = getSupabaseAdmin();
  const db = admin ?? supabase;
  const posts = getAllPosts();
  const todayLagos = lagosToday();
  const weekAgo = new Date(`${todayLagos}T00:00:00Z`).getTime() - 7 * 24 * 3600 * 1000;
  const weekAgoIso = new Date(weekAgo).toISOString();

  const head = (table: string) => db.from(table).select("*", { count: "exact", head: true });
  // Never swallow a failed read into a silent 0/empty list: record which
  // table failed and why, and show it in the banner below. (Missing
  // service_role grants made every cross-user read fail this way.)
  const loadErrors: string[] = [];
  const num = async (
    label: string,
    q: PromiseLike<{ count: number | null; error: { message: string } | null }>,
  ) => {
    const r = await q;
    if (r.error) {
      loadErrors.push(`${label}: ${r.error.message}`);
      return null;
    }
    return r.count ?? 0;
  };

  const [
    usersCount,
    newUsersWeek,
    commentsTotal,
    commentsPending,
    pushCount,
    checkinsToday,
    checkinsTotal,
    challengesActive,
    newsletterCount,
    savedCount,
    profilesRes,
    commentsRes,
    checkinsRes,
  ] = await Promise.all([
    num("profiles", head("profiles")),
    num("profiles (new)", head("profiles").gte("created_at", weekAgoIso)),
    num("comments", head("comments")),
    num("comments (pending)", head("comments").eq("status", "pending")),
    num("push_subscriptions", head("push_subscriptions")),
    num("daily_checkins (today)", head("daily_checkins").eq("checkin_date", todayLagos)),
    num("daily_checkins", head("daily_checkins")),
    num("challenge_enrolments", head("challenge_enrolments").is("completed_at", null)),
    num("preferences", head("preferences").eq("newsletter", true)),
    num("saved_guides", head("saved_guides")),
    db.from("profiles").select("id, display_name, is_admin, created_at").order("created_at", { ascending: false }).limit(50),
    // Thread columns arrive with the comment-replies migration; until
    // it runs, fall back to the old columns so /admin keeps working.
    (async () => {
      const threaded = await db
        .from("comments")
        .select("id, post_slug, display_name, body, status, created_at, parent_id, is_editorial")
        .order("created_at", { ascending: false })
        .limit(30);
      if (!threaded.error) return threaded;
      return db
        .from("comments")
        .select("id, post_slug, display_name, body, status, created_at")
        .order("created_at", { ascending: false })
        .limit(30);
    })(),
    db.from("daily_checkins").select("user_id, checkin_date, answer, created_at").order("created_at", { ascending: false }).limit(15),
  ]);

  if (profilesRes.error) loadErrors.push(`profiles list: ${profilesRes.error.message}`);
  if (commentsRes.error) loadErrors.push(`comments list: ${commentsRes.error.message}`);
  if (checkinsRes.error) loadErrors.push(`check-ins list: ${checkinsRes.error.message}`);

  const profileRows = (profilesRes.data ?? []) as ProfileRow[];
  const comments = (commentsRes.data ?? []) as unknown as CommentRow[];
  const recentCheckins = (checkinsRes.data ?? []) as { user_id: string; answer: string; created_at: string }[];

  // auth.users is the source of truth for accounts (a profile row is
  // created by trigger on signup). The Auth admin API needs no table
  // grant, so users still list correctly even if a profiles read fails.
  const emailById = new Map<string, string>();
  let authUsers: { id: string; email: string | null; created_at: string; display_name: string | null }[] = [];
  if (admin) {
    const { data, error } = await admin.auth.admin.listUsers({ page: 1, perPage: 200 });
    if (error) loadErrors.push(`auth users: ${error.message}`);
    authUsers = (data?.users ?? []).map((u) => ({
      id: u.id,
      email: u.email ?? null,
      created_at: u.created_at,
      display_name:
        (u.user_metadata?.display_name as string | undefined) ??
        (u.user_metadata?.full_name as string | undefined) ??
        null,
    }));
    for (const u of authUsers) if (u.email) emailById.set(u.id, u.email);
  }

  const profileById = new Map(profileRows.map((p) => [p.id, p]));
  const profiles: ProfileRow[] = authUsers.length
    ? authUsers
        .map((u) => ({
          id: u.id,
          display_name: profileById.get(u.id)?.display_name ?? u.display_name,
          is_admin: profileById.get(u.id)?.is_admin ?? u.id === user.id,
          created_at: u.created_at,
        }))
        .sort((a, b) => b.created_at.localeCompare(a.created_at))
        .slice(0, 50)
    : profileRows;
  const nameById = new Map(profiles.map((p) => [p.id, p.display_name ?? "Reader"]));
  const usersTotal = usersCount ?? (authUsers.length || null);
  const usersNewWeek =
    newUsersWeek ??
    (authUsers.length
      ? authUsers.filter((u) => new Date(u.created_at).getTime() >= weekAgo).length
      : null);

  const fmt = (n: number | null) => (n === null ? "—" : n.toLocaleString("en-NG"));

  return (
    <div className="wrap py-12 md:py-16">
      <header className="border-b border-line pb-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-ink-3">EverydayNaira admin</p>
        <h1 className="display mt-2 text-[clamp(2.2rem,5vw,3.4rem)]">Site dashboard</h1>
        <p className="mt-3 text-lg text-ink-2">
          Users, posts, comments and habits at a glance. Signed in as {user.email}.
        </p>
        <nav className="mt-5 flex flex-wrap gap-2" aria-label="Admin sections">
          {[
            ["Overview", "#overview"],
            ["Users", "#users"],
            ["Posts", "#posts"],
            ["Comments", "#comments"],
            ["Activity", "#activity"],
          ].map(([label, href]) => (
            <a key={href} href={href} className="btn btn-ghost !py-2 !px-3 text-sm">
              {label}
            </a>
          ))}
        </nav>
        {loadErrors.length > 0 && (
          <div role="alert" className="mt-5 border border-line bg-card p-4 text-sm">
            <p className="font-semibold">Some stats could not be loaded — they are not zero.</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-ink-2">
              {loadErrors.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
            <p className="mt-2 text-ink-2">
              If this says permission denied, run
              supabase/migrations/20261224090000_admin_service_role_grants.sql and
              supabase/migrations/20261224100000_comment_moderation_grants.sql in the
              Supabase SQL editor, then reload.
            </p>
          </div>
        )}
        {!admin && (
          <p role="alert" className="mt-5 border border-line bg-card p-4 text-sm">
            SUPABASE_SECRET_KEY is not set on the server, so cross-user stats are limited by
            row-level security. Set it in Vercel to unlock the full dashboard.
          </p>
        )}
      </header>

      <section id="overview" aria-labelledby="overview-h" className="mt-12">
        <h2 id="overview-h" className="display text-[1.7rem]">Overview</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Registered users" value={fmt(usersTotal)} hint={`${fmt(usersNewWeek)} new in 7 days`} />
          <Stat label="Published posts" value={posts.length} hint="Guides live on the site" />
          <Stat label="Comments" value={fmt(commentsTotal)} hint={`${fmt(commentsPending)} waiting for approval`} />
          <Stat label="Push subscribers" value={fmt(pushCount)} />
          <Stat label="Check-ins today" value={fmt(checkinsToday)} hint={`${fmt(checkinsTotal)} all time`} />
          <Stat label="Active challenges" value={fmt(challengesActive)} />
          <Stat label="Newsletter opt-ins" value={fmt(newsletterCount)} hint="Account preferences" />
          <Stat label="Guides saved" value={fmt(savedCount)} hint="Across all readers" />
        </div>
      </section>

      <section id="users" aria-labelledby="users-h" className="mt-14">
        <h2 id="users-h" className="display text-[1.7rem]">Users</h2>
        <p className="mt-2 text-ink-2">Latest 50 accounts, newest first.</p>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full border border-line bg-card text-left text-sm">
            <thead>
              <tr className="border-b border-line">
                <th className="p-3 font-semibold">Name</th>
                <th className="p-3 font-semibold">Email</th>
                <th className="p-3 font-semibold">Role</th>
                <th className="p-3 font-semibold">Joined</th>
              </tr>
            </thead>
            <tbody>
              {profiles.map((p) => (
                <tr key={p.id} className="border-b border-line last:border-0">
                  <td className="p-3 font-medium">{p.display_name ?? "—"}</td>
                  <td className="p-3 text-ink-2">{emailById.get(p.id) ?? "—"}</td>
                  <td className="p-3">{p.is_admin ? "Admin" : "Reader"}</td>
                  <td className="p-3 text-ink-2">{formatDate(p.created_at)}</td>
                </tr>
              ))}
              {profiles.length === 0 && (
                <tr><td className="p-3 text-ink-2" colSpan={4}>{profilesRes.error ? "Users could not be loaded — see the notice above." : "No users yet."}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section id="posts" aria-labelledby="posts-h" className="mt-14">
        <h2 id="posts-h" className="display text-[1.7rem]">Posts</h2>
        <p className="mt-2 text-ink-2">
          {posts.length} published guides, newest first. Editing happens in the repository —
          this list is for monitoring.
        </p>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full border border-line bg-card text-left text-sm">
            <thead>
              <tr className="border-b border-line">
                <th className="p-3 font-semibold">Title</th>
                <th className="p-3 font-semibold">Category</th>
                <th className="p-3 font-semibold">Published</th>
                <th className="p-3 font-semibold">Updated</th>
              </tr>
            </thead>
            <tbody>
              {posts.slice(0, 30).map((post) => (
                <tr key={post.slug} className="border-b border-line last:border-0">
                  <td className="p-3">
                    <Link prefetch={false} href={`/${post.slug}/`} className="font-medium hover:underline">
                      {post.title}
                    </Link>
                  </td>
                  <td className="p-3 text-ink-2">{post.category}</td>
                  <td className="p-3 text-ink-2">{formatDate(post.date)}</td>
                  <td className="p-3 text-ink-2">{formatDate(post.updated)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="comments" aria-labelledby="comments-h" className="mt-14">
        <h2 id="comments-h" className="display text-[1.7rem]">Comments</h2>
        <h3 className="mt-6 font-semibold">Waiting for approval</h3>
        <ModerationQueue />
        <h3 className="mt-10 font-semibold">Recent comments</h3>
        <ul className="mt-4 space-y-4">
          {comments.map((c) => (
            <li
              key={c.id}
              className={`border border-line bg-card p-5 ${c.parent_id ? "ml-6 border-l-4 border-l-lime sm:ml-10" : ""}`}
            >
              <p className="font-semibold">
                {c.display_name}{" "}
                {c.is_editorial && (
                  <span className="ml-2 bg-lime px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-on-lime">
                    Editorial reply
                  </span>
                )}
                <span className="ml-2 text-xs font-semibold uppercase tracking-wide text-ink-3">
                  {c.status === "approved"
                    ? "Approved — live on the guide"
                    : c.status === "pending"
                      ? "Waiting for approval"
                      : c.status}
                </span>
              </p>
              <p className="mt-0.5 text-sm text-ink-3">
                On{" "}
                <Link prefetch={false} href={`/${c.post_slug}/`} className="link">{c.post_slug}</Link>{" "}
                · {formatDate(c.created_at)}
              </p>
              <p className="mt-2 whitespace-pre-line leading-relaxed text-ink-2">{c.body}</p>
              <CommentActions id={c.id} status={c.status} isEditorial={Boolean(c.is_editorial)} />
            </li>
          ))}
          {comments.length === 0 && <li className="text-ink-2">{commentsRes.error ? "Comments could not be loaded — see the notice above." : "No comments yet."}</li>}
        </ul>
      </section>

      <section id="activity" aria-labelledby="activity-h" className="mt-14">
        <h2 id="activity-h" className="display text-[1.7rem]">Recent activity</h2>
        <h3 className="mt-6 font-semibold">Latest daily check-ins</h3>
        <ul className="mt-4 space-y-2">
          {recentCheckins.map((c, i) => (
            <li key={i} className="border border-line bg-card p-4 text-sm">
              <strong>{nameById.get(c.user_id) ?? "Reader"}</strong> checked in —{" "}
              {c.answer === "saved" ? "saved something" : c.answer === "rest" ? "rest day" : "spent with a plan"}{" "}
              · {formatDate(c.created_at)}
            </li>
          ))}
          {recentCheckins.length === 0 && <li className="text-ink-2">{checkinsRes.error ? "Check-ins could not be loaded — see the notice above." : "No check-ins yet."}</li>}
        </ul>
      </section>
    </div>
  );
}
