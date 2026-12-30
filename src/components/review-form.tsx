import { useEffect, useState, type FormEvent } from "react";
import { LiquidCheck, LiquidFx, LiquidRing, type FxState } from "@/components/LiquidFx";
import { ReviewThanks } from "@/components/review-thanks";
import { tradeById } from "@/data/ai-hours";
import { BUSINESS_TYPES, REVIEW_TRADES, sendReviewRequest } from "@/lib/review-mail";
import "@/review-form.css";
import "@/styles/liquid-glass.css";

const DEFAULT_LEAD =
  "About 2.5 hours on site, plus a written plan of what to fix first. The review is a paid, fixed price: $795 + GST. Travel across Edmonton and the Henday ring is included. Outside it, travel is $1.00/km + GST. A one-time credit of half the review ($397.50 + GST) applies toward a build within 30 days. It never stacks, and it never applies to support visits.";

export function ReviewForm({
  id = "review",
  sectionClassName = "review-wrap",
  lead = DEFAULT_LEAD,
}: {
  id?: string;
  sectionClassName?: string;
  lead?: string;
}) {
  const [sent, setSent] = useState(false);
  const [pending, setPending] = useState(false);
  const [fx, setFx] = useState<FxState>("idle");
  const [formError, setFormError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [businessType, setBusinessType] = useState("");
  const [trade, setTrade] = useState("");
  const [leak, setLeak] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tradeId = params.get("trade") ?? "";
    const hours = params.get("hours") ?? "";
    const picked = tradeById(tradeId);
    if (!picked && !hours) return;
    setBusinessType("Trades & construction");
    if (picked) setTrade(picked.reviewTrade);
    const tradeBit = picked ? `My trade is ${picked.label}.` : "I run a trade company.";
    const hoursBit = hours ? ` AI Hours Back estimated about ${hours} ${hours === "1" ? "hour" : "hours"} a week I could get back.` : "";
    setLeak(`${tradeBit}${hoursBit}`.trim());
  }, []);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (fx === "sending") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const company = String(data.get("company") ?? "").trim();
    const website = String(data.get("website") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const businessTypeValue = String(data.get("businessType") ?? "").trim();
    const tradeValue = businessTypeValue === "Trades & construction" ? String(data.get("trade") ?? "").trim() : "";
    const leak = String(data.get("leak") ?? "").trim();
    const companyFax = String(data.get("companyFax") ?? "");
    const next: Record<string, string> = {};
    if (!name) next.name = "Add your name.";
    if (!company) next.company = "Add your company.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "That email doesn't look right.";
    if (!businessTypeValue) next.businessType = "Pick a type of business.";
    if (businessTypeValue === "Trades & construction" && !tradeValue) next.trade = "Pick a trade.";
    setErrors(next);
    setFormError("");
    if (Object.keys(next).length) return;
    setPending(true);
    setFx("sending");
    const t0 = performance.now();
    try {
      const result = await sendReviewRequest({
        data: { name, company, website, email, phone, businessType: businessTypeValue, trade: tradeValue, leak, companyFax },
      });
      const left = 1200 - (performance.now() - t0);
      if (left > 0) await new Promise((r) => setTimeout(r, left));
      if (result.ok) {
        setFx("sent");
        setSent(true);
        return;
      }
      setFx("error");
      setFormError("send");
      setTimeout(() => setFx((f) => (f === "error" ? "idle" : f)), 600);
    } catch {
      const left = 1200 - (performance.now() - t0);
      if (left > 0) await new Promise((r) => setTimeout(r, left));
      setFx("error");
      setFormError("send");
      setTimeout(() => setFx((f) => (f === "error" ? "idle" : f)), 600);
    } finally {
      setPending(false);
    }
  }

  const label = sent ? "Sent" : pending ? "Sending" : "Book a company review";
  const websiteHintId = `${id}-website-hint`;

  return (
    <section className={sectionClassName} id={id}>
      <div className="wrap">
        <form className="review" onSubmit={onSubmit} noValidate>
          {sent ? (
            <ReviewThanks />
          ) : (
            <>
          <p className="review-pill">Paid, fixed price: $795 + GST</p>
          <h2>
            Book a company review. <span>$795 + GST.</span>
          </h2>
          <p className="review-lead">{lead}</p>
          <p className="review-mail">
            Or email <a href="mailto:hello@theryanpon.com">hello@theryanpon.com</a>
          </p>
          <label>
            Name
            <input name="name" autoComplete="name" required aria-invalid={errors.name ? true : undefined} />
            {errors.name ? <small>{errors.name}</small> : null}
          </label>
          <label>
            Company
            <input name="company" autoComplete="organization" required aria-invalid={errors.company ? true : undefined} />
            {errors.company ? <small>{errors.company}</small> : null}
          </label>
          <label>
            Company website
            <input name="website" inputMode="url" autoComplete="url" aria-describedby={websiteHintId} />
            <span className="review-hint" id={websiteHintId}>
              Optional, leave blank if you don't have one yet
            </span>
          </label>
          <label>
            Email
            <input name="email" type="email" autoComplete="email" required aria-invalid={errors.email ? true : undefined} />
            {errors.email ? <small>{errors.email}</small> : null}
          </label>
          <label>
            Phone
            <input name="phone" type="tel" autoComplete="tel" />
          </label>
          <label>
            Type of business
            <select
              name="businessType"
              value={businessType}
              required
              aria-invalid={errors.businessType ? true : undefined}
              onChange={(event) => setBusinessType(event.target.value)}
            >
              <option value="">Choose one</option>
              {BUSINESS_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            {errors.businessType ? <small>{errors.businessType}</small> : null}
          </label>
          {businessType === "Trades & construction" ? (
            <label>
              Trade
              <select
                name="trade"
                value={trade}
                required
                aria-invalid={errors.trade ? true : undefined}
                onChange={(event) => setTrade(event.target.value)}
              >
                <option value="">Choose a trade</option>
                {REVIEW_TRADES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              {errors.trade ? <small>{errors.trade}</small> : null}
            </label>
          ) : null}
          <label>
            What wastes the most time right now?
            <textarea
              name="leak"
              rows={4}
              value={leak}
              onChange={(event) => setLeak(event.target.value)}
              placeholder="Quotes take forever, leads go cold, crew hours are a mess..."
            />
          </label>
          <label className="review-hp" aria-hidden="true">
            Company fax
            <input name="companyFax" tabIndex={-1} autoComplete="off" />
          </label>
          {formError ? (
            <p className="review-error" role="alert">
              That didn't send. Please try again, or email me at <a href="mailto:hello@theryanpon.com">hello@theryanpon.com</a>.
            </p>
          ) : null}
          <button className="review-send lg-btn" type="submit" disabled={pending || sent} data-state={fx} aria-busy={fx === "sending"}>
            <LiquidFx />
            <span className="lg-label" key={label}>
              {label}
            </span>
            <span className="lg-orb" aria-hidden="true">
              <span className="lg-arr">→</span>
              <LiquidRing />
              <LiquidCheck />
            </span>
          </button>
            </>
          )}
          <span className="lg-sr" role="status" aria-live="polite">
            {fx === "sent" ? "Sent" : ""}
          </span>
          <p className="review-note">
            I'll only use this to reply about your review. <a href="/privacy">See the privacy page.</a>
          </p>
        </form>
      </div>
    </section>
  );
}
