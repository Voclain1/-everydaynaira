import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PlaceDetail } from "@/components/PlacePages";
import { LIFE } from "@/lib/places";
import { ogFor } from "@/lib/site";

export function generateStaticParams() { return LIFE.map((p) => ({ slug: p.slug })); }
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = LIFE.find((p) => p.slug === slug);
  if (!page) return {};
  return { title: page.title, description: page.description, alternates: { canonical: `/life/${page.slug}/` }, ...ogFor(`life-${page.slug}`, page.title) };
}

export default async function LifePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = LIFE.find((p) => p.slug === slug);
  if (!page) notFound();
  return <PlaceDetail page={page} base="/life/" others={LIFE} />;
}
