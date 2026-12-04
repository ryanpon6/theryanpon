import { useEffect, useState } from "react";
import "@/fix.css";
import "@/contractors.css";

const SITE = "https://theryanpon.com/";
const URL = `${SITE}ai-for-contractors`;

const PAINS = [
  "You're writing quotes at the kitchen table at 10 p.m.",
  'Your phone rings all day with "where are we at?" calls.',
  "Your website hasn't brought in a real lead in years.",
  "Invoices go out late because the paperwork piles up.",
  "You know AI could help, but you don't have time to figure out where to start.",
];

const SERVICES = [
  {
    name: "AI business review",
    body: "I spend time with you and your office to find where hours are leaking: quoting, scheduling, follow-ups, paperwork, marketing. You get a short, plain-English list of what to automate first, what it should save you, and what to leave alone.",
  },
  {
    name: "Done-for-you setup",
    body: "I build it and hand it over working. Quoting systems, customer and builder portals, follow-up automations, job tracking, and websites that actually explain your work. Built around how your crew already works, not the other way around.",
  },
  {
    name: "Ongoing support",
    body: "A monthly retainer to keep things running, fix what breaks, and add the next improvement as your business grows. One person to call who already knows your setup.",
  },
];

const RESULTS = [
  ["A quote takes three hours", "Quotes go out the same day, in minutes"],
  ["Builders phone to ask where their lot is at", "They check a live portal themselves"],
  ["Website never brings in a call", "A site that explains your work and ranks locally"],
  ["Crew updates live in texts and memory", "Photos and progress logged by job, searchable"],
] as const;

const WHY = [
  ["I speak trades.", "Holdbacks, grade certificates, builder schedules, freeze-up. No explaining your business to a marketer who has never been on site."],
  ["Do it right the first time.", "Same standard I hold my crew to. If my name is on it, I own it."],
  ["Edmonton-based.", "I can sit in your office or your truck."],
  ["No long contracts.", "Start with a review. Keep going only if it's paying off."],
] as const;

const FAQ = [
  ["Do I need to be good with computers?", "No. If you can text, you can use what I build. I train you and your office on it."],
  ["What does it cost?", "It depends on the job. The review is a fixed price, so you know what you're getting before committing to anything bigger."],
  ["Will AI replace my office staff?", "No. It takes the repetitive work off their desk so they handle more jobs and better customer service."],
  ["How long does setup take?", "Most single systems, like a quoting tool or follow-up automation, are running within a few weeks."],
  ["Do you work outside Edmonton?", "Yes, remotely across Alberta and Canada. Edmonton-area clients get on-site visits."],
] as const;

const AREAS = ["Edmonton", "St. Albert", "Sherwood Park", "Spruce Grove", "Leduc"];

const SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Service",
      "@id": `${URL}#service`,
      name: "AI for Contractors and Trades",
      serviceType: "AI automation consulting for trades businesses",
      url: URL,
      provider: { "@id": `${SITE}#ryan` },
      areaServed: [
        ...AREAS.map((name) => ({ "@type": "City", name })),
        { "@type": "AdministrativeArea", name: "Alberta" },
      ],
      audience: { "@type": "BusinessAudience", audienceType: "Contractors, trades and home builders" },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "AI services for trades",
        itemListElement: SERVICES.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.name } })),
      },
    },
    {
      "@type": "FAQPage",
      "@id": `${URL}#faq`,
      mainEntity: FAQ.map(([q, a]) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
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
              <a href="#services">Services</a>
            </li>
            <li className="hide-m">
              <a href="#results">Results</a>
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
        <section className="ct-hero" aria-label="Introduction">
          <div className="wrap">
            <p className="kick">Edmonton · Contractor since 2009</p>
            <h1>
              AI for contractors and trades, <span className="mark">from someone who still runs a crew.</span>
            </h1>
            <div className="ct-intro">
              <p>
                I've run a landscaping and rough grading company in Edmonton since 2009. For most of those years I did every job myself: estimates, invoices, hiring, marketing, chasing builders for lot updates, and running equipment on site.
              </p>
              <p>
                Over the last few years I've used AI to take a lot of that off my plate. Quotes that used to take three hours now take minutes. Builders check their own lot status instead of calling me. My nights are mine again.
              </p>
              <p className="ct-strong">I'm not a tech company that discovered construction. I'm a contractor who figured out the tech. Now I set it up for other trades.</p>
            </div>
            <a className="pill" href="#contact">
              Tell me what's eating your time <span aria-hidden="true">→</span>
            </a>
          </div>
        </section>

        <section className="ct-pains">
          <div className="wrap">
            <p className="kick">Sound familiar?</p>
            <h2>The work gets done. The office work doesn't.</h2>
            <ul className="ct-list">
              {PAINS.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        </section>

        <section id="services">
          <div className="wrap">
            <p className="kick">What I do for trades businesses</p>
            <h2>Find it. Build it. Keep it running.</h2>
            <div className="ct-cards">
              {SERVICES.map((s, i) => (
                <article key={s.name} className="ct-card">
                  <span className="ct-num">0{i + 1}</span>
                  <h3>{s.name}</h3>
                  <p>{s.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="results">
          <div className="wrap">
            <p className="kick">What it looks like on real jobs</p>
            <h2>Before and after.</h2>
            <div className="ct-table" role="table" aria-label="Problems and what changes">
              <div className="ct-row ct-th" role="row">
                <span role="columnheader">The problem</span>
                <span role="columnheader">What changes</span>
              </div>
              {RESULTS.map(([before, after]) => (
                <div className="ct-row" role="row" key={before}>
                  <span role="cell" className="ct-before">
                    {before}
                  </span>
                  <span role="cell" className="ct-after">
                    {after}
                  </span>
                </div>
              ))}
            </div>
            <p className="ct-note">Every system I sell, I've run on my own company first. If it didn't save me time, you won't see it.</p>
          </div>
        </section>

        <section className="ct-why">
          <div className="wrap">
            <p className="kick">Why a contractor instead of an agency</p>
            <h2>I've stood where you're standing.</h2>
            <dl className="ct-why-grid">
              {WHY.map(([t, d]) => (
                <div key={t}>
                  <dt>{t}</dt>
                  <dd>{d}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="ct-who">
          <div className="wrap">
            <p className="kick">Who this is for</p>
            <p className="ct-who-text">
              Landscapers, excavation and grading, concrete, framers, roofers, electricians, plumbers, HVAC, home builders and small developers in {AREAS.slice(0, -1).join(", ")} and {AREAS[AREAS.length - 1]}. Usually 2 to 50 people, with the owner still involved in the day-to-day.
            </p>
          </div>
        </section>

        <section id="faq">
          <div className="wrap">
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
          </div>
        </section>

        <section className="cta" id="contact">
          <div className="wrap">
            <div className="box">
              <div>
                <h2>What's broken in your business?</h2>
                <p className="ct-cta-sub">Tell me the one thing that eats the most time every week. I'll tell you honestly whether AI can fix it.</p>
              </div>
              <div className="links">
                <a className="pill" href="mailto:hello@theryanpon.com?subject=AI%20for%20my%20trades%20business">
                  hello@theryanpon.com <span aria-hidden="true">→</span>
                </a>
                <a className="tel" href="tel:+17807090358">
                  (780) 709-0358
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
            <a href="https://www.linkedin.com/in/theryanpon" target="_blank" rel="noreferrer">
              LinkedIn
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
