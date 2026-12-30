import { useMemo, useState } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { trackEvent } from "@/lib/analytics";
import {
  JOBS,
  METHODS,
  TITLES,
  TRADES,
  emptyJobs,
  hasHoursToScore,
  resultPath,
  scoreAnswers,
  storeAnswers,
  type JobId,
  type MethodId,
  type TradeId,
} from "@/data/ai-hours";
import "@/fix.css";
import "@/ai-hours.css";

export function AiHoursPage() {
  const [trade, setTrade] = useState<TradeId | "">("");
  const [jobs, setJobs] = useState(emptyJobs);
  const [rate, setRate] = useState("");
  const [started, setStarted] = useState(false);
  const hoursReady = hasHoursToScore(jobs);
  const ready = Boolean(trade) && hoursReady;

  const preview = useMemo(() => {
    if (!trade) return null;
    const hourlyRate = Number(rate);
    return scoreAnswers({
      trade,
      jobs,
      hourlyRate: Number.isFinite(hourlyRate) && hourlyRate > 0 ? hourlyRate : null,
    });
  }, [trade, jobs, rate]);

  function markStart() {
    if (started) return;
    setStarted(true);
    trackEvent("ai_hours_start");
  }

  function setHours(id: JobId, hours: number) {
    markStart();
    setJobs((current) => ({ ...current, [id]: { ...current[id], hours } }));
  }

  function setMethod(id: JobId, method: MethodId) {
    markStart();
    setJobs((current) => ({ ...current, [id]: { ...current[id], method } }));
  }

  function onFinish() {
    if (!trade || !preview || !hasHoursToScore(jobs)) return;
    const hourlyRate = Number(rate);
    const answers = {
      trade,
      jobs,
      hourlyRate: Number.isFinite(hourlyRate) && hourlyRate > 0 ? hourlyRate : null,
    };
    storeAnswers(answers);
    trackEvent("ai_hours_finish", {
      hours_bucket: preview.bucket,
      title: preview.title,
      trade,
    });
    window.location.href = resultPath(preview.bucketId);
  }

  return (
    <div className="fix ah">
      <SiteNav
        scrolled
        links={[
          { href: "/ai-for-contractors", label: "For contractors" },
          { href: "/blog", label: "Blog" },
          { href: "/about", label: "About" },
        ]}
        cta={{ href: "/ai-for-contractors#review", label: "Book a company review", className: "book" }}
        hireHref="/ai-for-contractors#review"
      />
      <main>
        <section className="ah-hero">
          <div className="wrap">
            <p className="kick">Free for contractors</p>
            <h1>
              How many hours a week could AI <span>give you back?</span>
            </h1>
            <p className="ah-lead">
              Pick your trade. Then tell me how long 5 office jobs take, and how you do them now. No sign-up. Nothing to download.
            </p>
            <p className="ah-honest">Based on Ryan's own business.</p>
          </div>
        </section>

        <section className="ah-main">
          <div className="wrap">
            <div className="ah-panel">
              <p className="ah-step">1. Your trade</p>
              <div className="ah-trades" role="group" aria-label="Pick your trade">
                {TRADES.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={trade === item.id ? "is-on" : ""}
                    aria-pressed={trade === item.id}
                    onClick={() => {
                      markStart();
                      setTrade(item.id);
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="ah-jobs">
                {JOBS.map((job, index) => (
                  <div className="ah-job" key={job.id}>
                    <p className="ah-step">{index + 2}. {job.label}</p>
                    <h2>{job.label}</h2>
                    <p>{job.hint}</p>
                    <div className="ah-hours">
                      <label>
                        Hours a week
                        <input
                          type="range"
                          min={0}
                          max={15}
                          step={1}
                          value={jobs[job.id].hours}
                          onChange={(event) => setHours(job.id, Number(event.target.value))}
                        />
                      </label>
                      <output>
                        {jobs[job.id].hours} {jobs[job.id].hours === 1 ? "hour" : "hours"}
                      </output>
                    </div>
                    <div className="ah-methods" role="group" aria-label={`How you do ${job.label.toLowerCase()} now`}>
                      {METHODS.map((method) => (
                        <button
                          key={method.id}
                          type="button"
                          className={jobs[job.id].method === method.id ? "is-on" : ""}
                          aria-pressed={jobs[job.id].method === method.id}
                          onClick={() => setMethod(job.id, method.id)}
                        >
                          {method.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <label className="ah-rate">
                Your hourly rate, if you want dollars (optional)
                <input
                  inputMode="decimal"
                  value={rate}
                  onChange={(event) => {
                    markStart();
                    setRate(event.target.value.replace(/[^\d.]/g, ""));
                  }}
                  placeholder="Example: 45"
                />
              </label>

              <div className="ah-actions">
                <button className="pill" type="button" disabled={!ready} onClick={onFinish}>
                  See my hours <span aria-hidden="true">→</span>
                </button>
              </div>
              {!trade ? <p className="ah-note">Pick a trade to see your hours.</p> : null}
              {trade && !hoursReady ? <p className="ah-note">Add hours to at least one job.</p> : null}

              <details className="ah-score">
                <summary>How we score this</summary>
                <p className="ah-note">
                  Hours back = each job's hours a week, times a savings percent for how you do it now. The title only uses jobs with more than 0 hours.
                </p>
                <table>
                  <thead>
                    <tr>
                      <th>How you do it now</th>
                      <th>Hours we count as savable</th>
                      <th>Title points</th>
                    </tr>
                  </thead>
                  <tbody>
                    {METHODS.map((method) => (
                      <tr key={method.id}>
                        <td>{method.label}</td>
                        <td>{method.saveLabel}</td>
                        <td>{method.score}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="ah-note">
                  Take the average of those jobs' title points, times 5, and round. That score, from 0 to 15, picks the office title:
                  {" "}
                  {TITLES.map((title) => `${title.title} (${title.min} to ${title.max})`).join(", ")}.
                </p>
                <p className="ah-note">
                  Jobs left at 0 hours do not count toward the title. If every job is at 0 hours, add hours to at least one job.
                </p>
                <p className="ah-note">
                  If you type your own hourly rate, dollars a month = hours back × that rate × 52 weeks ÷ 12. That is your number, not a made-up wage.
                </p>
                <p className="ah-note">Based on Ryan's own business.</p>
              </details>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
