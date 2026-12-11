import { createServerFn } from "@tanstack/react-start";

const TRADES = [
  "Home builder",
  "Developer",
  "Landscaping",
  "Concrete or excavation",
  "Electrical, plumbing or HVAC",
  "General contractor",
  "Other",
] as const;

export type ReviewRequest = {
  name: string;
  company: string;
  website: string;
  email: string;
  phone: string;
  trade: string;
  leak: string;
  companyFax: string;
};

export type ReviewResult =
  | { ok: true }
  | { ok: false; error: "invalid" | "send_failed" };

function clean(value: unknown, max: number) {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}

export const sendReviewRequest = createServerFn({ method: "POST" })
  .validator((input: ReviewRequest) => input)
  .handler(async ({ data }): Promise<ReviewResult> => {
    const companyFax = clean(data.companyFax, 200);
    if (companyFax) return { ok: true };

    const name = clean(data.name, 120);
    const company = clean(data.company, 160);
    const website = clean(data.website, 200);
    const email = clean(data.email, 160);
    const phone = clean(data.phone, 40);
    const trade = clean(data.trade, 80);
    const leak = String(data.leak ?? "").trim().slice(0, 2000);

    if (!name || !company || !trade || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !TRADES.includes(trade as (typeof TRADES)[number])) {
      return { ok: false, error: "invalid" };
    }

    const { env } = await import("./env.server");
    const { reviewFormWebAppUrl } = await import("./review-web-app.server");
    const url = env("REVIEW_FORM_WEB_APP_URL") || reviewFormWebAppUrl;
    if (!url) {
      console.error("REVIEW_FORM_WEB_APP_URL is not set");
      return { ok: false, error: "send_failed" };
    }

    try {
      const body = new URLSearchParams({ name, company, website, email, phone, trade, leak, companyFax });
      let response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
        redirect: "manual",
        signal: AbortSignal.timeout(15000),
      });
      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get("location");
        if (!location) {
          console.error("Review form send failed", response.status);
          return { ok: false, error: "send_failed" };
        }
        response = await fetch(location, { redirect: "follow", signal: AbortSignal.timeout(15000) });
      }
      const text = await response.text();
      let payload: { ok?: unknown } | null = null;
      try {
        payload = JSON.parse(text) as { ok?: unknown };
      } catch {
        payload = null;
      }
      if (response.ok && payload?.ok === true) return { ok: true };
      console.error("Review form send failed", response.status);
      return { ok: false, error: "send_failed" };
    } catch (error) {
      console.error("Review form send failed", error instanceof Error ? error.name : "error");
      return { ok: false, error: "send_failed" };
    }
  });
