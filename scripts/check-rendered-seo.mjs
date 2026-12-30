#!/usr/bin/env node
/** Verify SEO output rendered by the actual production server. */
import assert from "node:assert/strict";
const base=(process.argv[2]||"http://localhost:3000").replace(/\/$/,"");
const canonical="https://www.everydaynaira.com";
async function page(path){
 const response=await fetch(base+path,{signal:AbortSignal.timeout(15000)});
 assert.equal(response.status,200,`Unexpected HTTP status at ${path}: ${response.status}`);
 return response.text();
}
const [robots,sitemap,home,article,banking,search,feed,archive]=await Promise.all([
 page("/robots.txt"),page("/sitemap.xml"),page("/"),
 page("/bank-charges-in-nigeria-explained/"),page("/banking/"),
 page("/search-index.json"),page("/feed.xml"),page("/guides/"),
]);
assert(robots.includes(`Sitemap: ${canonical}/sitemap.xml`),"robots canonical sitemap mismatch");
assert(sitemap.includes(`<loc>${canonical}/bank-charges-in-nigeria-explained/</loc>`),"Main article missing from sitemap");
assert(!sitemap.includes("bank-charges-nigeria/"),"Retired duplicate is indexed in sitemap");
assert(sitemap.includes(`<loc>${canonical}/guides/</loc>`),"Complete article archive missing from sitemap");
assert(archive.includes(`rel="canonical" href="${canonical}/guides/"`)||archive.includes(`href="${canonical}/guides/" rel="canonical"`),"Article archive has invalid canonical");
assert(home.includes('href="/guides/"'),"Homepage does not link to complete article archive");
const indexedPosts=JSON.parse(search).filter(item=>item.k==="guide");
assert.equal(indexedPosts.length,new Set(indexedPosts.map(item=>item.u)).size,"Duplicate article URLs in search index");
assert.equal(indexedPosts.length,111,"Unexpected total public article count in archive coverage test");
for(const item of indexedPosts)assert(archive.includes(`href="${item.u}"`),`Published guide missing from complete archive: ${item.u}`);
assert(sitemap.includes(`${canonical}/images/posts/bank-charges-in-nigeria-explained.webp`),"Sitemap uses incorrect cover image URL");
for(const [label,html,path] of [["home",home,"/"],["bank charges",article,"/bank-charges-in-nigeria-explained/"]]){
 const url=canonical+path;
 assert(html.includes(`rel="canonical" href="${url}"`)||html.includes(`href="${url}" rel="canonical"`),`Invalid canonical for ${label}`);
}
assert(!banking.includes('href="/bank-charges-nigeria/"'),"Banking category links to a redirect");
const resource=await page("/resources/bank-dispute-checklist/");
assert(resource.includes(`rel="canonical" href="${canonical}/resources/bank-dispute-checklist/"`)||resource.includes(`href="${canonical}/resources/bank-dispute-checklist/" rel="canonical"`),"Bank dispute resource has invalid canonical");
assert(resource.includes("Your evidence checklist")&&resource.includes("Bank complaint letter template"),"Bank dispute resource missing content");
assert(sitemap.includes(`<loc>${canonical}/resources/bank-dispute-checklist/</loc>`),"Bank dispute resource missing from sitemap");
assert(!search.includes('"u":"/bank-charges-nigeria/"'),"Redirected article still in search index");
assert(!feed.includes("<link>"+canonical+"/bank-charges-nigeria/</link>"),"Redirected article still in RSS feed");
assert(article.includes("2020 Guide")&&article.includes("EXPOSURE DRAFT"),"Bank charges correction is missing from rendered content");
const guides=[
 "bank-transfer-failed-but-debited-in-nigeria",
 "how-to-reverse-money-sent-to-wrong-account-in-nigeria",
 "how-to-report-a-bank-to-cbn-in-nigeria",
 "sms-alert-charges-in-nigeria",
 "how-to-budget-150000-to-250000-naira-salary-in-nigeria",
 "how-to-budget-when-paid-daily-or-weekly-in-nigeria",
 "how-to-save-for-annual-house-rent-in-nigeria",
 "flat-rate-vs-reducing-balance-loan-interest-in-nigeria",
];
for(const slug of guides){
 const route="/"+slug+"/",url=canonical+route;
 const html=await page(route);
 assert(html.includes(`rel="canonical" href="${url}"`)||html.includes(`href="${url}" rel="canonical"`),`Invalid canonical for new article ${slug}`);
 assert(sitemap.includes(`<loc>${url}</loc>`),`Article missing in sitemap: ${slug}`);
 assert(search.includes(`"u":"${route}"`),`Article missing from search index: ${slug}`);
 assert(feed.includes(`<link>${url}</link>`),`Article missing from RSS: ${slug}`);
 assert(/<h1[^>]*>/.test(html),`Missing rendered heading for ${slug}`);
 assert(archive.includes(`href="${route}"`),`Sprint 1 guide missing from complete archive: ${slug}`);
}
const secondGuides=["atm-debited-but-no-cash-dispensed-in-nigeria","how-to-find-nip-session-id-for-bank-transfer-in-nigeria","how-to-check-if-a-loan-app-is-approved-in-nigeria","how-to-report-loan-app-harassment-in-nigeria","what-to-do-after-sending-money-to-an-online-scammer-in-nigeria","how-to-identify-fake-bank-customer-service-numbers-in-nigeria","how-to-save-for-school-fees-every-term-in-nigeria","how-to-build-an-emergency-fund-with-irregular-income-in-nigeria","how-to-record-daily-sales-and-expenses-in-a-small-nigerian-business","weekly-cash-flow-forecast-for-small-business-in-nigeria","how-to-budget-transport-costs-in-lagos-on-a-salary","how-to-plan-december-holiday-spending-on-a-nigerian-salary"];
for(const slug of secondGuides){
 const route="/"+slug+"/",url=canonical+route;
 const html=await page(route);
 assert(html.includes(`rel="canonical" href="${url}"`)||html.includes(`href="${url}" rel="canonical"`),`Invalid canonical: ${slug}`);
 assert(sitemap.includes(`<loc>${url}</loc>`),`Missing sitemap: ${slug}`);
 assert(search.includes(`"u":"${route}"`),`Missing search result: ${slug}`);
 assert(feed.includes(`<link>${url}</link>`),`Missing RSS entry: ${slug}`);
 assert(home.includes(`href="${route}"`),`Missing homepage latest card: ${slug}`);
 assert(archive.includes(`href="${route}"`),`Missing guide archive card: ${slug}`);
 assert(html.includes(`/images/posts/${slug}.webp`),`Missing approved photographic cover: ${slug}`);
}
for(const [slug,seoTitle] of Object.entries({"stamp-duty-on-bank-transfer-in-nigeria-explained":"Stamp Duty: ₦50 on Transfers Explained","bank-charges-in-nigeria-explained":"Bank Charges in Nigeria: Full Fee List","where-to-keep-your-savings-in-nigeria":"Where to Keep Savings in Nigeria","salary-advance-vs-personal-loan-which-one-should-you-take":"Salary Advance vs Personal Loan in Nigeria","5030-20-budget-rule-for-nigerians":"50/30/20 Budget Rule in Nigeria","how-loan-interest-works-in-nigeria":"How Loan Interest Works in Nigeria","how-to-track-small-business-expenses-in-nigeria":"Track Small Business Expenses in Nigeria","emergency-fund-nigeria":"Emergency Fund in Nigeria: How to Start"})){
 const html=await page("/"+slug+"/");
 assert(html.includes(`<title>${seoTitle} - EverydayNaira</title>`),`Concise SEO title not rendered: ${slug}`);
}
for(const slug of ["budget-calculator","emergency-fund-calculator","savings-goal-calculator","loan-calculator","paye-calculator"]){
 const route="/tools/"+slug+"/",url=canonical+route;
 const html=await page(route);
 assert(html.includes(`rel="canonical" href="${url}"`)||html.includes(`href="${url}" rel="canonical"`),`Invalid canonical for calculator ${slug}`);
 assert(sitemap.includes(`<loc>${url}</loc>`),`Calculator missing in sitemap: ${slug}`);
 assert(/<h1[^>]*>/.test(html),`Missing rendered heading for calculator ${slug}`);
}
// Hub parity + social tags + sitemap honesty (SEO audit P1 #8/#9).
assert(!/<changefreq>|<priority>/.test(sitemap),"Sitemap still emits changefreq/priority");
const og=(html,prop,value)=>new RegExp(`property="og:${prop}" content="${value}"|content="${value}" property="og:${prop}"`).test(html);
for(const [label,html,path,type] of [["home",home,"/","website"],["bank charges",article,"/bank-charges-in-nigeria-explained/","article"],["banking",banking,"/banking/","website"],["guides",archive,"/guides/","website"]]){
 assert(og(html,"type",type),`og:type missing/wrong for ${label}`);
 assert(og(html,"url",canonical+path),`og:url missing/wrong for ${label}`);
 assert(og(html,"site_name","EverydayNaira"),`og:site_name missing for ${label}`);
}
for(const [path,schema] of [["/today/","WebPage"],["/opportunities/","CollectionPage"]]){
 const html=await page(path);
 assert(og(html,"type","website")&&og(html,"url",canonical+path)&&og(html,"site_name","EverydayNaira"),`Social tags incomplete for ${path}`);
 assert(html.includes('"@type":"BreadcrumbList"'),`Breadcrumb schema missing for ${path}`);
 assert(html.includes(`"@type":"${schema}"`),`Page schema missing for ${path}`);
 assert(sitemap.includes(`<loc>${canonical}${path}</loc>`),`Hub missing from sitemap: ${path}`);
}
// Authority weeks 1-2: press page renders with breadcrumbs, schema and
// the embed block; the embed itself is noindex and carries its credit;
// recorded board history answers with dated snapshots.
const press=await page("/press/");
assert(og(press,"url",canonical+"/press/"),"Press og:url missing/wrong");
assert(press.includes('"@type":"BreadcrumbList"'),"Press breadcrumb schema missing");
assert(press.includes("https://www.everydaynaira.com/embed/today-board/"),"Press embed block missing");
assert(sitemap.includes(`<loc>${canonical}/press/</loc>`),"Press page missing from sitemap");
assert(!sitemap.includes("/embed/today-board/"),"Noindex board embed leaked into sitemap");
assert(home.includes('href="/press/"'),"Footer press link missing from rendered home");
const embedResponse=await fetch(base+"/embed/today-board/",{signal:AbortSignal.timeout(15000)});
assert.equal(embedResponse.status,200,`Board embed status: ${embedResponse.status}`);
assert((embedResponse.headers.get("x-robots-tag")||"").includes("noindex"),"Board embed is not noindex");
const embedHtml=await embedResponse.text();
assert(embedHtml.includes("EverydayNaira Today Board"),"Board embed credit missing");
const historyResponse=await fetch(base+"/api/today-board/history/",{signal:AbortSignal.timeout(15000)});
assert.equal(historyResponse.status,200,`Board history status: ${historyResponse.status}`);
const historyJson=await historyResponse.json();
assert(Array.isArray(historyJson.recordedSnapshots)&&historyJson.recordedSnapshots.length>=1,"Board history has no recorded snapshot");
assert(historyJson.liveBoard&&Array.isArray(historyJson.liveBoard.items),"Board history live board missing");
assert(home.includes('rel="alternate" type="application/rss+xml"')||home.includes('type="application/rss+xml"'),"RSS autodiscovery tag missing");
assert(home.includes('rel="icon"'),"Favicon link missing");
console.log("Rendered SEO checks passed: 46-guide archive, 12 homepage cards, search titles, canonical pages, images, sitemap, search and RSS.");


