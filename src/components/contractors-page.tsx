import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { INQUIRIES, INQ_MAX } from "@/data/inquiries";
import { OfferLadder } from "@/components/offer-ladder";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { ReviewForm } from "@/components/review-form";
import { PostGrid } from "@/components/blog/post-card";
import { postsIn } from "@/data/blog";
import { AREA_SERVED, SITE } from "@/data/seo";
import { PaperworkScenes } from "@/components/paperwork-scene";
import { LiquidCheck, LiquidFx, type FxState } from "@/components/LiquidFx";
import "@/fix.css";
import "@/contractors.css";
import "@/styles/liquid-glass.css";

const URL = `${SITE}ai-for-contractors`;
const LATEST_POSTS = postsIn("contractors").slice(0, 3);
const MAIL_HREF = "mailto:hello@theryanpon.com?subject=Help%20for%20my%20trades%20business";


// Real Google figures go here when you have them, e.g. { value: "1,240", label: "Google search impressions, first month" }.
// The strip stays hidden while this list is empty.
const GOOGLE_STATS: { value: string; label: string }[] = [];

const PROOF = [
  {
    name: "theryanpon.com",
    href: SITE,
    body: "This site. Designed, built and put on Google by me.",
  },
  {
    name: "landscapespecialists.ca",
    href: "https://landscapespecialists.ca/",
    body: "My landscaping company's site, rebuilt by hand to bring in builder and homeowner work.",
  },
  {
    name: "Builder portal",
    href: "#portal",
    body: "Live job tracking my builders check instead of phoning me.",
  },
  {
    name: "Blabara",
    href: "https://blabara.com/",
    body: "An AI voice-typing app and its website, built with my brother.",
  },
];

const TRADES = ["Landscaping", "Excavation", "Concrete", "Framing", "Roofing", "Electrical", "Plumbing", "HVAC", "Home builders"];


const FAQ = [
  ["Do I need to be good with computers?", "No. If you can text, you can use what I build. I train you and your office on it."],
  ["Can you build my website too?", "Yes. A website is part of the full setup (step 3): designed for your trade, written to explain your work, and set up to show on Google."],
  ["Can you build a CRM for my company?", "Yes. A custom CRM is part of the full setup (step 3): one place to track your leads, quotes, jobs, customers and follow-ups, set up around how your company already works, and branded as yours. Invoice vs quote job cost tracking and AI back office automation are optional modules you can add on top of that CRM. Incoming invoices can be filed and checked against the quoted price and what is paid to date. You approve them monthly, and live job cost tracking keeps each budget current. AI back office automation can cover work orders, material orders, homeowner scheduling reminders, warranty registrations, and estimate margin checks."],
  ["What does it cost?", "The Company Review is a fixed $795 + GST. After it, I quote the rest around what your company actually needs, so you see the full price before you commit to anything. Build with me within 30 days and half the review ($397.50 + GST) comes off."],
  ["Do I have to pay monthly?", "No. There's no monthly fee from me. You pay your hosting straight to the host. On-site support is booked per visit. Website upkeep, local SEO, invoice vs quote job cost tracking, AI back office automation, and a commercial bid and tender pipeline are optional add-ons if you want them. The CRM modules sit on top of the Custom CRM. The pipeline watches tenders, reviews drawings and specs, builds sub scope and bid packages, and follows up on bids after you approve."],
  ["What do I own?", "You own your website, your domain and your data. You can use your CRM for life: a lifetime licence, no monthly fee."],
  ["Who will I actually be working with?", "Me. No team, no sales staff, no hand-off. I take 100% ownership of everything I set up."],
  ["Will AI replace my office staff?", "No. It takes the repetitive work off their desk so they handle more jobs and better customer service."],
  ["How long does setup take?", "Most single systems, like estimate templates or timesheets, are running within a few weeks."],
  ["Do you work outside Edmonton?", "Yes. I meet in person across Edmonton, St. Albert, Sherwood Park, Spruce Grove, Leduc and Nisku. I also work with contractors in Calgary, and the rest of Alberta and Canada, remotely."],
  ["What's a CRM, and do I need one?", "It's one app for your customers, schedule, quotes, invoices and crew pay. If you have recurring customers and anyone working besides you, you already run one; it's just spread across texts, spreadsheets and paper."],
  ["Will my crews actually use it?", "It's built for phones first, with big buttons, and it keeps working on weak signal: check-ins and photos save on the phone and send when signal comes back."],
  ["Can it handle subcontractors, not just employees?", "Yes, that's how I built it. Subs get their own app with their route and their pay. They never see your customer's phone number, email or your prices, and it tracks their WCB clearance and insurance dates."],
] as const;

