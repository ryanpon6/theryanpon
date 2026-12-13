import { useEffect, useRef, useState } from "react";
import { bindRunway, PLAY_MS, smoothstep } from "./runway";

const CARDS = [
  {
    n: "01",
    title: "Timesheets & crew hours",
    night: "Every night you're in Excel, asking the foreman why the hours don't match, or why someone never made it to site.",
    day: "Hours come in from the crew. You see what doesn't match before you approve the week.",
    foot: "9:17 PM · by hand",
    result: "Checked before you sign",
  },
  {
    n: "02",
    title: "Payroll & money owed",
    night: "Payroll is you trying not to make a mistake. One stupid one still shows up at year-end. The money you're owed takes forever. You're not an accountant.",
    day: "The pay run is checked before it goes out. Late invoices get a reminder. You still press send.",
    foot: "Year-end surprise",
    result: "You keep the last look",
  },
  {
    n: "03",
    title: "Crew packs",
    night: "Two crews tomorrow. Each one needs the site, the material list, and the design. Then the client needs to know you're coming.",
    day: "Each crew gets the address, the list, and the drawing. The client gets a note. You look it over first.",
    foot: "Missing before 7 AM",
    result: "Site, list, design",
  },
  {
    n: "04",
    title: "ETAs & meetings",
    night: "They email for an ETA while you're trying to book next week's meetings and keep checking who's actually free.",
    day: "ETAs go out in your words. Meetings land on the calendar only when the time is really open.",
    foot: "Third email tonight",
    result: "Only open times",
  },
  {
    n: "05",
    title: "Invoices & deadlines",
    night: "You make the invoice, then type the due date into the calendar by hand so you don't forget to chase it.",
    day: "The invoice goes out. The due date is already on your calendar. You get a nudge before it's late.",
    foot: "Typed in twice",
    result: "Due date already kept",
  },
  {
    n: "06",
    title: "Government subsidies",
    night: "There's money out there for training or equipment. You don't know where to start, so it never gets done.",
    day: "A short list of programs that fit a crew like yours, in plain language. You decide if it's worth a call.",
    foot: "No idea where to start",
    result: "Plain list. Your call.",
  },
] as const;

export function ApertureFan({
  runwayRef,
  playToken,
}: {
  runwayRef: (node: HTMLElement | null) => void;
  playToken: number;
}) {
  const root = useRef<HTMLElement>(null);
  const [flipped, setFlipped] = useState<boolean[]>(() => CARDS.map(() => false));

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const cards = [...el.querySelectorAll<HTMLElement>(".ap-card")];
    return bindRunway(el, (progress) => {
      const open = smoothstep(0, 0.34, progress);
      const fan = smoothstep(0.28, 0.9, progress);
      el.style.setProperty("--open", open.toFixed(4));
      el.style.setProperty("--fan", fan.toFixed(4));
      el.classList.toggle("is-open", open > 0.97);
      const narrow = window.innerWidth < 760;
      const gap = narrow ? 148 : 214;
      cards.forEach((card, index) => {
        const t = index / (cards.length - 1) - 0.5;
        const x = t * gap * (cards.length - 1) * fan;
        const y = t * t * (narrow ? 70 : 130) * fan + (index - (cards.length - 1) / 2) * (narrow ? 7 : 10) * (1 - fan);
        const rot = -t * (narrow ? 16 : 26) * fan;
        const scale = 1 - Math.abs(t) * 0.06 * fan;
        card.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        const stacked = cards.length - index;
        const fanned = index;
        card.style.zIndex = String(20 + Math.round(stacked * (1 - fan) + fanned * fan));
      });
    });
  }, []);

  useEffect(() => {
    if (!playToken) return;
    let cancel = false;
    const timers: number[] = [];
    setFlipped(CARDS.map(() => false));
    const start = window.setTimeout(() => {
      if (cancel) return;
      CARDS.forEach((_, index) => {
        timers.push(
          window.setTimeout(() => {
            setFlipped((prev) => {
              const next = prev.slice();
              next[index] = true;
              return next;
            });
          }, index * 420),
        );
      });
    }, PLAY_MS - 2200);
    return () => {
      cancel = true;
      window.clearTimeout(start);
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [playToken]);

  return (
    <section
      className="s2-runway s2-aperture"
      id="section2"
      aria-label="Six jobs, fanned from the night you do them by hand to the morning result"
      ref={(node) => {
        root.current = node;
        runwayRef(node);
      }}
    >
      <div className="s2-pin ap-pin">
        <p className="ap-outside">The night you do it all by hand.</p>
        <div className="ap-mask">
          <div className="ap-studio">
            <div className="ap-floor" aria-hidden="true" />
            <div className="ap-stage">
              {CARDS.map((card, index) => {
                const isFlipped = flipped[index];
                return (
                  <div className="ap-card" key={card.n}>
                    <button
                      type="button"
                      className="ap-hit"
                      aria-pressed={isFlipped}
                      aria-label={`${card.title}. ${isFlipped ? "Showing the plain result. Tap to see the manual night." : "Showing the manual night. Tap to see the plain result."}`}
                      onClick={() =>
                        setFlipped((prev) => {
                          const next = prev.slice();
                          next[index] = !next[index];
                          return next;
                        })
                      }
                    >
                      <div className="ap-inner" style={{ ["--flip" as string]: isFlipped ? 1 : 0 }}>
                        <div className="ap-face ap-night">
                          <span className="ap-n">{card.n}</span>
                          <h3>{card.title}</h3>
                          <p>{card.night}</p>
                          <span className="ap-foot">{card.foot}</span>
                        </div>
                        <div className="ap-face ap-day">
                          <span className="ap-n">{card.n}</span>
                          <h3>{card.title}</h3>
                          <p>{card.day}</p>
                          <span className="ap-foot">{card.result}</span>
                        </div>
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <p className="ap-promise">No tech skills needed · You keep final say.</p>
      </div>
    </section>
  );
}
