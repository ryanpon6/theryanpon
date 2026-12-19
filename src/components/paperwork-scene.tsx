import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";

type Gsap = {
  registerPlugin: (...args: unknown[]) => void;
  timeline: (vars?: object) => { from: Function; fromTo: Function; to: Function; set: Function; add: Function; time: () => number };
  fromTo: Function;
  to: Function;
  set: Function;
  utils: { toArray: (v: unknown) => HTMLElement[]; clamp: Function };
  matchMedia: () => { add: Function; revert: () => void };
  quickTo: Function;
  context: (fn: () => void, scope?: Element) => { revert: () => void };
};

declare global {
  interface Window {
    gsap?: Gsap;
    ScrollTrigger?: unknown;
  }
}

const CAPTIONS = [
  ["Estimates", "2 hrs at the kitchen table", "out in minutes"],
  ["Timesheets", "chasing texts Sunday night", "approved Monday"],
  ["Scheduling", "coffee-stained sheet", "synced to every phone"],
  ["Follow-ups", "forgot to call Dave", "sent automatically"],
];

const TRADES = ["Roofing", "Plumbing & HVAC", "Electrical & Reno"] as const;
type TradeId = "roofing" | "plumbing" | "electrical";
const TRADE_IDS: TradeId[] = ["roofing", "plumbing", "electrical"];

function money(n: number, cents = false) {
  return n.toLocaleString("en-CA", {
    style: "currency",
    currency: "CAD",
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  });
}

type Item = [string, number, string, number];
type Lead = [string, string, string, string, string];

const DATA: Record<
  TradeId,
  {
    pipe: { value: string; won: number; spark: number[]; stages: [string, number][]; leads: Lead[] };
    job: { title: string; addr: string; steps: string[]; cur: number; photos: string[]; crew: string[]; note: string; next: [string, string] };
    quote: { client: string; what: string; items: Item[]; tiers?: [string, string, number, boolean?][]; seen: string };
    client: { ini: string; name: string; loc: string; tags: [string, string][]; facts: [string, string][]; hist: [string, string][]; auto: string };
  }
