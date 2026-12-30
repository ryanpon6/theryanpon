// Single source of truth for the blog: sections, post details and the parts of
// a post the template places itself (quick answer, from the field, questions, sources).
// Each post's body text lives in src/content/blog/<slug>.tsx.
//
// To add a section: add it to SECTIONS and add one small route file in src/routes/blog/.
// To add a post: add it to POSTS, add its body file, list it in src/content/blog/index.ts,
// add the cover files, and add it to public/sitemap.xml. `npm run test:blog` checks all of it.

export const BLOG_TITLE = "Blog: AI, CRMs and Lawn Care";
export const BLOG_DESCRIPTION =
  "Ryan Pon writes about AI, CRMs and websites for contractors, and lawn maintenance for Edmonton homeowners. Plain answers from someone who still runs a crew.";

export type SectionKey = "contractors" | "homeowners";

export type Section = {
  key: SectionKey;
  label: string;
  path: string;
  /** Page title and description for the section page. */
  seoTitle: string;
  description: string;
  intro: string;
  pillStyle: "navy" | "rust-outline";
  /** Heading of the "Working with" box in every post of this section. */
  workingHeading: string;
  cta: { heading: string; body: string; label: string; href: string };
};

export type Faq = { q: string; a: string };
export type Source = { label: string; href?: string; checked?: string };
/** `share` is the 1200x630 JPG shown when a post link is shared. */
export type Cover = { src: string; src800: string; share: string; alt: string; concept: boolean };

export type Post = {
  slug: string;
  section: SectionKey;
  /** H1 text. */
  title: string;
  /** The word or phrase inside the title that gets the rust accent. */
  accent: string;
  /** Without " | Ryan Pon". 60 characters at most. */
  seoTitle: string;
  /** 140 to 160 characters. */
  description: string;
  excerpt: string;
  datePublished: string;
  dateModified: string;
  cover: Cover;
  /** 3 other posts, or every other post while there are fewer than 4 in total. */
  related: readonly string[];
  quick: string;
  field: string;
  faqs: readonly [Faq, Faq, Faq];
  working: string;
  sources: readonly [Source, ...Source[]];
};

export const SECTIONS: readonly Section[] = [
  {
    key: "contractors",
    label: "For Contractors",
    path: "/blog/contractors",
    seoTitle: "Blog for Contractors: AI, CRMs and Websites",
    description:
      "AI, CRMs, paperwork and websites for trades, written by Ryan Pon, an Edmonton contractor since 2009 who still runs a crew and builds his own tools.",
    intro: "AI, CRMs, paperwork and websites for trades, from someone who still runs a crew.",
    pillStyle: "navy",
    workingHeading: "Working with me",
    cta: {
      heading: "Hand me your worst card.",
      body: "Tell me the one thing that eats the most time every week. I'll tell you honestly whether I can fix it.",
      label: "Book a company review",
      href: "/ai-for-contractors#review",
    },
  },
  {
    key: "homeowners",
    label: "For Homeowners",
    path: "/blog/homeowners",
    seoTitle: "Lawn Maintenance Blog for Edmonton Homeowners",
    description:
      "Straight answers on lawn maintenance for Edmonton homeowners and property managers, from Ryan Pon, who has run Landscape Specialists Ltd. since 2009.",
    intro: "Straight answers on lawn maintenance for Edmonton homeowners and property managers.",
    pillStyle: "rust-outline",
    workingHeading: "Working with Landscape Specialists",
    cta: {
      heading: "Book a free yard and lawn review.",
      body: "Landscape Specialists measures your yard, explains what needs attention and sends a written quote. No minimum.",
      label: "Book a free review",
      href: "https://landscapespecialists.ca/free-yard-review/",
    },
  },
];

function cover(slug: string, alt: string, concept: boolean): Cover {
  const base = `/img/blog/${slug}`;
  return { src: `${base}.webp`, src800: `${base}-800.webp`, share: `${base}-share.jpg`, alt, concept };
}

