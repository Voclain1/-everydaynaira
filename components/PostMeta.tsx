import type { Post } from "@/lib/content";
import { topicByCategory } from "@/lib/topics";

const NEW_SINCE = "2026-11-19";

function contentType(post: Post): string {
  const tags = post.tags.map((t) => t.toLowerCase());
  if (tags.some((t) => t.includes("how-to"))) return "How-to";
  if (tags.includes("explainer")) return "Explainer";
  return "Guide";
}

function isNew(post: Post): boolean {
  return post.date >= NEW_SINCE || post.updated >= NEW_SINCE;
}

function isUpdated(post: Post): boolean {
  return post.updated > post.date && !isNew(post);
}

export function postShortDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Africa/Lagos",
  });
}

/**
 * Shared post meta line — Type / Category / date / read time, same order,
 * separators and sizes in every list, card and hub. The date and read time
 * never wrap mid-phrase on mobile.
 */
export function PostMeta({ post, showType = true, showCategory = true }: { post: Post; showType?: boolean; showCategory?: boolean }) {
  const topic = topicByCategory(post.category);
  return (
    <p className="post-meta">
      {showType ? (
        <>
          <span className="font-semibold uppercase tracking-wide text-ink">{contentType(post)}</span>
          <span className="text-ink-3" aria-hidden>/</span>
        </>
      ) : null}
      {showCategory ? (
        <>
          <span>{topic.name}</span>
          <span className="text-ink-3" aria-hidden>/</span>
        </>
      ) : null}
      <span className="post-meta-item">{postShortDate(post.updated)}</span>
      <span className="text-ink-3" aria-hidden>/</span>
      <span className="post-meta-item">{post.readingMinutes} min read</span>
      {isNew(post) ? (
        <span className="inline-block border border-ink bg-lime px-1.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wide text-on-lime">New</span>
      ) : isUpdated(post) ? (
        <span className="inline-block border border-line bg-card px-1.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-wide text-ink-2">Updated</span>
      ) : null}
    </p>
  );
}
