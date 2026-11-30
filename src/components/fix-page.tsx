import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import "@/fix.css";

const WORDS = ["websites.", "quotes.", "projects.", "marketing.", "sales.", "apps.", "busywork."];

const PROBLEMS = [
  ["A quote that takes three hours.", "Quotes that take minutes.", "Templates and automation"],
  ["A website that never brings in a call.", "A site that explains the work.", "Hand-built, not a template"],
  ["A builder phoning to ask where his lot is at.", "A portal he checks himself.", "Live job tracking"],
  ["Another contractor's job that failed.", "Done right, warrantied, owned.", "Called in to fix it"],
] as const;

const LOTS = [
  {
    address: "1428 18 Avenue NW",
    steps: ["Excavation", "Forms set", "Concrete poured", "Rough grade", "Final walk"],
  },
  {
    address: "76 Keswick Drive",
    steps: ["Permits", "Foundation", "Framing", "Mechanical", "Occupancy"],
  },
] as const;

const DELAYS = ["Trade", "Supplier", "Weather", "Permit"] as const;

const SKILLS: [string, string, number][] = [
  ["Entrepreneur", "Seventeen years running every job in my own company", 1],
  ["Website design", "Hand-built sites that bring in calls", 0],
  ["App building", "A dictation app that beat the paid one", 0],
  ["AI and automation", "Portals and tools that cut the busywork", 0],
  ["Marketing", "Getting found, and making the work clear", 0],
  ["Sales", "Leads, estimates and closing the job", 1],
  ["Carpentry", "Furniture and builds, done properly", 0],
  ["Photography", "Landscapes, people and light", 0],
  ["Travel", "Seeing how the rest of the world does it", 1],
];