const QUESTIONS: { q: string; a: string; tags?: string[] }[] = [
  { q: "Business not growing?", a: "The work's good. The phone just isn't ringing enough." },
  {
    q: "Stuck on the boring stuff that still has to get done?",
    a: "The jobs nobody wants, every single week:",
    tags: ["Estimating", "Scheduling", "Inventory checks", "Accounting", "Invoicing", "Payroll", "And more"],
  },
  { q: "Need more hours in the day?", a: "Office work after the crew goes home." },
  { q: "Feeling burnt out?", a: "Running the crew and the office is two full-time jobs." },
];

const LOTS = [
  { address: "76 Keswick Drive", cost: "$412k", margin: "18%", steps: ["Excavation", "Forms set", "Concrete poured", "Rough grade", "Final walk"] },
  { address: "88 Keswick Drive", cost: "$398k", margin: "16%", steps: ["Permits", "Foundation", "Framing", "Mechanical", "Occupancy"] },
  { address: "14 Keswick Way", cost: "$455k", margin: "12%", steps: ["Excavation", "Forms set", "Concrete poured", "Rough grade", "Final walk"] },
  { address: "22 Keswick Close", cost: "$470k", margin: "19%", steps: ["Permits", "Foundation", "Framing", "Mechanical", "Occupancy"] },
  { address: "141 Keswick Boulevard", cost: "$510k", margin: "21%", steps: ["Excavation", "Foundation", "Framing", "Mechanical", "Occupancy"] },
] as const;

const DELAYS = ["Trade", "Supplier", "Weather", "Permit"] as const;

const LAWN_SCREENS = [
  {
    src: "/img/lawn-crew-app-today-route-edmonton.webp?v=2",
    caption: "Today's route, on the crew's phone.",
    line: "Stops in order, gate notes, one tap for directions.",
    alt: "Crew phone app showing today's lawn mowing stops in order, with gate notes and a Start job button",
  },
  {
    src: "/img/lawn-visit-before-after-photo-proof.webp?v=2",
    caption: "No before and after photos, no closed visit.",
    line: "Time and location are saved with every photo.",
    alt: "Lawn visit screen with before and after photos and a completed mowing checklist",
  },
  {
    src: "/img/lawn-care-quote-e-sign-on-phone.webp?v=2",
    caption: "Quotes signed on the homeowner's phone.",
    line: "No printing, no chasing a signature.",
    alt: "Homeowner signing a lawn care quote and agreement on a phone",
  },
  {
    src: "/img/lawn-crew-schedule-offer-to-subcontractor.webp?v=2",
    caption: "Offer a house to a sub in a few taps.",
    line: "The week at a glance, crew by crew.",
    alt: "Weekly lawn crew schedule with a form to offer a house to a subcontractor",
  },
  {
    src: "/img/lawn-subcontractor-pay-tracking.webp?v=2",
    caption: "Subs see what they've earned, not your prices.",
    line: "Paid only for visits closed with photo proof.",
    alt: "Subcontractor pay screen showing visits owed and payouts, amounts blurred",
  },
] as const;

// Ladder rungs as named on the page. Only the Company Review carries a price, anywhere.
const LADDER_SERVICES = [
  "Website Rebuild",
  "One simple tool: quotes, crew scheduling or follow-ups",
  "Website + one simple app (custom CRM)",
  "Timesheets, Alberta overtime and bookkeeper export",
  "Website Upkeep and SEO",
  "AI and automations",
  "Invoice vs quote job cost tracking",
  "AI back office automation",
  "Commercial bid and tender pipeline",
];

const SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "@id": `${URL}#service`,
      name: "Contractor websites and custom CRM",
      serviceType: "Website building and custom CRM for trade, landscaping and service contractors",
      description:
        "A website that gets found on Google and a custom CRM for leads, quotes, jobs, scheduling, invoicing, a crew app and a client portal. Invoice vs quote job cost tracking and AI back office automation are optional add-on modules on top of the Custom CRM. Incoming invoices can be filed and checked against the quoted price and paid to date, with monthly approval and a live job budget. AI back office automation can cover work orders, material orders, homeowner scheduling reminders, warranty registrations, and estimate margin checks. A commercial bid and tender pipeline is also an optional add-on. Lifetime licence for the CRM, no monthly fee from Ryan. The client owns the website, domain and data. Ryan keeps the underlying code. Starts with a fixed-price Company Review; everything else is quoted after the review.",
      url: URL,
      provider: { "@id": `${SITE}#ryan` },
      areaServed: AREA_SERVED,
      audience: { "@type": "BusinessAudience", audienceType: "Contractors, trades, home builders, and lawn maintenance and landscaping companies" },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Start small: services for trades",
        itemListElement: [
          {
            "@type": "Offer",
            name: "Company Review",
            description:
              "About 2.5 hours on site, plus a written plan of what to fix first. Travel across Edmonton and the Henday ring is included. Outside it, travel is $1.00/km + GST. A one-time credit of half the review ($397.50 + GST) applies toward a build within 30 days. It never stacks, and it never applies to support visits.",
            price: "795",
            priceCurrency: "CAD",
            priceSpecification: {
              "@type": "PriceSpecification",
              price: "795",
              priceCurrency: "CAD",
              valueAddedTaxIncluded: false,
            },
            url: `${URL}#review`,
            itemOffered: { "@type": "Service", name: "Company Review", provider: { "@id": `${SITE}#ryan` } },
          },
          ...LADDER_SERVICES.map((name) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name },
          })),
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Lawn care scheduling, quoting and invoicing app setup",
              serviceType: "Crew app and CRM setup for lawn maintenance and landscaping companies",
            },
          },
        ],
      },
    },
    {
      "@type": "FAQPage",
      "@id": `${URL}#faq`,
      mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE },
        { "@type": "ListItem", position: 2, name: "AI for Contractors", item: URL },
      ],
    },
  ],
};

function useReducedMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduce(mq.matches);
    const on = () => setReduce(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduce;
}

