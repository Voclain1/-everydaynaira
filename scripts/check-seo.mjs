#!/usr/bin/env node
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
const root=process.cwd(), read=(p)=>fs.readFileSync(path.join(root,p),"utf8");
const posts=fs.readdirSync(path.join(root,"content/posts")).filter(f=>f.endsWith(".md")).map(f=>({file:f,...matter(read("content/posts/"+f))}));
const pages=fs.readdirSync(path.join(root,"content/pages")).filter(f=>f.endsWith(".md")).map(f=>({file:f,...matter(read("content/pages/"+f))}));
const hubs=[...read("lib/topics.ts").matchAll(/hub: "(\/[^"]+\/)",/g)].map(x=>x[1]);
const normal=(v)=>{const p=new URL(v,"https://www.everydaynaira.com").pathname;return p==="/" ? p : p.replace(/\/+$/,"")+"/"};
const sources=JSON.parse(read("content/sources.json")),links=JSON.parse(read("lib/legacy-link-fixes.json"));
const routes=new Set(["/","/authors/","/start-here/","/guides/","/tools/","/tools/budget-calculator/","/tools/emergency-fund-calculator/","/tools/savings-goal-calculator/","/tools/loan-calculator/","/tools/paye-calculator/","/resources/bank-dispute-checklist/","/contact/","/press/","/today/","/opportunities/","/compare/","/help/","/community/",...hubs,...[...posts,...pages].map(x=>"/"+x.data.slug+"/")]);
const redirected=new Set(["/bank-charges-nigeria/",...Object.keys(links).map(normal)]);
assert.equal(new Set([...posts,...pages].map(p=>p.data.slug)).size,posts.length+pages.length,"Duplicate slugs");
assert(!posts.some(p=>p.file==="bank-charges-nigeria.md"),"Archived banking duplicate is still live");
const sprintGuides=[
 "bank-transfer-failed-but-debited-in-nigeria",
 "how-to-reverse-money-sent-to-wrong-account-in-nigeria",
 "how-to-report-a-bank-to-cbn-in-nigeria",
 "sms-alert-charges-in-nigeria",
 "how-to-budget-150000-to-250000-naira-salary-in-nigeria",
 "how-to-budget-when-paid-daily-or-weekly-in-nigeria",
 "how-to-save-for-annual-house-rent-in-nigeria",
 "flat-rate-vs-reducing-balance-loan-interest-in-nigeria",
];
for(const slug of sprintGuides){
 const post=posts.find(p=>p.data.slug===slug);
 assert(post,`Sprint 1 guide missing: ${slug}`);
 const words=post.content.trim().split(/\s+/).length;
 assert(words>=900,`Sprint 1 guide too short (${words} words): ${slug}`);
 assert((post.data.sources??[]).length>=2,`Sprint 1 guide lacks references: ${slug}`);
 assert((post.content.match(/\]\(\/[^)\s]+\)/g)??[]).length>=3,`Sprint 1 guide lacks internal pathways: ${slug}`);
 assert(!post.data.reviewed,`Do not label a new article independently fact-checked before editorial sign-off: ${slug}`);
 assert(post.data.image===`/images/posts/${slug}.webp`,`Sprint 1 article needs a selected real-life editorial photo: ${slug}`);
 assert(post.data.imageAlt?.trim(),`Missing descriptive image alt text: ${slug}`);
 assert(fs.existsSync(path.join(root,"public",post.data.image.replace(/^\//,""))),`Missing photographic WebP: ${slug}`);

}

const sprint2Guides=["atm-debited-but-no-cash-dispensed-in-nigeria","how-to-find-nip-session-id-for-bank-transfer-in-nigeria","how-to-check-if-a-loan-app-is-approved-in-nigeria","how-to-report-loan-app-harassment-in-nigeria","what-to-do-after-sending-money-to-an-online-scammer-in-nigeria","how-to-identify-fake-bank-customer-service-numbers-in-nigeria","how-to-save-for-school-fees-every-term-in-nigeria","how-to-build-an-emergency-fund-with-irregular-income-in-nigeria","how-to-record-daily-sales-and-expenses-in-a-small-nigerian-business","weekly-cash-flow-forecast-for-small-business-in-nigeria","how-to-budget-transport-costs-in-lagos-on-a-salary","how-to-plan-december-holiday-spending-on-a-nigerian-salary"];
for(const slug of sprint2Guides){
 const post=posts.find(p=>p.data.slug===slug);
 assert(post,`Sprint 2 guide missing: ${slug}`);
 const words=post.content.trim().split(/\s+/).length;
 assert(words>=750,`Sprint 2 guide too short (${words} words): ${slug}`);
 assert((post.data.sources??[]).length>=2,`Sprint 2 guide missing source references: ${slug}`);
 assert((post.content.match(/\]\(\/[^)\s]+\)/g)??[]).length>=3,`Sprint 2 guide lacks contextual internal links: ${slug}`);
 assert(!post.data.reviewed,`Sprint 2 guide not independently fact-checked: ${slug}`);
 assert(post.data.image===`/images/posts/${slug}.webp`,`Publisher-approved real-life featured photo required before release: ${slug}`);
 assert(post.data.imageAlt?.trim(),`Image alt text is missing: ${slug}`);
 assert(fs.existsSync(path.join(root,"public",post.data.image.replace(/^\//,""))),`Publisher-approved WebP photo missing: ${slug}`);
}
// 30 Dec 2026 SEO lane B: two new guides (109 articles on main before this change, 111 with them).
assert(posts.length>=111,`Article count dropped below the 30 Dec 2026 floor of 111 (found ${posts.length})`);
const dec30Guides=["nin-validation-nigeria-real-nimc-portal","lagos-rent-fees-agency-agreement-legal"];
for(const slug of dec30Guides){
  const post=posts.find(p=>p.data.slug===slug);
  assert(post,`30 Dec guide missing: ${slug}`);
  const words=post.content.trim().split(/\s+/).length;
  assert(words>=1200,`30 Dec guide too short (${words} words): ${slug}`);
  assert((post.data.sources??[]).length>=2,`30 Dec guide lacks dated sources: ${slug}`);
  assert((post.content.match(/\]\(\/[^)\s]+\)/g)??[]).length>=3,`30 Dec guide lacks internal pathways: ${slug}`);
  assert(/## FAQ/.test(post.content),`30 Dec guide lacks FAQ: ${slug}`);
  assert(post.data.image===`/images/posts/${slug}.svg`,`30 Dec guide needs its selected typography featured image: ${slug}`);
  assert(post.data.imageAlt?.trim(),`Missing descriptive image alt text: ${slug}`);
  assert(fs.existsSync(path.join(root,"public",post.data.image.replace(/^\//,""))),`Missing featured SVG: ${slug}`);
}
const conciseTitles={"stamp-duty-on-bank-transfer-in-nigeria-explained":"Stamp Duty: ₦50 on Transfers Explained","bank-charges-in-nigeria-explained":"Bank Charges in Nigeria: Full Fee List","where-to-keep-your-savings-in-nigeria":"Where to Keep Savings in Nigeria","salary-advance-vs-personal-loan-which-one-should-you-take":"Salary Advance vs Personal Loan in Nigeria","5030-20-budget-rule-for-nigerians":"50/30/20 Budget Rule in Nigeria","how-loan-interest-works-in-nigeria":"How Loan Interest Works in Nigeria","how-to-track-small-business-expenses-in-nigeria":"Track Small Business Expenses in Nigeria","emergency-fund-nigeria":"Emergency Fund in Nigeria: How to Start"};
for(const [slug,expected] of Object.entries(conciseTitles)){
 const post=posts.find(p=>p.data.slug===slug);
 assert(post?.data.seoTitle===expected,`Search title override missing or unexpected: ${slug}`);
 assert((post.data.seoTitle+" - EverydayNaira").length<=60,`Search title exceeds 60 characters: ${slug}`);
}
// Title/meta discipline (SEO audit P1 #7): the top-30 priority guides first,
// then the same limits for every guide so snippets cannot drift back.
// Effective search title is seoTitle when present, else the headline.
const top30=["opay-vs-palmpay-which-is-better","gtbank-vs-opay-which-is-better","opay-vs-gtbank-which-is-better","moniepoint-vs-opay-which-is-better","palmpay-vs-opay-which-is-better","moniepoint-vs-palmpay-which-is-better","talaka-savings-app-review","bank-charges-in-nigeria-explained","stamp-duty-on-bank-transfer-in-nigeria-explained","what-happens-when-a-bank-puts-a-pnd-restriction-on-your-account-in-nigeria","treasury-bills-in-nigeria-explained","how-to-report-a-bank-to-cbn-in-nigeria","how-to-save-for-school-fees-every-term-in-nigeria","bank-transfer-failed-but-debited-in-nigeria","fake-credit-alert-in-nigeria","what-to-do-if-your-bvn-or-nin-has-been-compromised-in-nigeria","dollar-rate-nigeria-official-vs-parallel","dangote-petrol-price-cut-nigeria","cooking-gas-price-nigeria","nigeria-inflation-november-2026","nigeria-tax-changes-january-2027-explained","paye-in-nigeria-2027-how-much-tax-from-your-salary","why-50-30-20-does-not-work-on-a-naira-salary","christmas-travel-fares-nigeria-2026","vpass-registration-nigeria-domestic-flights","nelfund-student-loan-deadline-how-to-apply","tef-grant-2027-how-to-apply-nigeria","yeidep-grant-nigeria","sms-alert-charges-in-nigeria","how-to-reverse-money-sent-to-wrong-account-in-nigeria"];
assert.equal(top30.length,30,"Top-30 snippet list must stay at 30 guides");
for(const slug of top30)assert(posts.some(p=>p.data.slug===slug),`Top-30 guide missing: ${slug}`);
for(const {file,data} of posts){
 const searchTitle=data.seoTitle||data.title;
 assert(searchTitle.length<=65,`Search title over 65 chars (${searchTitle.length}): ${file}`);
 assert(data.description.length>=110&&data.description.length<=165,`Meta description outside 110-165 chars (${data.description.length}): ${file}`);
}
// Hub routes must stay linkable from guide bodies (audit P1 #7/#10).
for(const hub of ["/today/","/opportunities/","/help/","/compare/","/community/","/guides/","/tools/"])assert(routes.has(hub),`Hub route missing from internal-link allowlist: ${hub}`);
// One social helper carries og:type/url/site_name; favicon + RSS stay in layout.
const siteTs=read("lib/site.ts"),layoutTsx=read("app/layout.tsx");
for(const needle of ["siteName: SITE.name","url: absUrl(options.path)",'type: "website" as const','type: "article" as const'])assert(siteTs.includes(needle),`ogFor helper missing: ${needle}`);
for(const needle of ['icons: { icon: [{ url: "/icon.svg"','rel="alternate" type="application/rss+xml"','href="/feed.xml"'])assert(layoutTsx.includes(needle),`Layout missing favicon/RSS autodiscovery: ${needle}`);
for(const hubPage of ["app/today/page.tsx","app/opportunities/page.tsx"]){
 const src=read(hubPage);
 assert(src.includes("<Breadcrumbs"),`Hub page missing breadcrumb schema: ${hubPage}`);
 assert(src.includes("ogFor("),`Hub page missing social helper: ${hubPage}`);
}
assert(read("app/today/page.tsx").includes('"@type": "WebPage"'),"Today page schema missing");
// Authority weeks 1-2 (30 Dec 2026): press/citation page, board embed,
// author sameAs, organisation logo, recorded board history.
const pressTsx=read("app/press/page.tsx");
for(const needle of ["<Breadcrumbs",'ogFor("press"','canonical: "/press/"',"https://www.everydaynaira.com/embed/today-board/","EverydayNaira Today Board</a>"])assert(pressTsx.includes(needle),`Press page missing: ${needle}`);
assert(read("components/Footer.tsx").includes('href: "/press/"'),"Footer press link missing");
assert(read("app/sitemap.ts").includes('absUrl("/press/")'),"Press page missing from sitemap");
assert(!read("app/sitemap.ts").includes('absUrl("/embed/'),"Noindex board embed must stay out of the sitemap");
const embedTs=read("app/embed/today-board/route.ts");
for(const needle of ['"X-Robots-Tag": "noindex, nofollow"',"EverydayNaira Today Board"])assert(embedTs.includes(needle),`Board embed missing: ${needle}`);
const nextConfigTs=read("next.config.ts");
assert(nextConfigTs.includes('source: "/embed/today-board/"')&&nextConfigTs.includes("frame-ancestors *"),"Board embed framing rule missing");
for(const url of ["https://github.com/Voclain1","https://www.facebook.com/everydaynaira","https://www.linkedin.com/in/benedictbelolisah"])assert(siteTs.includes(url),`Author sameAs missing: ${url}`);
assert(layoutTsx.includes('absUrl("/icon-512.png")'),"Organisation raster logo missing from layout schema");
assert(read("app/authors/page.tsx").includes("sameAs: a.sameAs"),"Authors page Person sameAs missing");
const boardHistory=JSON.parse(read("data/board-history.json"));
assert(Array.isArray(boardHistory.snapshots)&&boardHistory.snapshots.length>=1,"Board history has no recorded snapshot");
for(const snap of boardHistory.snapshots){
  assert(/^\d{4}-\d{2}-\d{2}$/.test(snap.date)&&/^\d{4}-\d{2}-\d{2}$/.test(snap.recordedAt),`Board history snapshot dates malformed: ${snap.date}`);
  assert(snap.recordedAt>=snap.date,`Board history snapshot recorded before its day: ${snap.date}`);
  assert(Array.isArray(snap.items)&&snap.items.length>=1,`Board history snapshot has no figures: ${snap.date}`);
  for(const item of snap.items)assert(item.value&&item.asOf&&item.sourceName,`Board history figure lacks value/date/source: ${snap.date} ${item.id}`);
}
assert(fs.existsSync(path.join(root,"docs/TODAY-BOARD-HISTORY.md")),"Board history recording rules missing");
assert(read("app/opportunities/page.tsx").includes('"@type": "CollectionPage"'),"Opportunities page schema missing");
// Sitemap honesty: no ignored hints, real dates only.
const sitemapTs=read("app/sitemap.ts");
assert(!/changeFrequency\s*:|priority\s*:/.test(sitemapTs),"Sitemap must not emit changefreq/priority");
for(const needle of ["TODAY_BOARD_CHECKED","opportunitiesChecked","p.updated"])assert(sitemapTs.includes(needle),`Sitemap lastmod source missing: ${needle}`);
// Related guides are scored by tags/keywords, not newest-in-category.
const contentTs=read("lib/content.ts");
assert(contentTs.includes("relatedScore"),"Related-posts scoring missing");
assert(!contentTs.includes("[...same, ...other]"),"Related posts regressed to newest-in-category");
assert(read("lib/site.ts").includes('url: "https://www.everydaynaira.com"'),"Incorrect canonical host");
assert(read("app/sitemap.ts").includes("images: p.image ? [absUrl(p.image)] : undefined"),"Article image sitemap incorrect");
assert(read("app/robots.ts").includes('absUrl("/sitemap.xml")'),"robots sitemap incorrect");
for(const [from,to] of Object.entries(links)){const dest=normal(to);assert(routes.has(dest),`Invalid redirect target ${from} -> ${to}`);assert(!redirected.has(dest),`Redirect chain ${from} -> ${to}`)}
const deskCounts={};
for(const {file,data} of posts){
  assert(["benedict","editorial-desk","research-desk"].includes(data.author),`Post author must be Benedict or a desk byline: ${file}`);
  assert(data.reviewedBy==="benedict",`Post must name the editor-in-chief as reviewer: ${file}`);
  deskCounts[data.author]=(deskCounts[data.author]??0)+1;
}
assert(deskCounts["editorial-desk"]>0&&deskCounts["research-desk"]>0,"Both desks must carry guides");
assert(deskCounts.benedict>=10&&deskCounts.benedict<=15,"Flagship guides bylined to Benedict must number 10-15");
for(const {file,data,content} of [...posts,...pages]){
  assert(data.slug && data.title && data.description,`Incomplete metadata in ${file}`);
  if(data.updated)assert(!Number.isNaN(Date.parse(data.updated)),`Invalid updated date in ${file}`);
  if(data.date)assert(!Number.isNaN(Date.parse(data.date)),`Invalid publish date in ${file}`);
  if(data.updated&&data.date)assert(Date.parse(data.updated)>=Date.parse(data.date),`Updated before publication: ${file}`);
  for(const id of data.sources??[])if(typeof id==="string")assert(sources[id]?.url,`Missing source ${id}: ${file}`);
  if(data.image){assert(data.imageAlt?.trim(),`Missing alt: ${file}`);assert(fs.existsSync(path.join(root,"public",data.image.replace(/^\//,""))),`Missing image: ${file}`)}
  for(const m of content.matchAll(/(!?)\[([^\]]*)\]\((\/[^)\s]+)\)/g)){
    const raw=m[3].split(/[?#]/)[0];if(!raw)continue;
    if(m[1]==="!"){
      assert(m[2].trim().length>=8,`Missing in-article image alt text in ${file}: ${raw}`);
      assert(fs.existsSync(path.join(root,"public",raw.replace(/^\//,""))),`Missing in-article image in ${file}: ${raw}`);
      continue;
    }
    const dest=normal(raw);
    assert(routes.has(dest),`Broken internal link in ${file}: ${raw}`);
    assert(!redirected.has(dest),`Redirecting internal link in ${file}: ${raw}`);
  }
  if(["bank-charges-in-nigeria-explained.md","stamp-duty-on-bank-transfer-in-nigeria-explained.md"].includes(file)){
    assert(!/Under the CBN's revised 2026 Guide|free up to ₦5,000/i.test(content),`Draft charge falsely asserted: ${file}`);
    assert(/exposure draft/i.test(content),`Missing draft-status caveat: ${file}`);
  }
}
console.log(`SEO regression checks passed: ${posts.length} public articles (${deskCounts["editorial-desk"]} Editorial Desk, ${deskCounts["research-desk"]} Research Desk), ${pages.length} doc pages, ${hubs.length} hubs, ${Object.keys(links).length} aliases.`);

