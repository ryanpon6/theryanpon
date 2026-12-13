import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { bindRunway, smoothstep } from "./runway";
import type { EngineModel } from "./engine-canvas";

const EngineCanvas = lazy(() => import("./engine-canvas"));

const CHAPTERS = [
  {
    id: "you",
    focus: -1,
    index: "You",
    wm: "YOU",
    kicker: "Tonight",
    title: "All of it is still on you.",
    body: "Timesheets. Payroll. Who didn't show up. The invoice that's 45 days old. Two crews that still need a site, a material list, and a design. A client asking for an ETA. A subsidy you never had time to look up.",
    cta: "Watch it come apart",
    mode: "dark",
    tone: "#081E2A",
  },
  {
    id: "crews",
    focus: 0,
    index: "01",
    wm: "CREWS",
    kicker: "Field & multi-crew",
    title: "Every crew leaves with the job.",
    body: "Site, material list, and design go with each crew. The client gets told. You don't write it twice, and you still look it over before it goes.",
    cta: "See a crew pack",
    mode: "dark",
    tone: "#0A242F",
  },
  {
    id: "payroll",
    focus: 1,
    index: "02",
    wm: "PAYROLL",
    kicker: "Payroll, AR & invoices",
    title: "The money desk, before you sign.",
    body: "Hours get checked before payroll. Late invoices get a chase. The due date lands on the calendar. You still catch the mistake before it goes out. You're not an accountant. You don't have to be.",
    cta: "See the money desk",
    mode: "dark",
    tone: "#1A1612",
  },
  {
    id: "clients",
    focus: 2,
    index: "03",
    wm: "CLIENTS",
    kicker: "Clients, ETAs & calendar",
    title: "They stop guessing what time.",
    body: "When a client emails “what time tomorrow,” the answer is ready in your words. Meetings only get booked when you're actually free.",
    cta: "See the client desk",
    mode: "dark",
    tone: "#102033",
  },
  {
    id: "scale",
    focus: 3,
    index: "04",
    wm: "SCALE",
    kicker: "Subsidies & scale",
    title: "Grow the work. Keep the last word.",
    body: "A short list of programs that fit a crew like yours, in plain language. You can take on more without being the person who does every small thing at 9pm. Nothing goes out without your OK.",
    cta: "See how this scales",
    mode: "light",
    tone: "#F6F3EE",
  },
] as const;

const BANDS = [0.04, 0.24, 0.46, 0.68, 0.88];

class WebGLBoundary extends Component<{ onFail: () => void; children: ReactNode }, { bad: boolean }> {
  state = { bad: false };
  static getDerivedStateFromError() {
    return { bad: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.bad ? null : this.props.children;
  }
}

export function ExplodedEngine({ runwayRef }: { runwayRef: (node: HTMLElement | null) => void }) {
  const root = useRef<HTMLElement>(null);
  const model = useRef<EngineModel>({ p: 0, focus: -1, px: 0, py: 0 });
  const [mounted, setMounted] = useState(false);
  const [webgl, setWebgl] = useState(true);
  const [live, setLive] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const articles = [...el.querySelectorAll<HTMLElement>(".eg-copy article")];
    const buttons = [...el.querySelectorAll<HTMLButtonElement>(".eg-index button")];
    return bindRunway(el, (progress) => {
      const focus = progress < 0.14 ? -1 : Math.min(3, Math.floor((progress - 0.14) / 0.215));
      const chapter = CHAPTERS[focus + 1];
      model.current.p = progress;
      model.current.focus = focus;
      el.dataset.focus = chapter.id;
      el.dataset.mode = chapter.mode;
      el.style.setProperty("--tone", chapter.tone);
      el.style.setProperty("--explode", smoothstep(0.08, 0.92, progress).toFixed(4));
      articles.forEach((article) => {
        const on = article.dataset.k === chapter.id;
        article.classList.toggle("is-on", on);
        article.setAttribute("aria-hidden", on ? "false" : "true");
      });
      buttons.forEach((button) => {
        const on = button.dataset.chapter === chapter.id;
        if (on) button.setAttribute("aria-current", "true");
        else button.removeAttribute("aria-current");
      });
    });
  }, []);

  function go(index: number) {
    const el = root.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const max = Math.max(0, el.offsetHeight - window.innerHeight);
    const top = el.getBoundingClientRect().top + window.scrollY + max * BANDS[index];
    window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  }

  return (
    <section
      className="s2-runway s2-engine"
      id="section2"
      data-focus="you"
      data-mode="dark"
      aria-label="The business, pulled apart from one overloaded pile into four desks"
      ref={(node) => {
        root.current = node;
        runwayRef(node);
      }}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        model.current.px = (event.clientX - rect.left) / rect.width - 0.5;
        model.current.py = (event.clientY - rect.top) / rect.height - 0.5;
      }}
    >
      <div className="s2-pin eg-pin">
        <div className="eg-wash" aria-hidden="true" />
        <div className="eg-wm" aria-hidden="true">
          {CHAPTERS.map((chapter) => (
            <span key={chapter.id} data-wm={chapter.id}>
              {chapter.wm}
            </span>
          ))}
        </div>

        <div className="eg-stage">
          <div className={`eg-css3d${live ? " is-hidden" : ""}`} aria-hidden="true">
            <div className="eg-iso">
              {CHAPTERS.slice(1).map((chapter, index) => (
                <div key={chapter.id} className="eg-slab" style={{ ["--i" as string]: index }}>
                  <b>{chapter.index}</b>
                  <span>{chapter.kicker}</span>
                </div>
              ))}
            </div>
          </div>
          {mounted && webgl ? (
            <WebGLBoundary onFail={() => setWebgl(false)}>
              <Suspense fallback={null}>
                <EngineCanvas
                  model={model.current}
                  onReady={() => setLive(true)}
                  onFail={() => setWebgl(false)}
                />
              </Suspense>
            </WebGLBoundary>
          ) : null}
          <p className="eg-you">
            <b>YOU</b>
            <span>Timesheets + payroll + crews + ETAs + subsidies</span>
          </p>
        </div>

        <div className="eg-index" role="tablist" aria-label="Parts of the business">
          {CHAPTERS.map((chapter, index) => (
            <button key={chapter.id} type="button" data-chapter={chapter.id} aria-current={chapter.id === "you" ? "true" : undefined} onClick={() => go(index)}>
              <i>{chapter.index}</i>
              <span>{chapter.kicker}</span>
            </button>
          ))}
        </div>

        <div className="eg-copy">
          {CHAPTERS.map((chapter) => (
            <article key={chapter.id} data-k={chapter.id} className={chapter.id === "you" ? "is-on" : ""} aria-hidden={chapter.id !== "you"}>
              <p className="kick">{chapter.kicker}</p>
              <h2>{chapter.title}</h2>
              <p>{chapter.body}</p>
              <a className="pill" href="/ai-for-small-business">
                {chapter.cta} <span aria-hidden="true">→</span>
              </a>
            </article>
          ))}
        </div>

        <p className="eg-reassure">You don't need to be a tech person. Nothing goes out without your final OK.</p>
      </div>
    </section>
  );
}
