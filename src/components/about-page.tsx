import { useEffect, useRef, useState, type ReactNode } from "react";
import { EDMONTON_ADDRESS, PERSON_JOB_TITLE, SAME_AS, SITE } from "@/data/seo";
import "@/fix.css";
import "@/contractors.css";
import "@/about.css";

const HEADSHOT = "/img/ryan-pon-about-headshot.webp";
const ALT = "Ryan Pon, owner of Landscape Specialists Ltd. in Edmonton";

const PAGE = `${SITE}about`;

const SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "AboutPage",
      "@id": `${PAGE}#webpage`,
      url: PAGE,
      name: "About Ryan Pon | Edmonton Contractor Since 2009",
      description:
        "Ryan Pon has run Landscape Specialists in Edmonton since 2009. Now he helps contractors ready to scale fix their systems, starting with a Company Review.",
      dateModified: "2026-12-16",
      inLanguage: "en-CA",
      isPartOf: { "@id": `${SITE}#website` },
      about: { "@id": `${SITE}#ryan` },
      mainEntity: { "@id": `${SITE}#ryan` },
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: `${SITE}img/ryan-pon-about-headshot.webp`,
        width: 704,
        height: 1387,
        caption: "Ryan Pon, owner of Landscape Specialists Ltd. in Edmonton",
      },
    },
    {
      "@type": "Person",
      "@id": `${SITE}#ryan`,
      name: "Ryan Pon",
      url: SITE,
      jobTitle: PERSON_JOB_TITLE,
      email: "mailto:hello@theryanpon.com",
      address: EDMONTON_ADDRESS,
      birthPlace: { "@type": "Country", name: "South Africa" },
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "Northern Alberta Institute of Technology (NAIT)",
        url: "https://www.nait.ca/",
      },
      hasCredential: {
        "@type": "EducationalOccupationalCredential",
        credentialCategory: "Diploma",
        name: "Landscape Architectural Technology",
        recognizedBy: { "@type": "CollegeOrUniversity", name: "Northern Alberta Institute of Technology (NAIT)" },
      },
      worksFor: {
        "@type": "Organization",
        "@id": "https://landscapespecialists.ca/#organization",
        name: "Landscape Specialists Ltd.",
        url: "https://landscapespecialists.ca/",
      },
      sameAs: SAME_AS,
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE },
        { "@type": "ListItem", position: 2, name: "About Ryan", item: PAGE },
      ],
    },
  ],
};

const WORK = [
  {
    title: "Straight answers.",
    body: "I don't do hype, and I don't waste your time. If something won't help your company, I'll tell you.",
  },
  {
    title: "Fix it once.",
    body: "When something breaks, I want to know why, then set it up so it doesn't happen again. One fix you can count on beats ten patches.",
  },
  {
    title: "The details matter.",
    body: "How a quote reads, how a page looks, how a schedule flows on a phone in the truck. Small things are what customers notice.",
  },
] as const;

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

