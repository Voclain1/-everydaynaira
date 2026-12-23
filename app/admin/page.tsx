import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/supabase/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { formatDate, getAllPosts } from "@/lib/content";
import { ModerationQueue } from "@/components/ModerationQueue";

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
  const todayLagos = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(new Date());
  const weekAgo = new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString();

  type CountQuery = ReturnType<ReturnType<typeof db.from>["select"]>;
  const count = async (table: string, filter?: (q: CountQuery) => CountQuery) => {
    let q = db.from(table).select("*", { count: "exact", head: true }) as CountQuery;
    if (filter) q = filter(q);
    const { count: c, error } = await q;
    return error ? null : (c ?? 0);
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
    count("profiles"),
    count("profiles", (q) => q.gte("created_at", weekAgo)),
    count("comments"),
    count("comments", (q) => q.eq("status", "pending")),
    count("push_subscriptions"),
    count("daily_checkins", (q) => q.eq("checkin_date", todayLagos)),
    count("daily_checkins"),
    count("challenge_enrolments", (q) => q.is("completed_at", null)),
    count("preferences", (q) => q.eq("newsletter", true)),
    count("saved_guides"),
    db.from("profiles").select("id, display_name, is_admin, created_at").order("created_at", { ascending: false }).limit(50),
    db.from("comments").select("id, post_slug, display_name, body, status, created_at").order("created_at", { ascending: false }).limit(30),
    db.from("daily_checkins").select("user_id, checkin_date, answer, created_at").order("created_at", { ascending: false }).limit(15),
  ]);

  const profiles = (profilesRes.data ?? []) as ProfileRow[];
  const comments = (commentsRes.data ?? []) as CommentRow[];
  const recentCheckins = (checkinsRes.data ?? []) as { user_id: string; answer: string; created_at: string }[];
  const nameById = new Map(profiles.map((p) => [p.id, p.display_name ?? "Reader"]));

  // Emails live in auth.users — only readable via the service role.
  const emailById = new Map<string, string>();
  if (admin) {
    const { data } = await admin.auth.admin.listUsers({ page: 1, perPage: 200 });
    for (const u of data?.users ?? []) if (u.email) emailById.set(u.id, u.email);
  }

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
          <Stat label="Registered users" value={fmt(usersCount)} hint={`${fmt(newUsersWeek)} new in 7 days`} />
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
                <tr><td className="p-3 text-ink-2" colSpan={4}>No users yet.</td></tr>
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
            <li key={c.id} className="border border-line bg-card p-5">
              <p className="font-semibold">
                {c.display_name}{" "}
                <span className="ml-2 text-xs font-semibold uppercase tracking-wide text-ink-3">{c.status}</span>
              </p>
              <p className="mt-0.5 text-sm text-ink-3">
                On{" "}
                <Link prefetch={false} href={`/${c.post_slug}/`} className="link">{c.post_slug}</Link>{" "}
                · {formatDate(c.created_at)}
              </p>
              <p className="mt-2 whitespace-pre-line leading-relaxed text-ink-2">{c.body}</p>
            </li>
          ))}
          {comments.length === 0 && <li className="text-ink-2">No comments yet.</li>}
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
          {recentCheckins.length === 0 && <li className="text-ink-2">No check-ins yet.</li>}
        </ul>
      </section>
    </div>
  );
}
