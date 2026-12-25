export type OpportunityStatus = "Open" | "Opens soon" | "No portal yet" | "Check status";
export type Opportunity = {
  id: string; title: string; type: string; status: OpportunityStatus;
  audiences: string[]; amount: string; deadlineLabel: string;
  deadlineISO?: string; opensISO?: string; href: string; officialChannel: string;
  summary: string; scamCheck: string; lastChecked: string;
};
export const OPPORTUNITY_DATABASE: Opportunity[] = [
 {id:"tef-2027",title:"Tony Elumelu Foundation 2027",type:"Grant",status:"Opens soon",audiences:["Entrepreneur","Trader / SME","Youth"],amount:"US$5,000",deadlineLabel:"Closing date to verify",opensISO:"2027-01-01",href:"/opportunities/",officialChannel:"TEFConnect only",summary:"Entrepreneur programme opening 1 January 2027. Prepare your business details before it opens.",scamCheck:"Application is free on TEFConnect. Anyone charging a fee or asking for bank PIN/OTP is not TEF.",lastChecked:"25 Dec 2026"},
 {id:"nelfund",title:"NELFUND student loan",type:"Student loan",status:"Open",audiences:["Student"],amount:"Fees + ₦20,000 upkeep",deadlineLabel:"31 Jan 2027",deadlineISO:"2027-01-31",href:"/nelfund-student-loan-deadline-how-to-apply/",officialChannel:"Official NELFUND portal",summary:"Student loan for eligible tertiary students. ₦40,000 upkeep claim is not confirmed.",scamCheck:"Do not pay an agent. Use the official portal and never share OTP or bank PIN.",lastChecked:"25 Dec 2026"},
 {id:"women-grant",title:"FG women business grant",type:"Grant",status:"No portal yet",audiences:["Woman","Trader / SME","Entrepreneur"],amount:"₦50,000–₦10m reported",deadlineLabel:"No deadline published",href:"/women-business-grant-nigeria/",officialChannel:"No portal published yet",summary:"Reported support for 5,000 women across seven categories. No application form or deadline has been published.",scamCheck:"No portal yet means anyone selling a form, slot or registration link should be treated as a red flag.",lastChecked:"25 Dec 2026"},
 {id:"yeidep",title:"YEIDEP",type:"Programme",status:"Check status",audiences:["Youth","Entrepreneur"],amount:"Varies",deadlineLabel:"Dates conflict — verify",href:"/yeidep-grant-nigeria/",officialChannel:"Official YEIDEP channels only",summary:"Youth programme with conflicting reported dates. Read the guide before acting on any forwarded message.",scamCheck:"Verify the current batch and deadline on official channels. Do not pay for Batch B registration.",lastChecked:"25 Dec 2026"},
 {id:"nersi",title:"NERSI ₦50,000 grant",type:"Grant",status:"Check status",audiences:["Household","Trader / SME"],amount:"₦50,000",deadlineLabel:"Automated selection — no application",href:"/nersi-50000-grant-nigeria/",officialChannel:"SMS from authorised providers only",summary:"Automated selection. There is no application, registration or agent route.",scamCheck:"If someone asks you to register or pay to be selected, stop. Check the sender against the guide.",lastChecked:"Dec 2026"},
];
export const OPPORTUNITY_TYPES=["All types",...Array.from(new Set(OPPORTUNITY_DATABASE.map(x=>x.type)))];
export const OPPORTUNITY_AUDIENCES=["Everyone",...Array.from(new Set(OPPORTUNITY_DATABASE.flatMap(x=>x.audiences)))];
export const OPPORTUNITY_STATUSES=["All statuses","Open","Opens soon","No portal yet","Check status"];
