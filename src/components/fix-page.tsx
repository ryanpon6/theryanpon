import { useEffect, useRef, useState, type ReactNode } from "react";
import { GrowthRings } from "@/components/growth-rings";
import { ReviewForm } from "@/components/review-form";
import { Section2 } from "@/components/section2/runway-stage";
import { StartSmallStrip } from "@/components/start-small-strip";
import { AREA_SERVED, EDMONTON_ADDRESS, PERSON_JOB_TITLE, PRACTICE_DESCRIPTION, SAME_AS } from "@/data/seo";
import "@/fix.css";
import "@/section2.css";
import "@/styles/liquid-glass.css";

const WORDS = ["websites.", "quotes.", "projects.", "marketing.", "sales.", "apps.", "busywork."];




const SKILLS = [
  "Entrepreneur",
  "Website design",
  "App building",
  "AI and automation",
  "Marketing",
  "Sales",
  "Carpentry",
  "CRM",
];

const SITE = "https://theryanpon.com/";

const SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE}#website`,
      url: SITE,
      name: "Ryan Pon",
      description:
        "Ryan Pon, Edmonton contractor since 2009. Websites that get found on Google and custom CRMs for trade, landscaping and service contractors in Edmonton, Calgary and across Alberta.",
      inLanguage: "en-CA",
      publisher: { "@id": `${SITE}#ryan` },
    },
    {
      "@type": "ProfilePage",
      "@id": `${SITE}#profile`,
      url: SITE,
      name: "Ryan Pon | Edmonton Contractor & Business Systems Builder",
      description:
        "Edmonton contractor since 2009. I build trades a website that gets found on Google and their own custom CRM, with no monthly fee from me.",
      isPartOf: { "@id": `${SITE}#website` },
      about: { "@id": `${SITE}#ryan` },
      mainEntity: { "@id": `${SITE}#ryan` },
      primaryImageOfPage: { "@id": `${SITE}#portrait` },
      dateModified: "2026-12-16T12:00:00-07:00",
      inLanguage: "en-CA",
    },
    {
      "@type": "ImageObject",
      "@id": `${SITE}#portrait`,
      url: `${SITE}img/ryan-pon-edmonton-entrepreneur.webp`,
      contentUrl: `${SITE}img/ryan-pon-edmonton-entrepreneur.webp`,
      width: 1200,
      height: 1200,
      caption: "Ryan Pon, Edmonton contractor, website and CRM builder, and owner of Landscape Specialists Ltd.",
    },
    {
      "@type": "Person",
      "@id": `${SITE}#ryan`,
      name: "Ryan Pon",
      url: SITE,
      image: { "@id": `${SITE}#portrait` },
      jobTitle: PERSON_JOB_TITLE,
      description:
        "Edmonton contractor since 2009 and owner of Landscape Specialists Ltd. Builds trade, landscaping and service contractors a website that gets found on Google and their own custom CRM, starting with a Company Review.",
      email: "mailto:hello@theryanpon.com",
      address: EDMONTON_ADDRESS,
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "Northern Alberta Institute of Technology (NAIT)",
        url: "https://www.nait.ca/",
      },
      worksFor: [
        {
          "@type": "Organization",
          "@id": "https://landscapespecialists.ca/#organization",
          name: "Landscape Specialists Ltd.",
          url: "https://landscapespecialists.ca/",
        },
        {
          "@type": "Organization",
          "@id": "https://blabara.com/#organization",
          name: "Blabara",
          url: "https://blabara.com/",
          founder: { "@id": `${SITE}#ryan` },
        },
      ],
      sameAs: SAME_AS,
      knowsAbout: [
        "AI automation",
        "Business process automation",
        "Artificial intelligence",
        "Website design",
        "Web development",
        "Search engine optimization",
        "App development",
        "Marketing",
        "Sales",
        "Estimating and quoting",
        "Contractor websites",
        "Custom CRM for contractors",
        "Crew scheduling",
        "Local SEO",
        "Rough grading",
        "Landscaping",
        "Carpentry",
        "Builder portals",
        "Home builder project tracking",
        "Voice-to-text apps",
      ],
      makesOffer: [
        "Company Review for contractors",
        "Contractor website building",
        "Custom CRM for contractors",
        "Crew scheduling",
        "Estimating and invoicing",
        "Timesheets, Alberta overtime and bookkeeper export",
        "Local SEO and marketing",
        "Custom apps",
      ].map((name) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name,
          areaServed: AREA_SERVED,
          provider: { "@id": `${SITE}#ryan` },
        },
      })),
    },
    {
      "@type": "ProfessionalService",
      "@id": `${SITE}#practice`,
      name: "Ryan Pon",
      url: SITE,
      email: "hello@theryanpon.com",
      image: `${SITE}img/ryan-pon-edmonton-entrepreneur.webp`,
      description: PRACTICE_DESCRIPTION,
      founder: { "@id": `${SITE}#ryan` },
      provider: { "@id": `${SITE}#ryan` },
      address: EDMONTON_ADDRESS,
      areaServed: AREA_SERVED,
    },
  ],
};

