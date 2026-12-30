import { useEffect, useState } from "react";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { trackEvent } from "@/lib/analytics";
import {
  bucketLabel,
  cardPath,
  formatHours,
  hoursWord,
  parseBucketId,
  readStoredResult,
  resultUrl,
  reviewHref,
  shareText,
  tradeById,
  tweetIntent,
  type ScoreResult,
} from "@/data/ai-hours";
import "@/fix.css";
import "@/ai-hours.css";
import "@/styles/liquid-glass.css";

export function AiHoursResult({ bucketId }: { bucketId: string }) {
  const parsed = parseBucketId(bucketId);
  const [copied, setCopied] = useState(false);
  const [stored, setStored] = useState<ReturnType<typeof readStoredResult>>(null);
  useEffect(() => {
    setStored(readStoredResult());
  }, []);
  const mine = stored && parsed && stored.result.bucketId === parsed.id ? stored : null;
  const hoursLabel = mine ? mine.result.hoursLabel : parsed ? bucketLabel(parsed.bucket) : "";
  const title = parsed?.title ?? "";
  const trade = mine ? tradeById(mine.answers.trade) : undefined;
  const share = parsed ? shareText({ bucketLabel: bucketLabel(parsed.bucket), title }) : "";
  const url = parsed ? resultUrl(parsed.id) : "https://theryanpon.com/ai-hours";
  const card = parsed ? cardPath(parsed.id) : "/img/ai-hours/share.png";

  useEffect(() => {
    if (!parsed) return;
    trackEvent("ai_hours_result_view", { bucket: parsed.id });
  }, [parsed?.id]);

  if (!parsed) return null;
  const bucketKey = parsed.id;

  async function copyLink() {
    trackEvent("ai_hours_share", { method: "copy", bucket: bucketKey });
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  function saveCard() {
    trackEvent("ai_hours_share", { method: "save", bucket: bucketKey });
    const link = document.createElement("a");
    link.href = card;
    link.download = `ai-hours-${bucketKey}.png`;
    link.click();
  }

  return (
    <div className="fix ah">
      <SiteNav
        scrolled
        links={[
          { href: "/ai-hours", label: "AI Hours Back" },
          { href: "/ai-for-contractors", label: "For contractors" },
          { href: "/about", label: "About" },
        ]}
        cta={{ href: "/ai-for-contractors#review", label: "Book a company review", className: "book" }}
        hireHref="/ai-for-contractors#review"
      />
      <main>
        <section className="ah-hero">
          <div className="wrap">
            <p className="ah-result-kicker">AI Hours Back</p>
            <h1>
              AI owes me {parsed.bucket === 20 && !mine ? "20+" : hoursLabel}{" "}
              {hoursWord(mine ? mine.result.hoursBack : parsed.bucket === 1 ? 1 : 2)} a week
            </h1>
            <p className="ah-title">{title}</p>
            {trade ? <p className="ah-trade">{trade.label}</p> : <p className="ah-trade">A shared result card. Your own numbers can be different.</p>}
            <p className="ah-honest">Based on Ryan's own business.</p>

            <figure className="ah-card">
              <img src={card} alt={`Share card: AI owes me ${parsed.bucket === 20 ? "20+" : bucketLabel(parsed.bucket)} ${parsed.bucket === 1 ? "hour" : "hours"} a week. ${title}.`} width={1200} height={630} />
            </figure>

            <div className="ah-share">
              <a
                className="pill"
                href={tweetIntent(share, url)}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackEvent("ai_hours_share", { method: "x", bucket: parsed.id })}
              >
                Post to X
              </a>
              <button className="ghost" type="button" onClick={copyLink}>
                {copied ? "Link copied" : "Copy link"}
              </button>
              <button className="ghost" type="button" onClick={saveCard}>
                Save card
              </button>
            </div>

            {mine ? <ExactResult result={mine.result} /> : (
              <p className="ah-note">
                This link shows a rounded card so it can be shared. Take the check yourself to see your own hours.
              </p>
            )}

            <details className="ah-score" open={Boolean(mine)}>
              <summary>How we score this</summary>
              {mine ? (
                <>
                  <p className="ah-note">Hours back = each job's hours a week, times the savings percent for how you do it now. The title only uses jobs with more than 0 hours: average those title points, times 5, and round.</p>
                  <ul className="ah-lines">
                    {mine.result.lines.map((line) => (
                      <li key={line.job}>
                        {line.label}: {line.hours} {hoursWord(line.hours)} × {line.saveLabel} ({line.methodLabel}) = {formatHours(line.hoursBack)} {hoursWord(line.hoursBack)}
                      </li>
                    ))}
                  </ul>
                  <p className="ah-note">
                    Total: {mine.result.hoursLabel} {hoursWord(mine.result.hoursBack)} a week. Title score: {mine.result.score} of 15, which is {mine.result.title}.
                  </p>
                </>
              ) : (
                <p className="ah-note">
                  By hand counts 50% of the hours. Templates count 30%. Some software counts 15%. Already automated counts 0%. The title only uses jobs with more than 0 hours: average those title points, times 5, and round. That score, from 0 to 15, runs from Paper Pusher up to Fully Automated. Jobs left at 0 hours do not count toward the title.
                </p>
              )}
              <p className="ah-note">Based on Ryan's own business.</p>
            </details>

            <div className="ah-cta">
              <h2>Want a plain look at your office?</h2>
              <p>The company review is a paid visit. I look at how the work actually runs, then write down what to fix first.</p>
              <a
                className="pill lg-btn"
                href={reviewHref(mine?.answers.trade ?? "", hoursLabel)}
                onClick={() => trackEvent("ai_hours_cta", { bucket: parsed.id })}
              >
                Book a company review <span aria-hidden="true">→</span>
              </a>
            </div>

            <a className="ah-back" href="/ai-hours">
              Check my own hours
            </a>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

function ExactResult({ result }: { result: ScoreResult }) {
  return (
    <>
      {result.monthly ? (
        <p className="ah-money">
          About ${Math.round(result.monthly).toLocaleString("en-CA")} a month, using the hourly rate you typed. Hours a week × your rate × 52 ÷ 12.
        </p>
      ) : null}
    </>
  );
}
