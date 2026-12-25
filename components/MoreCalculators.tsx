"use client";
import { useState } from "react";
const naira=(n:number)=>Number.isFinite(n)?"₦"+Math.round(n).toLocaleString("en-NG"):"—";
const num=(s:string)=>{const n=Number(s.replace(/[^\d.]/g,""));return Number.isFinite(n)?n:0};
function Field({label,value,set}:{label:string;value:string;set:(v:string)=>void}){
 return <label className="block"><span className="label">{label}</span><input inputMode="decimal" value={value} onChange={e=>set(e.target.value.replace(/[^\d.]/g,""))} className="field font-medium tabular-nums" placeholder="0"/></label>
}
function Card({id,title,intro,children,result}:{id:string;title:string;intro:string;children:React.ReactNode;result:React.ReactNode}){
 return <section id={id} className="scroll-mt-24 border border-ink bg-card"><div className="grid md:grid-cols-2"><div className="p-6 sm:p-8"><h2 className="text-[1.8rem] font-bold leading-tight tracking-[-0.035em]">{title}</h2><p className="mt-2 text-ink-2">{intro}</p><div className="mt-7 space-y-5">{children}</div></div><div className="border-t border-ink bg-lime-wash p-6 sm:p-8 md:border-l md:border-t-0" aria-live="polite">{result}</div></div></section>
}
function Answer({label,value,note}:{label:string;value:string;note:string}){
 return <div><p className="text-sm font-semibold">{label}</p><p className="mt-2 text-[2.1rem] font-semibold leading-tight tabular-nums tracking-[-0.03em]">{value}</p><p className="mt-3 leading-relaxed text-ink-2">{note}</p></div>
}
export function RentCalculator(){
 const [pay,setPay]=useState("250000");const [rent,setRent]=useState("600000");
 const monthly=num(rent)/12; const share=num(pay)>0?monthly/num(pay)*100:0;
 return <Card id="rent-calculator" title="Rent calculator" intro="See what yearly rent really takes from each month of pay." result={<Answer label="Rent each month" value={naira(monthly)} note={`${share.toFixed(0)}% of your monthly pay. If rent takes too much, transport, food and saving will feel the squeeze.`}/>}>
 <Field label="Monthly take-home pay (₦)" value={pay} set={setPay}/><Field label="Rent for one year (₦)" value={rent} set={setRent}/></Card>
}
export function GrowthCalculator(){
 const [start,setStart]=useState("100000");const [monthly,setMonthly]=useState("20000");const [rate,setRate]=useState("15");const [years,setYears]=useState("3");
 const r=num(rate)/100/12; const months=num(years)*12;
 const total=r>0?num(start)*Math.pow(1+r,months)+num(monthly)*((Math.pow(1+r,months)-1)/r):num(start)+num(monthly)*months;
 const put=num(start)+num(monthly)*months;
 return <Card id="savings-growth-calculator" title="Savings growth calculator" intro="See how steady saving can grow when the money you earn also starts earning." result={<Answer label="You may have" value={naira(total)} note={`You put in ${naira(put)}. Growth adds about ${naira(total-put)}. Real pay can change, so check before you commit.`}/>}>
 <Field label="Money you start with (₦)" value={start} set={setStart}/><Field label="Money you add each month (₦)" value={monthly} set={setMonthly}/><Field label="Pay each year (%)" value={rate} set={setRate}/><Field label="Years" value={years} set={setYears}/></Card>
}
export function DataCalculator(){
 const [price,setPrice]=useState("");const [gb,setGb]=useState("");const [days,setDays]=useState("30");
 const perGb=num(gb)>0?num(price)/num(gb):0; const perDay=num(days)>0?num(price)/num(days):0;
 return <Card id="data-cost-calculator" title="Data cost calculator" intro="Check what a data plan really costs before you buy." result={<Answer label="Cost for each gigabyte" value={perGb?naira(perGb):"—"} note={perDay?`That is about ${naira(perDay)} for each day the plan lasts. A bigger plan is only cheaper if you use it before it ends.`:"Enter the price and data size to see the true cost."}/>}>
 <Field label="Price (₦)" value={price} set={setPrice}/><Field label="Data you get (GB)" value={gb} set={setGb}/><Field label="Days it lasts" value={days} set={setDays}/></Card>
}
export function TransportCalculator(){
 const [fare,setFare]=useState("");const [days,setDays]=useState("22");
 const monthly=num(fare)*2*num(days);
 return <Card id="transport-cost-calculator" title="Transport cost calculator" intro="Small daily fares add up. See the full month and year." result={<Answer label="Transport each month" value={naira(monthly)} note={`Going and coming back, that is about ${naira(monthly*12)} in one year.`}/>}>
 <Field label="Fare one way (₦)" value={fare} set={setFare}/><Field label="Days you travel each month" value={days} set={setDays}/></Card>
}
