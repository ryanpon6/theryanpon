import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { GrowthRings } from "@/components/growth-rings";
import { LiquidFx } from "@/components/LiquidFx";
import "@/fix.css";
import "@/styles/liquid-glass.css";

const WORDS = ["websites.", "quotes.", "projects.", "marketing.", "sales.", "apps.", "busywork."];

const PROBLEMS = [
  ["A quote that takes three hours.", "Quotes that take minutes.", "Templates and automation"],
  ["A website that never brings in a call.", "A site that explains the work.", "Hand-built, not a template"],
  ["A builder or client phoning for an ETA.", "A portal with the live schedule.", "Live schedule access"],
  ["Chasing my own crews for an ETA.", "Scheduling that runs itself.", "Custom scheduling portal"],
] as const;

const LOTS = [
  {
    address: "76 Keswick Drive",
    cost: "$412k",
    margin: "18%",
    steps: ["Excavation", "Forms set", "Concrete poured", "Rough grade", "Final walk"],
  },
  {
    address: "88 Keswick Drive",
    cost: "$398k",
    margin: "16%",
    steps: ["Permits", "Foundation", "Framing", "Mechanical", "Occupancy"],
  },
  {
    address: "14 Keswick Way",
    cost: "$455k",
    margin: "12%",
    steps: ["Excavation", "Forms set", "Concrete poured", "Rough grade", "Final walk"],
  },
  {
    address: "22 Keswick Close",
    cost: "$470k",
    margin: "19%",
    steps: ["Permits", "Foundation", "Framing", "Mechanical", "Occupancy"],
  },
  {
    address: "141 Keswick Boulevard",
    cost: "$510k",
    margin: "21%",
    steps: ["Excavation", "Foundation", "Framing", "Mechanical", "Occupancy"],
  },
] as const;

const DELAYS = ["Trade", "Supplier", "Weather", "Permit"] as const;

