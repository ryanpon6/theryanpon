import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { frames } from "@/data/studio";
import { BlabaraStage } from "@/components/blabara-stage";
import "@/plan.css";

type Season = "winter" | "summer";
type Filter = "All" | "Land" | "People" | "Wildlife" | "Shop";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const FILTERS: Filter[] = ["All", "Land", "People", "Wildlife", "Shop"];

function autoSeason(date: Date): Season {
  const month = date.getMonth();
  return month >= 4 && month <= 9 ? "summer" : "winter";
}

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

const EDGES: number[][][] = [
  [],
  [[3, 2]],
  [[2, 1]],
  [[3, 1]],
  [[0, 1]],
  [[0, 3], [2, 1]],
  [[0, 2]],
  [[0, 3]],
  [[0, 3]],
  [[0, 2]],
  [[0, 1], [3, 2]],
  [[0, 1]],
  [[3, 1]],
  [[2, 1]],
  [[3, 2]],
  [],
];

function hash(x: number, y: number) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function vnoise(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const a = hash(xi, yi);
  const b = hash(xi + 1, yi);
  const c = hash(xi, yi + 1);
  const d = hash(xi + 1, yi + 1);
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function fbm(x: number, y: number) {
  let s = 0;
  let amp = 0.55;
  let f = 1;
  for (let o = 0; o < 4; o += 1) {
    s += amp * vnoise(x * f, y * f);
    amp *= 0.5;
    f *= 2.03;
  }
  return s;
}

function edgePoint(
  edge: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  tl: number,
  tr: number,
  br: number,
  bl: number,
  level: number,
) {
  if (edge === 0) return [x0 + ((level - tl) / (tr - tl)) * (x1 - x0), y0];
  if (edge === 1) return [x1, y0 + ((level - tr) / (br - tr)) * (y1 - y0)];
  if (edge === 2) return [x0 + ((level - bl) / (br - bl)) * (x1 - x0), y1];
  return [x0, y0 + ((level - tl) / (bl - tl)) * (y1 - y0)];
}

function toAlpha(rgb: string, alpha: number) {
  const parts = rgb.match(/\d+(\.\d+)?/g);
  if (!parts) return `rgba(15,23,34,${alpha})`;
  return `rgba(${parts[0]},${parts[1]},${parts[2]},${alpha})`;
}

function Terrain({ season }: { season: Season }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const gradeRef = useRef(0);
  const mouse = useRef({ x: -9999, y: -9999, a: 0, t: 0 });
  const [gradeLabel, setGradeLabel] = useState("Rough · 0%");
  const [gradeWidth, setGradeWidth] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const hero = heroRef.current;
    if (!canvas || !hero) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cols = 0;
    let rows = 0;
    let cell = 10;
    let width = 0;
    let height = 0;
    let base: Float32Array | null = null;
    let field: Float32Array | null = null;
    let queued = false;
    let frame = 0;

    const draw = () => {
      queued = false;
      if (!base) return;
      if (!field || field.length !== base.length) field = new Float32Array(base.length);
      const grade = gradeRef.current;
      const mouseNow = mouse.current;
      const mx = mouseNow.x / cell;
      const my = mouseNow.y / cell;
      const radius = (110 / cell) ** 2;
      for (let j = 0; j < rows; j += 1) {
        for (let i = 0; i < cols; i += 1) {
          const k = j * cols + i;
          const plane = 0.3 + (i / cols) * 0.42 + (j / rows) * 0.06;
          let h = base[k] * (1 - grade) + plane * grade;
          if (mouseNow.a > 0) {
            const dx = i - mx;
            const dy = j - my;
            h += mouseNow.a * 0.16 * Math.exp(-(dx * dx + dy * dy) / radius);
          }
          field[k] = h;
        }
      }
      const style = getComputedStyle(document.documentElement);
      const rgb = style.getPropertyValue("--contour").trim() || "134,224,184";
      const alpha = Number.parseFloat(style.getPropertyValue("--contour-a")) || 0.42;
      const flag = style.getPropertyValue("--flag").trim() || "#FF7A45";
      ctx.clearRect(0, 0, width, height);
      const levels = 18;
      for (let levelIndex = 0; levelIndex < levels; levelIndex += 1) {
        const level = 0.12 + ((0.98 - 0.12) * levelIndex) / (levels - 1);
        const index = levelIndex % 5 === 0;
        ctx.beginPath();
        for (let j = 0; j < rows - 1; j += 1) {
          const y0 = j * cell;
          const y1 = y0 + cell;
          for (let i = 0; i < cols - 1; i += 1) {
            const k = j * cols + i;
            const tl = field[k];
            const tr = field[k + 1];
            const bl = field[k + cols];
            const br = field[k + cols + 1];
            const code = (tl > level ? 8 : 0) | (tr > level ? 4 : 0) | (br > level ? 2 : 0) | (bl > level ? 1 : 0);
            if (code === 0 || code === 15) continue;
            const x0 = i * cell;
            const x1 = x0 + cell;
            for (const segment of EDGES[code]) {
              const p = edgePoint(segment[0], x0, y0, x1, y1, tl, tr, br, bl, level);
              const q = edgePoint(segment[1], x0, y0, x1, y1, tl, tr, br, bl, level);
              ctx.moveTo(p[0], p[1]);
              ctx.lineTo(q[0], q[1]);
            }
          }
        }
        ctx.strokeStyle = `rgba(${rgb},${index ? alpha * 1.25 : alpha * 0.6})`;
        ctx.lineWidth = index ? 1.25 : 0.8;
        ctx.stroke();
      }
      const fade = ctx.createLinearGradient(0, 0, width * 0.7, 0);
      const bg = getComputedStyle(document.body).backgroundColor;
      fade.addColorStop(0, toAlpha(bg, 0.86));
      fade.addColorStop(0.55, toAlpha(bg, 0.55));
      fade.addColorStop(1, toAlpha(bg, 0));
      ctx.fillStyle = fade;
      ctx.fillRect(0, 0, width, height);
      if (width >= 700 && field) {
        const stakes: [number, number, string][] = [
          [0.62, 0.22, "BM-1"],
          [0.86, 0.36, "BM-2"],
          [0.74, 0.72, "BM-3"],
          [0.93, 0.84, "BM-4"],
        ];
        ctx.font = "500 10.5px 'IBM Plex Mono', monospace";
        for (const stake of stakes) {
          const x = stake[0] * width;
          const y = stake[1] * height;
          ctx.strokeStyle = `rgba(${rgb},${alpha * 1.4})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y - 26);
          ctx.stroke();
          ctx.fillStyle = flag;
          ctx.beginPath();
          ctx.moveTo(x, y - 26);
          ctx.lineTo(x + 15, y - 21);
          ctx.lineTo(x, y - 16);
          ctx.closePath();
          ctx.fill();
          const k = Math.max(0, Math.min(cols * rows - 1, Math.round(y / cell) * cols + Math.round(x / cell)));
          ctx.fillStyle = `rgba(${rgb},${Math.min(1, alpha * 1.8)})`;
          ctx.fillText(`${stake[2]}  ${(668 + field[k] * 6).toFixed(2)}`, x + 8, y + 12);
        }
      }
    };

    const queue = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(draw);
    };

    const build = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = hero.clientWidth;
      height = hero.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = width > 1600 ? 12 : width < 700 ? 9 : 10;
      cols = Math.ceil(width / cell) + 1;
      rows = Math.ceil(height / cell) + 1;
      base = new Float32Array(cols * rows);
      const scale = 1 / 220;
      for (let j = 0; j < rows; j += 1) {
        for (let i = 0; i < cols; i += 1) base[j * cols + i] = fbm(i * cell * scale + 3.1, j * cell * scale + 7.7);
      }
      queue();
    };

    const onScroll = () => {
      const next = Math.max(0, Math.min(1, window.scrollY / ((hero.offsetHeight || 1) * 0.75)));
      if (Math.abs(next - gradeRef.current) > 0.002) {
        gradeRef.current = next;
        const pct = Math.round(next * 100);
        setGradeLabel(`${pct >= 100 ? "Finished" : pct > 0 ? "Grading" : "Rough"} · ${pct}%`);
        setGradeWidth(pct);
        queue();
      }
    };

    const stepMouse = () => {
      const current = mouse.current;
      current.a += (current.t - current.a) * 0.12;
      queue();
      if (Math.abs(current.t - current.a) > 0.01) frame = requestAnimationFrame(stepMouse);
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || reduce) return;
      const rect = hero.getBoundingClientRect();
      mouse.current.x = event.clientX - rect.left;
      mouse.current.y = event.clientY - rect.top;
      mouse.current.t = 1;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(stepMouse);
    };
    const onLeave = () => {
      mouse.current.t = 0;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(stepMouse);
    };

    build();
    onScroll();
    const resize = () => build();
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", onScroll, { passive: true });
    hero.addEventListener("pointermove", onMove);
    hero.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
    };
  }, [season]);

  const now = new Date();

  return (
    <section className="hero" aria-label="Introduction" style={{ padding: 0 }} ref={heroRef}>
      <canvas id="terrain" ref={canvasRef} aria-hidden="true" />
      <div className="wrap">
        <div>
          <p className="kicker mono">
            {season === "summer"
              ? "On site · Edmonton · The machines are running"
              : "Off season · Edmonton · The machines are parked"}
          </p>
          <h1>
            Built in the <em>dirt.</em>
            <br />
            Shown in the <em>light.</em>
          </h1>
          <p className="lede">
            I'm Ryan. For seventeen years I've run a grading and landscaping company in Edmonton, and I've done{" "}
            <strong>every job in it</strong>. When the ground freezes I travel with my family, take photographs, and
            build things: furniture, machined parts, websites, apps. This page is the site plan for all of it.
          </p>
          <div className="ctas">
            <a className="btn solid" href="#lots">
              Walk the lots <span className="arr">→</span>
            </a>
            <a className="btn" href="#hire">
              Work with me <span className="arr">→</span>
            </a>
          </div>
        </div>
        <div>
          <div className="titleblock" role="group" aria-label="Drawing title block">
            <div>
              <span>Project</span>
              <b>theryanpon</b>
            </div>
            <div>
              <span>Drawn by</span>
              <b>R. Pon</b>
            </div>
            <div>
              <span>Location</span>
              <b>Edmonton, AB</b>
            </div>
            <div>
              <span>Revision</span>
              <b>
                {MONTHS[now.getMonth()]} {now.getFullYear()}
              </b>
            </div>
            <div>
              <span>Grade</span>
              <b>
                <span style={{ padding: 0, border: 0, color: "inherit" }}>{gradeLabel}</span>
                <div className="gradebar">
                  <i style={{ width: `${gradeWidth}%` }} />
                </div>
              </b>
            </div>
          </div>
          <p className="hint mono">Scroll to grade the site. Move your cursor to push dirt.</p>
        </div>
      </div>
    </section>
  );
}

function Compare() {
  const [x, setX] = useState(50);
  return (
    <div className="ba" style={{ ["--x" as string]: `${x}%` }}>
      <img src="/media/ls-before/home-fold.jpg" alt="The old Squarespace Landscape Specialists homepage" />
      <img className="after" src="/media/ls-after-hero.jpg" alt="The rebuilt Landscape Specialists homepage" />
      <span className="tag l mono">Before</span>
      <span className="tag r mono">After</span>
      <span className="handle" />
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

const lots: {
  no: string;
  kind: string;
  title: string;
  problem: string;
  did: string;
  learned: string;
  didLabel?: string;
  learnedLabel?: string;
  href?: string;
  link: string;
  media: ReactNode;
}[] = [
  {
    no: "Lot 1",
    kind: "Website",
    title: "Landscape Specialists",
    problem:
      "My first site was Squarespace. It looked fine, but it looked like everyone else's, and every idea I had ran into the edge of the template.",
    did: "Rebuilt it from scratch. I wrote the service pages myself, set up the search basics, and connected the homepage to our job portal so it shows real numbers from real lots.",
    learned: "A trade site doesn't need to be clever. It needs to answer a builder's question in five seconds. The design came after that.",
    href: "https://www.landscapespecialists.ca/",
    link: "Visit the live site",
    media: (
      <figure className="media">
        <Compare />
        <figcaption className="mono">Drag to compare · Squarespace, saved here, to the site that runs now</figcaption>
      </figure>
    ),
  },
  {
    no: "Lot 2",
    kind: "Web app",
    title: "Builder portal",
    problem: "Builders kept asking where their lots were at. The answers lived in texts, spreadsheets and my head.",
    did: "Built a job-tracking portal. Each builder gets a private link to their own lots. Crews upload photos from the field and they file themselves into Google Drive. The maintenance crew runs off a shared calendar.",
    learned: "The best software for a crew is the one they don't have to think about. If it takes more than two taps on a muddy phone, it won't get used.",
    link: "",
    media: (
      <figure className="media">
        <div className="spec">
          <div>
            <b>For builders</b>Private link, live lot status
          </div>
          <div>
            <b>For crews</b>Photo upload from the field
          </div>
          <div>
            <b>Behind it</b>Photos file into Google Drive
          </div>
          <div>
            <b>Maintenance</b>Visit calendar and checklists
          </div>
          <div>
            <b>Office</b>CSV export, milestone dates
          </div>
          <div>
            <b>Public</b>Feeds the homepage live stats
          </div>
        </div>
        <figcaption className="mono">Private to our builders, so no screenshots. Happy to demo.</figcaption>
      </figure>
    ),
  },
  {
    no: "Lot 3",
    kind: "Android app",
    title: "Blabara",
    problem: "My brother was paying over $100 a month for a dictation app. I said give me a day and I can make one that's free.",
    did: "Built it with him in 24 hours, from the way he already used the paid apps. A month of testing, then a finished app in Google Play review in under two months. The website came with it. The hours saved were a surprise. I hadn't noticed how much of the day was typing.",
    learned: "If nobody else uses it, that's fine. I still use it. You do you.",
    href: "https://blabara.com/",
    link: "Visit blabara.com",
    media: (
      <figure className="media">
        <div className="duo">
          <img src="/media/blabara-site.jpg" alt="The Blabara website: Stop typing. Just talk." />
          <img src="/media/blabara-hours.jpg" alt="One week in Blabara: hours of typing saved" />
        </div>
        <figcaption className="mono">The site, and a week of my own use. I hadn't noticed the typing until the number showed up.</figcaption>
        <div style={{ marginTop: 20 }}>
          <BlabaraStage />
        </div>
      </figure>
    ),
  },
  {
    no: "Lot 4",
    kind: "Shop site · In progress",
    title: "Billet RC",
    problem: "A friend machines RC car parts on a CNC mill. The parts are beautiful. The website wasn't showing that.",
    did: "Redesigning the shop: cleaner product pages, better photographs, and a site that feels as precise as the parts.",
    learned: "Still on site. Ask me in a month.",
    href: "https://billetrc.ca/",
    link: "View the live shop",
    media: (
      <figure className="media">
        <div className="logo-plate">
          <img src="/media/billetrc-logo.png" alt="Billet RC logo" />
        </div>
        <figcaption className="mono">The shop as it sells today. The redesign is still in the yard.</figcaption>
      </figure>
    ),
  },
  {
    no: "Lot 5",
    kind: "Open lot",
    title: "Your project",
    problem: "Something in your business takes too long, looks dated, or lives only in someone's head.",
    did: "We walk the site together first. Then I scope it, build it, and stay on it until it's working the way your people actually work.",
    learned: "Zoned for websites, marketing reviews and tools for the office. Serviced, staked, and ready to build.",
    didLabel: "How it works",
    learnedLabel: "Zoning",
    href: "#contact",
    link: "Apply for a permit",
    media: null,
  },
];

export function PlanPage() {
  const now = useMemo(() => new Date(), []);
  const [season, setSeason] = useState<Season>(() => autoSeason(now));
  const [menu, setMenu] = useState(false);
  const [lot, setLot] = useState(0);
  const [filter, setFilter] = useState<Filter>("All");
  const [photo, setPhoto] = useState<number | null>(null);
  const [activeNav, setActiveNav] = useState("");
  const [coords, setCoords] = useState("N 0.000 · E 0.000");
  const [coordsOn, setCoordsOn] = useState(false);
  const [lotsNum, setLotsNum] = useState("200+");
  const [lotsTxt, setLotsTxt] = useState("Lots graded a season");
  const [live, setLive] = useState(false);
  const [certNo, setCertNo] = useState("—");
  const [stamp, setStamp] = useState(false);
  const [errors, setErrors] = useState({ name: "", topic: "", note: "" });
  const hatchId = "hatch";

  useEffect(() => {
    let next = autoSeason(now);
    try {
      const saved = localStorage.getItem("rp-season");
      if (saved === "summer" || saved === "winter") next = saved;
    } catch {
      /* keep the season the month already chose */
    }
    setSeason(next);
    setCertNo(`RP-${String(now.getFullYear()).slice(2)}-${String(1000 + Math.floor(Math.random() * 9000))}`);
  }, [now]);

  useEffect(() => {
    document.documentElement.dataset.season = season;
    const meta = document.querySelector('meta[name="theme-color"]');
    meta?.setAttribute("content", season === "summer" ? "#EFEAE0" : "#0F1722");
  }, [season]);

  useEffect(() => {
    const links = ["story", "lots", "frames", "hire", "contact"]
      .map((id) => document.getElementById(id))
      .filter((node): node is HTMLElement => Boolean(node));
    const onScroll = () => {
      const y = window.scrollY + window.innerHeight * 0.35;
      let current = "";
      for (const node of links) if (node.offsetTop <= y) current = node.id;
      setActiveNav(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 6000);
    fetch("https://portal.landscapespecialists.ca/api/public/stats", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        const source = data?.pipeline ?? data;
        const found = findNumber(source, /rough/i, 0);
        if (!found || found < 1) return;
        setLotsNum(Math.round(found).toLocaleString());
        setLotsTxt(`Lots rough graded so far in ${now.getFullYear()}`);
        setLive(true);
      })
      .catch(() => undefined);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [now]);

  function toggleSeason() {
    const next: Season = season === "summer" ? "winter" : "summer";
    setSeason(next);
    try {
      localStorage.setItem("rp-season", next);
    } catch {
      /* the toggle still works for this visit */
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const topic = String(data.get("topic") ?? "");
    const note = String(data.get("note") ?? "").trim();
    const next = {
      name: name ? "" : "Add your name first.",
      topic: topic ? "" : "Pick a lot type.",
      note: note.length >= 10 ? "" : "A sentence or two about the problem, please.",
    };
    setErrors(next);
    if (next.name || next.topic || next.note) return;
    setStamp(false);
    requestAnimationFrame(() => setStamp(true));
    const body = `Applicant: ${name}\nLot type: ${topic}\n\n${note}\n\nRef ${certNo}`;
    window.setTimeout(() => {
      window.location.href = `mailto:hello@theryanpon.com?subject=${encodeURIComponent(`Lot application: ${topic}`)}&body=${encodeURIComponent(body)}`;
    }, 650);
  }

  const shown = frames
    .map((frame, index) => ({ frame, index }))
    .filter(({ frame }) => filter === "All" || frame.kind === filter);
  const current = lots[lot];

  return (
    <div
      className="plan"
      data-season={season}
      onPointerMove={(event) => {
        if (!window.matchMedia("(hover: hover)").matches) return;
        const north = (5934210 + (window.scrollY + event.clientY) * 0.05).toFixed(3);
        const east = (332180 + event.clientX * 0.05).toFixed(3);
        setCoords(`N ${north} · E ${east}`);
        setCoordsOn(true);
      }}
      onPointerLeave={() => setCoordsOn(false)}
    >
      <header className="top">
        <div className="wrap">
          <a className="brand" href="#start" aria-label="Ryan Pon, back to top">
            <b>RYAN PON</b>
            <span className="mono">Sheet 1/5</span>
          </a>
          <ul className={`nav mono ${menu ? "open" : ""}`} id="nav">
            {[
              ["story", "1.0", "Story"],
              ["lots", "2.0", "Lots"],
              ["frames", "3.0", "Frames"],
              ["hire", "4.0", "Hire"],
              ["contact", "5.0", "Contact"],
            ].map(([id, num, label]) => (
              <li key={id}>
                <a href={`#${id}`} className={activeNav === id ? "on" : ""} onClick={() => setMenu(false)}>
                  <i>▽ {num}</i>
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <button className="nav-toggle mono" type="button" onClick={() => setMenu((open) => !open)}>
            {menu ? "Close" : "Menu"}
          </button>
          <button className="season mono" type="button" onClick={toggleSeason} aria-label="Switch season">
            <span className="dial" aria-hidden="true" />
            <span>{season === "summer" ? "Summer" : "Winter"}</span>
          </button>
        </div>
      </header>

      <main id="start">
        <Terrain season={season} />

        <section id="story">
          <div className="wrap">
            <div className="story">
              <Reveal>
                <figure className="portrait">
                  <img src="/media/ryan.jpg" alt="Ryan Pon, arms crossed, in Edmonton light" width={1200} height={1500} />
                  <span className="callout mono">Owner-operator · Est. 2009</span>
                  <span className="dim v" aria-hidden="true">
                    <span>17 years on site</span>
                  </span>
                  <span className="dim h" aria-hidden="true">
                    <span>Born in South Africa → Edmonton</span>
                  </span>
                </figure>
              </Reveal>
              <Reveal className="prose">
                <p className="secnum mono">
                  <b>1.0</b> Existing conditions
                </p>
                <h2 style={{ marginBottom: ".8em" }}>
                  Born in South Africa.
                  <br />
                  <em>Home is Edmonton.</em>
                </h2>
                <p className="first">
                  I started Landscape Specialists in 2009. Back then I was the estimator, the bookkeeper, the one calling leads, and the one on the machine. Seventeen years later I still am, just with a crew beside me and a lot more lots behind us.
                </p>
                <p>
                  When we needed a website, I paid for a Squarespace one because I didn't know how to build my own. Then my ideas outgrew the template, so I learned. After that I learned how people actually find a business, how to explain the work so it makes sense, and how to keep a customer list so nobody falls through the cracks.
                </p>
                <p>
                  That's the pattern, really. I'm not trying to be good at everything. I like the details, and I'd rather understand the whole job than hand off the parts I don't get. Most of what's on this page I learned the slow way, by breaking it first.
                </p>
                <p>Now I'd like to point all of that at other people's problems.</p>
                <div className="motto">
                  <q>You do you.</q>
                  <span className="muted" style={{ fontSize: 15 }}>
                    My motto for years.
                  </span>
                  <img src="/media/signature.png" alt="Ryan Pon signature" style={{ marginLeft: "auto" }} />
                </div>
              </Reveal>
            </div>

            <div className="bms reveal in" aria-label="Benchmarks">
              <div className="bm">
                <span className="mono">BM-1</span>
                <strong>2009</strong>
                <p>Started Landscape Specialists</p>
              </div>
              <div className="bm">
                <span className="mono">BM-2</span>
                <strong>2015</strong>
                <p>NAIT diploma, COR certified</p>
              </div>
              <div className={`bm ${live ? "is-live" : ""}`}>
                <span className="mono">
                  BM-3 <span className="live">· Live</span>
                </span>
                <strong>{lotsNum}</strong>
                <p>{lotsTxt}</p>
              </div>
              <div className="bm">
                <span className="mono">BM-4</span>
                <strong>1</strong>
                <p>App shipped on Android</p>
              </div>
            </div>

            <div className="year">
              <h3>How a year works</h3>
              <p>
                Half the year I'm on site. The other half I'm somewhere else, learning something new. This site changes with the season too: it's in <b>{season}</b> mode right now.
              </p>
              <div className="months">
                {MONTHS.map((month, index) => (
                  <div
                    key={month}
                    className={`mo${index >= 4 && index <= 9 ? " on-site" : ""}${index === now.getMonth() ? " now" : ""}`}
                  >
                    <span className="mono">{month}</span>
                  </div>
                ))}
              </div>
              <div className="bands">
                <div className="band off1">
                  <b>Off season</b>Travel, photographs, the shop, code
                </div>
                <div className="band site">
                  <b>On site</b>Grading, crews, builders, certificates
                </div>
                <div className="band off2">
                  <b>Off season</b>Back to building
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="lots">
          <div className="wrap">
            <div className="sechead">
              <div>
                <p className="secnum mono">
                  <b>2.0</b> Lot plan · Phase 1
                </p>
                <h2>
                  Five lots.
                  <br />
                  <em>Four built, one open.</em>
                </h2>
              </div>
              <p>
                Every project here started as a problem I had myself, in my own business or with people close to me. Pick a lot to see what was wrong, what I did, and what I learned.
              </p>
            </div>
            <div className="plan-wrap">
              <figure className="plan">
                <svg viewBox="0 0 1200 560" role="group" aria-label="Subdivision plan of projects">
                  <defs>
                    <pattern id={hatchId} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                      <line x1="0" y1="0" x2="0" y2="10" stroke="var(--line-2)" strokeWidth="1" />
                    </pattern>
                  </defs>
                  <path className="road" d="M0,250 H920 A95,95 0 1 1 920,310 H0 Z" />
                  <path className="cl" d="M0,280 H915" />
                  <text className="streetname" x="330" y="282" dominantBaseline="middle">
                    PON CRESCENT NW
                  </text>
                  <LotBox x={20} y={40} w={240} h={196} index={0} selected={lot} onPick={setLot} label="Lot 1, Landscape Specialists website">
                    <text x="36" y="70">LOT 1</text>
                    <text className="t" x="36" y="108">Landscape</text>
                    <text className="t" x="36" y="138">Specialists</text>
                    <text x="36" y="222">24.0 m</text>
                  </LotBox>
                  <LotBox x={272} y={40} w={250} h={196} index={1} selected={lot} onPick={setLot} label="Lot 2, Builder portal">
                    <text x="288" y="70">LOT 2</text>
                    <text className="t" x="288" y="108">Builder</text>
                    <text className="t" x="288" y="138">portal</text>
                    <text x="288" y="222">25.0 m</text>
                  </LotBox>
                  <LotBox x={534} y={40} w={240} h={196} index={2} selected={lot} onPick={setLot} label="Lot 3, Blabara voice app">
                    <text x="550" y="70">LOT 3</text>
                    <text className="t" x="550" y="108">Blabara</text>
                    <text x="550" y="222">24.0 m</text>
                  </LotBox>
                  <g className="future" aria-hidden="true">
                    <rect x="786" y="40" width="140" height="196" fill={`url(#${hatchId})`} />
                    <text x="798" y="70">PHASE 2</text>
                  </g>
                  <g className="future" aria-hidden="true">
                    <rect x="20" y="324" width="170" height="196" fill={`url(#${hatchId})`} />
                    <text x="32" y="354">PHASE 2</text>
                  </g>
                  <LotBox x={202} y={324} w={260} h={196} index={3} selected={lot} onPick={setLot} label="Lot 4, Billet RC shop">
                    <text x="218" y="354">LOT 4</text>
                    <text className="t" x="218" y="392">Billet RC</text>
                    <text x="218" y="506">26.0 m</text>
                  </LotBox>
                  <g className="future" aria-hidden="true">
                    <rect x="474" y="324" width="210" height="196" fill={`url(#${hatchId})`} />
                    <text x="488" y="354">PHASE 2</text>
                  </g>
                  <g className="future" aria-hidden="true">
                    <rect x="696" y="324" width="230" height="196" fill={`url(#${hatchId})`} />
                    <text x="710" y="354">PHASE 2</text>
                  </g>
                  <g
                    className={`lot open${lot === 4 ? " sel" : ""}`}
                    tabIndex={0}
                    role="button"
                    aria-label="Lot 5, open lot, your project"
                    aria-pressed={lot === 4}
                    onClick={() => setLot(4)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        setLot(4);
                      }
                    }}
                  >
                    <path d="M1060,40 H1180 V520 H1060 V361 A95,95 0 0,0 1060,199 Z" />
                    <line className="flagpole" x1="1124" y1="420" x2="1124" y2="372" />
                    <path className="flagcloth" d="M1124,372 L1152,380 L1124,388 Z" />
                    <text x="1072" y="70">LOT 5</text>
                    <text className="t" x="1072" y="108">Yours?</text>
                    <text x="1072" y="134">OPEN</text>
                  </g>
                  <g transform="translate(40,540)" aria-hidden="true">
                    <line x1="0" y1="0" x2="100" y2="0" stroke="var(--ink-3)" />
                    <line x1="0" y1="-4" x2="0" y2="4" stroke="var(--ink-3)" />
                    <line x1="50" y1="-3" x2="50" y2="3" stroke="var(--ink-3)" />
                    <line x1="100" y1="-4" x2="100" y2="4" stroke="var(--ink-3)" />
                    <text className="svgmuted" x="112" y="5">0 · 10 · 20 M</text>
                  </g>
                  <g transform="translate(1000,90)" aria-hidden="true">
                    <path d="M0,-26 L9,10 L0,4 L-9,10 Z" fill="var(--ink-2)" />
                    <text className="svgmuted" x="-5" y="32">N</text>
                  </g>
                </svg>
                <figcaption className="cap mono">
                  <span>Plan of survey · Phase 1</span>
                  <span>Click a lot</span>
                </figcaption>
              </figure>

              <article className="case" aria-live="polite">
                <div className="case-anim" key={current.no}>
                  <p className="mono">
                    <span>{current.no}</span>
                    <span>{current.kind}</span>
                  </p>
                  <h3>{current.title}</h3>
                  <dl>
                    <dt>The problem</dt>
                    <dd>{current.problem}</dd>
                    <dt>{current.didLabel ?? "What I did"}</dt>
                    <dd>{current.did}</dd>
                    <dt>{current.learnedLabel ?? "What I learned"}</dt>
                    <dd>{current.learned}</dd>
                  </dl>
                  {current.media}
                  {current.href ? (
                    <p className="go">
                      <a className={`btn${lot === 4 ? " solid" : ""}`} href={current.href} {...(current.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>
                        {current.link} <span className="arr">{current.href.startsWith("http") ? "↗" : "→"}</span>
                      </a>
                    </p>
                  ) : null}
                </div>
              </article>
            </div>
          </div>
        </section>

        <section id="frames">
          <div className="wrap">
            <div className="sechead">
              <div>
                <p className="secnum mono">
                  <b>3.0</b> Field photos
                </p>
                <h2>Frames.</h2>
              </div>
              <p>
                Photography started as a way to hand someone a viewpoint. Most of these are from winters away with my family. A few are from the shop, where the machines are smaller.
              </p>
            </div>
            <div className="filters" role="group" aria-label="Filter photos">
              {FILTERS.map((item) => (
                <button key={item} type="button" aria-pressed={filter === item} onClick={() => setFilter(item)}>
                  {item}
                </button>
              ))}
            </div>
            <div className="frames">
              {shown.map(({ frame, index }) => (
                <button key={frame.src} type="button" className="frame" onClick={() => setPhoto(index)} aria-label={`Open photo: ${frame.title}, ${frame.place}`}>
                  <figure>
                    <img src={frame.src} alt={`${frame.title}, ${frame.place}`} />
                    <figcaption className="mono">
                      <b>{frame.title}</b>
                      <span>{frame.place}</span>
                    </figcaption>
                  </figure>
                </button>
              ))}
            </div>
          </div>
          {photo !== null ? (
            <dialog className="lb" open aria-label="Photo viewer" onClick={() => setPhoto(null)}>
              <div className="lb-in" onClick={(event) => event.stopPropagation()}>
                <img src={frames[photo].src} alt={`${frames[photo].title}, ${frames[photo].place}`} />
                <div className="lb-bar">
                  <button type="button" onClick={() => setPhoto(stepPhoto(shown.map((item) => item.index), photo, -1))}>
                    ← Prev
                  </button>
                  <span className="lb-cap">
                    {frames[photo].title} · {frames[photo].place}
                  </span>
                  <button type="button" onClick={() => setPhoto(stepPhoto(shown.map((item) => item.index), photo, 1))}>
                    Next →
                  </button>
                  <button type="button" onClick={() => setPhoto(null)}>
                    Close
                  </button>
                </div>
              </div>
            </dialog>
          ) : null}
        </section>

        <section id="hire">
          <div className="wrap">
            <div className="sechead">
              <div>
                <p className="secnum mono">
                  <b>4.0</b> Permits
                </p>
                <h2>
                  Where I can <em>help.</em>
                </h2>
              </div>
              <p>
                If you run a business, there's a good chance I've had your problem. These are the jobs I take on as a contractor. Each one I've done for my own company first.
              </p>
            </div>
            <div className="offers">
              <article className="offer">
                <div className="no mono">
                  <span>Permit 01</span>
                  <span>Build</span>
                </div>
                <h3>Websites for trades and small businesses</h3>
                <p>A site built from scratch, not a template. It explains your work plainly, looks like you, and gets you calls. Fast, and cheap to keep running.</p>
                <ul>
                  <li>Design and build</li>
                  <li>Your copy, written with you</li>
                  <li>Search basics done properly</li>
                </ul>
                <p className="proof mono">
                  Proof: <a href="#lots" onClick={() => setLot(0)}>Lot 1</a> · <a href="#lots" onClick={() => setLot(3)}>Lot 4</a>
                </p>
              </article>
              <article className="offer">
                <div className="no mono">
                  <span>Permit 02</span>
                  <span>Review</span>
                </div>
                <h3>Marketing and website reviews</h3>
                <p>An honest walkthrough of your site and how customers find you, from someone who's had to win the work himself. You get a list of fixes in order of what actually matters.</p>
                <ul>
                  <li>Site and search audit</li>
                  <li>Message and offer check</li>
                  <li>A fix list you can hand anyone</li>
                </ul>
                <p className="proof mono">
                  Proof: <a href="#lots" onClick={() => setLot(0)}>Lot 1</a>
                </p>
              </article>
              <article className="offer">
                <div className="no mono">
                  <span>Permit 03</span>
                  <span>Automate</span>
                </div>
                <h3>AI and tools for the office</h3>
                <p>Job tracking, quoting, customer lists, and the small automations that give back hours every week. Built around how your crew already works, so it gets used.</p>
                <ul>
                  <li>Portals and job trackers</li>
                  <li>AI workflows</li>
                  <li>Simple apps for the field</li>
                </ul>
                <p className="proof mono">
                  Proof: <a href="#lots" onClick={() => setLot(1)}>Lot 2</a> · <a href="#lots" onClick={() => setLot(2)}>Lot 3</a>
                </p>
              </article>
            </div>
            <div className="for mono">
              <span>Trades and small businesses</span>
              <span>Builders and developers</span>
              <span>Tech and AI teams</span>
              <span>Anyone curious</span>
            </div>
            <div className="aside">
              <span>Builder or developer looking for rough grading, final grades or grade certificates in Edmonton?</span>
              <a href="https://www.landscapespecialists.ca/" target="_blank" rel="noreferrer">
                That's Landscape Specialists →
              </a>
            </div>
          </div>
        </section>

        <section id="contact">
          <div className="wrap">
            <div className="cert-wrap">
              <div>
                <p className="secnum mono">
                  <b>5.0</b> Grade certificate
                </p>
                <h2>
                  Let's talk about
                  <br />
                  <em>your lot.</em>
                </h2>
                <p className="muted" style={{ marginTop: 24, maxWidth: "46ch" }}>
                  Tell me what's not working. A website, a process, an idea you haven't started. I read everything myself.
                </p>
                <div className="reach">
                  <a href="mailto:hello@theryanpon.com">
                    <span className="mono">Email</span>
                    <b>hello@theryanpon.com</b>
                  </a>
                  <a href="tel:+17807090358">
                    <span className="mono">Phone</span>
                    <b>(780) 709-0358</b>
                  </a>
                  <div>
                    <span className="mono">Based in</span>
                    <b>Edmonton, Alberta</b>
                  </div>
                </div>
              </div>
              <form className="cert" onSubmit={submit} noValidate>
                <header>
                  <h3>
                    Certificate of
                    <br />
                    application
                  </h3>
                  <span className="mono">
                    No. <span>{certNo}</span>
                    <br />
                    <span>{now.toISOString().slice(0, 10)}</span>
                  </span>
                </header>
                <div className="field">
                  <label htmlFor="fName">Applicant</label>
                  <input id="fName" name="name" autoComplete="name" placeholder="Your name" />
                </div>
                <p className="err">{errors.name}</p>
                <div className="field">
                  <label htmlFor="fTopic">Lot type</label>
                  <select id="fTopic" name="topic" defaultValue="">
                    <option value="">Choose one</option>
                    <option>Website</option>
                    <option>Marketing or website review</option>
                    <option>AI or tools for the office</option>
                    <option>Landscape or grading</option>
                    <option>Photography</option>
                    <option>Something else</option>
                  </select>
                </div>
                <p className="err">{errors.topic}</p>
                <div className="field">
                  <label htmlFor="fNote">Site notes</label>
                  <textarea id="fNote" name="note" placeholder="What's the problem you'd like solved?" />
                </div>
                <p className="err">{errors.note}</p>
                <footer>
                  <span className="mono">Opens your email app. Nothing is stored.</span>
                  <button className="btn solid" type="submit">
                    Submit for approval <span className="arr">→</span>
                  </button>
                </footer>
                <div className={`stamp${stamp ? " on" : ""}`} aria-hidden="true">
                  Received
                  <small>R. Pon · Edmonton</small>
                </div>
              </form>
            </div>
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="wrap">
          <q>You do you.</q>
          <nav className="mono" aria-label="Elsewhere">
            <a href="https://www.landscapespecialists.ca/" target="_blank" rel="noreferrer">
              Landscape Specialists
            </a>
            <a href="https://blabara.com/" target="_blank" rel="noreferrer">
              Blabara
            </a>
            <a href="https://billetrc.ca/" target="_blank" rel="noreferrer">
              Billet RC
            </a>
            <a href="#frames">Photographs</a>
          </nav>
          <div className="legal mono">
            <span>© {now.getFullYear()} Ryan Pon · Edmonton</span>
            <span>Drawn by hand, with help from Claude and Grok</span>
          </div>
        </div>
      </footer>
      <div className={`coords${coordsOn ? " on" : ""}`} aria-hidden="true">
        {coords}
      </div>
    </div>
  );
}

function LotBox({
  x,
  y,
  w,
  h,
  index,
  selected,
  onPick,
  label,
  children,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  index: number;
  selected: number;
  onPick: (index: number) => void;
  label: string;
  children: ReactNode;
}) {
  return (
    <g
      className={`lot${selected === index ? " sel" : ""}`}
      tabIndex={0}
      role="button"
      aria-label={label}
      aria-pressed={selected === index}
      onClick={() => onPick(index)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onPick(index);
        }
      }}
    >
      <rect x={x} y={y} width={w} height={h} />
      {children}
    </g>
  );
}

function stepPhoto(visible: number[], current: number, dir: number) {
  const place = visible.indexOf(current);
  if (place < 0) return visible[0] ?? 0;
  return visible[(place + dir + visible.length) % visible.length];
}

function findNumber(value: unknown, pattern: RegExp, depth: number): number | null {
  if (!value || typeof value !== "object" || depth > 4) return null;
  for (const [key, item] of Object.entries(value)) {
    if (typeof item === "number" && pattern.test(key) && item > 0) return item;
  }
  for (const item of Object.values(value)) {
    if (item && typeof item === "object" && !Array.isArray(item)) {
      const found = findNumber(item, pattern, depth + 1);
      if (found !== null) return found;
    }
  }
  return null;
}
