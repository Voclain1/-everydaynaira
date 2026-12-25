import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PlaceDetail } from "@/components/PlacePages";
import { STATES } from "@/lib/places";
import { ogFor } from "@/lib/site";

export function generateStaticParams() { return STATES.map((p) => ({ slug: p.slug })); }
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = STATES.find((p) => p.slug === slug);
  if (!page) return {};
  return { title: page.title, description: page.description, alternates: { canonical: `/states/${page.slug}/` }, ...ogFor(`states-${page.slug}`, page.title) };
}

export default async function StatePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = STATES.find((p) => p.slug === slug);
  if (!page) notFound();
  return <PlaceDetail page={page} base="/states/" others={STATES} />;
}