function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      node.classList.add("in");
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${className}`}>
      {children}
    </div>
  );
}

function BeforeAfter() {
  const [x, setX] = useState(50);
  return (
    <div className="ba" style={{ ["--x" as string]: `${x}%` }}>
      <img
        src="/img/landscape-specialists-website-before-squarespace.webp"
        alt="Before: the old Landscape Specialists Ltd. homepage on a Squarespace template"
        width={1600}
        height={1111}
        loading="lazy"
        decoding="async"
      />
      <img
        className="after"
        src="/img/landscape-specialists-website-after-redesign.webp"
        alt="After: the Landscape Specialists Ltd. homepage hand-built by Ryan Pon"
        width={1600}
        height={794}
        loading="lazy"
        decoding="async"
      />
      <span className="lab l">Before</span>
      <span className="lab r">After</span>
      <span className="handle" aria-hidden="true" />
      <input
        type="range"
        min={0}
        max={100}
        value={x}
        aria-label="Drag to compare the old and new Landscape Specialists website"
        onChange={(e) => setX(Number(e.target.value))}
      />
    </div>
  );
}

function Terrain() {
  const reduce = useReducedMotion();
  const [Canvas, setCanvas] = useState<null | (() => ReactNode)>(null);
  useEffect(() => {
    if (reduce) return;
    const probe = document.createElement("canvas");
    if (!(probe.getContext("webgl2") || probe.getContext("webgl"))) return;
    let dead = false;
    import("./terrain-scene").then((mod) => {
      if (!dead) setCanvas(() => mod.TerrainCanvas);
    });
    return () => {
      dead = true;
    };
  }, [reduce]);
  return (
    <div className="ct-terrain" aria-hidden="true">
      {Canvas ? <Canvas /> : null}
    </div>
  );
}

function QuestionHero() {
  const reduce = useReducedMotion();
  const [on, setOn] = useState([false, false, false, false]);
  const count = on.filter(Boolean).length;
  return (
    <section className="qh" aria-labelledby="qh-title">
      <div className="wrap">
        <p className="kick">Edmonton · Contractor since 2009</p>
        <h1 id="qh-title">
          Running a trade? <span className="qh-accent">Sound familiar?</span>
        </h1>
        <p className="fp-sub">Tap any that sound like you. No sign-up, nothing to download.</p>
        <p className="fp-alt">
          <a href="/ai-for-small-business">Not a trade? See AI for small business</a>
        </p>
        <p className="fp-alt">
          <a href="/ai-hours">See how many office hours AI could give back</a>
        </p>
        <div className="qh-grid">
          {QUESTIONS.map((item, index) => (
            <button
              key={item.q}
              type="button"
              className={on[index] ? "is-on" : ""}
              aria-pressed={on[index]}
              onClick={() => setOn((current) => current.map((value, i) => (i === index ? !value : value)))}
            >
              <span className="qh-top">
                <span className="qh-n">{String(index + 1).padStart(2, "0")}</span>
                <span className="qh-pill">{on[index] ? "✓ That's me" : "Tap if this is you"}</span>
              </span>
              <span className="qh-q">{item.q}</span>
              <span className="qh-a">{item.a}</span>
              {item.tags ? (
                <span className="qh-tags">
                  {item.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </span>
              ) : null}
            </button>
          ))}
        </div>
        {count === 0 ? (
          <p className="qh-empty">Tap one above and the fix shows up here.</p>
        ) : (
          <div className={`qh-fix${reduce ? "" : " is-in"}`}>
            <p className="qh-count">{count === 4 ? "All four. Here's the fix." : `${count} of 4 sound like you. Here's the fix.`}</p>
            <h2>Now it can all run together.</h2>
            <p>
              Whether you own the company or run its projects: keep the work you've got with less effort, or take on more without adding hours. Fewer mistakes, the same result every time, and money saved.
            </p>
            <div className="qh-actions">
              <a className="pill" href="#review">
                Book a fixed-price review <span aria-hidden="true">→</span>
              </a>
              <a className="ghost" href="#flip-paper">
                See how it works ↓
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function PortalCompare() {
  const [x, setX] = useState(50);
  const rows = [
    ["18", "12", "14", "$9.4M"],
    ["24", "11", "16", "$12.8M"],
    ["15", "10", "12", "$7.6M"],
    ["21", "13", "18", "$11.2M"],
    ["16", "11", "15", "$8.1M"],
  ];
  return (
    <div className="pba" style={{ ["--x" as string]: `${x}%` }}>
      <div className="pba-before">
        <div className="pba-thread" aria-hidden="true">
          <p className="them">Any update on 76 Keswick?</p>
          <p className="me">Checking with the super</p>
          <p className="them">Is rough grade done?</p>
          <p className="them">Need it for the walkthrough Fri</p>
          <p className="me">Let me call you back</p>
          <p className="them huh">???</p>
        </div>
        <span className="pba-sample">Sample texts</span>
      </div>
      <div className="pba-after">
        <div className="pba-dash">
          <p className="pba-tag">Sample data</p>
          <div className="pba-filters">
            <span>
              City <b>Edmonton</b>
            </span>
            <span>
              Supervisor <b>All supervisors</b>
            </span>
          </div>
          <div className="pba-stats">
            <article>
              <span>Sold · 30 days</span>
              <b>75</b>
              <small>Closed this month</small>
            </article>
            <article>
              <span>Waiting on permit</span>
              <b>57</b>
              <small>Needs a city sign-off</small>
            </article>
          </div>
          <ul>
            {rows.map((row, index) => (
              <li key={row.join("-")} className={index === 1 ? "on" : ""}>
                {row.map((cell, cellIndex) => (
                  <span key={cell}>
                    <b>{cell}</b>
                    <small>{["In build", "Permits", "Sold 30D", "Cost"][cellIndex]}</small>
                  </span>
                ))}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <span className="pba-pill l">Before</span>
      <span className="pba-pill r">After</span>
      <span className="pba-line" aria-hidden="true" />
      <span className="pba-handle" aria-hidden="true">
        ‹ ›
      </span>
      <input type="range" min={0} max={100} value={x} aria-label="Compare before and after" onChange={(event) => setX(Number(event.target.value))} />
    </div>
  );
}

function PortalDemo({
  lot,
  setLot,
  done,
  setDone,
  hold,
  setHold,
}: {
  lot: number;
  setLot: (index: number) => void;
  done: Record<string, boolean>;
  setDone: (value: Record<string, boolean>) => void;
  hold: (string | null)[];
  setHold: (value: (string | null)[]) => void;
}) {
  const [tone, setTone] = useState<"tangerine" | "mint">("tangerine");
  const [onlyHeld, setOnlyHeld] = useState(false);
  const visible = LOTS.map((item, index) => ({ item, index })).filter(({ index }) => !onlyHeld || hold[index]);
  const current = LOTS[lot];
  const checked = current.steps.map((_, index) => Boolean(done[`${lot}-${index}`]));
  const doneCount = checked.filter(Boolean).length;
  const nextIndex = checked.findIndex((on) => !on);
  const next = nextIndex === -1 ? "Clear to close" : current.steps[nextIndex];
  const reason = hold[lot];
  const ring = 2 * Math.PI * 34;
  const ringOffset = ring * (1 - doneCount / current.steps.length);

  function toggle(index: number) {
    const key = `${lot}-${index}`;
    setDone({ ...done, [key]: !done[key] });
  }

  function setReason(reasonName: string) {
    setHold(hold.map((value, index) => (index === lot ? (value === reasonName ? null : reasonName) : value)));
  }

  function toggleFilter() {
    const nextOn = !onlyHeld;
    setOnlyHeld(nextOn);
    if (nextOn && !hold[lot]) {
      const first = hold.findIndex(Boolean);
      if (first >= 0) setLot(first);
    }
  }

  return (
    <div className={`dash tone-${tone}`}>
      <div className="dash-top">
        <p className="dash-brand">Keswick</p>
        <div className="dash-tools">
          <label>
            <span className="vh">Address</span>
            <select
              value={visible.some(({ index }) => index === lot) ? lot : ""}
              onChange={(event) => {
                if (event.target.value !== "") setLot(Number(event.target.value));
              }}
            >
              {visible.length === 0 && <option value="">No houses held up</option>}
              {visible.map(({ item, index }) => (
                <option key={item.address} value={index}>
                  {item.address}
                </option>
              ))}
            </select>
          </label>
          <button type="button" className={onlyHeld ? "filter on" : "filter"} aria-pressed={onlyHeld} onClick={toggleFilter}>
            Filter
          </button>
        </div>
        <div className="tones" role="group" aria-label="Panel color">
          <button type="button" className={tone === "tangerine" ? "on" : ""} onClick={() => setTone("tangerine")}>
            Tangerine
          </button>
          <button type="button" className={tone === "mint" ? "on" : ""} onClick={() => setTone("mint")}>
            Mint
          </button>
        </div>
        <span className="live">
          <i /> Live
        </span>
      </div>
      <div className="dash-grid">
        <div className="dash-side">
          <article>
            <span>Houses open</span>
            <b>{LOTS.length}</b>
            <small>In Keswick</small>
          </article>
          <article>
            <span>This lot</span>
            <div className="ring-wrap">
              <svg viewBox="0 0 84 84" aria-hidden="true">
                <circle cx="42" cy="42" r="34" />
                <circle cx="42" cy="42" r="34" style={{ strokeDasharray: ring, strokeDashoffset: ringOffset }} />
              </svg>
              <b>
                {doneCount}
                <small>/{current.steps.length}</small>
              </b>
            </div>
          </article>
          <article>
            <span>Held up by</span>
            <div className="reasons">
              {DELAYS.map((reasonName) => (
                <button key={reasonName} type="button" className={reason === reasonName ? "on" : ""} onClick={() => setReason(reasonName)}>
                  {reasonName}
                </button>
              ))}
            </div>
          </article>
        </div>
        <article className="hero-card">
          <span>Address</span>
          <h3>{current.address}</h3>
          <p className={reason ? "late" : ""}>{reason ? `Delayed · ${reason}` : "On schedule"}</p>
          <p className="next">
            Next <b>{next}</b>
          </p>
          <div className="money">
            <div>
              <span>Cost of build</span>
              <b>{current.cost}</b>
            </div>
            <div>
              <span>Profit margin</span>
              <b>{current.margin}</b>
            </div>
          </div>
          <div className="meter" aria-hidden="true">
            <i style={{ width: `${(doneCount / current.steps.length) * 100}%` }} />
          </div>
        </article>
        <article className="checks">
          <span>Site supervisor</span>
          <ul>
            {current.steps.map((label, index) => (
              <li key={label}>
                <button type="button" className={checked[index] ? "on" : ""} aria-pressed={checked[index]} onClick={() => toggle(index)}>
                  <i aria-hidden="true">{checked[index] ? "✓" : ""}</i>
                  {label}
                </button>
                <em style={{ width: checked[index] ? "100%" : "14%" }} />
              </li>
            ))}
          </ul>
        </article>
      </div>
    </div>
  );
}

function BuilderPortal() {
  const [open, setOpen] = useState(false);
  const [lot, setLot] = useState(0);
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [hold, setHold] = useState<(string | null)[]>([null, null, "Permit", null, null]);
  return (
    <section id="portal">
      <div className="wrap">
        <p className="kick">For home builders</p>
        <h2>
          Stop chasing your crew. <span className="mark">See the details.</span>
        </h2>
        <p className="portal-lead">
          Owners and project managers shouldn't have to call their own people for an answer. The supervisor checks the work off and that house updates live. If a trade, a supplier, the weather, or a permit holds it up, the lot shows what got missed and why.
        </p>
        <figure className="mock-shot">
          <img src="/img/lotbook-company-mock.png" alt="Mockup of the company dashboard: cities, supervisors, permits, sales, and cost of builds." width={1360} height={820} />
          <figcaption>Mockup only. The live dashboard and house portal are private. The real one is more detailed, and I don't share a client's information.</figcaption>
        </figure>
        <div className="portal-actions">
          <a className="ghost portal-ask" href="#review">
            Ask about a portal <span aria-hidden="true">→</span>
          </a>
          <button type="button" className="ghost" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
            {open ? "Hide the live demo" : "See the live demo"}
          </button>
        </div>
        {open ? (
          <>
            <PortalCompare />
            <PortalDemo lot={lot} setLot={setLot} done={done} setDone={setDone} hold={hold} setHold={setHold} />
          </>
        ) : null}
      </div>
    </section>
  );
}

export function ContractorsPage() {
  const [scrolled, setScrolled] = useState(false);
  const [mailFx, setMailFx] = useState<FxState>("idle");
  const mailTimers = useRef<number[]>([]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => () => mailTimers.current.forEach(clearTimeout), []);

  function onMailClick(e: MouseEvent<HTMLAnchorElement>) {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (mailFx !== "idle") return;
    const lead = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 900;
    setMailFx("sending");
    mailTimers.current.push(window.setTimeout(() => { setMailFx("sent"); window.location.href = MAIL_HREF; }, lead));
    mailTimers.current.push(window.setTimeout(() => setMailFx("idle"), lead + 2600));
  }

  const mailLabel = mailFx === "sent" ? "Opening email" : "hello@theryanpon.com";

  return (
    <div className="fix ct">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(SCHEMA) }} />

      <SiteNav
        scrolled={scrolled}
        links={[
          { href: "#ladder", label: "How I help" },
          { href: "#proof", label: "Proof" },
          { href: "#faq", label: "FAQ" },
          { href: "/blog", label: "Blog" },
          { href: "/about", label: "About" },
        ]}
        cta={{ href: "#review", label: "Book a company review", className: "book" }}
        hireHref="#review"
      />

      <main>
        <QuestionHero />

        <div className="marquee fp-marquee" aria-hidden="true">
          <div className="track">
            {[...TRADES, ...TRADES].map((t, i) => (
              <span key={`${t}-${i}`}>
                {t} <em>✦</em>
              </span>
            ))}
          </div>
        </div>

        <PaperworkScenes />

        <section id="lawn-crew-app">
          <div className="wrap">
            <Reveal>
              <p className="kick">Built for my own crews</p>
              <h2>
                Lawn crews: the app I built <span className="mark">for my own.</span>
              </h2>
              <p className="ct-lede">
                I went 17 years without running lawn maintenance crews in Edmonton. Scheduling them was about ten times the work of landscape construction, and so was chasing invoices. I started maintenance again in 2026, once I could build a custom CRM around the problems I already knew. It's in testing with my own company, and I can set the same thing up for yours.
              </p>
              <div className="lawn-strip">
                {LAWN_SCREENS.map((screen) => (
                  <figure key={screen.src}>
                    <img src={screen.src} alt={screen.alt} width={780} height={1688} loading="lazy" decoding="async" />
                    <figcaption>
                      <b>{screen.caption}</b>
                      <span>{screen.line}</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
              <p className="lawn-demo">Demo data. Prices blurred.</p>
            </Reveal>
            <Reveal>
              <div className="lawn-cols">
                <div>
                  <h3>What it replaces for me</h3>
                  <ul>
                    <li>50 or more clients in one place, including the chats</li>
                    <li>Quotes and estimates as a PDF, signed online, instead of driving back for the contract</li>
                    <li>Before and after photos the client can see, so there's nothing to dispute</li>
                    <li>A clear view of who pays on time, and who doesn't</li>
                    <li>A schedule I change on the road, and it updates the rest of the job</li>
                    <li>The admin handled, so the time goes to the work</li>
                  </ul>
                </div>
                <div>
                  <h3>How it works with you</h3>
                  <ol>
                    <li>
                      <b>Look:</b> we walk through how you schedule, quote, bill and pay crews today.
                    </li>
                    <li>
                      <b>Set up:</b> I load your services, price lists and crews, and brand it as yours.
                    </li>
                    <li>
                      <b>Run:</b> your crews use it on their phones. I stay on call.
                    </li>
                  </ol>
                  <p className="lawn-cost">No monthly software subscription to me. Usage like card processing and text messages is paid directly to those providers.</p>
                </div>
              </div>
              <a className="pill" href="#contact">
                See it on your phone <span aria-hidden="true">→</span>
              </a>
            </Reveal>
          </div>
        </section>

        <OfferLadder />

        <section className="ct-about" id="about-ryan">
          <div className="wrap">
            <Reveal className="ct-about-grid">
              <img
                className="ct-about-photo"
                src="/img/ryan-pon-about-headshot.webp"
                width={704}
                height={1387}
                alt="Ryan Pon, owner of Landscape Specialists Ltd. in Edmonton"
                loading="lazy"
                decoding="async"
              />
              <div>
                <p className="kick">Who you'd be working with</p>
                <h2>
                  17 years of making the mistakes <span className="mark">so you don't.</span>
                </h2>
                <p className="ct-about-body">
                  I've built landscaping projects in Edmonton since 2009, from backyards to full developments, and I've made every mistake possible along the way. I took my first business loan at 21 and haven't needed one since my third year. Now I help contractors who are ready to scale build the systems I wish I'd had.
                </p>
                <a className="ct-about-more" href="/about">
                  Read my story <span aria-hidden="true">→</span>
                </a>
              </div>
            </Reveal>
          </div>
        </section>

        <section id="proof" className="ct-proof">
          <div className="wrap">
            <Reveal>
              <p className="kick">Proof</p>
              <h2>
                I built all of this <span className="mark">myself.</span>
              </h2>
              <p className="ct-lede">
                Nights and winters, while running a full-time landscaping crew and raising a family. Every site, portal and app below is mine and live today.
              </p>
            </Reveal>

            {GOOGLE_STATS.length ? (
              <Reveal className="ct-stats">
                {GOOGLE_STATS.map((s) => (
                  <div key={s.label}>
                    <b>{s.value}</b>
                    <span>{s.label}</span>
                  </div>
                ))}
              </Reveal>
            ) : null}

            <Reveal className="ct-links">
              {PROOF.map((item) => (
                <a key={item.name} className="ct-link" href={item.href} target={item.href.startsWith("http") && !item.href.startsWith(SITE) ? "_blank" : undefined} rel="noreferrer">
                  <b>
                    {item.name} <span aria-hidden="true">↗</span>
                  </b>
                  <span>{item.body}</span>
                </a>
              ))}
            </Reveal>

            <div id="inquiries" className="ct-inq">
              <Reveal className="ct-inq-grid">
                <div>
                  <p className="kick">Proof, from my own company</p>
                  <h3 className="ct-inq-title">
                    Website inquiries jumped <span className="mark">about 5×.</span>
                  </h3>
                  <p className="ct-inq-body">
                    These are new inquiries through the website of my own landscaping company, Landscape Specialists: people asking for an estimate, not booked jobs. From 2021 to 2025, on a Squarespace template, I averaged about 26 inquiries a year. In March 2026 I launched a site I rebuilt myself with AI, then added an instant-estimate tool in April. As of Dec 2026, I've had 139 inquiries, about 5 times that average.
                  </p>
                  <div className="ct-inq-stats">
                    <div>
                      <b>139</b>
                      <span>new inquiries in 2026, as of Dec</span>
                    </div>
                    <div>
                      <b>about 5×</b>
                      <span>the 2021–2025 average</span>
                    </div>
                    <div>
                      <b>about 26</b>
                      <span>a year on the old template, 2021–2025</span>
                    </div>
                  </div>
                </div>
                <figure className="ct-bars">
                  <ol aria-label="New website inquiries per year">
                    {INQUIRIES.map((row) => (
                      <li key={row.year} className={row.note ? "is-now" : undefined}>
                        <span className="ct-bar-year">
                          {row.year}
                          {row.note ? <small> {row.note}</small> : null}
                        </span>
                        <span className="ct-bar">
                          <i style={{ ["--w" as string]: `${(row.count / INQ_MAX) * 100}%` }} />
                        </span>
                        <b className="ct-bar-count">{row.count}</b>
                      </li>
                    ))}
                  </ol>
                  <figcaption>New website inquiries per year. 2026 is year-to-date as of Dec 2026.</figcaption>
                </figure>
              </Reveal>
            </div>

            <Reveal>
              <h3 className="ct-ba-title">Same company. Fixed website.</h3>
              <BeforeAfter />
              <p className="ct-ba-foot">Not just a new look. The old template averaged about 26 inquiries a year. The new site has 139 inquiries in 2026, and that count does not include phone calls.</p>
            </Reveal>
          </div>
          <BuilderPortal />
        </section>

        {LATEST_POSTS.length > 0 ? (
          <section className="from-blog">
            <div className="wrap">
              <h2>From the blog</h2>
              <PostGrid posts={LATEST_POSTS} />
            </div>
          </section>
        ) : null}

        <section id="faq">
          <div className="wrap">
            <Reveal>
              <p className="kick">Frequently asked questions</p>
              <h2>Straight answers.</h2>
              <div className="ct-faq">
                {FAQ.map(([q, a]) => (
                  <details key={q}>
                    <summary>{q}</summary>
                    <p>{a}</p>
                  </details>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        <section className="cta" id="contact">
          <div className="wrap">
            <div className="box ct-box">
              <Terrain />
              <div className="ct-box-copy">
                <h2>
                  Which one is costing you <span className="mark">the most?</span>
                </h2>
                <p className="ct-cta-sub">Tell me the one thing that eats the most time every week. I'll tell you honestly whether I can fix it.</p>
              </div>
              <div className="links ct-box-copy">
                <a className="pill lg-btn lg-mail" href={MAIL_HREF} onClick={onMailClick} data-state={mailFx}>
                  <LiquidFx />
                  <span className="lg-label" key={mailLabel}>{mailLabel}</span>
                  <span className="lg-ico" aria-hidden="true"><span className="lg-arr">→</span><LiquidCheck /></span>
                </a>
                <span className="lg-sr" role="status" aria-live="polite">{mailFx === "sent" ? "Opening email" : ""}</span>
              </div>
            </div>
          </div>
        </section>

        <ReviewForm lead="I spend about 2.5 hours at your business, then give you a written plan of what to fix first. The review is a paid, fixed price: $795 + GST. Half ($397.50 + GST) is credited once if you build with me within 30 days." />
      </main>

      <SiteFooter />
    </div>
  );
}
