import { useEffect, useRef, useState, type FormEvent, type MouseEvent, type ReactNode, type RefObject } from "react";
import { BUSINESS_TYPES, REVIEW_TRADES, sendReviewRequest } from "@/lib/review-mail";
import { INQUIRIES, INQ_MAX } from "@/data/inquiries";
import { OfferLadder } from "@/components/offer-ladder";
import { AREA_SERVED, SITE } from "@/data/seo";
import { PaperworkScenes } from "@/components/paperwork-scene";
import { LiquidCheck, LiquidFx, LiquidRing, type FxState } from "@/components/LiquidFx";
import "@/fix.css";
import "@/contractors.css";
import "@/styles/liquid-glass.css";

const URL = `${SITE}ai-for-contractors`;
const MAIL_HREF = "mailto:hello@theryanpon.com?subject=Help%20for%20my%20trades%20business";

// Hero headline endings: paperwork for the buried, the rest for owners who need more work.
const H_WORDS = ["paperwork", "follow-up", "marketing", "next job", "paperwork"];

const WORDS = ["estimates.", "timesheets.", "bookkeeping.", "scheduling.", "website.", "estimates."];

// Before → now. Each card flips on scroll (desktop), on hover, or on tap.
const CARDS = [
  ["A quote that takes three hours.", "Estimate templates that go out the same day."],
  ["Timesheets texted in, added up by hand.", "Hours logged by the crew, totalled for your bookkeeper."],
  ["A shoebox of receipts every month-end.", "Invoices and receipts sorted into your books."],
  ["Scheduling by phone call at 9 p.m.", "The crew gets tomorrow's schedule automatically."],
  ['"Where\'s my lot at?" ten times a day.', "Builders check a live portal themselves."],
  ["A website that never brings in a call.", "A full site build that ranks and brings in work."],
] as const;

// Scatter positions in the card field (% of field), and tilt.
const SCATTER = [
  [0, 2, -5],
  [34, 8, 3],
  [68, 0, -2],
  [2, 52, 3],
  [35, 58, -4],
  [67, 50, 5],
] as const;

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
    href: `${SITE}#portal`,
    body: "Live job tracking my builders check instead of phoning me.",
  },
  {
    name: "Blabara",
    href: "https://blabara.com/",
    body: "An AI voice-typing app and its website, built with my brother.",
  },
];

const TRADES = ["Landscaping", "Excavation", "Concrete", "Framing", "Roofing", "Electrical", "Plumbing", "HVAC", "Home builders"];

// Practical HVAC outcomes. No prices, no tool names, no claimed client results.
const HVAC = [
  {
    kicker: "Reminders",
    title: "Filter and tune\u2011up follow\u2011ups",
    body: "Filter size and unit info stay on each customer's file. Filter-change reminders go out when they're due, and spring A/C and fall furnace tune-ups get a nudge to book.",
  },
  {
    kicker: "Commercial",
    title: "Maintenance across buildings",
    body: "Unit lists, filter specs and the recurring maintenance dates for every building sit in one place, instead of a spreadsheet someone has to keep current by hand.",
  },
  {
    kicker: "Office",
    title: "Parts, quotes and portals",
    body: "Part numbers go on the work order. Maintenance quotes and work orders get written from the visit. Invoices get built and uploaded to the commercial customer's portal.",
  },
] as const;

