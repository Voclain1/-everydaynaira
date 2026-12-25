import { OPPORTUNITY_DATABASE } from "@/lib/opportunities";
export const TODAY_BOARD=[
 {label:"Dollar — official",value:"₦1,396.50",note:"NFEM close, 24 Dec",href:"/dollar-rate-nigeria-official-vs-parallel/"},
 {label:"Dollar — parallel",value:"₦1,474–₦1,510",note:"Quotes conflict; check before you pay",href:"/dollar-rate-nigeria-official-vs-parallel/"},
 {label:"Treasury bill",value:"17.72%",note:"364-day stop rate, 23 Dec auction",href:"/treasury-bills-in-nigeria-explained/"},
 {label:"Cooking gas",value:"₦1,800–₦2,000/kg",note:"Retail range reported 25 Dec",href:"/cooking-gas-price-nigeria/"},
 {label:"Train fares",value:"50% off",note:"Five routes, to 18 Jan 2027",href:"/christmas-travel-cost-nigeria-2026/"},
 {label:"Minimum wage",value:"₦70,000",note:"₦250,000 claim unverified",href:"/minimum-wage-nigeria-new-wage-or-demand/"},
];
export const OPPORTUNITIES=OPPORTUNITY_DATABASE.slice(0,4).map(x=>({
 title:x.title,type:x.type,status:x.status==="Opens soon"?"Opens 1 Jan 2027":x.status,
 amount:x.amount,deadline:x.deadlineLabel,href:x.href,note:x.scamCheck,
}));