export function AboutPage() {
  const year = new Date().getFullYear();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="fix ct ab">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(SCHEMA) }} />
      <header className={`top${scrolled ? " scrolled" : ""}`}>
        <div className="wrap">
          <a className="logo" href="/">
            ryan pon
          </a>
          <ul className="nav">
            <li className="hide-m">
              <a href="/ai-for-contractors#ladder">How I help</a>
            </li>
            <li className="hide-m">
              <a href="/ai-for-contractors#proof">Proof</a>
            </li>
            <li className="hide-m">
              <a href="/ai-for-contractors#faq">FAQ</a>
            </li>
            <li className="nav-about">
              <a href="/about" aria-current="page">
                About
              </a>
            </li>
          </ul>
          <a className="pill book" href="/ai-for-contractors#review">
            Book a company review
          </a>
        </div>
      </header>

      <main>
        <section className="ab-hero">
          <div className="wrap ab-hero-grid">
            <figure className="ab-portrait">
              <img src={HEADSHOT} width={704} height={1387} alt={ALT} decoding="async" fetchPriority="high" />
              <figcaption>Ryan Pon · Owner, Landscape Specialists Ltd. · Edmonton, Alberta</figcaption>
            </figure>
            <div>
              <p className="kick">About me</p>
              <h1>I've made every mistake in this business. That's the point.</h1>
              <p className="ct-lede">
                For the last 17 years I've built landscaping projects from scratch, from residential yards to full development projects. I've made every mistake possible, and I learned firsthand what makes a project succeed, financially too. I took my first business loan at 21. After my first three years, I never needed another one.
              </p>
              <p className="ab-next">Now I want to take that experience to other companies that are ready to scale. That's why I started this.</p>
              <div className="ab-actions">
                <a className="pill" href="/ai-for-contractors#review">
                  Book a company review <span aria-hidden="true">→</span>
                </a>
                <a className="ghost" href="/ai-for-contractors#ladder">
                  See how I help
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="ab-band">
          <div className="wrap">
            <Reveal>
              <p className="kick">The short version</p>
              <h2>
                Cut half the year off. <span className="mark">Kept the profit and the crew.</span>
              </h2>
              <div className="ab-prose">
                <p>
                  I started Landscape Specialists running full-year, including commercial snow removal for West Edmonton Mall, Southgate Mall, and private commercial parking lots. I hated it. Being on call all winter, letting the weather dictate every shift, and grinding for thin margins wasn't the life I wanted.
                </p>
                <p>
                  So I had to figure out how to work half the year, cutting 50% off my schedule, while still turning a profit and carrying salaries for my guys. Today we work through hundreds of builder lots and private yards in about six months: sod, grading, irrigation, pavers, retaining walls, fences and planting, for home builders, developers and homeowners.
                </p>
                <p>
                  I built that model the hard way, running everything manually myself and staying on site. Now that AI is here, I wish I'd had it more than ten years ago. If I could figure out how to cut half my year off manually without AI, any contractor can use these systems to buy back their time and get more done.
                </p>
                <p>
                  When the season ends, I don't coast. I use the winter to fix what slowed us down: better estimates, cleaner scheduling, simpler paperwork, and software built around how a real crew works.
                </p>
                <p>
                  I've been doing this since 2009. I was born in South Africa, moved to Canada at eight, and started in landscaping as a summer student. I later earned a Diploma in Landscape Architectural Technology from NAIT, so design and drainage aren't guesswork for me.
                </p>
              </div>
            </Reveal>
          </div>
        </section>

        <section>
          <div className="wrap">
            <Reveal>
              <p className="kick">How I work</p>
              <h2>
                Practical, direct, <span className="mark">and no fluff.</span>
              </h2>
              <ul className="ab-cards">
                {WORK.map((item) => (
                  <li key={item.title}>
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                  </li>
                ))}
              </ul>
              <p className="ab-stand">I work by myself, so the person you talk to is the person doing the work. If my name is on it, I stand behind it.</p>
            </Reveal>
          </div>
        </section>

        <section className="ab-band">
          <div className="wrap">
            <Reveal>
              <p className="kick">Why contractors</p>
              <h2>
                I've sat <span className="mark">where you sit.</span>
              </h2>
              <div className="ab-prose">
                <p>
                  Most people who sell systems to contractors have never run a crew, priced a job on a plot plan, or waited on a builder's payment. Most contractors don't have time to sort through software on their own. I live in both worlds, and that's rare.
                </p>
                <p>
                  I know what it's like to come home after a full day on site and still have an hour or two of quotes and invoices waiting. I built my own systems to get those evenings back with my family. I can help you do the same, without the long contracts or the bloated software.
                </p>
              </div>
            </Reveal>
          </div>
        </section>

        <section className="ab-where">
          <div className="wrap">
            <Reveal>
              <p className="kick">Where I work</p>
              <h2>
                Local, and <span className="mark">happy to meet.</span>
              </h2>
              <p className="ab-prose">
                I work with contractors across Edmonton, Leduc, Nisku, Sherwood Park, Spruce Grove and St. Albert, and can meet in person. I also work remotely with contractors in Calgary.
              </p>
            </Reveal>
          </div>
        </section>

        <section className="ab-off">
          <div className="wrap">
            <Reveal>
              <p className="kick">Off the clock</p>
              <p className="quote">Family comes first. That's the whole reason I care about running a business that doesn't take over your life.</p>
            </Reveal>
          </div>
        </section>

        <section className="cta">
          <div className="wrap">
            <div className="box">
              <div>
                <h2>
                  Start with a <span className="mark">Company Review.</span>
                </h2>
                <p className="ab-cta-body">
                  A fixed-price look at how your company runs today: about 2.5 hours on site, plus a written plan of what to fix first. $795 + GST. Travel across Edmonton and the Henday ring is included. Outside it, travel is $1.00/km + GST. A one-time credit of half the review ($397.50 + GST) applies toward a build within 30 days. It never stacks, and it never applies to support visits.
                </p>
                <p className="ab-cta-sub">Tell me the one thing that eats the most time every week. I'll tell you honestly whether I can fix it.</p>
              </div>
              <div className="links">
                <a className="pill" href="/ai-for-contractors#review">
                  Book a company review <span aria-hidden="true">→</span>
                </a>
                <a className="ab-mail" href="mailto:hello@theryanpon.com">
                  Email me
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
            <a href="/about" aria-current="page">
              About Ryan
            </a>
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
