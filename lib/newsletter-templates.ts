/**
 * Pure newsletter templates (safe to import from client components for the
 * admin preview). Sending lives in lib/newsletter.ts (server-only).
 *
 * Voice: plain, conversational, Nigerian examples — never a formal document.
 * Every campaign footer carries an unsubscribe link; Brevo replaces
 * {{ unsubscribe }} per recipient when the campaign is sent through Brevo.
 */

export type NewsletterPost = {
  slug: string;
  title: string;
  description: string;
  category: string;
  date: string;
};

export type NewsletterKind = "welcome" | "weekly" | "article";

export const SITE_URL = "https://www.everydaynaira.com";

const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

const utm = (path: string, campaign: string) =>
  `${SITE_URL}${path}?utm_source=newsletter&utm_medium=email&utm_campaign=${campaign}`;

function layout(opts: {
  preheader: string;
  heading: string;
  intro: string;
  bodyHtml: string;
  unsubscribeUrl: string;
  campaign: string;
}): string {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(opts.heading)}</title></head>
<body style="margin:0;padding:0;background:#f4f1e8;font-family:Georgia,'Times New Roman',serif;color:#1a2329">
<div style="display:none;max-height:0;overflow:hidden">${esc(opts.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f1e8;padding:24px 12px">
<tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#fffdf7;border:1px solid #ddd6c4">
<tr><td style="background:#123524;padding:22px 28px">
  <span style="display:inline-block;background:#1a2329;color:#fffdf7;font-family:Arial,sans-serif;font-weight:bold;padding:6px 9px;border-radius:6px">N<span style="color:#b5d229">≡</span></span>
  <span style="color:#fffdf7;font-family:Arial,sans-serif;font-weight:bold;letter-spacing:.04em;margin-left:8px">EVERYDAYNAIRA</span>
</td></tr>
<tr><td style="padding:28px">
  <h1 style="margin:0 0 14px;font-size:30px;line-height:1.15">${esc(opts.heading)}</h1>
  <p style="margin:0 0 20px;font-size:17px;line-height:1.55">${esc(opts.intro)}</p>
  ${opts.bodyHtml}
  <p style="margin:26px 0 0;font-size:15px;line-height:1.55">— The EverydayNaira team<br>
  <span style="color:#5a665e">Plain-English money guides for Nigerians.</span></p>
</td></tr>
<tr><td style="padding:18px 28px;border-top:1px solid #ddd6c4;font-family:Arial,sans-serif;font-size:13px;line-height:1.6;color:#5a665e">
  You are getting this because you asked for EverydayNaira emails.
  <a href="${opts.unsubscribeUrl}" style="color:#123524">Unsubscribe</a> anytime — no hard feelings.
  Manage account email choices in your <a href="${utm("/dashboard/", opts.campaign)}" style="color:#123524">dashboard</a>.<br>
  EverydayNaira · <a href="${utm("/", opts.campaign)}" style="color:#123524">everydaynaira.com</a>
</td></tr>
</table>
</td></tr></table>
</body></html>`;
}

function postCard(post: NewsletterPost, campaign: string): string {
  return `<div style="border-top:3px solid #b5d229;padding:16px 0 4px;margin:0 0 14px">
  <p style="margin:0 0 6px;font-family:Arial,sans-serif;font-size:12px;font-weight:bold;letter-spacing:.08em;text-transform:uppercase;color:#5a665e">${esc(post.category)}</p>
  <h2 style="margin:0 0 8px;font-size:21px;line-height:1.25"><a href="${utm(`/${post.slug}/`, campaign)}" style="color:#123524;text-decoration:none">${esc(post.title)}</a></h2>
  <p style="margin:0 0 10px;font-size:16px;line-height:1.5">${esc(post.description)}</p>
  <p style="margin:0"><a href="${utm(`/${post.slug}/`, campaign)}" style="font-family:Arial,sans-serif;font-weight:bold;color:#123524">Read the guide →</a></p>
</div>`;
}

export function welcomeEmail(unsubscribeUrl: string): { subject: string; html: string; text: string } {
  const campaign = "welcome";
  const picks: NewsletterPost[] = [
    { slug: "bank-charges-in-nigeria-explained", title: "Start with your bank charges", description: "See the fees quietly leaving your account, and which ones you can challenge.", category: "Banking", date: "" },
    { slug: "bank-transfer-failed-but-debited-in-nigeria", title: "Transfer failed but you were debited?", description: "What to do first, how long reversal should take, and when to escalate.", category: "Banking", date: "" },
    { slug: "fake-credit-alert-in-nigeria", title: "Spot a fake credit alert", description: "The quick checks that protect you before you release goods or cash.", category: "Money safety", date: "" },
  ];
  return {
    subject: "Welcome to EverydayNaira — one useful money email a week",
    html: layout({
      preheader: "Plain-English money help, once a week. No spam.",
      heading: "Welcome — glad you are here.",
      intro:
        "Every week we send one short email: a practical money idea, a new guide, or a charge worth checking. That is the whole promise. Start with these three reader favourites:",
      bodyHtml: picks.map((p) => postCard(p, campaign)).join(""),
      unsubscribeUrl,
      campaign,
    }),
    text: `Welcome to EverydayNaira.\n\nOne short email a week: a practical money idea, a new guide, or a charge worth checking.\n\nStart here:\n${picks.map((p) => `- ${p.title}: ${utm(`/${p.slug}/`, campaign)}`).join("\n")}\n\nUnsubscribe: ${unsubscribeUrl}`,
  };
}

export function weeklyDigestEmail(
  posts: NewsletterPost[],
  opts: { intro?: string; unsubscribeUrl?: string; dateLabel: string },
): { subject: string; html: string; text: string } {
  const campaign = "weekly-digest";
  const list = posts.slice(0, 5);
  const subject = list[0]
    ? `This week: ${list[0].title}`
    : "Your EverydayNaira money week";
  const intro =
    opts.intro?.trim() ||
    "Here is what is worth your time this week — short, practical, and checked against dated sources.";
  return {
    subject: subject.slice(0, 110),
    html: layout({
      preheader: intro,
      heading: `Your money week — ${opts.dateLabel}`,
      intro,
      bodyHtml:
        list.map((p) => postCard(p, campaign)).join("") +
        `<p style="margin:18px 0 0;font-size:16px;line-height:1.55">One small action: open your banking app and check the last three charges. If one makes no sense, our bank-charges guide shows how to challenge it.</p>`,
      unsubscribeUrl: opts.unsubscribeUrl ?? "{{ unsubscribe }}",
      campaign,
    }),
    text: `${subject}\n\n${intro}\n\n${list.map((p) => `- ${p.title}\n  ${p.description}\n  ${utm(`/${p.slug}/`, campaign)}`).join("\n\n")}\n\nUnsubscribe: ${opts.unsubscribeUrl ?? "{{ unsubscribe }}"}`,
  };
}

export function newArticleEmail(
  post: NewsletterPost,
  opts: { intro?: string; unsubscribeUrl?: string },
): { subject: string; html: string; text: string } {
  const campaign = `article-${post.slug}`.slice(0, 60);
  const intro =
    opts.intro?.trim() ||
    "We just published a new guide we think will save you money or stress:";
  return {
    subject: post.title.slice(0, 110),
    html: layout({
      preheader: post.description,
      heading: "New on EverydayNaira",
      intro,
      bodyHtml: postCard(post, campaign),
      unsubscribeUrl: opts.unsubscribeUrl ?? "{{ unsubscribe }}",
      campaign,
    }),
    text: `${post.title}\n\n${intro}\n\n${post.description}\n${utm(`/${post.slug}/`, campaign)}\n\nUnsubscribe: ${opts.unsubscribeUrl ?? "{{ unsubscribe }}"}`,
  };
}
