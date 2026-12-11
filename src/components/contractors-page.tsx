import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import "@/fix.css";
import "@/contractors.css";

const SITE = "https://theryanpon.com/";
const URL = `${SITE}ai-for-contractors`;

// Hero headline endings: paperwork for the buried, the rest for owners who need more work.
const H_WORDS = ["paperwork", "follow-up", "marketing", "next job", "paperwork"];

// New website-form inquiries to Landscape Specialists (Ryan's own company), unique people per year,
// counted Dec 3, 2026. 2021–2025 on a Squarespace template; new self-built site launched March 2026.
const INQUIRIES = [
  { year: "2021", count: 21 },
  { year: "2022", count: 29 },
  { year: "2023", count: 23 },
  { year: "2024", count: 17 },
  { year: "2025", count: 39 },
  { year: "2026", count: 139, note: "to Dec" },
];
const INQ_MAX = 139;

const WORDS = ["estimates.", "timesheets.", "bookkeeping.", "scheduling.", "website.", "estimates."];

// Before → now. Each card flips on scroll (desktop), on hover, or on tap.
const CARDS = [
  ["A quote that takes three hours.", "Estimate templates that go out the same day."],
  ["Timesheets texted in, added up by hand.", "Hours logged by the crew, totalled for payroll."],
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

const BUILD = [
  "Estimate and quote templates",
  "Employee timesheets",
  "Accounting automation",
  "Crew scheduling",
  "Client and builder portals",
  "Full website builds that win clients",
];

const SERVICES = [
  {
    name: "Review",
    body: "I spend time with you and your office and find where the hours leak. You get a plain-English list of what to fix first, what it should save, and what to leave alone.",
  },
  {
    name: "Build",
    body: "I build it and hand it over working, around how your crew already runs. My goal is that once it's set up, it doesn't add new costs to your business.",
    list: BUILD,
  },
  {
    name: "Support",
    body: "Optional, with no contract. If you want me on, I can keep improving your leads, scheduling, invoicing, estimating, follow-ups and referrals.",
  },
];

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
  ["Can you build my website too?", "Yes. Full website builds are part of the Build step: designed for your trade, written to explain your work, and set up to show on Google."],
  ["What does it cost?", "It depends on the job. The review is a fixed price, so you know what you're getting before committing to anything bigger. My goal is that once you're set up, there are no added costs."],
  ["Do I have to pay monthly?", "No. Monthly support is optional, and you can stop any time."],
  ["Who will I actually be working with?", "Me. No team, no sales staff, no hand-off. I take 100% ownership of everything I set up."],
  ["Will AI replace my office staff?", "No. It takes the repetitive work off their desk so they handle more jobs and better customer service."],
  ["How long does setup take?", "Most single systems, like estimate templates or timesheets, are running within a few weeks."],
  ["Do you work outside Edmonton?", "Yes, remotely across Alberta and Canada. Edmonton-area clients get on-site visits."],
] as const;

const AREAS = ["Edmonton", "St. Albert", "Sherwood Park", "Spruce Grove", "Leduc"];

const SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "@id": `${URL}#service`,
      name: "AI and automation for contractors and trades",
      serviceType: "AI automation and website builds for trades businesses",
      url: URL,
      provider: { "@id": `${SITE}#ryan` },
      areaServed: [...AREAS.map((name) => ({ "@type": "City", name })), { "@type": "AdministrativeArea", name: "Alberta" }],
      audience: { "@type": "BusinessAudience", audienceType: "Contractors, trades and home builders" },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Services for trades",
        itemListElement: ["AI business review", ...BUILD, ...HVAC.map((item) => item.title), "Ongoing support retainer"].map((name) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name },
        })),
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
              Buried in paperwork, or need more work coming in? Every card is a problem I had running my own landscaping crew. {animated ? "Scroll and watch them flip." : "Tap one to see what it looks like now."} I'll do the same for your trade.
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

export function ContractorsPage() {
  const year = new Date().getFullYear();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
              <a href="#help">How I help</a>
            </li>
            <li className="hide-m">
              <a href="#proof">Proof</a>
            </li>
            <li className="hide-m">
              <a href="#faq">FAQ</a>
            </li>
            <li className="hide-m">
              <a href="/">About me</a>
            </li>
          </ul>
          <a className="pill" href="#contact">
            Hire me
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

        <section id="help">
          <div className="wrap ct-help">
            <Reveal>
              <p className="kick">How I help</p>
              <h2>A contractor who figured out the tech.</h2>
              <p className="ct-lede">
                Not a tech company that discovered construction. I run the office side and win new clients, so your crew can stay on the tools. Edmonton-based, no long contracts.
              </p>
            </Reveal>
            <Reveal className="ct-steps">
              {SERVICES.map((s, i) => (
                <article key={s.name} className="ct-step">
                  <span className="ct-num">0{i + 1}</span>
                  <div>
                    <h3>{s.name}</h3>
                    <p>{s.body}</p>
                    {s.list ? (
                      <ul className="ct-chips">
                        {s.list.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </article>
              ))}
            </Reveal>
          </div>
        </section>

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
                  <li>Monthly support is optional</li>
                </ul>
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
              <p className="ct-ba-foot">Drag to compare. Template on the left, hand-built on the right.</p>
            </Reveal>
          </div>
        </section>

        <section className="ct-who">
          <div className="wrap">
            <Reveal>
              <p className="kick">Who this is for</p>
              <p className="ct-who-text">
                Landscapers, excavation and grading, concrete, framers, roofers, electricians, plumbers, <a href="#hvac">HVAC</a>, home builders and small developers in {AREAS.slice(0, -1).join(", ")} and {AREAS[AREAS.length - 1]}. Usually 2 to 50 people, with the owner still involved in the day-to-day.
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
                <a className="pill" href="mailto:hello@theryanpon.com?subject=Help%20for%20my%20trades%20business">
                  hello@theryanpon.com <span aria-hidden="true">→</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <span>© {year} Ryan Pon · Edmonton, Alberta</span>
          <nav aria-label="Elsewhere">
            <a href="/">About Ryan</a>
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
