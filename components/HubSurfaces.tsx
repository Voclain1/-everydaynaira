import Link from "next/link";
import { OPPORTUNITIES } from "@/lib/hub";
import { TodayBoardLive } from "@/components/TodayBoardLive";
import type { TodayBoardState } from "@/components/useTodayBoard";

export function TodayBoard({ initial }: { initial?: TodayBoardState }){return <TodayBoardLive initial={initial}/>}
export function OpportunitiesStrip(){return <section className="border-b border-line"><div className="wrap py-10 md:py-14"><p className="text-xs font-bold uppercase tracking-[0.2em] text-ink-2">Opportunities · verified status</p><h2 className="display mt-2 text-[clamp(1.8rem,6vw,3rem)]">Know before you apply.</h2><div className="mt-7 grid gap-4 md:grid-cols-2">{OPPORTUNITIES.map(x=><Link prefetch={false} key={x.title} href={x.href} className="hub-card rounded-2xl border border-line bg-card p-5"><span className="rounded-full bg-lime px-3 py-1 text-xs font-bold text-on-lime">{x.status}</span><h3 className="list-title-featured mt-4">{x.title}</h3><p className="mt-2 text-ink-2">{x.amount} · {x.deadline}</p><p className="mt-2 text-sm text-ink-2">{x.note}</p></Link>)}</div><Link prefetch={false} href="/opportunities/" className="btn btn-ghost mt-6">All opportunities</Link></div></section>}