> = {
  roofing: {
    pipe: {
      value: "$86,400",
      won: 4,
      spark: [3, 5, 4, 7, 6, 9, 8, 11],
      stages: [["New", 3], ["Inspected", 2], ["Quoted", 4], ["Booked", 2]],
      leads: [
        ["K. Brar", "Hail damage · Terwillegar", "$14,200", "New · 2h", "#9DB4CC"],
        ["M. Leduc", "Leak at chimney flashing", "$1,850", "Inspected · 1d", "#6FA3D6"],
        ["S. Okafor", "Re-shingle 24 sq", "QUOTE", "Opened 2×", "#E56A28"],
        ["D. Thompson", "Tear-off + ice & water", "$18,400", "Booked · Mon", "#2F8F62"],
      ],
    },
    job: {
      title: "Re-roof · Rutherford",
      addr: "1427 Rutherford Rd SW",
      steps: ["Tear-off", "Underlay", "Shingles", "Photos"],
      cur: 2,
      photos: ["Before", "Tear-off", "Underlay"],
      crew: ["MJ", "AS", "TR"],
      note: "Wind 18 km/h, safe to work. Bin swap booked 2 pm.",
      next: ["Shingles", "Wed-Thu"],
    },
    quote: {
      client: "Sam Okafor",
      what: "24 sq re-shingle",
      items: [
        ["Architectural shingles", 24, "sq", 145],
        ["Ice & water shield", 6, "roll", 118],
        ["Synthetic underlay", 8, "roll", 96],
        ["Ridge vent", 40, "ft", 9],
        ["Tear-off & disposal", 24, "sq", 85],
        ["Labour", 24, "sq", 210],
      ],
      seen: "12 inspection photos attached",
    },
    client: {
      ini: "SO",
      name: "Sam Okafor",
      loc: "Windermere, Edmonton",
      tags: [["Insurance claim", "or"], ["Google lead", "dim"]],
      facts: [["Roof", "24 sq · 6/12"], ["Shingles", "2009 3-tab"], ["Claim", "Adjuster Dec 12"], ["Source", "Hail search"]],
      hist: [["Today", "Opened quote (2nd time)"], ["Dec 3", "Inspection · 12 photos"], ["Dec 1", "Lead from Google"]],
      auto: "Follow-up text Thu 9:00 if not signed",
    },
  },
  plumbing: {
    pipe: {
      value: "$41,750",
      won: 9,
      spark: [4, 3, 6, 5, 8, 7, 10, 12],
      stages: [["New", 5], ["Diagnosed", 3], ["Quoted", 4], ["Scheduled", 2]],
      leads: [
        ["R. Singh", "No heat · furnace", "Urgent", "New · 18m", "#9DB4CC"],
        ["L. Chen", "50 gal water heater", "$2,980", "Diagnosed · 1d", "#6FA3D6"],
        ["P. Nair", "Furnace replacement", "QUOTE", "Viewing now", "#E56A28"],
        ["T. Morin", "Main drain backup", "$640", "Scheduled · Tue", "#2F8F62"],
      ],
    },
    job: {
      title: "Furnace swap · Nair",
      addr: "10840 88 Ave NW",
      steps: ["Diagnose", "Approved", "Install", "Gas check"],
      cur: 2,
      photos: ["Old unit", "Rating plate", "Venting"],
      crew: ["JL", "BK"],
      note: "Old unit 22 yrs, cracked heat exchanger. Gas permit filed.",
      next: ["Install", "Tue 8:00"],
    },
    quote: {
      client: "Priya Nair",
      what: "Furnace replacement",
      tiers: [["Good", "80% single-stage", 5890], ["Better", "96% two-stage", 7450, true], ["Best", "98% modulating", 9280]] as [string, string, number, boolean?][],
      items: [
        ["96% two-stage furnace", 1, "ea", 4650],
        ["Install & venting", 1, "job", 1980],
        ["Gas permit", 1, "ea", 145],
        ["Haul-away & filter kit", 1, "ea", 675],
      ],
      seen: "Client picks a tier and signs on her phone",
    },
    client: {
      ini: "PN",
      name: "Priya Nair",
      loc: "Garneau, Edmonton",
      tags: [["Maintenance plan", "ok"], ["Repeat client", "dim"]],
      facts: [["Furnace", "2004 · 80k BTU"], ["Water heater", "50 gal · 2016"], ["Filter", "16×25×1"], ["Plan", "Renews Sep"]],
      hist: [["Today", "Viewing furnace quote"], ["Dec 4", "No-heat call · diagnosed"], ["Mar", "Annual tune-up"]],
      auto: "Filter reminder auto-sends Mar 1",
    },
  },
  electrical: {
    pipe: {
      value: "$63,900",
      won: 6,
      spark: [2, 4, 3, 6, 5, 6, 9, 10],
      stages: [["New", 4], ["Site visit", 3], ["Quoted", 3], ["Permit", 2]],
      leads: [
        ["A. Wong", "EV charger · garage", "$1,900", "New · 1h", "#9DB4CC"],
        ["J. Petrie", "Basement suite rough-in", "$11,500", "Site visit · Fri", "#6FA3D6"],
        ["M. Leduc", "Panel 100A → 200A", "QUOTE", "Signed ✓", "#E56A28"],
        ["H. Diaz", "Kitchen reno lighting", "$4,300", "Permit in", "#2F8F62"],
      ],
    },
    job: {
      title: "Basement suite · Petrie",
      addr: "Summerside, Edmonton",
      steps: ["Permit", "Rough-in", "Inspection", "Finish"],
      cur: 2,
      photos: ["Rough-in", "Sub-panel", "Smoke/CO"],
      crew: ["DS", "NK", "EV"],
      note: "City inspection booked Thu AM. Change order #2 approved.",
      next: ["Inspection", "Thu 9–12"],
    },
    quote: {
      client: "Marc Leduc",
      what: "Service upgrade",
      items: [
        ["200A panel & breakers", 1, "ea", 2350],
        ["Mast & meter base", 1, "ea", 780],
        ["Labour", 14, "hr", 115],
        ["Permit & inspection", 1, "ea", 260],
        ["Change order · EV circuit", 1, "ea", 640],
      ],
      seen: "Change orders signed in-app",
    },
    client: {
      ini: "ML",
      name: "Marc Leduc",
      loc: "Bonnie Doon, Edmonton",
      tags: [["Permit job", "or"], ["Referral", "dim"]],
      facts: [["Service", "100A → 200A"], ["Permit", "Approved"], ["Draws", "2 of 3 paid"], ["Referred by", "H. Diaz"]],
      hist: [["Today", "Signed quote + change order"], ["Dec 2", "Site visit · 9 photos"], ["Nov 28", "Referral from H. Diaz"]],
      auto: "Progress invoice sends when inspection passes",
    },
  },
};

