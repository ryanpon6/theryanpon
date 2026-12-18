import { useEffect, useRef, useState } from "react";
import {
  CHAPTERS,
  FINAL_SAY,
  HOUR_PILLS,
  SEASONAL_WEEKS,
  YEAR_ROUND_WEEKS,
  emptyHours,
  hourUnit,
  weekHours,
  yearHours,
  type ChapterId,
  type HourMap,
  type HourPick,
} from "./chapters";
import { Odometer } from "./odometer";
import { PhotoScenes } from "./photo-scenes";
import { bindRunway, chapterAt, driftFor, progressForChapter, runwayIsMobile, smoothstep } from "./runway";

function clearRevealPaint(el: HTMLElement) {
  el.querySelectorAll<HTMLElement>(".s2-band, .s2-story, .s2-hours").forEach((node) => {
    node.style.transform = "";
    node.style.opacity = "";
  });
}

/** Write the band split directly so a phone repaints during the touch, not after it. */
function paintMobileReveal(el: HTMLElement, split: number, copy: number, painted: { current: boolean }) {
  if (!runwayIsMobile()) {
    if (painted.current) {
      clearRevealPaint(el);
      painted.current = false;
    }
    return;
  }
  painted.current = true;
  const top = el.querySelector<HTMLElement>(".s2-band.top");
  const bot = el.querySelector<HTMLElement>(".s2-band.bot");
  const story = el.querySelector<HTMLElement>(".s2-story");
  const hours = el.querySelector<HTMLElement>(".s2-hours");
  if (top) top.style.transform = `translate3d(${(-split * 110).toFixed(3)}%, 0, 0)`;
  if (bot) bot.style.transform = `translate3d(${(split * 110).toFixed(3)}%, 0, 0)`;
  if (story) {
    story.style.opacity = copy.toFixed(4);
    story.style.transform = `translateY(${((1 - copy) * 12).toFixed(2)}px)`;
  }
  if (hours) hours.style.opacity = copy.toFixed(4);
}

function SeasonToggle({ weeks, onWeeks }: { weeks: number; onWeeks: (weeks: number) => void }) {
  return (
    <div className="s2-season" role="group" aria-label="Work weeks in the year">
      <button
        type="button"
        aria-pressed={weeks === SEASONAL_WEEKS}
        className={weeks === SEASONAL_WEEKS ? "is-on" : ""}
        onClick={() => onWeeks(SEASONAL_WEEKS)}
      >
        Seasonal
      </button>
      <button
        type="button"
        aria-pressed={weeks === YEAR_ROUND_WEEKS}
        className={weeks === YEAR_ROUND_WEEKS ? "is-on" : ""}
        onClick={() => onWeeks(YEAR_ROUND_WEEKS)}
      >
        Year-round
      </button>
    </div>
  );
}

