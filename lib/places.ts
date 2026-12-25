export type PlaceLink = { href: string; label: string; note: string };
export type PlaceSection = { heading: string; body: string; points: string[] };
export type PlacePage = {
  slug: string;
  kind: "state" | "life";
  name: string;
  title: string;
  description: string;
  intro: string;
  checked: string;
  now: string[];
  sections: PlaceSection[];
  checklist: string[];
  watch: string[];
  faqs: { q: string; a: string }[];
  links: PlaceLink[];
};

export const CHECKED = "26 December 2026";

const common: PlaceLink[] = [
  { href: "/today/", label: "Prices and rates today", note: "Dollar, gas, train fare and other figures, with dates." },
  { href: "/opportunities/", label: "Grants and programmes", note: "What is open, what is not open yet, and closing dates." },
  { href: "/help/", label: "Money problem? Start here", note: "Failed transfer, fake alert, unknown charge and more." },
  { href: "/community/", label: "Ask and share prices", note: "Ask a question or tell us what things cost near you." },
];

export const STATES: PlacePage[] = [
  {
    slug: "lagos", kind: "state", name: "Lagos",
    title: "Money in Lagos: Rent, Transport, Food and Help",
    description: "A clear Lagos money page: rent and agent fees, transport cost, food prices, school fees, grants, calculators and help with bank problems. Checked 26 December 2026.",
    intro: "Lagos can pay well, but rent, transport and food can also take the money fast. This page helps you plan the big costs, check a price before you pay, and find the right guide when something goes wrong.",
    checked: CHECKED,
    now: [
      "A Lagos tenancy bill was still waiting for final approval when we last checked on 25 December 2026. Do not let anybody use a new law to rush you. Ask for the full cost in writing before you pay.",
      "Cash was tight in parts of Lagos before Christmas, and some cash agents charged more. Check the charge before you withdraw, and keep the receipt.",
      "The federal train fare cut runs to 18 January 2027 on the routes covered. Check your route before you plan around it.",
    ],
    sections: [
      { heading: "Rent: count the full cost, not only the rent", body: "A room or flat that looks cheap can cost much more after agent fee, agreement, caution money, service charge and repairs. A cheaper home far from work can also cost more every month in transport.", points: ["Ask for every charge in writing, with who receives each payment.", "Visit in the day and, if you can, after rain. Check water, light, road and flooding.", "Work out rent plus transport for one year before you choose.", "Never pay to a personal account because somebody says another tenant is coming."] },
      { heading: "Transport: small daily fares add up", body: "In Lagos, the trip to work can cost as much as food. Count return fare, first and last mile, and days you must use a costlier ride because of rain or late work.", points: ["Write down one normal week of fares, not your best week.", "Compare living nearer work with a cheaper home farther away.", "Keep small cash and a charged phone for days transfers fail.", "Use the transport cost tool on our calculators page before you accept a job or home."] },
      { heading: "Food and school fees", body: "Prices change by market and by week. A price you saw online may not be the price near you. School fees also come with books, uniform, transport and extra charges.", points: ["Compare the same size and quality in two markets.", "Ask the school for the full term cost in writing.", "Save a little every week for fees instead of waiting for resumption week.", "Share a price you saw, with the market name, so other readers can plan."] },
    ],
    checklist: ["Work out rent + transport for 12 months.", "Check today's prices before a big buy.", "Keep receipts for rent, fees and cash withdrawals.", "Save for the next rent from the first month.", "Check grants before you borrow."],
    watch: ["Fake house agents who will not show the home.", "Fake credit alerts for rent, goods or school fees.", "Loan apps that ask for your contacts and threaten you.", "Anybody who asks for your PIN, password or one-time code."],
    faqs: [
      { q: "How do I know if a Lagos home is truly cheaper?", a: "Add rent, all fees, service charge, repairs and one year of transport to work or school. The lowest rent is not always the lowest full cost." },
      { q: "What should I check before paying an agent?", a: "See the home, meet the person who can give you the keys, get every charge in writing, and pay in a way that leaves a record. Do not rush because of pressure." },
      { q: "Where can I check help that is open now?", a: "Use our grants and programmes page. It shows what is open, what is not open yet, and closing dates." },
    ],
    links: [
      { href: "/how-to-save-for-annual-house-rent-in-nigeria/", label: "How to save for yearly rent", note: "A simple weekly plan." },
      { href: "/rent-relief-new-tax-law-how-to-claim/", label: "Rent relief under the new tax law", note: "Who can claim and what to keep." },
      { href: "/pos-cash-charges-christmas-nigeria/", label: "Cash agent charges", note: "What to check before you withdraw." },
      { href: "/tools/", label: "Rent and transport calculators", note: "Work out the full cost." },
      ...common,
    ],
  },
  {
    slug: "abuja", kind: "state", name: "Abuja (FCT)",
    title: "Money in Abuja: Rent, Transport, Food and Help",
    description: "A clear Abuja money page: rent and service charge, satellite-town transport, food, school fees, grants, calculators and bank help. Checked 26 December 2026.",
    intro: "Abuja is the Federal Capital Territory, not a state, but the money questions are the same: rent, service charge, long trips from satellite towns, food and school fees. This page helps you count the full cost before you commit.",
    checked: CHECKED,
    now: [
      "Cash was tight in Abuja before Christmas, and some cash agents charged more. Check the charge first and keep the receipt.",
      "New tax rules start on 1 January 2027. If you earn a salary or run a business, check what changes for you before January pay.",
      "The federal train fare cut runs to 18 January 2027 on covered routes. Check your route and time before you travel.",
    ],
    sections: [
      { heading: "Rent and service charge", body: "In Abuja, service charge, water, waste, security and power can change the real price of a home. Ask what each charge covers and how often it can rise.", points: ["Get rent, service charge and every other fee in writing.", "Ask who repairs water, power and common areas.", "Check the road, water and light at different times.", "Count transport from places like satellite towns before choosing cheaper rent."] },
      { heading: "Transport and distance", body: "A home far from work may save rent and take it back in fare and time. Count return fare for a full month, plus late or rainy days.", points: ["Price one normal week, not one quiet day.", "Add school runs and market trips.", "Keep a small transport reserve for fare rises.", "Compare two homes with our calculators before you pay."] },
      { heading: "Work, business and tax", body: "Many Abuja readers earn from salary, contracts or small business. Keep records from the start of the year so tax, rent relief and loan questions are easier.", points: ["Keep pay slips, rent receipts and business records together.", "Check your take-home pay with the PAYE calculator.", "Do not pay a grant agent. Check the official place to apply.", "Separate business money from home money, even if the business is small."] },
    ],
    checklist: ["Add service charge to rent before you compare homes.", "Count one month of transport in full.", "Check January tax changes for your pay or business.", "Keep rent and fee receipts in one place.", "Check grants and closing dates before borrowing."],
    watch: ["Homes advertised far below the normal price for the area.", "Agents who ask for payment before viewing.", "Fake job and grant messages that ask for a fee.", "Anybody who asks for your PIN, password or one-time code."],
    faqs: [
      { q: "Is Abuja treated as a state on this page?", a: "Abuja is in the Federal Capital Territory. We include it with state pages because readers search for money help by place." },
      { q: "Why is service charge so important?", a: "It can be a large part of your yearly home cost. Ask what it covers, when it is paid, and how it can change." },
      { q: "How do I compare a satellite town with the city centre?", a: "Add rent, service charge and one year of transport for work, school and market. Also count time, because long trips affect rest and family life." },
    ],
    links: [
      { href: "/tools/paye-calculator/", label: "PAYE calculator", note: "See take-home pay and rent relief." },
      { href: "/rent-relief-new-tax-law-how-to-claim/", label: "Rent relief", note: "What to keep and how to claim." },
      { href: "/how-to-save-for-annual-house-rent-in-nigeria/", label: "Save for yearly rent", note: "Start from month one." },
      { href: "/compare/", label: "Compare charges and prices", note: "Put choices side by side." },
      ...common,
    ],
  },
  {
    slug: "rivers", kind: "state", name: "Rivers",
    title: "Money in Rivers: Port Harcourt Rent, Food and Help",
    description: "A clear Rivers money page for Port Harcourt and beyond: rent, transport, food prices, school fees, grants, calculators and bank help. Checked 26 December 2026.",
    intro: "For many Rivers readers, the big costs are rent in and around Port Harcourt, transport, food and school fees. This page helps you check prices, plan ahead and avoid costly mistakes.",
    checked: CHECKED,
    now: [
      "One market check on 25 December 2026 at Rumuodumaya Market put a bag of Mango rice at ₦92,000 and garri at ₦65,000 to ₦70,000. That is one market on one day, not a Rivers price for every place. Compare before you buy in bulk.",
      "Christmas travel and food costs were high across Nigeria. January fees and rent need a plan now, not after the money is spent.",
      "Grants for women in business have been announced, but there was no place to apply when we last checked. Do not pay anybody who claims they can register you.",
    ],
    sections: [
      { heading: "Food: compare size, quality and market", body: "A lower price may mean a smaller bag, poorer quality or old stock. For bulk buying, check the full bag, transport home and storage.", points: ["Compare the same brand, size and quality.", "Ask the price with and without transport home.", "Store rice and garri dry and off the floor.", "Share the market and date when you report a price."] },
      { heading: "Rent and transport", body: "A cheaper home can cost more if every trip is long or the road floods. Check water, power, road and safety before you pay.", points: ["Get every fee in writing.", "Visit after rain if you can.", "Count one year of transport to work and school.", "Keep rent receipts for tax and future checks."] },
      { heading: "Business and grants", body: "Traders and small business owners should keep daily records and check grants on the official page. A real grant should not need a private agent fee.", points: ["Write down sales, stock cost and transport every day.", "Confirm transfers in your bank app, not from a screenshot.", "Check closing dates on our grants page.", "Keep business and home money apart."] },
    ],
    checklist: ["Compare food prices in two markets before bulk buying.", "Count rent plus transport for 12 months.", "Plan January school fees now.", "Keep receipts and transfer records.", "Check grants before you borrow or pay an agent."],
    watch: ["Fake bulk-food sellers who ask for full payment first.", "Fake credit alerts.", "Grant agents who promise registration for a fee.", "Anybody who asks for your PIN, password or one-time code."],
    faqs: [
      { q: "Is the Rumuodumaya rice price the Rivers price?", a: "No. It was one market check on 25 December 2026. Prices differ by market, brand, bag size and day. Compare before you buy." },
      { q: "How can I plan for school fees in January?", a: "Ask for the full term cost, add transport and books, then save weekly. If you are short, speak to the school early instead of taking a costly loan in a rush." },
      { q: "Where do I check grants?", a: "Use our grants and programmes page for what is open, what is not open yet, and where to apply." },
    ],
    links: [
      { href: "/christmas-food-prices-nigeria-2026/", label: "Food prices", note: "What families are paying, with dates." },
      { href: "/fg-women-business-grant-nigeria/", label: "Women business grant", note: "What is known and what is not open yet." },
      { href: "/tools/", label: "Calculators", note: "Rent, transport, savings and more." },
      { href: "/community/", label: "Share a Rivers price", note: "Tell readers the market and date." },
      ...common,
    ],
  },
  {
    slug: "kano", kind: "state", name: "Kano",
    title: "Money in Kano: Rent, Food, Trade and Help",
    description: "A clear Kano money page: rent, food and market prices, transport, school fees, trade records, grants, calculators and bank help. Checked 26 December 2026.",
    intro: "Kano is a major trading city, and many families feel price changes first in food, transport and shop stock. This page helps you check costs, keep clear records and find help before a small problem grows.",
    checked: CHECKED,
    now: [
      "Cash was tight in Kano before Christmas, and some cash agents charged more. Ask the charge before you withdraw and keep the receipt.",
      "Food and transport prices can change quickly. Check the same size and quality in more than one market before bulk buying.",
      "The women business grant had no place to apply when we last checked. Do not pay a person who promises to register you.",
    ],
    sections: [
      { heading: "Trade and stock", body: "Profit is not only the selling price. Transport, market fees, spoilage, credit sales and cash charges all count.", points: ["Record stock cost, transport and sales every day.", "Confirm payment in your bank app, not from a screenshot.", "Price credit sales with care; late payment can wipe out profit.", "Keep business money apart from home money."] },
      { heading: "Food and home costs", body: "Bulk buying can save money only when size, quality and storage are right. A cheap bag that spoils is not cheap.", points: ["Compare the same brand and bag size.", "Add transport home to the price.", "Store food dry, covered and off the floor.", "Share market prices with the date so others can plan."] },
      { heading: "Rent, school fees and transport", body: "Count the full year, not one month. Rent, fees, books, uniform and daily transport often arrive together.", points: ["Get rent and school charges in writing.", "Save weekly for fees and rent.", "Count return transport for work and school.", "Speak to the school early if payment will be late."] },
    ],
    checklist: ["Record trade money daily.", "Compare bulk food prices before paying.", "Check cash agent charges first.", "Save weekly for rent and fees.", "Check grants and closing dates."],
    watch: ["Fake alerts for goods.", "Bulk sellers who demand full payment with no proof.", "Grant agents who ask for a fee.", "Anybody who asks for your PIN, password or one-time code."],
    faqs: [
      { q: "How do I know my true profit?", a: "Take sales, then remove stock cost, transport, market fees, spoilage, charges and unpaid credit. What remains is closer to true profit." },
      { q: "Should I buy food in bulk?", a: "Only if the size and quality are right, you can store it well, and the full cost with transport is truly lower." },
      { q: "Where can I report a Kano price?", a: "Use our community page. Add the item, size, price, market and date. We check posts before they show." },
    ],
    links: [
      { href: "/pos-cash-charges-christmas-nigeria/", label: "Cash agent charges", note: "Check before you withdraw." },
      { href: "/christmas-food-prices-nigeria-2026/", label: "Food prices", note: "Dated checks and planning help." },
      { href: "/fg-women-business-grant-nigeria/", label: "Women business grant", note: "What is known so far." },
      { href: "/tools/", label: "Calculators", note: "Budget, savings, rent and transport." },
      ...common,
    ],
  },
];

