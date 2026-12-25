"use client";
import { useMemo, useState } from "react";
const naira=(n:number)=>Number.isFinite(n)?"₦"+Math.round(n).toLocaleString("en-NG"):"—";
const num=(s:string)=>{const n=Number(s.replace(/[^\d.]/g,""));return Number.isFinite(n)?n:0};
function Field({label,value,set,suffix}:{label:string;value:string;set:(v:string)=>void;suffix?:string}){
 return <label className="block"><span className="label">{label}</span><span className="relative block"><input inputMode="decimal" value={value} onChange={e=>set(e.target.value.replace(/[^\d.]/g,""))} className="field font-medium tabular-nums" placeholder="0"/>{suffix&&<span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-ink-3">{suffix}</span>}</span></label>
}
type Row={name:string;a:string;b:string;c:string};
function CompareTable({rows,setRows,labels,score,scoreLabel,highest}:{rows:Row[];setRows:(r:Row[])=>void;labels:[string,string,string];score:(r:Row)=>number;scoreLabel:string;highest?:boolean}){
 const scores=rows.map(score); const valid=scores.filter(x=>x>0); const best=highest?Math.max(...valid):Math.min(...valid);
 const upd=(i:number,k:keyof Row,v:string)=>setRows(rows.map((r,j)=>j===i?{...r,[k]:v}:r));
 return <div className="space-y-3">{rows.map((r,i)=><div key={i} className={`border p-4 ${scores[i]===best&&best>0?"border-ink bg-lime-wash":"border-line bg-card"}`}>
  <div className="flex items-center justify-between gap-3"><input aria-label="Name" value={r.name} onChange={e=>upd(i,"name",e.target.value)} className="min-w-0 flex-1 bg-transparent text-lg font-bold outline-none"/>{scores[i]===best&&best>0&&<span className="shrink-0 bg-lime px-2 py-1 text-xs font-bold">{highest?"Earns most":"Lowest cost"}</span>}</div>
  <div className="mt-4 grid gap-3 sm:grid-cols-3"><Field label={labels[0]} value={r.a} set={v=>upd(i,"a",v)}/><Field label={labels[1]} value={r.b} set={v=>upd(i,"b",v)}/><Field label={labels[2]} value={r.c} set={v=>upd(i,"c",v)}/></div>
  <p className="mt-4 text-sm text-ink-2">{scoreLabel}: <strong className="text-xl text-ink">{scores[i]>0?naira(scores[i]):"—"}</strong></p></div>)}
 </div>
}
export function CompareHub(){
 const [tab,setTab]=useState<"charges"|"savings"|"data">("charges");
 const [charges,setCharges]=useState<Row[]>([{name:"Bank or app A",a:"",b:"",c:""},{name:"Bank or app B",a:"",b:"",c:""},{name:"Bank or app C",a:"",b:"",c:""}]);
 const [savings,setSavings]=useState<Row[]>([{name:"Place A",a:"100000",b:"10",c:"12"},{name:"Place B",a:"100000",b:"15",c:"12"},{name:"Place C",a:"100000",b:"",c:"12"}]);
 const [data,setData]=useState<Row[]>([{name:"Plan A",a:"",b:"",c:"30"},{name:"Plan B",a:"",b:"",c:"30"},{name:"Plan C",a:"",b:"",c:"30"}]);
 const tabs=[["charges","Bank charges"],["savings","Savings"],["data","Data plans"]] as const;
 const note=useMemo(()=>tab==="charges"?"Add what you pay each month. We show the full year, so small charges cannot hide.":tab==="savings"?"Same money, same time. Higher pay is not always safer — check who holds your money and how fast you can take it out.":"Price alone can mislead. We show what each gigabyte really costs.",[tab]);
 return <section className="border border-ink bg-card p-5 sm:p-8">
  <div className="flex flex-wrap gap-2" role="tablist" aria-label="What to compare">{tabs.map(([id,label])=><button key={id} role="tab" aria-selected={tab===id} onClick={()=>setTab(id)} className={`border border-ink px-4 py-2.5 font-semibold ${tab===id?"bg-lime text-on-lime":"bg-card hover:bg-lime-wash"}`}>{label}</button>)}</div>
  <p className="mt-5 max-w-2xl leading-relaxed text-ink-2">{note}</p>
  <div className="mt-6">
   {tab==="charges"&&<CompareTable rows={charges} setRows={setCharges} labels={["Monthly account charge (₦)","Transfers each month","Charge per transfer (₦)"]} score={r=>(num(r.a)+num(r.b)*num(r.c))*12} scoreLabel="Cost in one year"/>}
   {tab==="savings"&&<CompareTable rows={savings} setRows={setSavings} labels={["Money you save (₦)","Pay each year (%)","Months you leave it"]} score={r=>num(r.a)*num(r.b)/100*num(r.c)/12} scoreLabel="Money it may earn" highest/>}
   {tab==="data"&&<CompareTable rows={data} setRows={setData} labels={["Price (₦)","Data you get (GB)","Days it lasts"]} score={r=>num(r.b)>0?num(r.a)/num(r.b):0} scoreLabel="Cost for each gigabyte"/>}
  </div>
  <p className="mt-6 border-t border-line pt-4 text-sm leading-relaxed text-ink-2">Prices change. Check the final price in your bank, savings or network app before you pay. We do not take money to place any name first.</p>
 </section>
}
