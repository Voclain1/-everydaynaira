import Link from "next/link";
import Image from "next/image";
import type { Post } from "@/lib/content";
import { IsoArt } from "./IsoArt";
import { Arrow } from "./Arrow";
import { PostMeta } from "./PostMeta";

export function PostCover({ post, className = "", priority = false, aspect = 1.6, sizes = "(min-width: 1024px) 50vw, 100vw" }: { post: Post; className?: string; priority?: boolean; aspect?: number; sizes?: string }) {
  if (post.image)
    return (
      <div className={`relative overflow-hidden bg-paper-2 ${className}`}>
        <Image src={post.image} alt={post.imageAlt ?? ""} fill sizes={sizes} className="object-cover" priority={priority} />
      </div>
    );
  return <IsoArt motif={post.category} seed={post.slug} aspect={aspect} className={className} />;
}

export function PostCard({ post, variant = "default" }: { post: Post; variant?: "default" | "row" }) {
  if (variant === "row")
    return (
      <Link href={`/${post.slug}/`} prefetch={false} className="group grid min-w-0 grid-cols-[6rem_1fr] gap-3 border-t border-line py-4 active:bg-paper-2/60 sm:grid-cols-[9rem_1fr] sm:gap-6 sm:py-5">
        <PostCover post={post} sizes="144px" className="aspect-[16/10] rounded-lg border border-line" />
        <div className="min-w-0">
          <PostMeta post={post} showType={false} />
          <h3 className="list-title-sm mt-1.5 group-hover:underline decoration-lime-deep decoration-2 underline-offset-4">{post.title}</h3>
        </div>
      </Link>
    );
  return (
    <Link href={`/${post.slug}/`} prefetch={false} className="group flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-card shadow-[0_1px_2px_rgb(0_0_0/0.05)] transition duration-200 hover:-translate-y-0.5 hover:border-ink hover:shadow-[0_14px_30px_rgb(0_0_0/0.12)] active:translate-y-0">
      <PostCover post={post} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="aspect-[16/10] border-b border-line" />
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <PostMeta post={post} showType={false} />
        <h3 className="list-title mt-2 group-hover:underline decoration-lime-deep decoration-2 underline-offset-4">{post.title}</h3>
        <p className="mt-3 pb-5 line-clamp-3 text-sm leading-relaxed text-ink-2 sm:text-[0.95rem]">{post.tagline || post.description}</p>
        <p className="mt-auto flex items-center gap-2 border-t border-line pt-4 text-sm font-semibold">
          <span className="marker" aria-hidden /> Read the guide <Arrow />
        </p>
      </div>
    </Link>
  );
}
