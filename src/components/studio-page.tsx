import { useEffect, useMemo, useRef, useState, type FormEvent, type PointerEvent as ReactPointerEvent, type ReactNode, type RefObject } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { disciplines, frames, type Frame } from "@/data/studio";
import { BlabaraStage } from "@/components/blabara-stage";

const kinds = ["All", "Land", "People", "Wildlife", "Shop"] as const;

function useMountedFlag() {
  const [on, setOn] = useState(false);
  useEffect(() => setOn(true), []);
  return on;
}

function Terrain() {
  const on = useMountedFlag();
  const [Canvas, setCanvas] = useState<null | (() => ReactNode)>(null);
  const reduce =
    on &&
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    if (!on || reduce) return;
    let dead = false;
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
    if (!gl) return;
    import("./terrain-scene").then((mod) => {
      if (!dead) setCanvas(() => mod.TerrainCanvas);
    });
    return () => {
      dead = true;
    };
  }, [on, reduce]);

  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      {Canvas ? (
        <div className="absolute inset-x-0 bottom-0 h-[58%]">
          <Canvas />
        </div>
      ) : null}
    </div>
  );
}

function Nav() {
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    ["Work", "#work"],
    ["Frames", "#frames"],
    ["Practice", "#practice"],
    ["Contact", "#contact"],
  ] as const;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-30 transition-colors duration-200 ${
        solid || open ? "bg-ink/90 backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 w-full items-center justify-between px-5">
        <a href="#top" className="text-sm font-medium tracking-[0.22em]">
          RYAN PON
        </a>
        <nav className="hidden items-center gap-8 md:flex">
          {links.map(([label, href]) => (
            <a
              key={href}
              href={href}
              className="text-sm text-mist transition-colors duration-200 hover:text-bone"
            >
              {label}
            </a>
          ))}
          <a
            href="mailto:hello@theryanpon.com"
            className="rounded-full border border-line px-4 py-2 text-sm text-bone transition-colors duration-200 hover:border-bone"
          >
            Email
          </a>
        </nav>
        <button
          type="button"
          className="grid h-11 w-11 place-items-center rounded-full border border-line md:hidden"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>
      {open && (
        <nav className="flex flex-col gap-1 border-t border-line px-5 py-4 md:hidden">
          {links.map(([label, href]) => (
            <a
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className="py-3 text-2xl font-serif"
            >
              {label}
            </a>
          ))}
          <a
            href="mailto:hello@theryanpon.com"
            className="py-3 text-sm tracking-[0.18em] text-ember"
          >
            hello@theryanpon.com
          </a>
        </nav>
      )}
    </header>
  );
}

function useScrollProgress(ref: RefObject<HTMLElement | null>) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      const rect = node.getBoundingClientRect();
      const total = node.offsetHeight - window.innerHeight;
      const scrolled = Math.min(Math.max(-rect.top, 0), Math.max(total, 1));
      setProgress(total > 0 ? scrolled / total : 0);
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ref]);

  return progress;
}

function EmberFollow() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;
    node.hidden = false;
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    let cx = x;
    let cy = y;
    let frame = 0;
    const onMove = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
    };
    const tick = () => {
      cx += (x - cx) * 0.16;
      cy += (y - cy) * 0.16;
      node.style.transform = `translate3d(${cx - 6}px, ${cy - 6}px, 0)`;
      frame = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div
      ref={ref}
      hidden
      className="pointer-events-none fixed top-0 left-0 z-40 h-3 w-3 rounded-full bg-ember opacity-80"
    />
  );
}