const FAQ = [
  ["Do I need to be good with computers?", "No. If you can text, you can use what I build. I train you and your office on it."],
  ["Can you build my website too?", "Yes. After the review you can pick a Website Rebuild on its own, or include it in Core with a full custom CRM. Either way it is designed for your trade, written to explain your work, and set up to show on Google."],
  ["Can you build a CRM for my company?", "Yes. After the review you can pick an Entry-Level CRM, or go to Core for a full custom CRM: one place for leads, quotes, jobs, customers and follow-ups, set up around how your company already works, and branded as yours."],
  ["What does it cost?", "The Company Review is a fixed $795 + GST: about 2.5 hours on site, plus a written plan. Travel across Edmonton and the Henday ring is included. Outside it, travel is $1.00/km + GST. After the review, I quote the rest around what your company actually needs, so you see the full price before you commit. A one-time credit of half the review ($397.50 + GST) applies toward a build within 30 days. It never stacks, and it never applies to support visits."],
  ["Do I have to pay monthly?", "No. There's no monthly fee from me. You pay your hosting straight to the host. Year-1 Care Plan is included with Core, and renewal after year 1 is optional. On-site support is booked per visit. Website upkeep, SEO and AI are optional add-ons if you want them."],
  ["What do I own?", "You own your website, your domain and your data. The CRM is a lifetime licence, with no monthly fee from me. I keep the underlying code. Year-1 Care Plan is included with Core. Renewal after year 1 is optional."],
  ["Who will I actually be working with?", "Me. No team, no sales staff, no hand-off. I take 100% ownership of everything I set up."],
  ["Will AI replace my office staff?", "No. It takes the repetitive work off their desk so they handle more jobs and better customer service."],
  ["How long does setup take?", "A Website Rebuild or an Entry-Level CRM is usually running within a few weeks. Core takes longer. I tell you the timing before you commit."],
  ["Do you work outside Edmonton?", "Yes. I meet in person across Edmonton, St. Albert, Sherwood Park, Spruce Grove, Leduc and Nisku. The Company Review includes travel across Edmonton and the Henday ring. Outside it, travel is $1.00/km + GST. I also work with contractors in Calgary, and the rest of Alberta and Canada, remotely."],
  ["What's a CRM, and do I need one?", "It's one app for your customers, schedule, quotes, invoices and crew pay. If you have recurring customers and anyone working besides you, you already run one; it's just spread across texts, spreadsheets and paper."],
  ["Will my crews actually use it?", "It's built for phones first, with big buttons, and it keeps working on weak signal: check-ins and photos save on the phone and send when signal comes back."],
  ["Can it handle subcontractors, not just employees?", "Yes, that's how I built it. Subs get their own app with their route and their pay. They never see your customer's phone number, email or your prices, and it tracks their WCB clearance and insurance dates."],
] as const;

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
  "Entry-Level CRM",
  "Core: Website Rebuild + Full Custom CRM",
  "Timesheets, Alberta overtime and bookkeeper export",
  "Website Upkeep and SEO",
  "AI and automations",
  "Care Plan renewal",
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
        "A website that gets found on Google and a custom CRM for leads, quotes, jobs, scheduling, invoicing, a crew app and a client portal. Lifetime licence for the CRM, no monthly fee from Ryan. The client owns the website, domain and data. Ryan keeps the underlying code. Year-1 Care Plan is included with Core. Starts with a fixed-price Company Review; everything else is quoted after the review.",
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
          ...[...LADDER_SERVICES, ...HVAC.map((item) => item.title)].map((name) => ({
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

/** Scroll progress (0–1) through a tall section whose child is sticky. */
function useStageProgress(ref: RefObject<HTMLElement | null>, active: boolean) {
  const [p, setP] = useState(0);
  useEffect(() => {
    if (!active) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const run = el.offsetHeight - window.innerHeight;
      setP(run > 0 ? Math.min(1, Math.max(0, -r.top / run)) : 0);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [ref, active]);
  return p;
}

function CardField() {
  const reduce = useReducedMotion();
  const [wide, setWide] = useState(false);
  const [tapped, setTapped] = useState<Record<number, boolean>>({});
  const stage = useRef<HTMLElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 861px)");
    setWide(mq.matches);
    const on = () => setWide(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const animated = wide && !reduce;
  const p = useStageProgress(stage, animated);
  const n = CARDS.length;
  const stacked = animated && p > 0.82;
  const flippedCount = CARDS.filter((_, i) => tapped[i] || (animated && p > 0.08 + (i / n) * 0.66)).length;

  return (
    <section ref={stage} className={`fp-stage${animated ? " is-animated" : ""}`} aria-label="Before and after">
      <div className="fp-sticky">
        <div className="wrap fp-grid">
          <div className="fp-copy">
            <p className="kick">Edmonton · Contractor since 2009</p>
            <h1>
              <span className="vh">The job's done. The paperwork, the follow-up, the marketing and the next job aren't.</span>
              <span aria-hidden="true">
                The job's done.{" "}
                <span className="fp-accent">
                  The{" "}
                  <span className="fp-h-rot">
                    <span className="fp-h-track">
                      {H_WORDS.map((w, i) => (
                        <span key={`${w}-${i}`}>{w}</span>
                      ))}
                    </span>
                  </span>
                </span>{" "}
                isn't.
              </span>
            </h1>
            <p className="fp-rot-line">
              I automate your{" "}
              <span className="fp-rot" aria-hidden="true">
                <span className="fp-rot-track">
                  {WORDS.map((w, i) => (
                    <span key={`${w}-${i}`}>{w}</span>
                  ))}
                </span>
              </span>
              <span className="vh">estimates, timesheets, bookkeeping, scheduling and website.</span>
            </p>
            <p className="fp-sub">
              Buried in paperwork, or need more work coming in? Every card is a problem I had running my own landscaping crew.{" "}
              <span className={animated ? undefined : "vh"}>Scroll and watch them flip.</span>
              <span className={animated ? "vh" : undefined}>Tap one to see what it looks like now.</span> I'll do the same for your trade.
            </p>
            <p className="fp-alt">
              <a href="/ai-for-small-business">Not a trade? See AI for small business</a>
            </p>
            <div className="fp-meter" aria-hidden="true">
              <span className="fp-meter-bar">
                <i style={{ width: `${(flippedCount / n) * 100}%` }} />
              </span>
              <b>
                {flippedCount} of {n} fixed
              </b>
            </div>
          </div>

          <div className={`fp-field${stacked ? " is-stacked" : ""}`}>
            {CARDS.map(([before, now], i) => {
              const flipped = !!tapped[i] || (animated && p > 0.08 + (i / n) * 0.66);
              const [x, y, r] = SCATTER[i];
              const style = animated
                ? stacked
                  ? { left: "34%", top: `${24 + i * 2.2}%`, rotate: `${(i % 2 ? 1 : -1) * (i * 0.8)}deg`, zIndex: i + 1 }
                  : { left: `${x}%`, top: `${y}%`, rotate: `${r}deg`, zIndex: i + 1 }
                : undefined;
              return (
                <button
                  key={before}
                  type="button"
                  className={`fp-card${flipped ? " is-flipped" : ""}`}
                  style={style}
                  aria-pressed={flipped}
                  aria-label={`Before: ${before} Now: ${now}`}
                  onClick={() => setTapped((t) => ({ ...t, [i]: !t[i] }))}
                >
                  <span className="fp-in">
                    <span className={`fp-face fp-front${i % 2 ? " alt" : ""}`}>
                      <span className="fp-tag bad">Before</span>
                      <span className="fp-text">{before}</span>
                    </span>
                    <span className={`fp-face fp-back${i % 2 ? " alt" : ""}`}>
                      <span className="fp-tag">Now</span>
                      <span className="fp-text">{now}</span>
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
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

function ReviewForm() {
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);
  const [fx, setFx] = useState<FxState>("idle");
  const [formError, setFormError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [businessType, setBusinessType] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (fx === "sending") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const company = String(data.get("company") ?? "").trim();
    const website = String(data.get("website") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const businessTypeValue = String(data.get("businessType") ?? "").trim();
    const trade = businessTypeValue === "Trades & construction" ? String(data.get("trade") ?? "").trim() : "";
    const leak = String(data.get("leak") ?? "").trim();
    const companyFax = String(data.get("companyFax") ?? "");
    const next: Record<string, string> = {};
    if (!name) next.name = "Add your name.";
    if (!company) next.company = "Add your company.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "That email doesn't look right.";
    if (!businessTypeValue) next.businessType = "Pick a type of business.";
    if (businessTypeValue === "Trades & construction" && !trade) next.trade = "Pick a trade.";
    setErrors(next);
    setFormError("");
    if (Object.keys(next).length) return;
    setPending(true);
    setFx("sending");
    const t0 = performance.now();
    try {
      const result = await sendReviewRequest({
        data: { name, company, website, email, phone, businessType: businessTypeValue, trade, leak, companyFax },
      });
      const left = 1200 - (performance.now() - t0);
      if (left > 0) await new Promise((r) => setTimeout(r, left));
      if (result.ok) {
        setFx("sent");
        setSent(true);
        return;
      }
      setFx("error");
      setFormError("send");
      setTimeout(() => setFx((f) => (f === "error" ? "idle" : f)), 600);
    } catch {
      const left = 1200 - (performance.now() - t0);
      if (left > 0) await new Promise((r) => setTimeout(r, left));
      setFx("error");
      setFormError("send");
      setTimeout(() => setFx((f) => (f === "error" ? "idle" : f)), 600);
    } finally {
      setPending(false);
    }
  }

  const label = sent ? "Sent" : pending ? "Sending" : "Book a company review";

  return (
    <section className="review-wrap" id="review">
      <div className="wrap">
        <form className="review" onSubmit={onSubmit} noValidate>
          <p className="review-pill">Paid, fixed price: $795 + GST</p>
              <h2>
                Book a company review. <span>$795 + GST.</span>
              </h2>
              <p className="review-lead">About 2.5 hours on site, plus a written plan of what to fix first. The review is a paid, fixed price: $795 + GST. Travel across Edmonton and the Henday ring is included. Outside it, travel is $1.00/km + GST. A one-time credit of half the review ($397.50 + GST) applies toward a build within 30 days. It never stacks, and it never applies to support visits.</p>
              <p className="review-mail">
                Or email <a href="mailto:hello@theryanpon.com">hello@theryanpon.com</a>
              </p>
              <label>
                Name
                <input name="name" autoComplete="name" required aria-invalid={errors.name ? true : undefined} />
                {errors.name ? <small>{errors.name}</small> : null}
              </label>
              <label>
                Company
                <input name="company" autoComplete="organization" required aria-invalid={errors.company ? true : undefined} />
                {errors.company ? <small>{errors.company}</small> : null}
              </label>
              <label>
                Company website
                <input name="website" inputMode="url" autoComplete="url" placeholder="yourcompany.ca" />
              </label>
              <label>
                Email
                <input name="email" type="email" autoComplete="email" required aria-invalid={errors.email ? true : undefined} />
                {errors.email ? <small>{errors.email}</small> : null}
              </label>
              <label>
                Phone
                <input name="phone" type="tel" autoComplete="tel" />
              </label>
              <label>
                Type of business
                <select
                  name="businessType"
                  value={businessType}
                  required
                  aria-invalid={errors.businessType ? true : undefined}
                  onChange={(event) => setBusinessType(event.target.value)}
                >
                  <option value="">Choose one</option>
                  {BUSINESS_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
                {errors.businessType ? <small>{errors.businessType}</small> : null}
              </label>
              {businessType === "Trades & construction" ? (
                <label>
                  Trade
                  <select name="trade" defaultValue="" required aria-invalid={errors.trade ? true : undefined}>
                    <option value="">Choose a trade</option>
                    {REVIEW_TRADES.map((trade) => (
                      <option key={trade} value={trade}>
                        {trade}
                      </option>
                    ))}
                  </select>
                  {errors.trade ? <small>{errors.trade}</small> : null}
                </label>
              ) : null}
              <label>
                Biggest leak right now
                <textarea name="leak" rows={4} placeholder="Quotes take forever, leads go cold, crew hours are a mess..." />
              </label>
              <label className="review-hp" aria-hidden="true">
                Company fax
                <input name="companyFax" tabIndex={-1} autoComplete="off" />
              </label>
              {formError ? (
                <p className="review-error" role="alert">
                  That didn't send. Please try again, or email me at <a href="mailto:hello@theryanpon.com">hello@theryanpon.com</a>.
                </p>
              ) : null}
              <button className="review-send lg-btn" type="submit" disabled={pending || sent} data-state={fx} aria-busy={fx === "sending"}>
                <LiquidFx />
                <span className="lg-label" key={label}>{label}</span>
                <span className="lg-orb" aria-hidden="true">
                  <span className="lg-arr">→</span>
                  <LiquidRing />
                  <LiquidCheck />
                </span>
              </button>
              <span className="lg-sr" role="status" aria-live="polite">{fx === "sent" ? "Sent" : ""}</span>
              {sent ? <p className="review-note">Thanks, got it.</p> : null}
              <p className="review-note">
                I'll only use this to reply about your review. <a href="/privacy">See the privacy page.</a>
              </p>
        </form>
      </div>
    </section>
  );
}

export function ContractorsPage() {
  const year = new Date().getFullYear();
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

      <header className={`top${scrolled ? " scrolled" : ""}`}>
        <div className="wrap">
          <a className="logo" href="/">
            ryan pon
          </a>
          <ul className="nav">
            <li className="hide-m">
              <a href="#ladder">How I help</a>
            </li>
            <li className="hide-m">
              <a href="#proof">Proof</a>
            </li>
            <li className="hide-m">
              <a href="#faq">FAQ</a>
            </li>
            <li className="nav-about">
              <a href="/about">About</a>
            </li>
          </ul>
          <a className="pill book" href="#review">
            Book a company review
          </a>
        </div>
      </header>

      <main>
        <CardField />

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
                I stopped running landscape maintenance crews in Edmonton for 17 years. Scheduling was about ten times the work of landscape construction, and chasing invoices was too. I started maintenance again in 2026, once I could build a custom CRM around the problems I already knew. It's in testing with my own company, and I can set the same thing up for yours.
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

        <section className="ct-solo">
          <div className="wrap">
            <Reveal className="ct-solo-grid">
              <div>
                <p className="kick">No team. No sales pitch.</p>
                <h2>
                  Just me, <span className="mark" style={{ whiteSpace: "nowrap" }}>one-on-one.</span>
                </h2>
              </div>
              <div className="ct-solo-copy">
                <p className="lead">
                  I work by myself, so I take 100% ownership of everything I set up. There's no sales team and no hand-off to someone you've never met.
                </p>
                <p>
                  Think of it as one-on-one mentorship. I want your business to succeed, because your results become my portfolio and your referrals bring me my next client. It's the same way I built my landscaping business.
                </p>
                <ul className="ct-promises">
                  <li>No added costs after setup</li>
                  <li>100% ownership, one person</li>
                </ul>
              </div>
            </Reveal>
          </div>
        </section>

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
                <a key={item.name} className="ct-link" href={item.href} target={item.href.startsWith(SITE) ? undefined : "_blank"} rel="noreferrer">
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
                      <span>the 2021 to 2025 average</span>
                    </div>
                    <div>
                      <b>about 26</b>
                      <span>a year on the old template, 2021 to 2025</span>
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
        </section>

        <section id="crm" className="ct-solo">
          <div className="wrap">
            <Reveal className="ct-solo-grid">
              <div>
                <p className="kick">Who needs a CRM?</p>
                <h2>
                  One place for every <span className="mark" style={{ whiteSpace: "nowrap" }}>customer.</span>
                </h2>
              </div>
              <div className="ct-solo-copy">
                <p className="lead">
                  A CRM keeps each customer's details, quotes and notes together. You need one when that info gets lost between people. Sales promised it, but it wasn't in the quote. The crew never got the notes.
                </p>
                <p>
                  When I sold solar, I used a big all-in-one CRM for two years. I only needed part of it, and the extra features got in the way. So I build yours around how your company already works. Already using a job app you like? I'll build around it instead of replacing it.
                </p>
                <p>Working solo on quick one-off jobs? You probably don't need one. Signs you do:</p>
                <ul className="ct-promises">
                  <li>More than one person deals with each customer</li>
                  <li>Weeks between first call and signed quote</li>
                  <li>Leads and follow-ups slip</li>
                  <li>Repeat or seasonal customers who need reminders</li>
                </ul>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="ct-who">
          <div className="wrap">
            <Reveal>
              <p className="kick">Who this is for</p>
              <p className="ct-who-text">
                Landscapers, excavation and grading, concrete, framers, roofers, electricians, plumbers, <a href="#hvac">HVAC</a>, home builders and small developers in Edmonton, St. Albert, Sherwood Park, Spruce Grove, Leduc, Nisku and Calgary. Any size, from one crew up, with the owner still involved in the day-to-day.
              </p>
            </Reveal>
          </div>
        </section>

        <section id="hvac" aria-labelledby="hvac-title">
          <div className="wrap">
            <Reveal>
              <p className="kick">For HVAC shops</p>
              <h2 id="hvac-title">The service file, the season, the paperwork.</h2>
              <p className="ct-lede">
                Three jobs for a heating and cooling company: who is due for a filter or a tune-up, which units are due at which building, and the paperwork after the truck is back.
              </p>
            </Reveal>
            <Reveal className="ct-hvac-grid">
              {HVAC.map((item) => (
                <article key={item.title} className="ct-hvac-card">
                  <span className="ct-hvac-kicker">{item.kicker}</span>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </article>
              ))}
            </Reveal>
          </div>
        </section>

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
                  Hand me <span className="mark">your worst card.</span>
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

        <ReviewForm />
      </main>

      <footer>
        <div className="wrap">
          <span>© {year} Ryan Pon · Edmonton, Alberta</span>
          <nav aria-label="Elsewhere">
            <a href="/about">About Ryan</a>
            <a href="/ai-for-small-business">Not a trade? See AI for small business</a>
            <a href="https://landscapespecialists.ca/" target="_blank" rel="noreferrer">
              Landscape Specialists
            </a>
            <a href="https://blabara.com/" target="_blank" rel="noreferrer">
              Blabara
            </a>
            <a href="/privacy">Privacy</a>
            <a href="https://www.linkedin.com/in/theryanpon" target="_blank" rel="noreferrer">
              LinkedIn
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