function totals(items: Item[]) {
  const sub = items.reduce((t, it) => t + it[1] * it[3], 0);
  const gst = Math.round(sub * 0.05 * 100) / 100;
  return { sub, gst, total: sub + gst };
}

function spark(vals: number[]) {
  const max = Math.max(...vals);
  const pts = vals.map((v, i) => `${((i / (vals.length - 1)) * 100).toFixed(1)},${(28 - (v / max) * 24).toFixed(1)}`).join(" ");
  return (
    <svg className="tc-spark" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">
      <polygon points={`0,30 ${pts} 100,30`} fill="rgba(255,132,73,.28)" />
      <polyline points={pts} fill="none" stroke="#E56A28" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function scene(trade: TradeId, v: number) {
  const skies = [
    ["#0F445C", "#FF8449"],
    ["#3A6072", "#E7EEF1"],
    ["#0F445C", "#5E7C8A"],
  ];
  let extra = "";
  if (trade === "roofing") {
    const roof = ["#0F445C", "#C4A574", "#8AA4B4"][v];
    extra = `${v === 0 ? '<circle cx="76" cy="58" r="10" fill="#FFD3AF"/>' : ""}<rect x="0" y="80" width="100" height="20" fill="#0A2430"/><rect x="20" y="54" width="60" height="30" fill="#0F445C"/><rect x="44" y="66" width="12" height="18" fill="#FF8449" opacity=".8"/><path d="M10 58 50 26l40 32z" fill="${roof}"/>`;
  } else if (trade === "plumbing") {
    extra = `<rect x="0" y="82" width="100" height="18" fill="#0A2430"/><path d="M14 0v40h20" stroke="#E56A28" stroke-width="4" fill="none"/><rect x="32" y="22" width="36" height="62" rx="3" fill="#E7EEF1"/><rect x="32" y="22" width="36" height="8" fill="#9DB4CC"/>`;
  } else {
    extra = `<rect x="0" y="84" width="100" height="16" fill="#0A2430"/><rect x="26" y="14" width="48" height="70" rx="3" fill="#E7EEF1"/><rect x="30" y="18" width="40" height="62" rx="2" fill="#0F445C"/>`;
  }
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="sk${trade}${v}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${skies[v][0]}"/><stop offset="1" stop-color="${skies[v][1]}"/></linearGradient></defs><rect width="100" height="100" fill="url(#sk${trade}${v})"/>${extra}</svg>`;
}

function loadScript(src: string) {
  return new Promise<void>((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      if (existing.getAttribute("data-loaded") === "1") resolve();
      else existing.addEventListener("load", () => resolve(), { once: true });
      return;
    }
    const s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.onload = () => {
      s.setAttribute("data-loaded", "1");
      resolve();
    };
    s.onerror = () => reject(new Error(src));
    document.head.appendChild(s);
  });
}

function Paperwork() {
  const root = useRef<HTMLElement>(null);
  const [motion, setMotion] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    let dead = false;
    let ctx: { revert: () => void } | null = null;

    (async () => {
      try {
        await loadScript("https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js");
        await loadScript("https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js");
      } catch {
        return;
      }
      if (dead || !window.gsap || !window.ScrollTrigger) return;
      const gsap = window.gsap;
      gsap.registerPlugin(window.ScrollTrigger);
      setMotion(true);

      const q = (sel: string) => Array.from(el.querySelectorAll<HTMLElement>(sel));
      const stage = el.querySelector<HTMLElement>(".pw-stage")!;
      const inner = el.querySelector<HTMLElement>(".pw-inner")!;
      const phone = el.querySelector<HTMLElement>(".pw-phone")!;
      const body = el.querySelector<HTMLElement>(".pw-body")!;
      const papers = q(".pw-paper");
      const shades = q(".pw-shade");
      const widgets = q(".pw-widget");
      const flashes = q(".pw-flash");
      const pfs = q(".pw-pf");
      const acts = q(".pw-acts li");
      const num = el.querySelector<HTMLElement>(".pw-num b")!;
      const fill = el.querySelector<HTMLElement>(".pw-bar i")!;

      function pos(node: HTMLElement) {
        let x = 0;
        let y = 0;
        let n: HTMLElement | null = node;
        while (n && n !== inner) {
          x += n.offsetLeft;
          y += n.offsetTop;
          n = n.offsetParent as HTMLElement | null;
        }
        return { x, y, w: node.offsetWidth, h: node.offsetHeight };
      }
      function center(node: HTMLElement) {
        const p = pos(node);
        return { x: p.x + p.w / 2, y: p.y + p.h / 2, w: p.w, h: p.h };
      }
      const POSE = [
        { rot: -9, rx: 12, ry: 16, z: 70 },
        { rot: 8, rx: 10, ry: -18, z: 40 },
        { rot: 6, rx: 14, ry: 10, z: 90 },
        { rot: -7, rx: 12, ry: -14, z: 110 },
      ];
      function midDelta(i: number) {
        const p = center(papers[i]);
        const w = center(widgets[i]);
        return { x: (w.x - p.x) * 0.5, y: (w.y - p.y) * 0.5 - stage.clientHeight * 0.1, p, w };
      }

      ctx = gsap.context(() => {
        const intro = gsap.timeline({ defaults: { ease: "power4.out" } });
        intro
          .from(q(".pw-line > span"), { yPercent: 110, duration: 1, stagger: 0.12 })
          .from(q(".pw-sub, .pw-ctas, .pw-proof"), { y: 16, opacity: 0, duration: 0.8, stagger: 0.08 }, 0.35)
          .from(phone, { y: 70, opacity: 0, duration: 1.2, ease: "expo.out" }, 0.15)
          .fromTo(pfs, { y: -160, opacity: 0, rotation: (i: number) => (i % 2 ? 18 : -16) }, { y: 0, opacity: 1, rotation: 0, duration: 1.1, stagger: 0.08, ease: "back.out(1.2)" }, 0.35);

        const mm = gsap.matchMedia();
        mm.add({ desktop: "(min-width: 960px)", mobile: "(max-width: 959px)" }, (mctx: { conditions: { desktop: boolean } }) => {
          const desktop = mctx.conditions.desktop;
          const STEP = 1;
          const START = 0.35;
          const tl = gsap.timeline({
            defaults: { ease: "power2.inOut" },
            scrollTrigger: {
              trigger: desktop ? el : el.querySelector(".pw-stage-wrap"),
              start: desktop ? "top top" : "center center",
              end: `+=${desktop ? 280 : 300}%`,
              pin: desktop ? el.querySelector(".pw-pin") : el.querySelector(".pw-stage-wrap"),
              scrub: 1,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (self: { progress: number }) => {
                const t = tl.time();
                const idx = Math.max(0, Math.min(3, Math.floor((t - START + 0.25) / STEP)));
                acts.forEach((li, i) => li.classList.toggle("on", i === idx));
                num.textContent = `0${idx + 1}`;
                fill.style.transform = `scaleX(${self.progress.toFixed(3)})`;
              },
            },
          });
          tl.fromTo(body, { z: -140, rotationX: 12, scale: 0.92 }, { z: 0, rotationX: 0, scale: 1, duration: 0.7, ease: "power3.out" }, 0)
            .fromTo(el.querySelector("#pwOff"), { opacity: 0.92 }, { opacity: 0, duration: 0.55 }, 0.12)
            .fromTo(el.querySelector("#pwNotif"), { yPercent: -140, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.4 }, START + 4 * STEP);

          papers.forEach((paper, i) => {
            const at = START + i * STEP;
            tl.fromTo(
              paper,
              { x: 0, y: 0, z: POSE[i].z, rotation: POSE[i].rot, rotationX: POSE[i].rx, rotationY: POSE[i].ry, scale: 1, autoAlpha: 1 },
              {
                x: () => midDelta(i).x,
                y: () => midDelta(i).y,
                z: 140,
                rotation: POSE[i].rot * 0.3,
                rotationX: 0,
                rotationY: 90,
                scale: 0.82,
                duration: 0.5,
                ease: "power2.in",
                immediateRender: false,
              },
              at,
            )
              .fromTo(shades[i], { opacity: 0 }, { opacity: 0.85, duration: 0.5 }, at)
              .set(paper, { autoAlpha: 0 }, at + 0.5)
              .fromTo(
                widgets[i],
                {
                  x: () => {
                    const m = midDelta(i);
                    return m.p.x + m.x - m.w.x;
                  },
                  y: () => {
                    const m = midDelta(i);
                    return m.p.y + m.y - m.w.y;
                  },
                  rotationY: -90,
                  autoAlpha: 0,
                },
                { x: 0, y: 0, rotationY: 0, autoAlpha: 1, duration: 0.55, ease: "power3.out", immediateRender: false },
                at + 0.5,
              )
              .fromTo(flashes[i], { opacity: 0 }, { opacity: 1, duration: 0.12 }, at + 0.95)
              .to(flashes[i], { opacity: 0, duration: 0.4 }, at + 1.08);
          });
          tl.fromTo(el.querySelector(".pw-fg1"), { x: 0, y: 0 }, { x: -70, y: -220, duration: 2.4, ease: "none" }, 0).fromTo(
            el.querySelector(".pw-fg2"),
            { x: 0, y: 0 },
            { x: 80, y: -120, duration: 2, ease: "none" },
            0.15,
          );
          return () => {
            gsap.set(inner, { clearProps: "transform" });
          };
        });
      }, el);
    })();

    return () => {
      dead = true;
      ctx?.revert();
    };
  }, []);

  return (
    <section ref={root} className={`pw${motion ? " is-motion" : " is-static"}`} id="flip-paper" aria-labelledby="pw-title">
      <div className="pw-pin">
        <div className="wrap pw-grid">
          <div className="pw-copy">
            <p className="kick">Flip the paperwork</p>
            <h2 id="pw-title">
              <span className="pw-line">
                <span>Spend less time on paperwork.</span>
              </span>
              <span className="pw-line">
                <span>
                  More time with your <em>crew.</em>
                </span>
              </span>
            </h2>
            <p className="pw-sub">
              I'm a contractor too. I set up the office side so estimates, timesheets, bookkeeping and scheduling run the way your crew already works.
            </p>
            <div className="pw-ctas">
              <a className="pill" href="#review">
                Book a company review <span aria-hidden="true">→</span>
              </a>
              <a className="ghost" href="#trade-crm">
                See the CRM
              </a>
            </div>
            <p className="pw-proof">
              <b>17 years</b> running a trades business · Edmonton
            </p>
          </div>

          <div className="pw-stage-wrap">
            <div
              className="pw-stage"
              role="img"
              aria-label="An estimate, a timesheet, a coffee-stained schedule and a receipt turn one by one into a phone app."
            >
              <div className="pw-inner">
                <div className="pw-phone">
                  <div className="pw-body">
                    <div className="pw-screen">
                      <div className="pw-island" />
                      <div className="pw-status">
                        <span>9:41</span>
                        <span className="pw-sig">
                          <i />
                          <i />
                          <i />
                        </span>
                      </div>
                      <div className="pw-app">
                        <small>Tuesday</small>
                        <b>Your business, handled.</b>
                      </div>
                      <div className="pw-slots">
                        <div className="pw-widget">
                          <i className="pw-flash" />
                          <div className="pw-row">
                            <span className="pw-ic">$</span>
                            <span>
                              <b>Estimate #1042</b>
                              <small>Deck rebuild · Dave T.</small>
                            </span>
                            <span className="pw-v">
                              $9,943.50
                              <em>Signed</em>
                            </span>
                          </div>
                        </div>
                        <div className="pw-widget">
                          <i className="pw-flash" />
                          <div className="pw-row">
                            <span className="pw-ic alt">h</span>
                            <span>
                              <b>Timesheets · Wk 49</b>
                              <small>3 crew · sent to payroll</small>
                            </span>
                            <span className="pw-v">
                              115 h<em>Approved</em>
                            </span>
                          </div>
                          <div className="pw-bars">
                            <span>
                              Mike<i style={{ ["--w" as string]: "100%" }} />
                              42.5
                            </span>
                            <span>
                              Jess<i style={{ ["--w" as string]: "93%" }} />
                              39.5
                            </span>
                            <span>
                              Arjun<i style={{ ["--w" as string]: "78%" }} />
                              33
                            </span>
                          </div>
                        </div>
                        <div className="pw-widget">
                          <i className="pw-flash" />
                          <div className="pw-row">
                            <span className="pw-ic alt">#</span>
                            <span>
                              <b>Schedule</b>
                              <small>3 crews · synced</small>
                            </span>
                          </div>
                          <div className="pw-week" aria-hidden="true">
                            {["M", "T", "W", "T", "F"].map((d, i) => (
                              <span key={d + i}>
                                {d}
                                <i className={i % 2 ? "b" : "a"} />
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="pw-widget">
                          <i className="pw-flash" />
                          <div className="pw-row">
                            <span className="pw-av">DT</span>
                            <span>
                              <b>Dave Thompson</b>
                              <small>Auto follow-up sent · 9:00</small>
                            </span>
                            <span className="pw-v">
                              <em className="won">Won</em>
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="pw-notif" id="pwNotif">
                        <span className="pw-ic">$</span>
                        <span>
                          <b>Estimate signed</b>
                          <small>Dave T. accepted $9,943.50</small>
                        </span>
                      </div>
                      <div className="pw-off" id="pwOff" />
                    </div>
                  </div>
                </div>

                <div className="pw-pf p0">
                  <div className="pw-sheet">
                    <div className="pw-paper">
                      <div className="pw-pc">
                        <div className="pw-hd">
                          <b>ESTIMATE</b>
                          <small>No. 0417</small>
                        </div>
                        <div className="pw-ruled">
                          <span>Client</span>
                          <span className="hw">Dave: deck redo??</span>
                          <span>Boards</span>
                          <span>
                            <s className="hw">4,200</s> <span className="hw red">3,850?</span>
                          </span>
                          <span>Labour</span>
                          <span className="hw">~3 days</span>
                          <span>Total</span>
                          <span className="hw red">???</span>
                        </div>
                      </div>
                      <i className="pw-shade" />
                    </div>
                  </div>
                </div>
                <div className="pw-pf p1">
                  <div className="pw-sheet">
                    <div className="pw-paper">
                      <div className="pw-pc">
                        <div className="pw-hd">
                          <b>TIMESHEET</b>
                          <small>WK __</small>
                        </div>
                        <p className="hw">Mike 8 / 9? / 10</p>
                        <p className="hw">Jess 8 / ?? / 8</p>
                        <p className="hw red">text Mike re: Wed!!</p>
                        <i className="pw-stain" />
                      </div>
                      <i className="pw-shade" />
                    </div>
                  </div>
                </div>
                <div className="pw-pf p2">
                  <div className="pw-sheet">
                    <div className="pw-paper">
                      <div className="pw-pc">
                        <div className="pw-hd">
                          <b>THIS WEEK</b>
                          <small>DEC</small>
                        </div>
                        <div className="pw-ruled">
                          <span>Mon</span>
                          <span className="hw">Rutherford</span>
                          <span>Wed</span>
                          <span className="hw">rain??</span>
                          <span>Thu</span>
                          <span className="hw red">move Dave → Fri</span>
                        </div>
                        <i className="pw-ring" />
                      </div>
                      <i className="pw-shade" />
                    </div>
                  </div>
                </div>
                <div className="pw-pf p3">
                  <div className="pw-sheet">
                    <div className="pw-paper">
                      <div className="pw-pc receipt">
                        <b>BUILD SUPPLY</b>
                        <small>EDMONTON AB</small>
                        <p>2X6X12 · 84.20</p>
                        <p>SCREWS · 31.97</p>
                        <p>
                          <b>TOTAL 164.54</b>
                        </p>
                        <span className="pw-sticky">Call Dave back re: quote!!</span>
                      </div>
                      <i className="pw-shade" />
                    </div>
                  </div>
                </div>
                <div className="pw-fg pw-fg1" aria-hidden="true" />
                <div className="pw-fg pw-fg2" aria-hidden="true" />
              </div>
            </div>
            <div className="pw-acts">
              <div className="pw-num" aria-hidden="true">
                <b>01</b> / 04
                <span className="pw-bar">
                  <i />
                </span>
              </div>
              <ol>
                {CAPTIONS.map(([name, before, after], n) => (
                  <li key={name} className={n === 0 ? "on" : ""}>
                    <b>{name}</b>
                    <span>
                      <s>{before}</s> → <em>{after}</em>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Screens({ trade }: { trade: TradeId }) {
  const d = DATA[trade];
  const qt = totals(d.quote.items);
  return (
    <>
      <article className="tc-slide">
        <div className="tc-frame">
          <div className="tc-screen" aria-label="Leads pipeline">
            <header>
              <small>Pipeline</small>
              <b>Leads</b>
            </header>
            <div className="tc-kpi">
              <div>
                <small>Open value</small>
                <b>{d.pipe.value}</b>
                {spark(d.pipe.spark)}
              </div>
              <div>
                <small>Won · Dec</small>
                <b>{d.pipe.won}</b>
                <small className="up">Up this month</small>
              </div>
            </div>
            <div className="tc-pills">
              {d.pipe.stages.map(([name, n], i) => (
                <span key={name} className={i === 0 ? "on" : ""}>
                  {name} {n}
                </span>
              ))}
            </div>
            {d.pipe.leads.map((l) => (
              <div className="tc-lead" key={l[0]} style={{ ["--c" as string]: l[4] }}>
                <span>
                  <b>{l[0]}</b>
                  <small>{l[1]}</small>
                </span>
                <span>
                  <b>{l[2] === "QUOTE" ? money(Math.round(qt.total)) : l[2]}</b>
                  <small>{l[3]}</small>
                </span>
              </div>
            ))}
          </div>
        </div>
        <h3>
          <small>01</small> Leads pipeline
        </h3>
        <p>Every call, form and referral lands on one board.</p>
      </article>
      <article className="tc-slide">
        <div className="tc-frame">
          <div className="tc-screen" aria-label="Job card">
            <div className="tc-hero" dangerouslySetInnerHTML={{ __html: scene(trade, 0) }} />
            <b>{d.job.title}</b>
            <small>{d.job.addr}</small>
            <div className="tc-steps">
              {d.job.steps.map((s, i) => (
                <span key={s} className={i < d.job.cur ? "done" : i === d.job.cur ? "cur" : ""}>
                  {s}
                </span>
              ))}
            </div>
            <div className="tc-thumbs">
              {d.job.photos.map((p, i) => (
                <span key={p} dangerouslySetInnerHTML={{ __html: scene(trade, i) + `<small>${p}</small>` }} />
              ))}
            </div>
            <p className="tc-note">{d.job.note}</p>
            <p className="tc-next">
              Next: {d.job.next[0]} <b>{d.job.next[1]}</b>
            </p>
          </div>
        </div>
        <h3>
          <small>02</small> Job card
        </h3>
        <p>Photos, crew, status and next step for every site.</p>
      </article>
      <article className="tc-slide">
        <div className="tc-frame">
          <div className="tc-screen" aria-label="Quote builder">
            <header>
              <small>{d.quote.client}</small>
              <b>{d.quote.what}</b>
            </header>
            {d.quote.tiers ? (
              <div className="tc-tiers">
                {d.quote.tiers.map((t) => (
                  <span key={t[0]} className={t[3] ? "sel" : ""}>
                    <b>{t[0]}</b>
                    <small>{t[1]}</small>
                    <strong>{money(t[2])}</strong>
                  </span>
                ))}
              </div>
            ) : null}
            <ul>
              {d.quote.items.map((it) => (
                <li key={it[0]}>
                  <span>{it[0]}</span>
                  <b>{money(it[1] * it[3])}</b>
                  <small>
                    {it[1]} {it[2]} × {money(it[3])}
                  </small>
                </li>
              ))}
            </ul>
            <p>
              <span>Subtotal</span>
              <b>{money(qt.sub, true)}</b>
            </p>
            <p>
              <span>GST 5%</span>
              <b>{money(qt.gst, true)}</b>
            </p>
            <p className="tot">
              <span>Total</span>
              <b>{money(qt.total, true)}</b>
            </p>
            <small>{d.quote.seen}</small>
          </div>
        </div>
        <h3>
          <small>03</small> Quote builder
        </h3>
        <p>Your prices, your materials, out the door in minutes.</p>
      </article>
      <article className="tc-slide">
        <div className="tc-frame">
          <div className="tc-screen" aria-label="Client profile">
            <div className="tc-who">
              <span>{d.client.ini}</span>
              <b>{d.client.name}</b>
              <small>{d.client.loc}</small>
            </div>
            <div className="tc-tags">
              {d.client.tags.map((t) => (
                <em key={t[0]} className={t[1]}>
                  {t[0]}
                </em>
              ))}
            </div>
            <div className="tc-facts">
              {d.client.facts.map((f) => (
                <span key={f[0]}>
                  <small>{f[0]}</small>
                  <b>{f[1]}</b>
                </span>
              ))}
            </div>
            <ol>
              {d.client.hist.map((h) => (
                <li key={h[1]}>
                  <small>{h[0]}</small>
                  {h[1]}
                </li>
              ))}
            </ol>
            <p className="tc-auto">{d.client.auto}</p>
          </div>
        </div>
        <h3>
          <small>04</small> Client profile
        </h3>
        <p>Full history, and follow-ups that send themselves.</p>
      </article>
    </>
  );
}

function TradeCrm() {
  const [i, setI] = useState(0);
  const [tick, setTick] = useState(0);
  const base = useId();
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);

  function select(next: number, focus = false) {
    setI(next);
    setTick((n) => n + 1);
    if (focus) tabs.current[next]?.focus();
  }

  return (
    <section className="tc" id="trade-crm" aria-labelledby="tc-title">
      <div className="wrap">
        <p className="kick">See what I automate</p>
        <h2 id="tc-title">
          A CRM built around <em>your trade.</em>
        </h2>
        <p className="ct-lede">
          Not another one-size app. A CRM keeps each customer's details, quotes and notes together, so sales and the crew aren't working from two different stories. Leads, jobs, quotes and clients are set up the way your crew already works.
        </p>
        <p className="ct-lede">
          Invoice vs quote job cost tracking and AI back office automation are optional modules you can add on top of the Custom CRM. Incoming invoices get filed and checked against the quoted price and what is paid to date. You approve them monthly, and live job cost tracking keeps each budget current. AI back office automation can take work orders, material orders, homeowner scheduling reminders, warranty registrations, and estimate margin checks off the desk.
        </p>
        <p className="lawn-jump">
          <a href="#lawn-crew-app">See the version I built for my own lawn crews ↓</a>
        </p>
        <div className="tc-seg" role="tablist" aria-label="Trade">
          {TRADES.map((label, n) => (
            <button
              key={label}
              ref={(node) => {
                tabs.current[n] = node;
              }}
              id={`${base}-tab-${n}`}
              role="tab"
              type="button"
              aria-selected={n === i}
              aria-controls={`${base}-panel`}
              tabIndex={n === i ? 0 : -1}
              onClick={() => select(n)}
              onKeyDown={(e) => {
                let next: number | null = null;
                if (e.key === "ArrowRight") next = (n + 1) % TRADES.length;
                if (e.key === "ArrowLeft") next = (n - 1 + TRADES.length) % TRADES.length;
                if (e.key === "Home") next = 0;
                if (e.key === "End") next = TRADES.length - 1;
                if (next !== null) {
                  e.preventDefault();
                  select(next, true);
                }
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <div id={`${base}-panel`} role="tabpanel" aria-labelledby={`${base}-tab-${i}`} className="tc-row" key={tick}>
          <Screens trade={TRADE_IDS[i]} />
        </div>
        <p className="tc-mock-note">
          This is a mockup only. To see the real CRM I use for my landscaping maintenance crew, <a href="#lawn-crew-app">scroll below</a>.
        </p>
      </div>
    </section>
  );
}

export function PaperworkScenes(): ReactNode {
  return (
    <>
      <Paperwork />
      <TradeCrm />
    </>
  );
}
