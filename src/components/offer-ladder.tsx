import { useEffect, useRef, type ReactNode } from "react";
import "@/offer-ladder.css";

const STEPS = [
  {
    id: "01",
    title: "Company Review",
    body: "I spend about 2.5 hours at your business, then give you a written plan of what to fix first.",
    price: true,
  },
  {
    id: "02",
    title: "Start with one piece",
    body: "Just a new website, or one simple tool for your biggest headache (like quotes, crew scheduling, or follow-ups).",
  },
  {
    id: "03",
    title: "Website + one simple app (Core)",
    body: "A website that gets found on Google, plus one app for your customers, quotes, jobs and invoices (a CRM). Crew scheduling, estimates and invoicing are included.",
    core: true,
  },
  {
    id: "04",
    title: "Add more later",
    body: "Payroll and timesheets, website upkeep, help getting found on Google, or custom apps. Only if you need them.",
    extras: "Payroll and timesheets (Alberta 8/44 overtime rule), website upkeep, local SEO, custom apps, and on-site support visits. Optional CRM add-on modules sit on top of the Custom CRM: invoice vs quote job cost tracking, and AI back office automation. Commercial work can add a bid and tender pipeline: tenders get watched, drawings and specs get reviewed, sub scope and bid packages get built, and bid follow-ups wait for your approval. Bot Manager is for companies that want AI helpers run like a good crew. I set up a team of helpers for your office, marketing, content and research, give each one its job and a clear quality bar, check what they finished overnight, and bring you only what needs your OK. Nothing goes out without your approval. As the work grows, I add new helpers and handoffs and keep track of what is actually helping.",
    chips: ["Payroll", "Upkeep", "Local SEO", "Custom apps", "On-site visits", "Invoice checks", "Back office", "Commercial bids", "Bot Manager"],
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

export function OfferLadder() {
  const gridRef = useRef<HTMLDivElement>(null);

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
                {"extras" in step ? (
                  <details className="ladder-extras">
                    <summary>See all the extras</summary>
                    <p>{step.extras}</p>
                  </details>
                ) : null}
                {"core" in step && step.core ? (
                  <div className="ladder-own">
                    You own your website, your domain and your data. <b>Your CRM is yours for life: a lifetime licence, no monthly fee.</b>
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
                      <span className="ladder-credit">Half ($397.50 + GST) is credited once if you build with me within 30 days.</span>
                    </>
                  ) : (
                    <span className="ladder-quoted">Quoted after Company Review</span>
                  )}
                </div>
              </article>
            </div>
          ))}
        </div>

        <div className="ladder-close">
          <div>
            <p className="kick">One clear first step</p>
            <h2>See what to fix first.</h2>
            <p>The Company Review is a paid, fixed-price review: $795 + GST. You get a plain-English list of what to fix first, and you decide what happens next.</p>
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