function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      node.classList.add("in");
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return ref;
}

function Reveal({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} className={`reveal ${className}`}>
      {children}
    </div>
  );
}

export function FixPage() {
  const year = new Date().getFullYear();
  const [scrolled, setScrolled] = useState(false);
  const [x, setX] = useState(50);
  const heroRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const hero = heroRef.current;
      const release = hero ? hero.offsetHeight - window.innerHeight : 8;
      setScrolled(window.scrollY > Math.max(8, release));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const update = () => {
      frame = 0;
      if (media.matches) {
        hero.style.setProperty("--p", "0");
        return;
      }
      const max = hero.offsetHeight - window.innerHeight;
      const next = max <= 0 ? 0 : Math.min(1, Math.max(0, -hero.getBoundingClientRect().top / max));
      hero.style.setProperty("--p", next.toFixed(4));
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    media.addEventListener("change", update);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      media.removeEventListener("change", update);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  // Full word track renders after mount, so crawlers read one clean H1 instead of the repeated word list.
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
    <div className="fix home">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(SCHEMA) }} />

      <header className={`top${scrolled ? " scrolled" : ""}`}>
        <div className="wrap">
          <a className="logo" href="#start">
            ryan pon
          </a>
          <ul className="nav">
            <li className="hide-m">
              <a href="#work">Proof</a>
            </li>
            <li className="hide-m">
              <a href="#story">Story</a>
            </li>
            <li className="hide-m">
              <a href="#builds">Builds</a>
            </li>
            <li className="nav-about">
              <a href="/about">About</a>
            </li>
          </ul>
          <div className="top-actions">
            <a className="top-trades" href="/ai-for-contractors">
              <span className="hide-m">For contractors</span>
              <span className="show-m">For trades</span>
            </a>
            <a className="pill" href="#contact">
              Hire me
            </a>
          </div>
        </div>
      </header>

      <main id="start">
        <section className="hero-scroll" ref={heroRef} aria-label="Introduction">
          <div className="hero-stage">
            <div className="hero-layer hero-bg">
              <img
                src="/img/hero-background-crisp.webp"
                alt=""
                width={2160}
                height={1567}
                fetchPriority="high"
                decoding="async"
              />
            </div>
            <div className="hero-scrim" aria-hidden="true" />
            <div className="hero-layer hero-type">
              <h1>
                <span className="vh">Ryan Pon · Edmonton · Entrepreneur since 2009. </span>
                <span className="hero-fix">I fix</span>{" "}
                <span className="vh">websites, quotes, projects, marketing, sales, apps and busywork.</span>
                <span className="rot" aria-hidden="true">
                  <span className={`rot-track${mounted ? "" : " still"}`}>
                    {(mounted ? [...WORDS, WORDS[0]] : [WORDS[0]]).map((item, index) => (
                      <span key={`${item}-${index}`}>{item}</span>
                    ))}
                  </span>
                </span>
              </h1>
            </div>
            <div className="hero-layer hero-ryan">
              <img
                src="/img/hero-foreground-crisp.webp"
                alt="Ryan Pon, Edmonton entrepreneur and owner of Landscape Specialists Ltd., standing with arms crossed"
                width={2160}
                height={1567}
                fetchPriority="high"
                decoding="async"
              />
            </div>
            <div className="hero-ui">
              <img className="hero-sign" src="/img/ryan-pon-signature.webp" alt="" width={600} height={319} />
              <p className="sub">
                The small, overlooked things that quietly slow a business down. They add up, and a lot of them can be automated now.
              </p>
              <div className="hero-actions">
                <a className="pill" href="#work">
                  See what I fix
                </a>
                <a className="ghost" href="#story">
                  My story
                </a>
              </div>
            </div>
          </div>
        </section>

        <Section2 />

        <StartSmallStrip />

        <section id="work" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <Reveal>
              <p className="kick">Landscape Specialists Ltd.</p>
              <h2>Same company. Fixed website.</h2>
              <p className="deck">The old Landscape Specialists site beside the one I rebuilt.</p>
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
                  alt="After: the hand-built Landscape Specialists Ltd. homepage designed by Ryan Pon, an excavator grading a new Edmonton subdivision"
                  width={1600}
                  height={794}
                  loading="lazy"
                  decoding="async"
                />
                <span className="lab l">Before</span>
                <span className="lab r">After</span>
                <span className="handle" aria-hidden="true" />
                <p className="ba-pop">
                  <span className={x >= 58 ? undefined : "vh"}>
                    More than 15 years on a Squarespace template. About 26 inquiries a year. Google ads on top of that still didn't bring the work in.
                  </span>
                  <span className={x <= 42 ? undefined : "vh"}>
                    Built so the right people find it on Google. 139 inquiries in 2026, about five times the old yearly average. The marketing followed who was actually hiring us.
                  </span>
                  <span className={x > 42 && x < 58 ? undefined : "vh"}>
                    Slide it. Left is the years that barely got found. Right is the site that started bringing the work in.
                  </span>
                </p>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={x}
                  aria-label="Drag to compare the old and new Landscape Specialists website"
                  onChange={(event) => setX(Number(event.target.value))}
                />
              </div>
              <div className="ba-foot">
                <p className="ba-note">
                  This is not a new coat of paint. I had a website for more than 15 years and averaged about 26 inquiries a year. The rebuild was so builders and homeowners could find the company on Google, and so the marketing was aimed at the people who actually hire us.
                </p>
                <a className="pill" href="https://landscapespecialists.ca/" target="_blank" rel="noreferrer">
                  Visit landscapespecialists.ca <span aria-hidden="true">→</span>
                </a>
              </div>
            </Reveal>
          </div>
        </section>

        <GrowthRings />

        <section className="story" id="story">
          <div className="wrap">
            <Reveal>
              <p className="kick">My story</p>
              <h2>
                Do it right the <span className="mark">first time.</span>
              </h2>
              <p className="deck">How seventeen years of running my own company taught me what to fix.</p>
              <p className="quote">"I can't sell something I haven't done myself."</p>
            </Reveal>
            <Reveal className="prose">
              <p className="lead">
                A quote that takes three hours. A website that never brings in a call. A client phoning for an ETA. For seventeen years those were my problems, and nobody was coming to fix them.
              </p>
              <p>
                So I learned how to fix them myself. Since 2009,{" "}
                <a href="https://landscapespecialists.ca/" target="_blank" rel="noreferrer">
                  Landscape Specialists Ltd.
                </a>{" "}
                has taught me how to write accurate estimates, send invoices, hire, market, sell, and do the physical work that gets a job done on time. I can't sell something I haven't done myself, so everything I quote has real work behind it.
              </p>
              <p>
                We often get called in to fix other contractors' work, when they should have called us from the start. I learn a lot from other people's mistakes. I make my own too, but I stand behind my work. If my name is on it, I warranty it and I own it.
              </p>
              <p>
                Same goes off site. When our template website wasn't bringing in work, I built a better one. When builders kept calling for updates, I built them a portal. When my brother was about to keep paying for a dictation app he wasn't happy with, I built him one instead.{" "}
                <a href="https://blabara.com/" target="_blank" rel="noreferrer">
                  Blabara
                </a>{" "}
                works better than the one he was paying for.
              </p>
              <p>
                Now I do the same for other trades. <a href="/ai-for-contractors">AI for contractors and trades in Edmonton</a>, from someone who still runs a crew.
              </p>
              <p className="last">I don't have all the answers. I just love learning, and I can't leave a problem alone.</p>
            </Reveal>
          </div>
        </section>

        <div className="marquee" aria-hidden="true">
          <div className="track">
            {[...SKILLS, ...SKILLS].map((item, index) => (
              <span key={`${item}-${index}`}>{item} ·</span>
            ))}
          </div>
        </div>

        <section id="builds">
          <div className="wrap">
            <Reveal>
              <p className="kick">Other things I've built</p>
              <h2>I build what I need, then share it.</h2>
            </Reveal>
            <div className="builds">
              <article>
                <a className="blab-shot" href="https://blabara.com/" target="_blank" rel="noreferrer">
                  <img
                    src="/img/blabara-ai-voice-typing-website.webp"
                    alt="Blabara AI voice typing app website built by Ryan Pon, headline Stop typing. Just talk."
                    width={1440}
                    height={900}
                    loading="lazy"
                    decoding="async"
                  />
                </a>
                <h3>Stop typing. Just talk.</h3>
                <p>A voice-typing app I built after my brother got tired of paying for one that didn't work.</p>
                <a className="pill" href="https://blabara.com/" target="_blank" rel="noreferrer">
                  Visit blabara.com <span aria-hidden="true">→</span>
                </a>
              </article>
              <article>
                <a className="blab-shot" href="https://nextaibreakout.com/" target="_blank" rel="noreferrer">
                  <img
                    src="/media/nextai-site.jpg"
                    alt="The NextAiBreakout website, Grok Bot tips from real work."
                    width={1170}
                    height={1560}
                    loading="lazy"
                    decoding="async"
                  />
                </a>
                <h3>I test it on real work.</h3>
                <p>Plain-English lessons from real jobs, not hype.</p>
                <a className="pill" href="https://nextaibreakout.com/" target="_blank" rel="noreferrer">
                  Visit nextaibreakout.com <span aria-hidden="true">→</span>
                </a>
              </article>
            </div>
          </div>
        </section>

        <ReviewForm id="contact" sectionClassName="cta" />

      </main>

      <footer>
        <div className="wrap">
          <span>© {year} Ryan Pon · Edmonton, Alberta</span>
          <nav className="social" aria-label="Elsewhere">
            <a href="https://www.instagram.com/ryan_keaton_pon/" target="_blank" rel="noreferrer" aria-label="Instagram">
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
              </svg>
            </a>
            <a href="https://www.facebook.com/ryan.pon.1" target="_blank" rel="noreferrer" aria-label="Facebook">
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor">
                <path d="M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H8v3h2v7h3v-7h2.6l.4-3H13v-2c0-.6.4-1 1-1z" />
              </svg>
            </a>
            <a href="https://www.linkedin.com/in/theryanpon" target="_blank" rel="noreferrer" aria-label="LinkedIn">
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor">
                <path d="M6.5 9H3.7v11h2.8V9zM5.1 3.3A1.7 1.7 0 1 0 5.1 6.7 1.7 1.7 0 0 0 5.1 3.3zM20.3 13.4c0-3.1-1.6-4.6-3.8-4.6-1.8 0-2.6 1-3.1 1.7V9H10.6c0 1.3 0 11 0 11h2.8v-6.1c0-.3 0-.7.1-1 .3-.7.9-1.4 2-1.4 1.4 0 2 1.1 2 2.6V20h2.8v-6.6z" />
              </svg>
            </a>
            <a href="https://blabara.com/" target="_blank" rel="noreferrer">
              Blabara
            </a>
            <a href="https://nextaibreakout.com/" target="_blank" rel="noreferrer">
              NextAiBreakout
            </a>
            <a href="/about">About</a>
            <a href="/ai-for-small-business">AI for small business</a>
            <a href="/ai-for-contractors">AI for contractors</a>
            <a href="/privacy">Privacy</a>
            <a href="https://landscapespecialists.ca/" target="_blank" rel="noreferrer">
              Landscape Specialists
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
