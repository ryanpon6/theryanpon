import { createServerFn } from "@tanstack/react-start";
import {
  BUSINESS_TYPES,
  REVIEW_TRADES,
  fitQuestionDelivery,
  reviewRequestDelivery,
  type FitQuestion,
  type ReviewFields,
  type ReviewRequest,
} from "./review-payload";

export { BUSINESS_TYPES, REVIEW_TRADES };
export type { FitQuestion, ReviewRequest };

export type ReviewResult = { ok: true } | { ok: false; error: "invalid" | "send_failed" };

async function reviewFormUrl(): Promise<string | undefined> {
  const { workerEnv } = await import("./env.server");
  const { reviewFormWebAppUrl } = await import("./review-web-app.server");
  return (await workerEnv("REVIEW_FORM_WEB_APP_URL")) || reviewFormWebAppUrl || undefined;
}

async function deliver(fields: ReviewFields): Promise<ReviewResult> {
  const url = await reviewFormUrl();
  if (!url) {
    console.error("REVIEW_FORM_WEB_APP_URL is not set");
    return { ok: false, error: "send_failed" };
  }

  try {
    const body = new URLSearchParams(Object.entries(fields));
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
    const built = reviewRequestDelivery(data);
    if (built.status === "honeypot") return { ok: true };
    if (built.status === "invalid") return { ok: false, error: "invalid" };
    return deliver(built.fields);
  });

export const sendFitQuestion = createServerFn({ method: "POST" })
  .validator((input: FitQuestion) => input)
  .handler(async ({ data }): Promise<ReviewResult> => {
    const built = fitQuestionDelivery(data);
    if (built.status === "honeypot") return { ok: true };
    if (built.status === "invalid") return { ok: false, error: "invalid" };
    return deliver(built.fields);
  });