// [file stem in /img, alt text, grid span class, full width, full height]
const PHOTOS: [string, string, string, number, number][] = [
  ["reine-lofoten-norway-fishing-cabins", "Red fishing cabins below snow-capped mountains in Reine, Lofoten Islands, Norway. Travel photograph by Ryan Pon.", "s7", 1800, 1012],
  ["northern-lights-norway", "Green northern lights over the mountains of Northern Norway.", "s5", 1800, 1012],
  ["tromso-norway-winter-last-light", "Tromsø, Norway at last light on a winter evening.", "s4", 1800, 1012],
  ["alfama-lisbon-portugal-evening", "Evening light over the rooftops of the Alfama district in Lisbon, Portugal.", "s8", 1800, 1012],
  ["reindeer-northern-norway", "A reindeer in the snow in Northern Norway. Wildlife photograph by Ryan Pon.", "s6", 1500, 1000],
  ["nyhavn-copenhagen-denmark", "Colourful canal houses and wooden boats along Nyhavn in Copenhagen, Denmark.", "s6", 1800, 1200],
  ["island-haze-canadian-rockies", "A small island in the haze on a mountain lake in the Canadian Rockies.", "s8", 1000, 1000],
  ["couple-bench-alicante-spain", "A couple sitting on a bench in Alicante, Spain. Street portrait.", "s4", 1500, 1000],
  ["red-house-reine-lofoten-norway", "A red house on the water in Reine, Lofoten, Norway.", "s5", 1500, 1000],
  ["castillo-de-la-mola-spain", "Castillo de la Mola on a hilltop in Spain.", "s7", 1800, 1440],
  ["portrait-natural-light-edmonton", "Portrait in soft natural light, photographed by Ryan Pon in Edmonton.", "s4", 1000, 1000],
  ["city-street-after-dark", "A city street after dark, lit by shop windows. Street photograph.", "s4", 1000, 800],
  ["tormach-cnc-mill-edmonton-workshop", "Tormach CNC mill in Ryan Pon's Edmonton workshop, used to machine custom parts.", "s4", 1500, 1000],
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
      inLanguage: "en-CA",
      publisher: { "@id": `${SITE}#ryan` },
    },
    {
      "@type": "ProfilePage",
      "@id": `${SITE}#profile`,
      url: SITE,
      name: "Ryan Pon | Edmonton AI Automation, Web Design & Business Fixer",
      isPartOf: { "@id": `${SITE}#website` },
      about: { "@id": `${SITE}#ryan` },
      mainEntity: { "@id": `${SITE}#ryan` },
      primaryImageOfPage: { "@id": `${SITE}#portrait` },
      dateModified: "2026-11-29",
      inLanguage: "en-CA",
    },
    {
      "@type": "ImageObject",
      "@id": `${SITE}#portrait`,
      url: `${SITE}img/ryan-pon-edmonton-entrepreneur.webp`,
      contentUrl: `${SITE}img/ryan-pon-edmonton-entrepreneur.webp`,
      width: 1200,
      height: 1200,
      caption: "Ryan Pon, Edmonton entrepreneur and problem solver",
    },
    {
      "@type": "Person",
      "@id": `${SITE}#ryan`,
      name: "Ryan Pon",
      url: SITE,
      image: { "@id": `${SITE}#portrait` },
      jobTitle: "Entrepreneur, AI automation and web consultant",
      description:
        "Edmonton entrepreneur who has run Landscape Specialists Ltd. since 2009. Fixes the slow, repetitive parts of a business with AI automation, websites, quoting systems, client portals, apps and marketing.",
      email: "mailto:hello@theryanpon.com",
      telephone: "+1-780-709-0358",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Edmonton",
        addressRegion: "AB",
        addressCountry: "CA",
      },
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "Northern Alberta Institute of Technology (NAIT)",
        url: "https://www.nait.ca/",
      },
      worksFor: [
        {
          "@type": "Organization",
          "@id": "https://www.landscapespecialists.ca/#organization",
          name: "Landscape Specialists Ltd.",
          url: "https://www.landscapespecialists.ca/",
        },
        {
          "@type": "Organization",
          "@id": "https://blabara.com/#organization",
          name: "Blabara",
          url: "https://blabara.com/",
          founder: { "@id": `${SITE}#ryan` },
        },
      ],
      sameAs: [
        "https://www.linkedin.com/in/theryanpon",
        "https://www.instagram.com/ryan_keaton_pon/",
        "https://www.facebook.com/ryan.pon.1",
        "https://x.com/ryanpon",
        "https://nextaibreakout.com/",
      ],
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
        "Rough grading",
        "Landscaping",
        "Carpentry",
        "Photography",
      ],
      makesOffer: [
        "AI automation for repetitive business tasks",
        "Website design and development",
        "Quoting and estimating systems",
        "Client and builder portals",
        "Marketing and SEO reviews",
        "App development",
      ].map((name) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name, areaServed: "Edmonton, Alberta" },
      })),
    },
  ],
};

const LOOP = ["Build", "Test", "Reflect", "Improve"];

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