/** Live homepage Section 2. Photorealistic scenes, no preview chrome. */
export function Section2() {
  const root = useRef<HTMLElement>(null);
  const [focus, setFocus] = useState(0);
  const [reduced, setReduced] = useState(false);
  const [hours, setHours] = useState<HourMap>(emptyHours);
  const [weeks, setWeeks] = useState(YEAR_ROUND_WEEKS);
  const week = weekHours(hours);
  const year = yearHours(week, weeks);
  const chapter = CHAPTERS[focus];

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const painted = { current: false };
    if (reduced) {
      clearRevealPaint(el);
      el.style.setProperty("--split", "1");
      el.style.setProperty("--open", "1");
      el.style.setProperty("--copy", "1");
      el.style.setProperty("--drift", "0");
      el.classList.add("is-open");
      return;
    }
    return bindRunway(el, (progress) => {
      const split = smoothstep(0.02, 0.2, progress);
      const copy = smoothstep(0.14, 0.26, progress);
      const next = chapterAt(progress);
      el.style.setProperty("--split", split.toFixed(4));
      el.style.setProperty("--open", split.toFixed(4));
      el.style.setProperty("--copy", copy.toFixed(4));
      el.style.setProperty("--drift", driftFor(progress).toFixed(4));
      paintMobileReveal(el, split, copy, painted);
      el.classList.toggle("is-open", copy > 0.92);
      setFocus((current) => (current === next ? current : next));
    });
  }, [reduced]);

  function onHour(id: ChapterId, value: HourPick) {
    setHours((current) => ({ ...current, [id]: value }));
  }

  function go(index: number) {
    if (reduced) {
      setFocus(index);
      return;
    }
    const el = root.current;
    if (!el) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const max = Math.max(0, el.offsetHeight - window.innerHeight);
    const top = el.getBoundingClientRect().top + window.scrollY + max * progressForChapter(index);
    window.scrollTo({ top, behavior: media.matches ? "auto" : "smooth" });
  }

  return (
    <section
      className="s2-runway"
      id="section2"
      data-mock="scenes"
      data-chapter={chapter.id}
      aria-label="Still working after the crew is done for the day"
      ref={root}
    >
      <div className="s2-pin">
        <div className="s2-mood" aria-hidden="true" />
        <h2 className="vh">Still Working After. Crew Done for the Day. No Free Time.</h2>
        <p className="s2-reduced-title" aria-hidden="true">
          <span>Still Working After</span>
          Crew Done for the Day
          <span>No Free Time</span>
        </p>
        <div className="s2-bands" aria-hidden="true">
          <div className="s2-band top">
            <div className="s2-band-stack">
              <p className="s2-eyebrow">Still Working After</p>
              <p className="s2-lock s2-lock-top">Crew Done</p>
              <p className="s2-lock s2-lock-top">for the Day</p>
            </div>
          </div>
          <div className="s2-band bot">
            <p className="s2-lock s2-lock-free">No Free Time</p>
          </div>
        </div>

        <div className="s2-stage">
          <div className="s2-visual">
            <PhotoScenes
              focus={focus}
              readout={
                <p className="s2-photo-hours" aria-hidden="true">
                  <strong>
                    <Odometer value={week} places={2} />
                  </strong>
                  <span>{hourUnit(week)}/wk</span>
                  <span className="s2-photo-dot">·</span>
                  <strong>
                    <Odometer value={year} places={3} />
                  </strong>
                  <span>{hourUnit(year)}/yr</span>
                </p>
              }
            />
          </div>

          <div className="s2-story">
            <div className="s2-index" role="tablist" aria-label="Four parts of the week">
              {CHAPTERS.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={index === focus}
                  onClick={() => go(index)}
                >
                  <i>{item.index}</i>
                  <span>{item.short}</span>
                </button>
              ))}
            </div>

            <article className="s2-article" key={chapter.id}>
              <p className="kick">{chapter.kicker}</p>
              <h3>{chapter.title}</h3>
              <p>{chapter.body}</p>
              <fieldset className="s2-picks">
                <legend>Hours this eats each week</legend>
                <div className="s2-pills">
                  {HOUR_PILLS.map((pill) => {
                    const on = hours[chapter.id] === pill.value;
                    return (
                      <button
                        key={pill.label}
                        type="button"
                        aria-pressed={on}
                        className={on ? "is-on" : ""}
                        onClick={() => onHour(chapter.id, pill.value)}
                      >
                        {pill.label}
                      </button>
                    );
                  })}
                </div>
                {hours[chapter.id] === 4 ? (
                  <p className="s2-pick-note">4h+ counts as 4 in your estimate.</p>
                ) : null}
              </fieldset>
              <div className="s2-season-mobile">
                <SeasonToggle weeks={weeks} onWeeks={setWeeks} />
                <p className="s2-readout-note">Your estimate · {weeks} work weeks</p>
              </div>
            </article>
          </div>

          <div className="s2-hours">
            <div className="s2-readout">
              <p className="s2-readout-kicker">Your weekly hours back</p>
              <div className="s2-readout-nums">
                <p>
                  <strong>
                    <Odometer value={week} places={2} />
                  </strong>
                  <span className="s2-unit">{hourUnit(week)} / week</span>
                </p>
                <p>
                  <strong>
                    <Odometer value={year} places={3} />
                  </strong>
                  <span className="s2-unit">{hourUnit(year)} / year</span>
                </p>
              </div>
              <div className="s2-readout-meta">
                <SeasonToggle weeks={weeks} onWeeks={setWeeks} />
                <p className="s2-readout-note">Your estimate · {weeks} work weeks</p>
              </div>
            </div>
            <div className="s2-cta">
              <a className="pill" href="#contact">
                Book a review
              </a>
              <a className="s2-cta-quiet" href="/ai-for-small-business">
                AI for small business
              </a>
            </div>
            <p className="s2-say">{FINAL_SAY}</p>
          </div>
          <p className="vh" aria-live="polite">
            {week} {week === 1 ? "hour" : "hours"} per week. {year} {year === 1 ? "hour" : "hours"}{" "}
            per year. Your estimate, over {weeks} work weeks.
          </p>
        </div>
      </div>
    </section>
  );
}
