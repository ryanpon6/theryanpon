import { useEffect, useRef, useState } from "react";
import "@/offer-ladder.css";

const STEPS = [
  {
    title: "Company Review",
    detail: "$795 + GST",
    body: "I spend about 2.5 hours at your business, then give you a written plan of what to fix first.",
    price: true,
  },
  {
    title: "Start with one piece",
    detail: "Quoted after review",
    body: "Just a new website, or one simple tool for your biggest headache (like quotes, crew scheduling, or follow-ups).",
    price: false,
  },
  {
    title: "Website + one simple app",
    detail: "Quoted after review",
    body: "Both built together, around how you already work.",
    price: false,
  },
  {
    title: "Add more later",
    detail: "Quoted after review",
    body: "Payroll, website upkeep, or extra tools, only if you need them.",
    price: false,
  },
] as const;

export function StartSmallStrip() {
  const trackRef = useRef<HTMLDivElement>(null);
  const hotRef = useRef(0);
  const paintRef = useRef<() => void>(() => {});
  const [hot, setHot] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    const paint = () => {
      raf = 0;
      if (hotRef.current > 0) {
        track.style.setProperty("--sf", ((hotRef.current - 1) / 3).toFixed(3));
        return;
      }
      if (reduce.matches) {
        track.style.setProperty("--sf", "1");
        return;
      }
      const box = track.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = Math.max(0, Math.min(1, (vh * 0.9 - box.top) / (vh * 0.5)));
      track.style.setProperty("--sf", progress.toFixed(3));
    };
    paintRef.current = paint;
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    reduce.addEventListener("change", paint);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      reduce.removeEventListener("change", paint);
      if (raf) window.cancelAnimationFrame(raf);
      paintRef.current = () => {};
    };
  }, []);

  function enter(step: number) {
    hotRef.current = step;
    setHot(step);
    trackRef.current?.style.setProperty("--sf", ((step - 1) / 3).toFixed(3));
  }

  function leave() {
    hotRef.current = 0;
    setHot(0);
    paintRef.current();
  }

  return (
    <section className="strip-sec" id="start-small" aria-label="Start small">
      <div className="wrap">
        <div className="offer-strip">
          <div className="strip-lead">
            <b>Start small.</b>
            <small>Four steps. Go as far as you need.</small>
          </div>
          <div className="offer-track" ref={trackRef} onMouseLeave={leave}>
            <span className="offer-fill" aria-hidden="true" />
            <ol className="offer-steps">
              {STEPS.map((step, index) => {
                const n = index + 1;
                return (
                  <li key={step.title} className={hot >= n ? "is-hot" : undefined} onMouseEnter={() => enter(n)}>
                    <span className="offer-n">{n}</span>
                    <span className="offer-t">
                      <b>{step.title}</b>
                      <small className={step.price ? "is-price" : undefined}>{step.detail}</small>
                      <span className="offer-d">{step.body}</span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