function PortalDemo({
  lot,
  setLot,
  lookup,
  setLookup,
  done,
  setDone,
  hold,
  setHold,
}: {
  lot: number;
  setLot: (index: number) => void;
  lookup: string;
  setLookup: (value: string) => void;
  done: Record<string, boolean>;
  setDone: (value: Record<string, boolean>) => void;
  hold: (string | null)[];
  setHold: (value: (string | null)[]) => void;
}) {
  const [tone, setTone] = useState<"tangerine" | "mint">("tangerine");
  const matches = LOTS.map((item, index) => ({ item, index })).filter(({ item }) =>
    item.address.toLowerCase().includes(lookup.trim().toLowerCase()),
  );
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

  return (
    <div className={`dash tone-${tone}`}>
      <div className="dash-top">
        <p className="dash-brand">
          Lotbook <span>Overview</span>
        </p>
        <label className="dash-search">
          <span className="vh">Look up an address</span>
          <input
            value={lookup}
            placeholder="Look up an address"
            onChange={(event) => {
              const value = event.target.value;
              setLookup(value);
              const hit = LOTS.findIndex((item) => item.address.toLowerCase().includes(value.trim().toLowerCase()));
              if (value.trim() && hit >= 0) setLot(hit);
            }}
          />
        </label>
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

      <div className="dash-picks">
        {matches.map(({ item, index }) => (
          <button key={item.address} type="button" className={index === lot ? "on" : ""} onClick={() => setLot(index)}>
            {item.address}
          </button>
        ))}
        {matches.length === 0 && <p>No house at that address.</p>}
      </div>

      <div className="dash-grid">
        <div className="dash-side">
          <article>
            <span>Houses open</span>
            <b>2</b>
            <small>Updating now</small>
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
          <span>Project manager</span>
          <h3>{current.address}</h3>
          <p className={reason ? "late" : ""}>{reason ? `Delayed · ${reason}` : "On schedule"}</p>
          <p className="next">
            Next <b>{next}</b>
          </p>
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

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function rowProgress(p: number, index: number) {
  return clamp((p - index * 0.25) / 0.25, 0, 1);
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function SlideToFix() {
  const [p, setP] = useState(0);
  const [strokes, setStrokes] = useState<{ d: string; len: number }[]>(() => PROBLEMS.map(() => ({ d: "", len: 1 })));
  const [pop, setPop] = useState(false);
  const textRefs = useRef<(HTMLParagraphElement | null)[]>([]);
  const trackRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const tween = useRef(0);
  const pRef = useRef(0);
  const prevFixed = useRef(0);
  pRef.current = p;

  const fixedCount = PROBLEMS.filter((_, index) => rowProgress(p, index) >= 0.999).length;
  const done = fixedCount === 4;

  useEffect(() => {
    const measure = () => {
      setStrokes(
        PROBLEMS.map((_, index) => {
          const el = textRefs.current[index];
          const host = el?.parentElement;
          if (!el || !host) return { d: "", len: 1 };
          const box = host.getBoundingClientRect();
          const d = [...el.getClientRects()]
            .map((rect) => {
              const x0 = rect.left - box.left + 1;
              const x1 = rect.right - box.left - 1;
              const y = rect.top - box.top + rect.height * 0.62;
              const mid = (x0 + x1) / 2;
              return `M ${x0.toFixed(1)} ${(y + 2.4).toFixed(1)} Q ${mid.toFixed(1)} ${(y - 3.4).toFixed(1)} ${x1.toFixed(1)} ${(y + 1.1).toFixed(1)}`;
            })
            .join(" ");
          const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
          path.setAttribute("d", d);
          svg.appendChild(path);
          svg.style.position = "absolute";
          svg.style.visibility = "hidden";
          document.body.appendChild(svg);
          const len = path.getTotalLength() || 1;
          svg.remove();
          return { d, len };
        }),
      );
    };
    let dead = false;
    const run = () => {
      if (!dead) measure();
    };
    run();
    document.fonts?.ready.then(run);
    window.addEventListener("resize", run);
    return () => {
      dead = true;
      window.removeEventListener("resize", run);
    };
  }, []);

  useEffect(() => {
    if (fixedCount > prevFixed.current && "vibrate" in navigator && typeof navigator.vibrate === "function") navigator.vibrate(8);
    if (fixedCount > prevFixed.current) {
      setPop(true);
      const id = window.setTimeout(() => setPop(false), 360);
      prevFixed.current = fixedCount;
      return () => window.clearTimeout(id);
    }
    prevFixed.current = fixedCount;
  }, [fixedCount]);

  function cancelTween() {
    if (tween.current) cancelAnimationFrame(tween.current);
    tween.current = 0;
  }

  function animateTo(target: number, duration: number) {
    cancelTween();
    if (reducedMotion()) {
      setP(target);
      return;
    }
    const from = pRef.current;
    const start = performance.now();
    const frame = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = duration > 400 ? (t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2) : 1 - (1 - t) ** 3;
      const next = from + (target - from) * eased;
      pRef.current = next;
      setP(next);
      if (t < 1) tween.current = requestAnimationFrame(frame);
      else tween.current = 0;
    };
    tween.current = requestAnimationFrame(frame);
  }

  function pFromPointer(event: PointerEvent<HTMLDivElement>) {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect) return pRef.current;
    const travel = rect.width - 64;
    return clamp((event.clientX - rect.left - 4 - 28) / travel, 0, 1);
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    cancelTween();
    dragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    const next = pFromPointer(event);
    pRef.current = next;
    setP(next);
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!dragging.current) return;
    const next = pFromPointer(event);
    pRef.current = next;
    setP(next);
  }

  function onPointerUp() {
    if (!dragging.current) return;
    dragging.current = false;
    const target = Math.round(pRef.current * 4) / 4;
    animateTo(target, 260);
  }

  function onKey(event: KeyboardEvent<HTMLButtonElement>) {
    const step = event.key === "ArrowRight" || event.key === "ArrowUp" ? 0.25 : event.key === "ArrowLeft" || event.key === "ArrowDown" ? -0.25 : 0;
    if (step) {
      event.preventDefault();
      animateTo(clamp(Math.round(pRef.current * 4) / 4 + step, 0, 1), 260);
      return;
    }
    if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      animateTo(event.key === "Home" ? 0 : 1, 260);
    }
  }

  return (
    <>
      <Reveal className="broken-head">
        <h2>Something is always broken.</h2>
        <div className="bk-meter">
          <span className="bar" aria-hidden="true">
            <i style={{ width: `${fixedCount * 25}%` }} />
          </span>
          <span aria-live="polite">
            <b className={pop ? "bk-pop" : ""}>{fixedCount}</b> of 4 fixed
          </span>
          <button type="button" className="fixall" onClick={() => animateTo(done ? 0 : 1, 1600)}>
            {done ? "Break them again" : "Fix them all"}
          </button>
        </div>
      </Reveal>
      <div className={`bk-panel${done ? " is-done" : ""}`}>
        {PROBLEMS.map((problem, index) => {
          const q = rowProgress(p, index);
          const rowDone = q >= 0.999;
          const fade = q <= 0.55 ? 1 : q >= 0.75 ? 0 : 1 - (q - 0.55) / 0.2;
          const lift = q <= 0.55 ? 0 : q >= 0.75 ? -10 : -10 * ((q - 0.55) / 0.2);
          const wipe = q <= 0.7 ? 100 : q >= 1 ? 0 : 100 * (1 - (q - 0.7) / 0.3);
          const stroke = strokes[index];
          return (
            <div className="bk-row" key={problem[0]}>
              <span className={`bk-kicker${rowDone ? " is-fixed bk-pop" : ""}`} aria-hidden="true">
                {rowDone ? (
                  <>
                    <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                      <path d="M5 12l5 5L20 7" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    Fixed · {problem[2]}
                  </>
                ) : (
                  "Broken"
                )}
              </span>
              <div className="bk-slot">
                <p
                  className="bk-broken"
                  ref={(node) => {
                    textRefs.current[index] = node;
                  }}
                  style={{ opacity: fade, transform: `translateY(${lift}px)` }}
                  aria-hidden={rowDone}
                >
                  {problem[0]}
                </p>
                <p className="bk-fixed" style={{ clipPath: `inset(0 ${wipe}% 0 0)` }} aria-hidden={!rowDone}>
                  {problem[1]}
                  <span className="vh"> {problem[2]}</span>
                </p>
                <svg className="bk-strike" aria-hidden="true">
                  <path
                    d={stroke.d}
                    pathLength={stroke.len}
                    strokeDasharray={stroke.len}
                    strokeDashoffset={stroke.len * (1 - q)}
                  />
                </svg>
              </div>
            </div>
          );
        })}
        <div
          className={`bk-slide${done ? " is-done" : ""}`}
          ref={trackRef}
          style={{ ["--p" as string]: p }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <span className="bk-fill" aria-hidden="true" />
          <span className="bk-slide-label">{done ? "All four. Fixed." : "Slide to fix everything"}</span>
          <button
            type="button"
            className="bk-knob"
            role="slider"
            tabIndex={0}
            aria-label="Slide to fix"
            aria-valuemin={0}
            aria-valuemax={4}
            aria-valuenow={fixedCount}
            aria-valuetext={`${fixedCount} of 4 fixed`}
            onKeyDown={onKey}
          >
            {done ? (
              <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
                <path d="M5 12l5 5L20 7" fill="none" stroke="#FF8449" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
                <path
                  d="M14.7 6.3a4.5 4.5 0 0 0-6.2 6.2L3 18l3 3 5.5-5.5a4.5 4.5 0 0 0 6.2-6.2l-2.8 2.8-2.2-2.2 2.8-2.8z"
                  fill="none"
                  stroke="#0F445C"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </button>
        </div>
      </div>
    </>
  );
}

export function FixPage() {
  const year = new Date().getFullYear();
  const [scrolled, setScrolled] = useState(false);
  const [skill, setSkill] = useState(3);
  const [step, setStep] = useState(0);
  const [x, setX] = useState(50);
  const [photo, setPhoto] = useState<number | null>(null);
  const [lot, setLot] = useState(0);
  const [lookup, setLookup] = useState("");
  const [done, setDone] = useState<Record<string, boolean>>({
    "0-0": true,
    "0-1": true,
    "0-2": true,
  });
  const [hold, setHold] = useState<(string | null)[]>([null, "Supplier"]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const ring = window.setInterval(() => setStep((index) => (index + 1) % 4), 1800);
    return () => window.clearInterval(ring);
  }, []);

  // Full word track renders after mount, so crawlers read one clean H1 instead of the repeated word list.
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
    <div className="fix">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(SCHEMA) }} />

      <header className={`top${scrolled ? " scrolled" : ""}`}>
        <div className="wrap">
          <a className="logo" href="#start">
            ryan pon
          </a>
          <ul className="nav">
            <li className="hide-m">
              <a href="#broken">Fixes</a>
            </li>
            <li className="hide-m">
              <a href="#story">Story</a>
            </li>
            <li className="hide-m">
              <a href="#portal">Portal</a>
            </li>
            <li className="hide-m">
              <a href="#skills">Skills</a>
            </li>
            <li className="hide-m">
              <a href="#photos">Photos</a>
            </li>
            <li>
              <a className="pill" href="#contact">
                Hire me
              </a>
            </li>
          </ul>
        </div>
      </header>

      <main id="start">
        <section className="hero" aria-label="Introduction">
          <div className="wrap">
            <div className="hero-text">
              <h1>
                <span className="kick h1-kick">Ryan Pon · Edmonton · Entrepreneur since 2009</span>
                I fix{" "}
                <span className="vh">websites, quotes, projects, marketing, sales, apps and busywork.</span>
                <span className="rot" aria-hidden="true">
                  <span className={`rot-track${mounted ? "" : " still"}`}>
                    {(mounted ? [...WORDS, WORDS[0]] : [WORDS[0]]).map((item, index) => (
                      <span key={`${item}-${index}`}>{item}</span>
                    ))}
                  </span>
                </span>
              </h1>
              <p className="sub">
                The small, overlooked things that quietly slow a business down. They add up, and a lot of them can be automated now.
              </p>
              <div className="ctas">
                <a className="pill" href="#contact">
                  What's broken? <span aria-hidden="true">→</span>
                </a>
                <a className="ghost" href="#broken">
                  See how I work
                </a>
              </div>
            </div>
            <figure className="hero-img">
              <img
                src="/img/ryan-pon-edmonton-entrepreneur.webp"
                alt="Ryan Pon, Edmonton entrepreneur and owner of Landscape Specialists Ltd., standing with arms crossed"
                width={1200}
                height={1200}
                fetchPriority="high"
                decoding="async"
              />
              <img className="hero-sign" src="/img/ryan-pon-signature.webp" alt="" width={600} height={319} loading="lazy" decoding="async" />
            </figure>
          </div>
        </section>

        <section id="broken" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <SlideToFix />
          </div>
        </section>

        <section className="story" id="story">
          <div className="wrap">
            <Reveal>
              <p className="kick">My story</p>
              <h2>
                Do it right the <span className="mark">first time.</span>
              </h2>
              <p className="quote">"I can't sell something I haven't done myself."</p>
            </Reveal>
            <Reveal className="prose">
              <p className="lead">
                A quote that takes three hours. A website that never brings in a call. A builder phoning to ask where his lot is at. For seventeen years those were my problems, and nobody was coming to fix them.
              </p>
              <p>
                So I learned how to fix them myself. Since 2009,{" "}
                <a href="https://www.landscapespecialists.ca/" target="_blank" rel="noreferrer">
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
              <p className="last">I don't have all the answers. I just love learning, and I can't leave a problem alone.</p>
            </Reveal>
          </div>
        </section>

        <div className="marquee" aria-hidden="true">
          <div className="track">
            {[...SKILLS, ...SKILLS].map((item, index) => (
              <span key={`${item[0]}-${index}`}>{item[0]} ·</span>
            ))}
          </div>
        </div>

        <section id="portal">
          <div className="wrap">
            <Reveal>
              <p className="kick">For home builders</p>
              <h2>
                Look up the address. <span className="mark">See the house.</span>
              </h2>
              <p className="portal-lead">
                A project manager should not have to phone the site to find out where a house is at. The supervisor checks the work off. Concrete poured on the driveway. That address updates live. Rough grade is next. If a trade, a supplier, the weather, or a permit holds the build up, the timeline marks that house delayed and says exactly why.
              </p>
            </Reveal>
            <PortalDemo
              lot={lot}
              setLot={setLot}
              lookup={lookup}
              setLookup={setLookup}
              done={done}
              setDone={setDone}
              hold={hold}
              setHold={setHold}
            />
          </div>
        </section>

        <section id="skills">
          <div className="wrap">
            <Reveal>
              <p className="kick">What I can do</p>
              <h2>Everything I've had to fix myself.</h2>
            </Reveal>
            <Reveal className="bento">
              {SKILLS.map((item, index) => (
                <button
                  key={item[0]}
                  type="button"
                  className={`tile${item[2] ? " w2" : ""}${skill === index ? " on" : ""}`}
                  aria-pressed={skill === index}
                  onClick={() => setSkill(index)}
                >
                  <span className="n">{String(index + 1).padStart(2, "0")}</span>
                  <span>
                    <span className="t">{item[0]}</span>
                  </span>
                  <span className="d">{item[1]}</span>
                </button>
              ))}
            </Reveal>
          </div>
        </section>

        <section id="work" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <Reveal>
              <p className="kick">Landscape Specialists Ltd.</p>
              <h2>Same company. Fixed website.</h2>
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
                <span>Drag to compare. Template on the left, hand-built on the right.</span>
                <a className="pill" href="https://www.landscapespecialists.ca/" target="_blank" rel="noreferrer">
                  Visit landscapespecialists.ca <span aria-hidden="true">→</span>
                </a>
              </div>
            </Reveal>
          </div>
        </section>

        <section id="blabara" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <Reveal className="blab">
              <div>
                <p className="kick">Blabara</p>
                <h2>
                  Stop typing. <span className="mark">Just talk.</span>
                </h2>
                <p>
                  My brother was about to keep paying for a dictation app. I built him one instead, then the site to go with it. It works better than the one he was paying for.
                </p>
                <a className="pill" href="https://blabara.com/" target="_blank" rel="noreferrer">
                  Visit blabara.com <span aria-hidden="true">→</span>
                </a>
              </div>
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
            </Reveal>
          </div>
        </section>

        <section id="nextai" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <Reveal className="blab">
              <div>
                <p className="kick">NextAiBreakout</p>
                <h2>
                  I test it on <span className="mark">real work.</span>
                </h2>
                <p>
                  I don't just talk about AI. I run it on the jobs I already have. Email drafts, safety forms, crew attendance, scheduling. NextAiBreakout is where I write down what actually held up, including a team of Grok bots and an Android app built in a day. If it didn't survive a real job, it doesn't get posted.
                </p>
                <a className="pill" href="https://nextaibreakout.com/" target="_blank" rel="noreferrer">
                  Visit nextaibreakout.com <span aria-hidden="true">→</span>
                </a>
              </div>
              <a className="blab-shot bots" href="https://nextaibreakout.com/" target="_blank" rel="noreferrer">
                <img
                  src="/media/nextai-site.jpg"
                  alt="The NextAiBreakout website, Grok Bot tips from real work."
                  width={1170}
                  height={1560}
                  loading="lazy"
                  decoding="async"
                />
              </a>
            </Reveal>
          </div>
        </section>

        <section className="loop" id="loop">
          <div className="wrap">
            <Reveal>
              <p className="kick">How I work</p>
              <h2>
                <span className="mark">Summers</span> I build. <span className="mark">Winters</span> I rethink.
              </h2>
              <p className="body">
                On site I fix and build. In the off season I step back and look at what worked, what didn't and what could be simpler. Then I test the new answer the next summer.
              </p>
            </Reveal>
            <Reveal>
              <div className="ring" aria-label="Build, test, reflect, improve, repeated every year">
                {LOOP.map((label, index) => (
                  <b
                    key={label}
                    className={step === index ? "on" : ""}
                    style={{
                      left: index === 0 || index === 2 ? "50%" : index === 1 ? "100%" : "0%",
                      top: index === 0 ? "0%" : index === 2 ? "100%" : "50%",
                    }}
                  >
                    {label}
                  </b>
                ))}
                <span className="c">Every year, a little better</span>
              </div>
            </Reveal>
          </div>
        </section>

        <section id="photos">
          <div className="wrap">
            <Reveal>
              <p className="kick">Photographs</p>
              <h2>Where I go to think.</h2>
              <p className="photo-note">
                I love cameras, and I love the edit as much as the shot. These are mine. I finish them in Lightroom: the light, the colour, and what to leave out. A lot were made on winter trips. The rest are the shop, the street, and people.
              </p>
            </Reveal>
            <Reveal className="photos">
              {PHOTOS.map((item, index) => (
                <button
                  key={item[0]}
                  type="button"
                  className={`ph ${item[2]}`}
                  aria-label={`View larger: ${item[1]}`}
                  onClick={() => setPhoto(index)}
                >
                  <img
                    src={`/img/${item[0]}-800.webp`}
                    srcSet={`/img/${item[0]}-800.webp 800w, /img/${item[0]}.webp ${item[3]}w`}
                    sizes="(max-width: 860px) 100vw, 50vw"
                    alt={item[1]}
                    width={800}
                    height={Math.round((800 * item[4]) / item[3])}
                    loading="lazy"
                    decoding="async"
                  />
                </button>
              ))}
            </Reveal>
          </div>
          {photo !== null ? (
            <dialog className="lb" open aria-label="Photo viewer" onClick={() => setPhoto(null)} onKeyDown={(event) => {
              if (event.key === "ArrowRight") setPhoto((photo + 1) % PHOTOS.length);
              if (event.key === "ArrowLeft") setPhoto((photo - 1 + PHOTOS.length) % PHOTOS.length);
            }}>
              <div className="lb-in" onClick={(event) => event.stopPropagation()}>
                <img
                  src={`/img/${PHOTOS[photo][0]}.webp`}
                  alt={PHOTOS[photo][1]}
                  width={PHOTOS[photo][3]}
                  height={PHOTOS[photo][4]}
                  decoding="async"
                />
                <div className="lb-bar">
                  <button type="button" aria-label="Previous photo" onClick={() => setPhoto((photo - 1 + PHOTOS.length) % PHOTOS.length)}>
                    ←
                  </button>
                  <button type="button" onClick={() => setPhoto(null)}>
                    Close
                  </button>
                  <button type="button" aria-label="Next photo" onClick={() => setPhoto((photo + 1) % PHOTOS.length)}>
                    →
                  </button>
                </div>
              </div>
            </dialog>
          ) : null}
        </section>

        <section className="cta" id="contact">
          <div className="wrap">
            <Reveal className="box">
              <h2>What's broken in your business?</h2>
              <div className="links">
                <a className="pill" href="mailto:hello@theryanpon.com?subject=Something%20needs%20fixing">
                  hello@theryanpon.com <span aria-hidden="true">→</span>
                </a>
                <a className="tel" href="tel:+17807090358">
                  (780) 709-0358
                </a>
              </div>
            </Reveal>
          </div>
        </section>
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
            <a href="https://www.landscapespecialists.ca/" target="_blank" rel="noreferrer">
              Landscape Specialists
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
