"use client";
import Link from "next/link";
import { useState } from "react";

type Step = { q: string; options: { label: string; tip: string }[] };
type Problem = { id: string; title: string; intro: string; steps: Step[]; plan: string[]; href: string; link: string };

const PROBLEMS: Problem[] = [
  { id:"transfer", title:"Transfer failed, money left my account", intro:"Answer three short questions. We will show what to do first.", href:"/bank-transfer-failed-but-debited-in-nigeria/", link:"Read the full failed-transfer guide",
    steps:[
      {q:"How long ago did it happen?",options:[{label:"Today",tip:"Many failed transfers return on their own within a day. Keep your proof safe and watch the account."},{label:"1 to 3 days ago",tip:"It is time to report it to your bank if you have not. Ask for a complaint number."},{label:"More than 3 days ago",tip:"Report it now and ask your bank to trace it. If they delay, you can complain to the Central Bank."}]},
      {q:"Do you have the transfer proof?",options:[{label:"Yes, I have it",tip:"Good. Keep the receipt, time, amount and the session number if it shows."},{label:"No proof",tip:"Open your bank app history and screenshot the debit. Note the date, time and amount."}]},
      {q:"Has the other person received it?",options:[{label:"No",tip:"Tell them not to worry yet. Your bank must either complete it or return your money."},{label:"Not sure",tip:"Ask them to check their balance, not just a text message."}]}],
    plan:["Screenshot the debit and keep the session number.","Report to your bank and write down the complaint number.","Check again after the time your bank gives you.","If nothing changes, complain to the Central Bank with your proof."] },
  { id:"fake", title:"Someone sent me a credit alert", intro:"Check if the money is truly in your account before you release anything.", href:"/fake-credit-alert-in-nigeria/", link:"Read the fake-alert guide",
    steps:[
      {q:"Did your balance go up?",options:[{label:"Yes, balance went up",tip:"That is the real test. Still check the sender name matches."},{label:"No or not sure",tip:"Do not release goods or send money back. A text alone proves nothing."}]},
      {q:"Are they rushing you?",options:[{label:"Yes, plenty pressure",tip:"Pressure is a warning sign. Slow down and check your app yourself."},{label:"No pressure",tip:"Still check your balance in your own app before you act."}]}],
    plan:["Open your bank app yourself. Do not use links they send.","Check the balance and the sender name.","If the money is not there, do not release anything.","Report the number if it looks fake."] },
  { id:"restricted", title:"My account is restricted", intro:"Find out why first. Do not pay anyone who promises to remove it.", href:"/what-happens-when-a-bank-puts-a-pnd-restriction-on-your-account-in-nigeria/", link:"Read the restricted-account guide",
    steps:[
      {q:"Can money enter, but not leave?",options:[{label:"Yes",tip:"This is often a restriction on money leaving. Your bank must tell you why."},{label:"Nothing works",tip:"Ask your bank if it is a full freeze and what paper they need from you."}]},
      {q:"Did your bank tell you the reason?",options:[{label:"Yes",tip:"Follow the steps they gave and keep every reply in writing."},{label:"No",tip:"Ask in writing. You have a right to know the reason and what to do next."}]}],
    plan:["Ask your bank for the reason in writing.","Give only the papers they ask for, through the bank itself.","Never pay a stranger to remove a restriction.","If the bank will not explain, complain to the Central Bank."] },
  { id:"charge", title:"I saw a charge I do not know", intro:"Work out what the charge is before you challenge it.", href:"/bank-charges-in-nigeria-explained/", link:"Read the bank-charges guide",
    steps:[
      {q:"How big is the charge?",options:[{label:"Small, under ₦1,000",tip:"It may be a transfer, card or alert charge. Check the words beside it."},{label:"Big or repeated",tip:"Screenshot every one. Repeated charges are worth challenging."}]},
      {q:"Do you know what it was for?",options:[{label:"No idea",tip:"Ask your bank to explain it in plain words and show the rule for it."},{label:"I know, but it looks wrong",tip:"Compare it with the normal charge, then ask for a refund of the extra."}]}],
    plan:["Screenshot the charge with the date.","Ask your bank what it is for, in writing.","If it is wrong, ask for your money back.","Keep the reply. Complain higher if they refuse without reason."] },
  { id:"loan", title:"A loan app is troubling me", intro:"You still have rights, even when you owe money.", href:"/how-to-report-loan-app-harassment-in-nigeria/", link:"Read how to report loan-app trouble",
    steps:[
      {q:"What are they doing?",options:[{label:"Calling my contacts",tip:"Save screenshots and messages. Shaming you to your contacts is not allowed."},{label:"Threats or insults",tip:"Save everything. Do not delete the messages."},{label:"Just reminders",tip:"Ask for the full amount left and a clear way to pay it off."}]},
      {q:"Do you know how much you truly owe?",options:[{label:"Yes",tip:"Ask for a final payoff amount in writing before you pay."},{label:"No, it keeps growing",tip:"Ask for a full breakdown: what you took, what you paid, what is left."}]}],
    plan:["Save screenshots of threats or contact-shaming.","Ask for the full breakdown in writing.","Pay only through the app or account they gave at the start.","Report bad behaviour to the consumer protection office."] },
];

export function ProblemSolver() {
  const [active, setActive] = useState<Problem>(PROBLEMS[0]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const done = Object.keys(answers).length === active.steps.length;
  return <div>
    <div className="flex flex-wrap gap-2" role="tablist" aria-label="Choose your problem">
      {PROBLEMS.map(p => <button key={p.id} role="tab" aria-selected={p.id===active.id} onClick={()=>{setActive(p);setAnswers({});}} className={`border px-4 py-2 font-semibold ${p.id===active.id?"border-ink bg-ink text-paper":"border-line bg-card"}`}>{p.title}</button>)}
    </div>
    <section className="mt-6 border border-line bg-card p-6 md:p-8">
      <h2 className="display text-[clamp(1.6rem,3.5vw,2.4rem)]">{active.title}</h2>
      <p className="mt-2 text-ink-2">{active.intro}</p>
      {active.steps.map((s,i)=><fieldset key={s.q} className="mt-7">
        <legend className="font-bold">{i+1}. {s.q}</legend>
        <div className="mt-3 flex flex-wrap gap-2">{s.options.map((o,j)=>
          <button key={o.label} onClick={()=>setAnswers(a=>({...a,[i]:j}))} aria-pressed={answers[i]===j} className={`border px-4 py-2 ${answers[i]===j?"border-ink bg-lime font-bold text-on-lime":"border-line"}`}>{o.label}</button>)}
        </div>
        {answers[i]!==undefined && <p className="mt-3 max-w-[70ch] leading-relaxed text-ink-2">{s.options[answers[i]].tip}</p>}
      </fieldset>)}
      {done && <div className="mt-8 border-t-2 border-ink pt-6">
        <h3 className="text-xl font-bold">Your next steps</h3>
        <ol className="mt-3 list-decimal space-y-2 pl-6 leading-relaxed">{active.plan.map(x=><li key={x}>{x}</li>)}</ol>
        <Link prefetch={false} href={active.href} className="link mt-5 inline-block font-semibold">{active.link}</Link>
      </div>}
    </section>
  </div>;
}