function SectionRail() {
  const marks = [
    ["top", "Studio"],
    ["person", "Person"],
    ["work", "Work"],
    ["frames", "Frames"],
    ["practice", "Practice"],
    ["contact", "Contact"],
  ] as const;
  const [active, setActive] = useState<(typeof marks)[number][0]>("top");

  useEffect(() => {
    let frame = 0;
    const update = () => {
      let current: (typeof marks)[number][0] = "top";
      for (const [id] of marks) {
        const node = document.getElementById(id);
        if (node && node.getBoundingClientRect().top < window.innerHeight * 0.45) current = id;
      }
      setActive(current);
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <nav className="fixed top-1/2 left-4 z-30 hidden -translate-y-1/2 flex-col gap-3 xl:flex" aria-label="Sections">
      {marks.map(([id, label]) => (
        <a key={id} href={`#${id}`} className="group flex items-center gap-2">
          <span className={`h-1.5 w-1.5 rounded-full ${active === id ? "bg-ember" : "bg-line"}`} />
          <span className={`text-xs tracking-[0.16em] ${active === id ? "text-bone" : "text-mist opacity-0 transition-opacity duration-200 group-hover:opacity-100"}`}>
            {label}
          </span>
        </a>
      ))}
    </nav>
  );
}
function Marquee() {
  const track = useRef<HTMLDivElement>(null);
  const items = [
    "Landscape",
    "Photography",
    "Websites",
    "Marketing",
    "Machining",
    "Welding",
    "Wood",
    "Travel",
    "You do you",
  ];
  const row = [...items, ...items];

  useEffect(() => {
    const node = track.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let last = window.scrollY;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const delta = Math.abs(window.scrollY - last);
        last = window.scrollY;
        const speed = Math.min(1, delta / 48);
        node.style.animationDuration = `${46 - speed * 30}s`;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div className="overflow-hidden border-y border-line py-4">
      <div ref={track} className="marquee-track flex w-max gap-8 pr-8">
        {row.map((item, i) => (
          <span key={`${item}-${i}`} className="flex items-center gap-8 text-sm tracking-[0.22em] text-mist">
            {item}
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-ember" />
          </span>
        ))}
      </div>
    </div>
  );
}

function Compare({
  before,
  after,
  beforeLabel,
  afterLabel,
}: {
  before: ReactNode;
  after: ReactNode;
  beforeLabel: string;
  afterLabel: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [x, setX] = useState(54);

  function setFromClient(clientX: number) {
    const node = ref.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const next = ((clientX - rect.left) / rect.width) * 100;
    setX(Math.min(90, Math.max(10, next)));
  }

  return (
    <div>
      <div
        ref={ref}
        className="relative aspect-[16/10] overflow-hidden rounded-card border border-line bg-ink-soft"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          setFromClient(event.clientX);
        }}
        onPointerMove={(event) => {
          if (event.buttons === 0) return;
          setFromClient(event.clientX);
        }}
      >
        <div className="absolute inset-0">{after}</div>
        <div
          className="absolute inset-0"
          style={{ clipPath: `inset(0 ${100 - x}% 0 0)` }}
        >
          {before}
        </div>
        <div
          className="absolute inset-y-0 w-px bg-bone"
          style={{ left: `${x}%` }}
        />
        <div
          className="absolute top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-bone text-ink"
          style={{ left: `${x}%` }}
        >
          <span className="text-xs tracking-widest">||</span>
        </div>
        <span className="absolute left-3 top-3 rounded-full bg-ink/80 px-3 py-1 text-xs tracking-[0.16em] text-bone">
          {beforeLabel}
        </span>
        <span className="absolute right-3 top-3 rounded-full bg-ink/80 px-3 py-1 text-xs tracking-[0.16em] text-bone">
          {afterLabel}
        </span>
      </div>
      <label className="mt-3 flex items-center gap-3 text-xs tracking-[0.16em] text-mist">
        Drag
        <input
          suppressHydrationWarning
          type="range"
          min={10}
          max={90}
          value={Math.round(x)}
          aria-label="Reveal before and after"
          onChange={(event) => setX(Number(event.target.value))}
          className="h-11 w-full accent-ember"
        />
      </label>
    </div>
  );
}

function BrowserChrome({ children, url }: { children: ReactNode; url: string }) {
  return (
    <div className="flex h-full flex-col bg-bone text-ink">
      <div className="flex items-center gap-2 border-b border-ink/10 px-3 py-2">
        <span className="h-2 w-2 rounded-full bg-ink/20" />
        <span className="h-2 w-2 rounded-full bg-ink/20" />
        <span className="h-2 w-2 rounded-full bg-ink/20" />
        <span className="ml-2 truncate text-xs text-ink/50">{url}</span>
      </div>
      <div className="min-h-0 flex-1 overflow-hidden">{children}</div>
    </div>
  );
}

function SiteShot({ src, alt }: { src: string; alt: string }) {
  return <img src={src} alt={alt} className="h-full w-full object-cover object-top" />;
}

function BilletBefore() {
  const parts = [
    ["RC10 B6.4 Rear Camber Link", "$40"],
    ["RC10 B6.4 C Block", "$18"],
    ["S35-4 Laydown Shock Tower", "$40"],
    ["CAT PB Rear Modular Tower", "$15"],
  ];
  return (
    <BrowserChrome url="billetrc.ca · live shop">
      <div className="h-full bg-bone px-4 py-3 text-ink">
        <div className="flex items-center justify-between">
          <img src="/media/billetrc-logo.png" alt="Billet RC" className="h-8 w-auto object-contain" />
          <span className="text-xs tracking-widest text-ink/50">SHOP</span>
        </div>
        <p className="mt-3 text-sm font-medium">Take your RC to the next level.</p>
        <p className="text-xs text-ink/60">Quality Canadian made upgrade parts.</p>
        <ul className="mt-3 space-y-1.5">
          {parts.map(([name, price]) => (
            <li key={name} className="flex items-center justify-between border border-ink/10 px-2 py-1.5 text-xs">
              <span>{name}</span>
              <span>{price}</span>
            </li>
          ))}
        </ul>
      </div>
    </BrowserChrome>
  );
}

function BilletAfter() {
  return (
    <BrowserChrome url="billetrc.ca · direction">
      <div className="flex h-full flex-col justify-between bg-ink px-5 py-4 text-bone">
        <div className="flex items-center justify-between text-xs tracking-[0.22em] text-mist">
          <span>BILLET RC</span>
          <span className="text-ember">6061</span>
        </div>
        <div>
          <p className="font-serif text-3xl leading-none sm:text-4xl">
            Machined.
            <span className="italic"> Not molded.</span>
          </p>
          <p className="mt-3 max-w-xs text-sm text-mist">
            Canadian billet for cars that get driven hard. One part, full frame. The catalog stops looking like a catalog.
          </p>
        </div>
        <div className="flex items-end justify-between border-t border-line pt-3 text-xs">
          <span>Rear camber link</span>
          <span className="font-serif text-lg">$40</span>
        </div>
      </div>
    </BrowserChrome>
  );
}

function Case({
  index,
  kicker,
  title,
  children,
}: {
  index: string;
  kicker: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <article className="border-t border-line py-14">
      <div className="mb-8 flex items-baseline justify-between gap-4">
        <p className="text-xs tracking-[0.22em] text-mist">{index}</p>
        <p className="text-xs tracking-[0.22em] text-ember">{kicker}</p>
      </div>
      <h3 className="max-w-3xl font-serif text-4xl leading-none sm:text-5xl">{title}</h3>
      <div className="mt-8">{children}</div>
    </article>
  );
}

function External({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-2 text-sm tracking-[0.14em] text-bone transition-colors duration-200 hover:text-ember"
    >
      {children}
      <ArrowUpRight size={16} />
    </a>
  );
}

function Frames({ onOpen }: { onOpen: (frame: Frame) => void }) {
  const [kind, setKind] = useState<(typeof kinds)[number]>("All");
  const shown = useMemo(
    () => (kind === "All" ? frames : frames.filter((frame) => frame.kind === kind)),
    [kind],
  );
  const scroller = useRef<HTMLDivElement>(null);

  return (
    <section id="frames" className="border-t border-line py-20">
      <div className="mx-auto flex w-full flex-col gap-6 px-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs tracking-[0.22em] text-mist">03 — Frames</p>
          <h2 className="mt-3 max-w-xl font-serif text-4xl leading-none sm:text-6xl">
            Photographs, not stock.
          </h2>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-mist">
          Every frame here was shot by Ryan. Drag sideways. Winter travel is the other education — Tromsø, Reine, Lisbon, the street after dark.
        </p>
      </div>
      <div className="mx-auto mt-8 flex w-full gap-2 overflow-x-auto px-5">
        {kinds.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setKind(item)}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm transition-colors duration-200 ${
              kind === item
                ? "border-bone bg-bone text-ink"
                : "border-line text-mist hover:text-bone"
            }`}
          >
            {item}
          </button>
        ))}
      </div>
      <div
        ref={scroller}
        className="mt-6 flex gap-4 overflow-x-auto px-5 pb-4 snap-x snap-mandatory"
      >
        {shown.map((frame) => (
          <button
            key={frame.src}
            type="button"
            onClick={() => onOpen(frame)}
            className={`group relative shrink-0 snap-start overflow-hidden rounded-card border border-line text-left ${
              frame.wide ? "h-72 w-11/12 max-w-3xl sm:h-96" : "h-72 w-64 sm:h-96 sm:w-80"
            }`}
          >
            <img
              src={frame.src}
              alt={`${frame.title}, ${frame.place}`}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink via-ink/50 to-transparent p-4">
              <span className="block font-serif text-2xl">{frame.title}</span>
              <span className="text-xs tracking-[0.16em] text-bone/80">
                {frame.place} · {frame.kind}
              </span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

function Lightbox({
  frame,
  onClose,
  onStep,
}: {
  frame: Frame | null;
  onClose: () => void;
  onStep: (dir: number) => void;
}) {
  useEffect(() => {
    if (!frame) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") onStep(1);
      if (event.key === "ArrowLeft") onStep(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [frame, onClose, onStep]);

  if (!frame) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-ink/95"
      role="dialog"
      aria-modal="true"
      aria-label={frame.title}
    >
      <div className="flex items-center justify-between px-5 py-4">
        <p className="text-sm">
          <span className="font-serif text-xl">{frame.title}</span>
          <span className="ml-3 text-mist">{frame.place}</span>
        </p>
        <button
          type="button"
          onClick={onClose}
          className="grid h-11 w-11 place-items-center rounded-full border border-line"
          aria-label="Close photograph"
        >
          <X size={18} />
        </button>
      </div>
      <div className="relative min-h-0 flex-1 px-5 pb-6">
        <img
          src={frame.src}
          alt={`${frame.title}, ${frame.place}`}
          className="h-full w-full object-contain"
        />
        <div className="absolute inset-y-0 left-2 flex items-center">
          <button
            type="button"
            onClick={() => onStep(-1)}
            className="h-11 rounded-full border border-line bg-ink/70 px-4 text-sm"
          >
            Prev
          </button>
        </div>
        <div className="absolute inset-y-0 right-2 flex items-center">
          <button
            type="button"
            onClick={() => onStep(1)}
            className="h-11 rounded-full border border-line bg-ink/70 px-4 text-sm"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

function Contact() {
  const [sent, setSent] = useState(false);
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [interest, setInterest] = useState("A website");

  function submit(event: FormEvent) {
    event.preventDefault();
    const subject = encodeURIComponent(`${interest} — ${name || "Hello"}`);
    const body = encodeURIComponent(`${note}\n\n— ${name || "Someone on the studio site"}`);
    window.location.href = `mailto:hello@theryanpon.com?subject=${subject}&body=${body}`;
    setSent(true);
  }

  return (
    <section id="contact" className="border-t border-line">
      <div className="mx-auto grid w-full gap-12 px-5 py-20 md:grid-cols-2">
        <div>
          <p className="text-xs tracking-[0.22em] text-mist">05 — Contact</p>
          <h2 className="mt-3 font-serif text-5xl leading-none sm:text-7xl">
            Say it
            <span className="italic"> plain.</span>
          </h2>
          <p className="mt-6 max-w-md text-mist">
            Yards, photographs, a site that should feel like the work, or a product that needs a voice. Edmonton, and wherever the winter goes.
          </p>
          <div className="mt-8 space-y-3 text-sm">
            <a className="block text-lg hover:text-ember" href="mailto:hello@theryanpon.com">
              hello@theryanpon.com
            </a>
            <a className="block text-mist hover:text-bone" href="tel:+17807090358">
              Landscape Specialists · (780) 709-0358
            </a>
            <p className="text-mist">Edmonton, Alberta · born in South Africa</p>
          </div>
        </div>
        <form onSubmit={submit} className="flex flex-col gap-4">
          <label className="text-xs tracking-[0.16em] text-mist">
            Name
            <input
              suppressHydrationWarning
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              className="mt-2 h-12 w-full border border-line bg-transparent px-3 text-base text-bone outline-none"
            />
          </label>
          <label className="text-xs tracking-[0.16em] text-mist">
            About
            <select
              suppressHydrationWarning
              value={interest}
              onChange={(event) => setInterest(event.target.value)}
              className="mt-2 h-12 w-full border border-line bg-ink px-3 text-base text-bone outline-none"
            >
              {["A website", "Landscape", "Photography", "Blabara", "Something else"].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="text-xs tracking-[0.16em] text-mist">
            Note
            <textarea
              suppressHydrationWarning
              value={note}
              onChange={(event) => setNote(event.target.value)}
              required
              rows={5}
              className="mt-2 w-full border border-line bg-transparent px-3 py-3 text-base text-bone outline-none"
            />
          </label>
          <button
            type="submit"
            className="h-12 bg-bone text-sm tracking-[0.16em] text-ink transition-transform duration-150 active:scale-[0.96]"
          >
            {sent ? "Opening your mail" : "Write Ryan"}
          </button>
          <p className="text-xs text-mist">Opens your email app. Nothing is stored on this page.</p>
        </form>
      </div>
    </section>
  );
}

function pull(event: ReactPointerEvent<HTMLAnchorElement>) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const rect = event.currentTarget.getBoundingClientRect();
  const x = (event.clientX - (rect.left + rect.width / 2)) * 0.28;
  const y = (event.clientY - (rect.top + rect.height / 2)) * 0.4;
  event.currentTarget.style.transform = `translate3d(${x}px, ${y}px, 0)`;
}

function release(event: ReactPointerEvent<HTMLAnchorElement>) {
  event.currentTarget.style.transform = "";
}

export function StudioPage() {
  const heroRef = useRef<HTMLElement>(null);
  const progress = useScrollProgress(heroRef);
  const [active, setActive] = useState<Frame | null>(null);
  const [openDiscipline, setOpenDiscipline] = useState(0);
  const activeIndex = active ? frames.findIndex((frame) => frame.src === active.src) : -1;

  function step(dir: number) {
    if (activeIndex < 0) return;
    const next = (activeIndex + dir + frames.length) % frames.length;
    const frame = frames[next];
    if (frame) setActive(frame);
  }

  return (
    <div className="bg-ink text-bone">
      <div className="grain" />
      <EmberFollow />
      <SectionRail />
      <Nav />
      <main>
        <section id="top" ref={heroRef} className="relative min-h-svh">
          <div className="relative flex min-h-svh flex-col overflow-hidden px-6 pb-8 pt-24 md:px-12 xl:px-16">
            <img
              src="/media/reine.jpg"
              alt=""
              className="absolute inset-0 h-full w-full object-cover object-[72%_center]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-ink/15" />
            <Terrain />
            <div
              className="relative z-10 flex w-full flex-1 flex-col"
              style={{ transform: `translate3d(0, ${progress * -32}px, 0)` }}
            >
              <p className="rise text-xs tracking-[0.28em] text-mist">EDMONTON · STUDIO</p>
              <h1 className="rise rise-2 mt-4 max-w-5xl font-serif text-6xl leading-[0.9] sm:text-8xl lg:text-9xl">
                Built in
                <br />
                the dirt.
                <br />
                <span
                  className="inline-block italic"
                  style={{ transform: `translate3d(${progress * 18}px, 0, 0)` }}
                >
                  Shown in the light.
                </span>
              </h1>
              <div
                className="rise rise-3 mt-8 flex max-w-xl flex-col gap-6"
                style={{ opacity: Math.max(0.15, 1 - progress * 1.2) }}
              >
                <p className="text-base leading-relaxed text-mist sm:text-lg">
                  The work is the résumé. Landscape, photographs, sites, and an app. Made by one person. The machine only assists.
                </p>
                <ul className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs tracking-[0.18em] text-mist">
                  {["Landscape", "Photographs", "Sites", "The shop", "Blabara"].map((item) => (
                    <li key={item} className="flex items-center gap-3">
                      <span className="h-1 w-1 rounded-full bg-ember" aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rise rise-4 mt-auto flex flex-wrap items-center gap-6 pt-10 text-sm">
                <a
                  href="#work"
                  onPointerMove={pull}
                  onPointerLeave={release}
                  className="rounded-full bg-bone px-5 py-3 text-ink transition-transform duration-200"
                >
                  See the work
                </a>
                <a
                  href="#frames"
                  onPointerMove={pull}
                  onPointerLeave={release}
                  className="text-mist transition-transform duration-200 hover:text-bone"
                >
                  Or the photographs
                </a>
              </div>
            </div>
            <div className="absolute inset-x-0 bottom-0 h-px bg-line">
              <div className="h-full bg-ember" style={{ width: `${progress * 100}%` }} />
            </div>
          </div>
        </section>

        <Marquee />

        <section id="person" className="mx-auto grid w-full gap-10 px-5 py-20 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <p className="text-xs tracking-[0.22em] text-mist">01 — The person</p>
            <h2 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl">
              Born in South Africa. Home is Edmonton.
            </h2>
            <div className="mt-6 space-y-4 text-base leading-relaxed text-mist">
              <p>
                Landscape Specialists since 2009. Winters are for travelling and hobbies — Tromsø, Lofoten, Lisbon.
              </p>
              <p>
                Photography started as a way to hand someone a viewpoint.
              </p>
              <p>
                The first website was Squarespace. I paid for it because I didn’t know how to build one. The design ideas got bigger than the template would allow. I wanted full control, so I taught myself and built the next sites from scratch.
              </p>
              <p>
                After the websites, I taught myself the rest of getting found. Search, so the right person can find you. Marketing, so the work is easy to understand. A customer list — a CRM — so a name and a job don’t get lost.
              </p>
              <p>None of it was handed off.</p>
              <p className="font-serif text-2xl text-bone italic">You do you.</p>
              <p>That’s the motto. I’ve used it for years.</p>
            </div>
          </div>
          <figure className="md:col-span-5">
            <img
              src="/media/ryan.jpg"
              alt="Ryan Pon, arms crossed, in Edmonton light"
              className="aspect-[4/5] w-full rounded-card object-cover"
            />
            <figcaption className="mt-4 flex items-end justify-between gap-4">
              <img src="/media/signature.png" alt="Ryan Pon" className="h-14 w-auto sm:h-16" />
              <span className="pb-1 text-xs tracking-[0.16em] text-mist">Edmonton</span>
            </figcaption>
          </figure>
        </section>

        <section className="border-y border-line">
          <div className="mx-auto grid w-full grid-cols-2 md:grid-cols-4">
            {[
              ["2009", "Company founded"],
              ["2015", "NAIT diploma · COR"],
              ["200+", "Lots in a season"],
              ["1", "Voice app, Blabara"],
            ].map(([n, label]) => (
              <div key={label} className="border-line px-5 py-8 odd:border-r md:border-r md:last:border-r-0">
                <p className="font-serif text-4xl">{n}</p>
                <p className="mt-2 text-sm text-mist">{label}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="work" className="mx-auto w-full px-5 py-8">
          <p className="pt-12 text-xs tracking-[0.22em] text-mist">02 — Selected work</p>
          <h2 className="mt-3 max-w-3xl font-serif text-4xl leading-none sm:text-6xl">
            Three builds. One eye.
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-mist">
            AI helped the making. It did not grade the lot, take the frame, or ship the app.
          </p>

          <Case index="LS" kicker="Website · company" title="Landscape Specialists, rebuilt as an operation.">
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <Compare
                  before={
                    <SiteShot
                      src="/media/ls-before/home-fold.jpg"
                      alt="The Squarespace Landscape Specialists homepage, stone house and hiring bar"
                    />
                  }
                  after={
                    <SiteShot
                      src="/media/ls-after-hero.jpg"
                      alt="The live Landscape Specialists homepage"
                    />
                  }
                  beforeLabel="Before"
                  afterLabel="Live"
                />
                <p className="mt-3 text-xs leading-relaxed text-mist">
                  Left is the Squarespace site, saved here before that plan ends. Right is landscapespecialists.ca as it runs now. Drag across the real pages.
                </p>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs tracking-[0.16em] text-mist">
                  {(
                    [
                      ["/media/ls-before/home-full.jpg", "Saved homepage"],
                      ["/media/ls-before/about-full.jpg", "About"],
                      ["/media/ls-before/services-full.jpg", "Services"],
                      ["/media/ls-before/portfolio-full.jpg", "Portfolio"],
                      ["/media/ls-before/contact-full.jpg", "Contact"],
                    ] as const
                  ).map(([href, label]) => (
                    <a key={href} href={href} target="_blank" rel="noreferrer" className="hover:text-bone">
                      {label}
                    </a>
                  ))}
                </div>
              </div>
              <div className="flex flex-col justify-between gap-6 lg:col-span-5">
                <div className="space-y-4 text-sm leading-relaxed text-mist">
                  <p>
                    Seventeen years of Edmonton yards — rough grade, final grade, sod, stone, walls, irrigation — for homeowners and for builders who need the lot to pass the first time.
                  </p>
                  <p>
                    The first site was Squarespace, paid for, because that was the only way in. It worked like a brochure. The new one is built from scratch and behaves like the crew: live capacity, the four stages of a lot, and the partnerships that came from showing up. Akash Homes and Brookfield for multi-family. Melcor and Cantiro alongside them.
                  </p>
                </div>
                <External href="https://www.landscapespecialists.ca/">Visit the live site</External>
              </div>
            </div>
          </Case>

          <Case index="RC" kicker="In progress · a friend’s shop" title="Billet RC, before the old storefront is gone.">
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <Compare
                  before={<BilletBefore />}
                  after={<BilletAfter />}
                  beforeLabel="Live now"
                  afterLabel="Direction"
                />
                <p className="mt-3 text-xs leading-relaxed text-mist">
                  Left is the shop as it sells today — Canadian billet, real parts, a catalog that still looks like a catalog. Right is the redesign in the shop, not yet live. Drag it while the before still exists.
                </p>
              </div>
              <div className="flex flex-col justify-between gap-6 lg:col-span-5">
                <div className="space-y-4 text-sm leading-relaxed text-mist">
                  <p>
                    Billet RC machines upgrade parts for RC cars. The product is metal. The current site treats it like any other grid of SKUs.
                  </p>
                  <p>
                    The direction puts one part in the frame, names the alloy, and lets the machining do the marketing. Same prices. A different temperature.
                  </p>
                </div>
                <External href="https://billetrc.ca/">See billetrc.ca while it lasts</External>
              </div>
            </div>
          </Case>

          <Case index="BB" kicker="App · website" title="Blabara. Stop typing. Just talk.">
            <BlabaraStage />
          </Case>
        </section>

        <Frames onOpen={setActive} />

        <section id="practice" className="mx-auto w-full px-5 py-20">
          <p className="text-xs tracking-[0.22em] text-mist">04 — Practice</p>
          <h2 className="mt-3 font-serif text-4xl leading-none sm:text-6xl">One practice, five temperatures.</h2>
          <div className="mt-10 border-t border-line">
            {disciplines.map((item, index) => {
              const open = openDiscipline === index;
              return (
                <button
                  key={item.index}
                  type="button"
                  onClick={() => setOpenDiscipline(index)}
                  className="grid w-full grid-cols-12 items-start gap-3 border-b border-line py-6 text-left"
                >
                  <span className="col-span-2 text-xs tracking-[0.18em] text-mist sm:col-span-1">
                    {item.index}
                  </span>
                  <span className="col-span-10 font-serif text-3xl sm:col-span-4 sm:text-4xl">{item.name}</span>
                  <span className="col-span-12 text-sm leading-relaxed text-mist sm:col-span-7">
                    {item.line}
                    <span
                      className={`block overflow-hidden text-bone transition-[max-height,opacity] duration-300 ${
                        open ? "mt-3 max-h-40 opacity-100" : "max-h-0 opacity-0"
                      }`}
                    >
                      {item.detail}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["/media/weld1.jpg", "Weld"],
              ["/media/tormach.jpg", "Mill"],
              ["/media/reine.jpg", "Grade, from above"],
              ["/media/ig2.jpeg", "After the shift"],
            ].map(([src, label]) => (
              <figure key={src} className="overflow-hidden rounded-card">
                <img src={src} alt={label} className="aspect-square w-full object-cover transition-transform duration-500 hover:scale-[1.04]" />
              </figure>
            ))}
          </div>
        </section>

        <Contact />
      </main>
      <footer className="border-t border-line">
        <div className="mx-auto flex w-full flex-col gap-4 px-5 py-8 text-sm text-mist sm:flex-row sm:items-center sm:justify-between">
          <div>
            <img src="/media/signature.png" alt="" className="h-16 w-auto sm:h-20" />
            <p className="mt-2 font-serif text-2xl text-bone italic">You do you.</p>
            <p className="mt-1 text-xs tracking-[0.16em]">A motto. Always has been.</p>
          </div>
          <div className="flex flex-wrap gap-5">
            <a className="hover:text-bone" href="https://www.landscapespecialists.ca/" target="_blank" rel="noreferrer">
              Landscape Specialists
            </a>
            <a className="hover:text-bone" href="https://blabara.com/" target="_blank" rel="noreferrer">
              Blabara
            </a>
            <a className="hover:text-bone" href="https://billetrc.ca/" target="_blank" rel="noreferrer">
              Billet RC
            </a>
            <a className="hover:text-bone" href="https://theryanpon.com/" target="_blank" rel="noreferrer">
              Original gallery
            </a>
          </div>
        </div>
      </footer>
      <Lightbox
        frame={active}
        onClose={() => setActive(null)}
        onStep={step}
      />
    </div>
  );
}