export const LIFE: PlacePage[] = [
  {
    slug: "student", kind: "life", name: "Student",
    title: "Money Help for Students in Nigeria",
    description: "Student money help: NELFUND deadline, JAMB fees, school costs, food, transport, data, grants and avoiding scams. Checked 26 December 2026.",
    intro: "Student money has to cover fees, food, transport, data, books and rent. This page puts the deadlines, costs and safe choices in one place, in plain words.",
    checked: CHECKED,
    now: [
      "NELFUND student loan applications close on 31 January 2027. Check the official page and do not pay an agent.",
      "JAMB ePIN sales and registration for 2027 run into January 2027. Check the exact closing date before you pay anybody.",
      "A claim about extra NELFUND upkeep money was not confirmed when we last checked. Do not spend money that has not reached your account.",
    ],
    sections: [
      { heading: "Fees and deadlines", body: "Write every deadline in one place: school fees, course registration, JAMB, NELFUND and rent. Late payment can cost more than the fee itself.", points: ["Ask for the full cost, including extra charges.", "Keep payment receipts and screenshots with dates.", "Apply early; do not wait for the last day.", "Check grants and loans on official pages only."] },
      { heading: "Food, transport and data", body: "Small daily spending decides whether student money lasts. Plan the week before it starts.", points: ["Set a weekly food and transport limit.", "Compare data cost per gigabyte, not only bundle price.", "Cook simple meals when it truly saves money.", "Keep a small reserve for printing, health and urgent transport."] },
      { heading: "Work and side income", body: "Extra income helps only when it does not destroy your studies or put your account at risk.", points: ["Avoid jobs that ask you to pay first.", "Never lend your bank account for another person's transfers.", "Keep study time protected during tests and exams.", "Check any grant or job message for scam signs."] },
    ],
    checklist: ["List fees and deadlines.", "Check NELFUND before 31 January 2027.", "Set weekly food, transport and data limits.", "Keep receipts.", "Check grants before borrowing."],
    watch: ["Agents who promise admission, JAMB help or NELFUND approval for a fee.", "Fake scholarship messages.", "Loan apps that threaten you or your contacts.", "Anybody who asks for your PIN, password or one-time code."],
    faqs: [
      { q: "When does NELFUND close?", a: "The closing date we last checked is 31 January 2027. Always confirm on the official NELFUND page before you apply." },
      { q: "Should I pay someone to apply for me?", a: "No. Use the official place to apply. Paying an agent does not make approval sure and can expose your details." },
      { q: "How do I make student money last?", a: "Plan fees first, then set weekly limits for food, transport and data. Keep a small reserve and review spending every Sunday." },
    ],
    links: [
      { href: "/nelfund-student-loan-deadline-how-to-apply/", label: "NELFUND guide", note: "Deadline and how to apply." },
      { href: "/jamb-2027-registration-fees-mock-deadline/", label: "JAMB 2027 guide", note: "Fees, dates and mock." },
      { href: "/compare/", label: "Compare data cost", note: "See cost per gigabyte." },
      { href: "/states/lagos/", label: "Student costs in Lagos", note: "Rent and transport planning." },
      ...common,
    ],
  },
  {
    slug: "nysc", kind: "life", name: "NYSC",
    title: "Money Help for NYSC Corps Members",
    description: "NYSC money help: allowance planning, rent, transport, PPA costs, saving for life after service, grants and scams to avoid. Checked 26 December 2026.",
    intro: "Service year money can disappear on rent, transport, food and family needs. This page helps you plan from camp to passing out, and save something for life after NYSC.",
    checked: CHECKED,
    now: [
      "Check your allowance and any state or PPA payment from official or employer sources. Do not plan around rumours or screenshots.",
      "New tax rules start on 1 January 2027. If you earn extra income, keep records from January.",
      "Grants and programmes change often. Check closing dates before you apply, and never pay an agent.",
    ],
    sections: [
      { heading: "Rent and transport at your PPA", body: "Before you rent, count distance to your PPA, water, light, safety and full fees. A cheap room with costly daily transport may not save money.", points: ["Visit the home and area before paying.", "Get every charge in writing.", "Count one month of transport in full.", "Keep rent receipts."] },
      { heading: "Monthly plan", body: "Give every allowance a job before it arrives: rent saving, food, transport, data, family support and savings.", points: ["Save on the day money arrives, not at month end.", "Set a weekly food and transport limit.", "Keep a small health and urgent-travel reserve.", "Review spending after clearance each month."] },
      { heading: "Life after service", body: "The best gift from service year is a small savings cushion and clear records for jobs, grants or business.", points: ["Build an emergency fund, even if it starts small.", "Keep certificates, pay records and rent receipts together.", "Learn a skill with a clear buyer, not only a certificate.", "Check grants and jobs on official pages."] },
    ],
    checklist: ["Count rent plus transport before moving.", "Save on allowance day.", "Keep receipts and records.", "Build a small emergency fund.", "Check grants before borrowing."],
    watch: ["People who promise relocation or PPA posting for a fee.", "Fake job offers that ask for payment.", "Loan apps that threaten contacts.", "Anybody who asks for your PIN, password or one-time code."],
    faqs: [
      { q: "How much should I save during NYSC?", a: "Save what you can every month, even if it is small. The habit and the cushion matter. Increase it when extra income comes." },
      { q: "Should I pay for relocation help?", a: "Be very careful. Use official NYSC channels and do not pay a person who promises a sure result." },
      { q: "How do I choose where to live?", a: "Add rent, fees and one year of transport. Check safety, water, light and distance to your PPA." },
    ],
    links: [
      { href: "/tools/budget-calculator/", label: "Budget calculator", note: "Plan allowance money." },
      { href: "/tools/emergency-fund-calculator/", label: "Emergency fund calculator", note: "Set a savings target." },
      { href: "/states/abuja/", label: "Money in Abuja", note: "Rent and transport planning." },
      { href: "/states/kano/", label: "Money in Kano", note: "Food, rent and trade costs." },
      ...common,
    ],
  },
  {
    slug: "trader", kind: "life", name: "Trader",
    title: "Money Help for Traders and Small Business Owners",
    description: "Trader money help: daily records, POS and transfer safety, stock cost, tax records, grants, calculators and scam checks. Checked 26 December 2026.",
    intro: "A busy shop can still lose money if records are weak, transfers are fake, or stock and transport costs are not counted. This page helps you protect profit every day.",
    checked: CHECKED,
    now: [
      "The women business grant had no place to apply when we last checked. Do not pay anybody who promises registration.",
      "A business grant programme opens on 1 January 2027 through its official channel. Check our grants page for the date and where to apply.",
      "New tax rules start on 1 January 2027. Keep sales and cost records from the first day of January.",
    ],
    sections: [
      { heading: "Know your true profit", body: "Sales are not profit. Remove stock cost, transport, market fees, spoilage, charges and unpaid credit.", points: ["Record sales and costs daily.", "Price each item with transport and spoilage in mind.", "Review slow stock every week.", "Keep business and home money apart."] },
      { heading: "Transfers, POS and cash", body: "Fake alerts and cash charges can take a day's profit. Slow down for big payments.", points: ["Confirm money in your bank app, not from a screenshot.", "Check cash agent charges before withdrawing.", "Keep receipts and transfer records.", "Never share PIN, password or one-time code."] },
      { heading: "Grants, loans and tax", body: "A grant should not need a private agent fee. A loan should be judged by full repayment, not only monthly payment.", points: ["Check grants on official pages.", "Use the loan calculator before borrowing.", "Keep records for tax from January.", "Borrow for stock that will sell, not for show."] },
    ],
    checklist: ["Record money daily.", "Confirm transfers in your app.", "Count true profit weekly.", "Keep tax records.", "Check grants before borrowing."],
    watch: ["Fake credit alerts.", "Grant agents who ask for a fee.", "Suppliers who demand full payment with no proof.", "Loan apps that threaten you or your contacts."],
    faqs: [
      { q: "How do I stop fake alerts?", a: "Check your bank app or balance before releasing goods. A screenshot or SMS alone is not proof." },
      { q: "Should I take a loan for stock?", a: "Only if the stock will sell fast enough and profit covers full repayment, transport and spoilage. Work it out before you sign." },
      { q: "What records should I keep?", a: "Sales, stock cost, transport, market fees, charges, credit sales and receipts. Keep them daily, not from memory." },
    ],
    links: [
      { href: "/fg-women-business-grant-nigeria/", label: "Women business grant", note: "What is known and not open yet." },
      { href: "/tools/loan-calculator/", label: "Loan calculator", note: "See full repayment cost." },
      { href: "/states/kano/", label: "Money in Kano", note: "Trade and market costs." },
      { href: "/states/rivers/", label: "Money in Rivers", note: "Food and business costs." },
      ...common,
    ],
  },
  {
    slug: "parent", kind: "life", name: "Parent",
    title: "Money Help for Parents in Nigeria",
    description: "Parent money help: school fees, food, rent, transport, health reserve, grants, calculators and avoiding scams. Checked 26 December 2026.",
    intro: "Parents carry school fees, food, rent, transport and health costs at the same time. This page helps you plan the term, protect the home budget and find help early.",
    checked: CHECKED,
    now: [
      "January school fees are close. Ask for the full term cost now, including books, uniform, transport and extra charges.",
      "Food prices were high at Christmas. Compare market prices by size and quality before bulk buying.",
      "Check grants and programmes before borrowing. Some are open, some are not open yet, and closing dates matter.",
    ],
    sections: [
      { heading: "School fees without panic", body: "The fee on the bill may not be the full cost. Add transport, food, books, uniform and extra lessons only if they truly help.", points: ["Ask for the full term cost in writing.", "Save weekly from the start of term.", "Speak to the school early if payment will be late.", "Keep every receipt."] },
      { heading: "Food, rent and transport", body: "Home costs work as one plan. A rent choice affects transport; food buying affects weekly cash.", points: ["Compare food by size and quality.", "Count rent plus transport for 12 months.", "Keep a small health reserve.", "Review spending every week with your partner or family."] },
      { heading: "Safety and help", body: "Scams often target parents with school, grant or job messages. Slow down and check.", points: ["Do not pay a grant or scholarship agent.", "Confirm transfers in your bank app.", "Check help on official pages.", "Never share PIN, password or one-time code."] },
    ],
    checklist: ["Get full school cost in writing.", "Save weekly for fees and rent.", "Compare food prices.", "Keep health reserve.", "Check grants before borrowing."],
    watch: ["Fake scholarship and grant messages.", "School fee messages from unknown numbers.", "Loan apps that threaten contacts.", "Anybody who asks for your PIN, password or one-time code."],
    faqs: [
      { q: "What if I cannot pay school fees on time?", a: "Speak to the school early, explain clearly, and agree a plan in writing. Avoid a costly loan taken in panic." },
      { q: "How do I plan food money?", a: "Set a weekly limit, compare prices by size and quality, and buy in bulk only when storage and full cost make sense." },
      { q: "Where can parents check help?", a: "Use our grants and programmes page. It separates what is open from what is not open yet." },
    ],
    links: [
      { href: "/christmas-food-prices-nigeria-2026/", label: "Food prices", note: "Dated checks for family planning." },
      { href: "/how-to-save-for-annual-house-rent-in-nigeria/", label: "Save for yearly rent", note: "A weekly plan." },
      { href: "/states/lagos/", label: "Money in Lagos", note: "Rent, transport and fees." },
      { href: "/states/rivers/", label: "Money in Rivers", note: "Food and school planning." },
      ...common,
    ],
  },
];

export const ALL_PLACES = [...STATES, ...LIFE];
