import { useEffect, useRef } from "react";
import { bindRunway, smoothstep } from "./runway";

const SCRAPS = [
  {
    kind: "sheet",
    kicker: "Excel · Tuesday night",
    title: "Timesheet still open",
    body: "Foreman says 9 hours. The sheet says 11. Someone didn't show up to site, and you're the one asking why.",
    x: "-16vw",
    y: "-6vh",
    r: "-7deg",
    d: "-18px",
  },
  {
    kind: "text",
    kicker: "Foreman · 9:06 PM",
    title: "He didn't show.",
    body: "I don't know why. The client already asked what time we're there tomorrow.",
    x: "18vw",
    y: "-10vh",
    r: "5deg",
    d: "14px",
  },
  {
    kind: "invoice",
    kicker: "Accounts receivable",
    title: "Invoice 1842",
    body: "45 days. I'm not an accountant. It just sits there while payroll is the thing I'm scared to get wrong.",
    x: "-8vw",
    y: "16vh",
    r: "3deg",
    d: "-8px",
  },
  {
    kind: "mail",
    kicker: "Client email",
    title: "ETA?",
    body: "What time are you on site tomorrow? Third one tonight. The meeting for Thursday still isn't on the calendar.",
    x: "14vw",
    y: "18vh",
    r: "-4deg",
    d: "16px",
  },
  {
    kind: "crew",
    kicker: "Crew 2 · leaves 7:00 AM",
    title: "Nothing in the pack",
    body: "No site address. No material list. No design. And the client hasn't been told you're coming.",
    x: "0vw",
    y: "2vh",
    r: "1.5deg",
    d: "0px",
  },
] as const;

function formatClock(progress: number) {
  const start = 21 * 60 + 17;
  const end = 24 * 60 + 6 * 60 + 45;
  const mins = Math.round(start + (end - start) * progress);
  const hh24 = Math.floor(mins / 60) % 24;
  const mm = mins % 60;
  const h12 = hh24 % 12 || 12;
  const suffix = hh24 >= 12 ? "PM" : "AM";
  return `${h12}:${String(mm).padStart(2, "0")} ${suffix}`;
}

export function NightPortal({
  runwayRef,
}: {
  runwayRef: (node: HTMLElement | null) => void;
}) {
  const root = useRef<HTMLElement>(null);
  const clock = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    return bindRunway(el, (progress) => {
      const split = smoothstep(0.02, 0.28, progress);
      const night = 1 - smoothstep(0.46, 0.84, progress);
      const collapse = smoothstep(0.5, 0.82, progress);
      const brief = smoothstep(0.74, 0.96, progress);
      el.style.setProperty("--split", split.toFixed(4));
      el.style.setProperty("--night", night.toFixed(4));
      el.style.setProperty("--collapse", collapse.toFixed(4));
      el.style.setProperty("--brief", brief.toFixed(4));
      el.style.setProperty("--drift", (Math.sin(progress * Math.PI) * (1 - collapse)).toFixed(4));
      const label = formatClock(smoothstep(0.16, 0.92, progress));
      if (clock.current && clock.current.textContent !== label) clock.current.textContent = label;
    });
  }, []);

  return (
    <section
      className="s2-runway s2-night"
      id="section2"
      aria-label="Doing it all alone, from 9:17 PM to morning"
      ref={(node) => {
        root.current = node;
        runwayRef(node);
      }}
    >
      <div className="s2-pin">
        <div className="s2-sky" aria-hidden="true" />
        <div className="s2-lamp" aria-hidden="true" />
        <div className="s2-dayglow" aria-hidden="true" />
        <div className="s2-window" aria-hidden="true">
          <span />
        </div>
        <div className="s2-vignette" aria-hidden="true" />

        <p className="s2-clock">
          <span className="s2-clock-kicker">Edmonton</span>
          <span ref={clock}>9:17 PM</span>
        </p>

        <div className="s2-bands" aria-hidden="true">
          <div className="s2-band top">
            <span>DOING IT</span>
          </div>
          <p className="s2-band-kicker">After the crew goes home</p>
          <div className="s2-band bot">
            <span>ALL ALONE</span>
          </div>
        </div>

        <div className="s2-scraps">
          {SCRAPS.map((scrap) => (
            <article
              key={scrap.kind}
              className={`s2-scrap s2-scrap-${scrap.kind}`}
              style={{ ["--x" as string]: scrap.x, ["--y" as string]: scrap.y, ["--r" as string]: scrap.r, ["--d" as string]: scrap.d }}
            >
              <p className="s2-scrap-kicker">{scrap.kicker}</p>
              <h3>{scrap.title}</h3>
              <p>{scrap.body}</p>
            </article>
          ))}
        </div>

        <div className="s2-morning">
          <p className="s2-morning-kicker">6:45 AM · waiting on you</p>
          <h2>Scale without being the bottleneck.</h2>
          <ul>
            <li>Timesheets checked</li>
            <li>3 crew packs sent</li>
            <li>ETAs answered</li>
            <li>AR reminders queued</li>
            <li>Waiting on your OK</li>
          </ul>
          <p className="s2-morning-note">You don't have to be a tech person. Nothing goes out until you say so.</p>
        </div>
      </div>
    </section>
  );
}
