import { useEffect, useState, type PointerEvent as ReactPointerEvent } from "react";

const scenes = [
  {
    id: "Jobsite",
    messy:
      "um yeah the grade's done on lot 14 but we still need the downspout tied in before sod tomorrow",
    clean: "Grade is done on lot 14. Tie in the downspout before sod tomorrow.",
  },
  {
    id: "Showing",
    messy:
      "um so the Jacksons loved the kitchen but the basement's kinda dark and they wanna come back saturday maybe two",
    clean:
      "The Jacksons loved the kitchen. The basement felt dark — they'd like a second showing Saturday around 2.",
  },
  {
    id: "Truck",
    messy:
      "hey can you order twelve more bundles of the charcoal paver the crew is short on the brookfield one",
    clean:
      "Please order twelve more bundles of the charcoal paver. The crew is short on the Brookfield job.",
  },
] as const;

function useReduceMotion() {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduce(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);
  return reduce;
}

export function BlabaraStage() {
  const reduce = useReduceMotion();
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<"say" | "clean">(reduce ? "clean" : "say");
  const [count, setCount] = useState(0);
  const [bubble, setBubble] = useState({ x: 78, y: 78 });
  const scene = scenes[index] ?? scenes[0];
  const source = phase === "clean" ? scene.clean : scene.messy;
  const typed = reduce ? source : source.slice(0, count);

  useEffect(() => {
    if (reduce) {
      setPhase("clean");
      setCount(source.length);
      return;
    }
    setPhase("say");
    const toClean = window.setTimeout(() => setPhase("clean"), 2400);
    const next = window.setTimeout(() => {
      setIndex((current) => (current + 1) % scenes.length);
    }, 5600);
    return () => {
      window.clearTimeout(toClean);
      window.clearTimeout(next);
    };
  }, [index, reduce]);

  useEffect(() => {
    if (reduce) return;
    setCount(0);
    const id = window.setInterval(() => {
      setCount((value) => (value >= source.length ? value : value + (phase === "clean" ? 4 : 2)));
    }, 24);
    return () => window.clearInterval(id);
  }, [source, phase, reduce]);

  function dragBubble(event: ReactPointerEvent<HTMLButtonElement>) {
    const frame = event.currentTarget.parentElement;
    if (!frame) return;
    const pointer = event.pointerId;
    event.currentTarget.setPointerCapture(pointer);
    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== pointer) return;
      const rect = frame.getBoundingClientRect();
      const x = ((ev.clientX - rect.left) / rect.width) * 100;
      const y = ((ev.clientY - rect.top) / rect.height) * 100;
      setBubble({
        x: Math.min(88, Math.max(12, x)),
        y: Math.min(88, Math.max(22, y)),
      });
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }

  return (
    <div className="grid items-center gap-10 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <div className="relative mx-auto aspect-[9/16] w-full max-w-xs overflow-hidden rounded-card border border-line bg-ink-soft">
          <div className="flex items-center justify-between px-5 pt-5 text-xs tracking-[0.18em] text-mist">
            <span>NOTES</span>
            <span>{scene.id}</span>
          </div>
          <div className="px-5 pt-8">
            <p className="text-xs tracking-[0.2em] text-mist">YOU SAID</p>
            <p
              className={`mt-3 min-h-28 text-sm leading-relaxed transition-opacity duration-300 ${
                phase === "clean" ? "text-mist/70" : "text-bone"
              }`}
            >
              {phase === "clean" ? scene.messy : typed}
            </p>
            <p className="mt-6 text-xs tracking-[0.2em]" style={{ color: "#7C3AED" }}>
              BLABARA
            </p>
            <p className="mt-3 min-h-24 font-serif text-xl leading-snug">
              {phase === "clean" ? typed : ""}
              {phase === "clean" && count < source.length ? (
                <span
                  className="ml-0.5 inline-block h-5 w-px align-middle"
                  style={{ background: "#7C3AED" }}
                />
              ) : null}
            </p>
          </div>
          <div className="absolute inset-x-4 bottom-4 rounded-2xl border border-line bg-panel/90 px-3 py-3 text-xs text-mist">
            Keep your keyboard. Add a voice.
          </div>
          <button
            type="button"
            aria-label="Drag the Blabara mic"
            onPointerDown={dragBubble}
            className="absolute z-10 h-14 w-14 -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${bubble.x}%`, top: `${bubble.y}%` }}
          >
            {phase === "say" && !reduce ? (
              <span
                className="mic-pulse pointer-events-none absolute inset-0 rounded-2xl"
                style={{ background: "linear-gradient(135deg,#7C3AED,#06B6D4)" }}
              />
            ) : null}
            <img src="/media/blabara-icon.png" alt="" className="relative h-14 w-14 rounded-2xl" />
          </button>
        </div>
        <div className="mx-auto mt-4 flex max-w-xs gap-2">
          {scenes.map((item, sceneIndex) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setIndex(sceneIndex)}
              className={`h-11 flex-1 rounded-full border text-sm transition-colors duration-200 ${
                sceneIndex === index ? "text-white" : "border-line text-mist hover:text-bone"
              }`}
              style={
                sceneIndex === index
                  ? { background: "linear-gradient(135deg,#7C3AED,#6366F1 55%,#06B6D4)", borderColor: "transparent" }
                  : undefined
              }
            >
              {item.id}
            </button>
          ))}
        </div>
        <p className="mx-auto mt-3 max-w-xs text-xs text-mist">
          Drag the bubble. It floats over the keyboard you already use.
        </p>
      </div>
      <div className="space-y-5 lg:col-span-7">
        <div className="overflow-hidden rounded-card border border-line bg-bone text-ink">
          <div className="flex items-center gap-2 border-b border-ink/10 px-3 py-2">
            <span className="h-2 w-2 rounded-full bg-ink/20" />
            <span className="h-2 w-2 rounded-full bg-ink/20" />
            <span className="h-2 w-2 rounded-full bg-ink/20" />
            <span className="ml-2 truncate text-xs text-ink/50">blabara.com</span>
          </div>
          <img
            src="/media/blabara-site.jpg"
            alt="The Blabara website: Stop typing. Just talk."
            className="aspect-[16/10] w-full object-cover object-top"
          />
        </div>
          <img
            src="/media/blabara-hours.jpg"
            alt="One week in Blabara: 12.7 hours of typing saved, 41,569 words."
            className="w-full rounded-card border border-line"
          />
          <div className="space-y-4 text-sm leading-relaxed text-mist">
            <p>
              My brother was ready to pay more than $100 a month for a dictation app. I told him to give me a day. I thought I could make one that was free.
            </p>
            <p>
              We built the first version in 24 hours. He already knew the other talk-to-text apps, so he knew what was missing. Then a month of testing. The finished app is in Google Play review, less than two months from that first day.
            </p>
            <p>
              I put the hours on the site because I was surprised. I didn’t know I was spending that much time typing. One week was 12.7 hours. 41,569 words.
            </p>
            <p>Other people can use it too. If it never makes a dollar, that’s fine. I’ll still use it.</p>
          </div>
        <a
          href="https://blabara.com/"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 text-sm tracking-[0.14em] text-bone transition-colors duration-200 hover:text-ember"
        >
          blabara.com
          <span aria-hidden>↗</span>
        </a>
      </div>
    </div>
  );
}