const POST_LIST = [
  {
    slug: "what-is-a-crm-plain-english-guide",
    section: "contractors",
    title: "What is a CRM? A plain-English guide for contractors and small businesses",
    accent: "CRM",
    seoTitle: "What Is a CRM? A Plain-English Guide for Beginners",
    description:
      "Never heard of a CRM? Plain English for contractors and small shops: one app for customers, quotes, jobs and invoices, instead of texts and paper.",
    excerpt:
      "If every software page assumed you already knew what a CRM was, this is the plain version. One place for customers, quotes, jobs and invoices.",
    datePublished: "2026-12-29T08:00:00-06:00",
    dateModified: "2026-12-29T08:00:00-06:00",
    cover: cover(
      "what-is-a-crm-plain-english-guide",
      "Leather work gloves on a stack of handwritten notes beside a yellow pad, a pen and a blank phone on a wooden desk at night",
      true,
    ),
    related: [
      "what-can-ai-do-small-business-edmonton",
      "why-im-building-my-own-crm",
      "rent-vs-own-ai-tool-small-business",
    ],
    quick:
      "A CRM is one app that keeps your customers, quotes, jobs and invoices together, instead of texts, spreadsheets and paper. CRM stands for Customer Relationship Management. For a contractor or a small shop, that just means one card for each customer, with the price you gave them, the day you are going, and whether they paid.",
    field:
      "When I started looking at software, every page assumed I already knew what a CRM was. I had to Google it. For years our notes lived in texts, a spreadsheet and paper. That is normal. It is also how a quote or an unpaid bill goes missing. I wish someone had handed me this plain version first.",
    faqs: [
      {
        q: "Do I need a CRM if I only have a few customers?",
        a: "Not always. A notebook can still be enough when you are the only person who needs the notes. A CRM starts to help when customers come back, someone else needs the same list, or quotes and invoices are starting to slip.",
      },
      {
        q: "Is a spreadsheet the same as a CRM?",
        a: "No. A spreadsheet is a grid of rows and columns. It can hold a customer list. A CRM keeps the quote, the job, the invoice and the last conversation on that same customer, so two people are not working from two different copies.",
      },
      {
        q: "Does a CRM use AI?",
        a: "It can, and it does not have to. A CRM holds the facts. AI is software that can read and write. It writes the first draft of a quote, email or reminder. You check it and press send.",
      },
    ],
    working:
      "If you want this explained against your own week, tell me the one thing that eats the most time. I'll tell you honestly whether a CRM would help, or whether a notebook is still enough.",
    sources: [
      { label: "Ryan's own experience (in my experience)" },
      {
        label: "CRM definition used on this site: theryanpon.com, New to this?",
        href: "https://theryanpon.com/#new-to-this",
      },
    ],
  },
  {
    slug: "what-can-ai-do-small-business-edmonton",
    section: "contractors",
    title: "What can AI actually do for a small business in Edmonton?",
    accent: "AI",
    seoTitle: "What Can AI Do for a Small Business in Edmonton?",
    description:
      "What can AI actually do for a small business in Edmonton? Plain answers on quotes, emails, follow-ups and reminders, and what still needs you.",
    excerpt:
      "AI is not a robot that runs the shop. Here is what it can draft, what automation means, and what still needs you to check it and press send.",
    datePublished: "2026-12-30T08:00:00-06:00",
    dateModified: "2026-12-30T08:00:00-06:00",
    cover: cover(
      "what-can-ai-do-small-business-edmonton",
      "Closed laptop, blank notepad, phone and paper coffee cup on a shop counter, with a snowy winter street outside the window",
      true,
    ),
    related: [
      "what-is-a-crm-plain-english-guide",
      "rent-vs-own-ai-tool-small-business",
      "why-im-building-my-own-crm",
    ],
    quick:
      "AI is software that can read and write. It writes the first draft of a quote, email or reminder. You check it and press send. For a small business in Edmonton, that can help with repeat questions, follow-ups, timesheets and invoices. It will not run the company or replace your judgment.",
    field:
      "I still deal with quotes, schedules, follow-ups and invoices in my own company. The useful part of AI, for me, is a first draft on work I already do. I still read it. I still press send. If a page makes it sound like the office will run itself, I would not trust that page.",
    faqs: [
      {
        q: "Will AI run my business for me?",
        a: "No. It can start the writing on work that repeats. You still set the price, handle the hard calls, and press send. I do not guarantee a result.",
      },
      {
        q: "What is the difference between AI and automation?",
        a: "Automation is a job that runs on its own after you set the rule, like a reminder that goes out on Tuesday. AI is software that can read and write a first draft. Some automation uses AI. A simple reminder often does not need it.",
      },
      {
        q: "Do I need to be good with computers?",
        a: "No. If you can text, you can use this. Start with one task that looks almost the same every week, and keep it only if it gives time back.",
      },
    ],
    working:
      "If you want a straight answer on one repeating task, tell me what it is. I'll tell you honestly whether AI would help, or whether a simple rule is enough.",
    sources: [
      { label: "Ryan's own experience (in my experience)" },
      {
        label: "AI definition used on this site: theryanpon.com, New to this?",
        href: "https://theryanpon.com/#new-to-this",
      },
    ],
  },
  {
    slug: "why-im-building-my-own-crm",
    section: "contractors",
    title: "Why I Built My Own CRM Instead of Using an All-in-One",
    accent: "All-in-One",
    seoTitle: "Why I Built My Own CRM, Not Using an All-in-One",
    description:
      "I used HighLevel for about two years and barely touched most of it. Why I built a CRM around how my landscaping company runs, and what trades should ask.",
    excerpt:
      "Two years on an all-in-one taught me what a contractor actually needs from a CRM. Here's what I built instead.",
    datePublished: "2026-12-22T08:00:00-06:00",
    dateModified: "2026-12-22T08:00:00-06:00",
    cover: cover(
      "why-im-building-my-own-crm",
      "Laptop with a blurred work dashboard on a home office desk at night, beside a stack of paper work orders and leather work gloves",
      true,
    ),
    related: [
      "what-is-a-crm-plain-english-guide",
      "rent-vs-own-ai-tool-small-business",
      "what-can-ai-do-small-business-edmonton",
    ],
    quick:
      "An all-in-one CRM is built to fit every industry, so most contractors pay for and click past features they never touch, then bend their process to fit the software. I used HighLevel for about two years and found most of it unnecessary. For my landscaping company I built a CRM around how we actually run: crews, visits, sub pay and homeowner notices, with nothing in it we don't use.",
    field:
      "I ran HighLevel for about two years and barely used most of it. So I built my own around how my company actually runs: crews, sites, seasonal work, extra visits and paying subs. There's nothing in it I don't use. When I build one for another company, it's shaped around their process, their pricing and their payment setup, not a template.",
    faqs: [
      {
        q: "Is HighLevel bad for contractors?",
        a: "No. It's strong for lead follow-up, texting and marketing if someone owns the setup. In my experience most of it went unused, and it isn't built around running crews day to day.",
      },
      {
        q: "How long does a custom CRM take to build?",
        a: "If you hire me, I can build one in 1 to 2 weeks after the company review, where I look at how your company runs. Mine is ready, and I could use it today. On /ai-for-contractors I say most single systems are running within a few weeks.",
      },
      {
        q: "Do I have to pay monthly for a custom CRM?",
        a: "Not necessarily. My goal when I build for another company is that once it's set up, it doesn't add new costs to the business. Each company sets its own pricing and payment system inside it.",
      },
    ],
    working:
      "If you want a system built around how your crew already runs, tell me the one thing that eats the most time every week. I'll tell you honestly whether I can fix it.",
    sources: [
      { label: "Ryan's own experience (in my experience)" },
      { label: "HighLevel features: gohighlevel.com", href: "https://www.gohighlevel.com/" },
      {
        label:
          'Contractor review: tradeaiguide.com/gohighlevel-review/ ("not worth it if you mainly need truck scheduling and job invoicing")',
        href: "https://tradeaiguide.com/gohighlevel-review/",
        checked: "Dec 10, 2026",
      },
    ],
  },
  {
    slug: "rent-vs-own-ai-tool-small-business",
    section: "contractors",
    title: "Renting an AI Tool for $200 a Month vs Owning One",
    accent: "Owning",
    seoTitle: "Renting an AI Tool for $200 a Month vs Owning One",
    description:
      "A business owner on X pays about $200 a month in AI credit for a scheduling bot. Here's the rent vs own math, who owns the data, and when renting makes sense.",
    excerpt:
      "$200 a month sounds small until you add it up. The rent vs own math for AI tools, and when renting is the right call.",
    datePublished: "2026-12-22T08:00:00-06:00",
    dateModified: "2026-12-22T08:00:00-06:00",
    cover: cover(
      "rent-vs-own-ai-tool-small-business",
      "Phone on a truck dashboard beside a paper crew schedule and a coffee cup, early morning",
      true,
    ),
    related: [
      "what-can-ai-do-small-business-edmonton",
      "why-im-building-my-own-crm",
      "what-is-a-crm-plain-english-guide",
    ],
    quick:
      "Renting an AI tool makes sense while you're still figuring out what you need. Once the job is clear and repeats every week, like a crew schedule, a tool built once around your rules can cost less over a few years. With a built tool, the data and the history are yours, and you can use it for life. Do the math on 3 years, not 1 month, before you decide.",
    field:
      "For years I spent my evenings after dinner on paperwork, and it was some of the worst admin in my business. Now I build my own tools, starting with the CRM I built for my lawn crews, so I own how it works. When I saw someone renting a scheduler for $200 a month, my first thought was that a tool like that is a small build. That's the kind of job I like doing for other owners.",
    faqs: [
      {
        q: "Is a custom tool always cheaper than renting?",
        a: "No. If you only need something for a few months, or your process keeps changing, renting is usually cheaper. A build pays off when the job is steady and you'll use it for years.",
      },
      {
        q: "Does a custom tool still use AI?",
        a: "Sometimes. Some jobs need it, like reading a messy email or drafting a reply. Many jobs, like scheduling by rules, don't need AI every time they run. The point is to only pay for AI where it actually helps.",
      },
      {
        q: "What if I'm already using a tool I like?",
        a: "Keep it. I'd rather build around something that works for your crew than replace it. Sometimes the fix is one small tool that fills the gap.",
      },
    ],
    working:
      "If you're renting a tool and wondering whether owning it makes sense, tell me what it does and what it costs you. I'll give you a straight answer, even if the answer is keep renting.",
    sources: [
      { label: "The $200 a month figure: a business owner's post on X. The cost table is that number multiplied out." },
      { label: "Everything else here is from my own work." },
    ],
  },
  {
    slug: "lawn-maintenance-quote-what-to-check-edmonton",
    section: "homeowners",
    title: "What a Lawn Maintenance Quote Should Spell Out Before You Sign",
    accent: "Spell Out",
    seoTitle: "Lawn Maintenance Quote Checklist: What to Ask, Edmonton",
    description:
      "Comparing lawn maintenance quotes in Edmonton? What every quote should spell out: what's in a visit, how often, extras, notice rules and insurance.",
    excerpt:
      "Two lawn quotes can look the same and cover very different work. Here's what to check before you sign for spring.",
    datePublished: "2026-12-22T08:00:00-06:00",
    dateModified: "2026-12-22T08:00:00-06:00",
    cover: cover(
      "lawn-maintenance-quote-what-to-check-edmonton",
      "Freshly mowed front lawn with diagonal stripes and a clean sidewalk edge, with a lawn crew member walking a mower to a trailer on an Edmonton street",
      true,
    ),
    related: [
      "what-is-a-crm-plain-english-guide",
      "why-im-building-my-own-crm",
      "rent-vs-own-ai-tool-small-business",
    ],
    quick:
      "A good lawn maintenance quote tells you exactly what happens on each visit, how often the crew comes, what costs extra, what notice either side has to give, and who is insured on your property. If two quotes don't answer those the same way, you're not comparing the same job. Get it in writing before the season starts.",
    field:
      "When I priced our lawn maintenance, I wrote out every line I'd want to see as a homeowner: what's in a visit, how often, what's extra and what happens when plans change. If a quote can't answer those, it's not a quote yet, it's a guess. I used to write out the quote and leave it on their door, because back then every estimate was a visual estimate. We can still do visual estimates, but it's nicer not to write it on a piece of paper and leave it, because I had to keep a ton of copies, hope one of them would call, then go through them to know what I had quoted them.",
    faqs: [
      {
        q: "Is every two weeks often enough for an Edmonton lawn?",
        a: "For most homes it's what I recommend as a default, with the option of a one-time extra cut when growth jumps after rain. Some homeowners want weekly for a sharper look all season.",
      },
      {
        q: "Should I pick the cheapest lawn quote?",
        a: "Compare what's included first. A lower number that leaves out trimming, bagging or cleanups isn't cheaper if you wanted those done. We don't try to be the cheapest, we try to be the one you don't have to chase. 90% of our work is already referrals, so our workmanship pays for itself.",
      },
      {
        q: "When should I book lawn maintenance for spring?",
        a: "Book over the winter so you're on a route before the season starts. Our free yard and lawn review is open now for spring.",
      },
    ],
    working:
      "Landscape Specialists offers a free yard and lawn review in Edmonton and area, with no minimum. We measure your yard, explain what needs attention and send a written quote.",
    sources: [
      { label: "Everything here is from my own work at Landscape Specialists (in my experience)." },
      {
        label: "Free review details: landscapespecialists.ca/free-yard-review/",
        href: "https://landscapespecialists.ca/free-yard-review/",
        checked: "Dec 10, 2026",
      },
    ],
  },
] as const satisfies readonly Post[];

/** Every slug, so a post without a body file fails the typecheck. */
export type PostSlug = (typeof POST_LIST)[number]["slug"];

/** Newest first. Posts from the same day keep the order above. */
export const POSTS: readonly Post[] = [...POST_LIST].sort(
  (a, b) => Date.parse(b.datePublished) - Date.parse(a.datePublished),
);

export function findPost(slug: string): Post | undefined {
  return POSTS.find((post) => post.slug === slug);
}

export function sectionOf(key: SectionKey): Section {
  const section = SECTIONS.find((item) => item.key === key);
  if (!section) throw new Error(`Unknown blog section: ${key}`);
  return section;
}

export function postsIn(key: SectionKey): readonly Post[] {
  return POSTS.filter((post) => post.section === key);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-12-22T08:00:00-06:00" to "Dec 22, 2026", the same on the server and in any time zone. */
export function formatDate(iso: string): string {
  const [year, month, day] = iso.slice(0, 10).split("-").map(Number);
  return `${MONTHS[month - 1]} ${day}, ${year}`;
}
