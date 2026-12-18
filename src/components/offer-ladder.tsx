import { useEffect, useRef, useState, type ReactNode } from "react";
import { INQUIRIES, INQ_MAX } from "@/data/inquiries";
import "@/offer-ladder.css";

const STEPS = [
  {
    id: "01",
    title: "Company Review",
    body: "About 2.5 hours on site, plus a written plan of what to fix first. Travel across Edmonton and the Henday ring is included. Outside it, travel is $1.00/km + GST.",
    price: true,
  },
  {
    id: "02",
    title: "Website or CRM",
    body: "After the review, pick a Website Rebuild or an Entry-Level CRM, or go straight to Core.",
  },
  {
    id: "03",
    title: "Your own system (Core)",
    body: "A Website Rebuild plus a full custom CRM. Scheduling, estimates and invoicing come with it.",
    core: true,
  },
  {
    id: "04",
    title: "Add what you need",
    body: "Timesheets with Alberta overtime and a bookkeeper export, not full CRA payroll. Website upkeep and SEO, AI and automations, and an optional Care Plan renewal after year 1.",
    chips: ["Timesheets", "Alberta overtime", "Bookkeeper export", "Upkeep & SEO", "AI"],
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
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("in");
          io.unobserve(entry.target);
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

function useCountUp(active: boolean) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!active) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setValue(INQ_MAX);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / 1400);
      setValue(Math.round(INQ_MAX * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [active]);
  return value;
}

export function OfferLadder() {
  const gridRef = useRef<HTMLDivElement>(null);
  const proofRef = useRef<HTMLDivElement>(null);
  const [proofOn, setProofOn] = useState(false);
  const count = useCountUp(proofOn);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    let raf = 0;
    const paint = () => {
      raf = 0;
      const box = grid.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = reduce.matches ? 1 : Math.max(0, Math.min(1, (vh * 0.85 - box.top) / (box.height * 0.9)));
      grid.style.setProperty("--lp", progress.toFixed(3));
      grid.querySelectorAll<HTMLElement>("[data-c]").forEach((card, index) => {
        card.classList.toggle("is-lit", progress >= index / 3 - 0.02);
      });
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(paint);
    };
    const canTilt = () => fine.matches && !reduce.matches;
    const cards = [...grid.querySelectorAll<HTMLElement>(".ladder-card")];
    const cleanups = cards.map((card) => {
      const move = (event: PointerEvent) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        card.style.setProperty("--mx", `${x * 100}%`);
        card.style.setProperty("--my", `${y * 100}%`);
        if (!canTilt()) return;
        card.style.setProperty("--ry", `${((x - 0.5) * 7).toFixed(2)}deg`);
        card.style.setProperty("--rx", `${((0.5 - y) * 7).toFixed(2)}deg`);
      };
      const leave = () => {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      };
      card.addEventListener("pointermove", move);
      card.addEventListener("pointerleave", leave);
      return () => {
        card.removeEventListener("pointermove", move);
        card.removeEventListener("pointerleave", leave);
      };
    });
    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    reduce.addEventListener("change", paint);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      reduce.removeEventListener("change", paint);
      if (raf) window.cancelAnimationFrame(raf);
      cleanups.forEach((fn) => fn());
    };
  }, []);

  useEffect(() => {
    const node = proofRef.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setProofOn(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setProofOn(true);
        io.disconnect();
      },
      { threshold: 0.2 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  return (
    <section id="ladder">
      <span id="help" />
      <div className="wrap">
        <div className="ladder-head">
          <Reveal>
            <p className="kick">A contractor who figured out the tech</p>
            <h2>Start small. Grow when you're ready.</h2>
          </Reveal>
          <Reveal>
            <p>Begin with one fixed-price review. Move up only when it makes sense for your crew. Every step is built around how your company already works.</p>
          </Reveal>
        </div>

        <div className="ladder-grid" id="ladderGrid" ref={gridRef}>
          <div className="ladder-rail" aria-hidden="true">
            <i />
          </div>
          {STEPS.map((step, index) => (
            <div className="ladder-slot" key={step.id}>
              <article className={`ladder-card${"core" in step && step.core ? " is-core" : ""}`} data-c={index + 1}>
                <span className="ladder-node" aria-hidden="true" />
                {"core" in step && step.core ? (
                  <div className="ladder-badges">
                    <span className="ladder-badge">The full setup</span>
                    <span className="ladder-badge is-soft">Bundle saves vs. buying separately</span>
                  </div>
                ) : null}
                <span className="ladder-num">{step.id}</span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
                {"core" in step && step.core ? (
                  <div className="ladder-own">
                    You own your website, your domain and your data. <b>Lifetime licence, no monthly fee from me. I keep the underlying code.</b> Year-1 Care Plan is included. Renewal after year 1 is optional.
                  </div>
                ) : null}
                {"chips" in step ? (
                  <ul className="ladder-chips">
                    {step.chips.map((chip) => (
                      <li key={chip}>{chip}</li>
                    ))}
                  </ul>
                ) : null}
                <div className="ladder-foot">
                  {"price" in step && step.price ? (
                    <>
                      <span className="ladder-fixed">Fixed price</span>
                      <span className="ladder-price">
                        $795<small>+ GST</small>
                      </span>
                      <span className="ladder-credit">One-time credit of half the review ($397.50 + GST) toward a build within 30 days. It never stacks, and it never applies to support visits.</span>
                    </>
                  ) : (
                    <span className="ladder-quoted">Quoted after review</span>
                  )}
                </div>
              </article>
            </div>
          ))}
        </div>

        <div className={`ladder-proof${proofOn ? " is-on" : ""}`} id="ladder-proof" ref={proofRef}>
          <div className="ladder-big">
            <span>{count}</span>
            <sup>2026</sup>
          </div>
          <p>
            139 website inquiries in 2026 on my own company, about 5x the old average.
            <span>Counted from my landscaping company, 2021 to 2026.</span>
          </p>
          <div className="ladder-bars" aria-hidden="true">
            {INQUIRIES.map((row, index) => (
              <div
                key={row.year}
                className={row.year === "2026" ? "is-hi" : undefined}
                style={{ ["--v" as string]: `${(row.count / INQ_MAX) * 100}%`, ["--d" as string]: `${index * 0.06}s` }}
              >
                <em>{row.short}</em>
              </div>
            ))}
          </div>
          <p className="vh">
            New website inquiries by year.{" "}
            {INQUIRIES.map((row) => `${row.year}: ${row.count}${row.note ? ` (${row.note})` : ""}`).join(". ")}.
          </p>
        </div>

        <div className="ladder-close">
          <div>
            <p className="kick">One clear first step</p>
            <h2>See what to fix first.</h2>
            <p>The Company Review is a paid, fixed-price review: $795 + GST. About 2.5 hours on site, plus a written plan. Travel across Edmonton and the Henday ring is included. Outside it, travel is $1.00/km + GST. You decide what happens next.</p>
          </div>
          <div className="ladder-close-act">
            <a className="pill" href="#review">
              Book a company review <span aria-hidden="true">→</span>
            </a>
            <a className="mail" href="mailto:hello@theryanpon.com">
              hello@theryanpon.com
            </a>
            <small>Paid and fixed price. No surprises.</small>
          </div>
        </div>
      </div>
    </section>
  );
}
