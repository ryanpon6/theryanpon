import { createServerFn } from "@tanstack/react-start";

export const BUSINESS_TYPES = [
  "Trades & construction",
  "Office & professional services",
  "Real estate",
  "Health & wellness clinic",
  "Retail shop",
  "Local service business",
  "Other",
] as const;

export const REVIEW_TRADES = [
  "Home builder",
  "Developer",
  "Landscaping",
  "Concrete or excavation",
  "Electrical, plumbing or HVAC",
  "General contractor",
  "Other",
] as const;

const TRADES_TYPE = "Trades & construction";

export type ReviewRequest = {
  name: string;
  company: string;
  website: string;
  email: string;
  phone: string;
  businessType: string;
  trade: string;
  leak: string;
  companyFax: string;
};

export type FitQuestion = {
  name: string;
  contact: string;
  businessType: string;
  timeSink: string;
  companyFax: string;
};

export type ReviewResult = { ok: true } | { ok: false; error: "invalid" | "send_failed" };

function clean(value: unknown, max: number) {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function isBusinessType(value: string) {
  return (BUSINESS_TYPES as readonly string[]).includes(value);
}

function isReviewTrade(value: string) {
  return (REVIEW_TRADES as readonly string[]).includes(value);
}

function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

async function reviewFormUrl(): Promise<string | undefined> {
  const { workerEnv } = await import("./env.server");
  const { reviewFormWebAppUrl } = await import("./review-web-app.server");
  return (await workerEnv("REVIEW_FORM_WEB_APP_URL")) || reviewFormWebAppUrl || undefined;
}

async function deliver(fields: Record<string, string>): Promise<ReviewResult> {
  const url = await reviewFormUrl();
  if (!url) {
    console.error("REVIEW_FORM_WEB_APP_URL is not set");
    return { ok: false, error: "send_failed" };
  }

  try {
    const body = new URLSearchParams(fields);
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
    const businessType = clean(data.businessType, 80);
    const tradePick = clean(data.trade, 80);
    const leak = String(data.leak ?? "").trim().slice(0, 2000);

    const tradeOk = businessType === TRADES_TYPE ? isReviewTrade(tradePick) : tradePick === "";
    if (!name || !company || !isEmail(email) || !isBusinessType(businessType) || !tradeOk) {
      return { ok: false, error: "invalid" };
    }

    const trade = businessType === TRADES_TYPE ? tradePick : businessType;

    return deliver({
      name,
      company,
      website,
      email,
      phone,
      trade,
      businessType,
      leak,
      companyFax,
      form: "fixed-price-review",
    });
  });

export const sendFitQuestion = createServerFn({ method: "POST" })
  .validator((input: FitQuestion) => input)
  .handler(async ({ data }): Promise<ReviewResult> => {
    const companyFax = clean(data.companyFax, 200);
    if (companyFax) return { ok: true };

    const name = clean(data.name, 120);
    const contact = clean(data.contact, 160);
    const businessType = clean(data.businessType, 80);
    const timeSink = String(data.timeSink ?? "").trim().slice(0, 2000);
    const email = isEmail(contact) ? contact : "";
    const phone = email ? "" : contact;
    const phoneOk = phone.replace(/\D/g, "").length >= 7;

    if (!name || !timeSink || !isBusinessType(businessType) || (!email && !phoneOk)) {
      return { ok: false, error: "invalid" };
    }

    return deliver({
      name,
      company: businessType,
      website: "",
      email,
      phone,
      trade: businessType,
      businessType,
      leak: timeSink,
      companyFax,
      form: "fit-question",
    });
  });