const SKILLS: [string, string, number][] = [
  ["Entrepreneur", "Seventeen years running every job in my own company", 1],
  ["Website design", "Hand-built sites that bring in calls", 0],
  ["App building", "A dictation app that beat the paid one", 0],
  ["AI and automation", "Portals, CRMs and tools that cut the busywork", 0],
  ["Marketing", "Getting found, and making the work clear", 0],
  ["Sales", "Leads, estimates and closing the job", 1],
  ["Carpentry", "Furniture and builds, done properly", 0],
  ["CRM", "Four years on HighLevel, custom CRMs for solar reps across the USA", 0],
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
        "Edmonton business owner since 2009. Ryan Pon helps small businesses hand off quotes, follow-ups, booking and paperwork to AI, tested on his own company first.",
      inLanguage: "en-CA",
      publisher: { "@id": `${SITE}#ryan` },
    },
    {
      "@type": "ProfilePage",
      "@id": `${SITE}#profile`,
      url: SITE,
      name: "Ryan Pon | AI Automation & Websites for Edmonton Small Businesses",
      description:
        "Edmonton business owner since 2009. I help small businesses hand off quotes, follow-ups, booking and paperwork to AI, tested on my own company first.",
      isPartOf: { "@id": `${SITE}#website` },
      about: { "@id": `${SITE}#ryan` },
      mainEntity: { "@id": `${SITE}#ryan` },
      primaryImageOfPage: { "@id": `${SITE}#portrait` },
      dateModified: "2026-12-12T12:00:00-07:00",
      inLanguage: "en-CA",
    },
    {
      "@type": "ImageObject",
      "@id": `${SITE}#portrait`,
      url: `${SITE}img/ryan-pon-edmonton-entrepreneur.webp`,
      contentUrl: `${SITE}img/ryan-pon-edmonton-entrepreneur.webp`,
      width: 1200,
      height: 1200,
      caption: "Ryan Pon, Edmonton web designer, AI builder and owner of Landscape Specialists Ltd.",
    },
    {
      "@type": "Person",
      "@id": `${SITE}#ryan`,
      name: "Ryan Pon",
      url: SITE,
      image: { "@id": `${SITE}#portrait` },
      jobTitle: "Web designer and AI automation consultant",
      description:
        "Edmonton business owner since 2009. Helps small businesses hand off quotes, follow-ups, booking and paperwork to AI, tested on his own company first. Also designs websites, quoting systems and live builder portals.",
      email: "mailto:hello@theryanpon.com",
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
      sameAs: [
        "https://www.linkedin.com/in/theryanpon",
        "https://www.instagram.com/ryan_keaton_pon/",
        "https://www.facebook.com/ryan.pon.1",
        "https://x.com/ryanpon",
        "https://landscapespecialists.ca/",
        "https://blabara.com/",
        "https://nextaibreakout.com/",
        "https://github.com/ryanpon6",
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
        "Builder portals",
        "Home builder project tracking",
        "Voice-to-text apps",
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
        itemOffered: {
          "@type": "Service",
          name,
          areaServed: ["Edmonton", "Alberta", "Canada"],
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
      description:
        "Edmonton business owner since 2009. I help small businesses hand off quotes, follow-ups, booking and paperwork to AI, tested on my own company first.",
      founder: { "@id": `${SITE}#ryan` },
      provider: { "@id": `${SITE}#ryan` },
      address: {
        "@type": "PostalAddress",
        addressLocality: "Edmonton",
        addressRegion: "AB",
        addressCountry: "CA",
      },
      areaServed: [
        { "@type": "City", name: "Edmonton" },
        { "@type": "City", name: "St. Albert" },
        { "@type": "City", name: "Sherwood Park" },
        { "@type": "City", name: "Spruce Grove" },
        { "@type": "City", name: "Leduc" },
        { "@type": "AdministrativeArea", name: "Alberta" },
      ],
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
            <span>City <b>Edmonton</b></span>
            <span>Supervisor <b>All supervisors</b></span>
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
      <input
        type="range"
        min={0}
        max={100}
        value={x}
        aria-label="Compare before and after"
        onChange={(event) => setX(Number(event.target.value))}
      />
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
        <div>
          <h2>Something is always <span className="mark">broken.</span></h2>
          <p className="deck">Four problems that kept showing up, and what they look like once they are fixed.</p>
        </div>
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
  const [x, setX] = useState(50);
  const [lot, setLot] = useState(0);
  const [done, setDone] = useState<Record<string, boolean>>({
    "0-0": true,
    "0-1": true,
    "0-2": true,
  });
  const [hold, setHold] = useState<(string | null)[]>([null, null, "Permit", null, null]);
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
          </ul>
          <div className="top-actions">
            <a className="top-trades" href="/ai-for-contractors">
              <span className="hide-m">For contractors</span>
              <span className="show-m">For trades</span>
            </a>
            <a className="pill" href="/ai-for-contractors#contact">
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
                <a className="pill" href="#broken">
                  See what I fix
                </a>
                <a className="ghost" href="#story">
                  My story
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="ai-help" id="ai-help">
          <div className="wrap">
            <Reveal>
              <p className="kick">Small business</p>
              <h2>Can AI help your business?</h2>
              <p className="lead">
                Yes, if someone on your team keeps answering the same question, rebuilding the same quote, or chasing the same follow-up, AI can take that task. I tested it on my own Edmonton company first, and it will not run the business for you or replace your judgment.
              </p>
              <div className="ai-links">
                <a className="pill" href="/ai-for-small-business">
                  AI for small business <span aria-hidden="true">→</span>
                </a>
                <a className="ghost" href="/ai-for-contractors">
                  Run a trade? See AI for contractors
                </a>
              </div>
            </Reveal>
          </div>
        </section>

        <GrowthRings />

        <section id="broken">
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
              <span key={`${item[0]}-${index}`}>{item[0]} ·</span>
            ))}
          </div>
        </div>

        <section id="portal">
          <div className="wrap">
            <Reveal>
              <p className="kick">For home builders</p>
              <h2>
                Stop chasing your crew. <span className="mark">See the details.</span>
              </h2>
              <p className="deck">A live view of each house, so you can stop phoning your own people for an update.</p>
              <p className="portal-lead">
                Owners and project managers shouldn't have to call their own people for an answer. The supervisor checks the work off and that house updates live. If a trade, a supplier, the weather, or a permit holds it up, the lot shows what got missed and why.
              </p>
            </Reveal>
            <figure className="mock-shot">
              <img src="/img/lotbook-company-mock.png" alt="Mockup of the company dashboard: cities, supervisors, permits, sales, and cost of builds." width={1360} height={820} />
              <figcaption>Mockup only. The live dashboard and house portal are private. The real one is more detailed, and I don't share a client's information.</figcaption>
            </figure>
            <a className="ghost portal-ask" href="/ai-for-contractors#review">
              Ask about a portal <span aria-hidden="true">→</span>
            </a>
            <PortalCompare />
            <PortalDemo
              lot={lot}
              setLot={setLot}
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
              <h2>
                Everything I've had to fix <span className="mark">myself.</span>
              </h2>
              <p className="deck">The work I had to learn while running the company.</p>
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

        <section id="blabara" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <Reveal className="blab">
              <div>
                <p className="kick">Blabara</p>
                <h2>
                  Stop typing. <span className="mark">Just talk.</span>
                </h2>
                <p className="deck">A voice-typing app I built for my brother, and the site that goes with it.</p>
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
                <p className="deck">Plain-language notes on what held up on a real job.</p>
                <p>
                  AI is new, and a lot of people are nervous about it. I get it, nobody likes change. NextAiBreakout is where I teach what I've learned: how I actually use AI on real jobs, explained in plain language, so you can get started without feeling lost. If it didn't hold up on a real job, I don't post it.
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

        <section className="cta" id="contact">
          <div className="wrap">
            <Reveal className="box">
              <div>
                <h2>Want a quick look at your company?</h2>
                <p className="cta-sub">I'll look at what's leaking time or leads, and tell you straight if I can fix it.</p>
              </div>
              <div className="links">
                <a className="pill lg-btn" href="/ai-for-contractors" data-state="idle">
                  <LiquidFx />
                  <span className="lg-label">Review my company</span>
                  <span className="lg-ico" aria-hidden="true">
                    <span className="lg-arr">→</span>
                  </span>
                </a>
                <a className="tel" href="mailto:hello@theryanpon.com?subject=Something%20needs%20fixing">
                  hello@theryanpon.com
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
