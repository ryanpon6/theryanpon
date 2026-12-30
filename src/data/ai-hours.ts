// AI Hours Back: scoring, buckets and share cards.
// Savings rates are Ryan's numbers from his own business. The title uses
// only jobs with more than 0 hours: average those title points, times 5, rounded.

export const AI_HOURS_PATH = "/ai-hours";
export const AI_HOURS_ORIGIN = "https://theryanpon.com";
export const AI_HOURS_LANDING_CARD = "/img/ai-hours/share.png";

export const TRADES = [
  { id: "landscaping", label: "Landscaping", reviewTrade: "Landscaping" },
  { id: "roofing", label: "Roofing", reviewTrade: "Other" },
  { id: "plumbing", label: "Plumbing", reviewTrade: "Electrical, plumbing or HVAC" },
  { id: "electrical", label: "Electrical", reviewTrade: "Electrical, plumbing or HVAC" },
  { id: "hvac", label: "HVAC", reviewTrade: "Electrical, plumbing or HVAC" },
  { id: "concrete", label: "Concrete", reviewTrade: "Concrete or excavation" },
  { id: "painting", label: "Painting", reviewTrade: "Other" },
  { id: "general-contracting", label: "General contracting", reviewTrade: "General contractor" },
  { id: "other", label: "Other", reviewTrade: "Other" },
] as const;

export type TradeId = (typeof TRADES)[number]["id"];

export const JOBS = [
  { id: "quotes", label: "Quotes", hint: "Writing prices and sending estimates." },
  { id: "follow-ups", label: "Follow-ups", hint: "Chasing people who have not answered yet." },
  { id: "paperwork", label: "Paperwork", hint: "Forms, notes and office files." },
  { id: "scheduling", label: "Scheduling", hint: "Booking crews, visits and job times." },
  { id: "invoicing", label: "Invoicing", hint: "Sending bills and tracking who paid." },
] as const;

export type JobId = (typeof JOBS)[number]["id"];

export const METHODS = [
  { id: "hand", label: "By hand", score: 0, save: 0.5, saveLabel: "50%" },
  { id: "templates", label: "Templates", score: 1, save: 0.3, saveLabel: "30%" },
  { id: "software", label: "Some software", score: 2, save: 0.15, saveLabel: "15%" },
  { id: "automated", label: "Already automated", score: 3, save: 0, saveLabel: "0%" },
] as const;

export type MethodId = (typeof METHODS)[number]["id"];

/** Office titles, lowest to highest. Score is 0 to 15. */
export const TITLES = [
  { min: 0, max: 3, title: "Paper Pusher", slug: "paper-pusher" },
  { min: 4, max: 6, title: "Spreadsheet Hero", slug: "spreadsheet-hero" },
  { min: 7, max: 9, title: "Template Pro", slug: "template-pro" },
  { min: 10, max: 12, title: "Systems Builder", slug: "systems-builder" },
  { min: 13, max: 15, title: "Fully Automated", slug: "fully-automated" },
] as const;

export type TitleSlug = (typeof TITLES)[number]["slug"];

/** Card buckets. 20 means 20 or more hours a week. */
export const HOUR_BUCKETS = [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20] as const;

export type HourBucket = (typeof HOUR_BUCKETS)[number];

export type JobAnswer = {
  hours: number;
  method: MethodId;
};

export type Answers = {
  trade: TradeId;
  jobs: Record<JobId, JobAnswer>;
  hourlyRate: number | null;
};

export type ScoreResult = {
  hoursBack: number;
  hoursLabel: string;
  bucket: HourBucket;
  bucketLabel: string;
  score: number;
  title: string;
  titleSlug: TitleSlug;
  bucketId: string;
  monthly: number | null;
  lines: {
    job: JobId;
    label: string;
    hours: number;
    method: MethodId;
    methodLabel: string;
    saveLabel: string;
    hoursBack: number;
  }[];
};

export const STORAGE_KEY = "ai-hours-back";

export function tradeById(id: string) {
  return TRADES.find((trade) => trade.id === id);
}

export function methodById(id: string) {
  return METHODS.find((method) => method.id === id);
}

export function titleForScore(score: number) {
  const clamped = Math.max(0, Math.min(15, Math.round(score)));
  return TITLES.find((title) => clamped >= title.min && clamped <= title.max) ?? TITLES[0];
}

export function hourBucket(hours: number): HourBucket {
  if (!Number.isFinite(hours) || hours < 0.5) return 0;
  if (hours >= 17.5) return 20;
  let best: HourBucket = 1;
  let bestDist = Infinity;
  for (const bucket of HOUR_BUCKETS) {
    if (bucket === 0) continue;
    const dist = Math.abs(hours - bucket);
    if (dist < bestDist || (dist === bestDist && bucket < best)) {
      best = bucket;
      bestDist = dist;
    }
  }
  return best;
}

export function bucketLabel(bucket: HourBucket) {
  return bucket === 20 ? "20+" : String(bucket);
}

export function bucketId(bucket: HourBucket, titleSlug: TitleSlug) {
  return `${bucket}-${titleSlug}`;
}

export function parseBucketId(id: string) {
  const match = /^(\d+)-([a-z]+(?:-[a-z]+)*)$/.exec(id);
  if (!match) return null;
  const bucket = Number(match[1]) as HourBucket;
  const title = TITLES.find((item) => item.slug === match[2]);
  if (!HOUR_BUCKETS.includes(bucket) || !title) return null;
  return { bucket, title: title.title, titleSlug: title.slug, id: bucketId(bucket, title.slug) };
}

export function allBucketIds() {
  return HOUR_BUCKETS.flatMap((bucket) => TITLES.map((title) => bucketId(bucket, title.slug)));
}

export function cardPath(id: string) {
  return `/img/ai-hours/${id}.png`;
}

export function resultPath(id: string) {
  return `${AI_HOURS_PATH}/r/${id}`;
}

export function resultUrl(id: string) {
  return `${AI_HOURS_ORIGIN}${resultPath(id)}`;
}

export function formatHours(hours: number) {
  const rounded = Math.round(hours * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function hoursWord(hours: number) {
  return hours === 1 ? "hour" : "hours";
}

export function titleArticle(title: string) {
  return /^[aeiou]/i.test(title) ? "an" : "a";
}

export function emptyJobs(): Record<JobId, JobAnswer> {
  return {
    quotes: { hours: 0, method: "hand" },
    "follow-ups": { hours: 0, method: "hand" },
    paperwork: { hours: 0, method: "hand" },
    scheduling: { hours: 0, method: "hand" },
    invoicing: { hours: 0, method: "hand" },
  };
}

/** True when at least one job has hours, so a title can be scored. */
export function hasHoursToScore(jobs: Record<JobId, JobAnswer>) {
  return JOBS.some((job) => clampHours(jobs[job.id]?.hours ?? 0) > 0);
}

export function titleScoreFromJobs(jobs: Record<JobId, JobAnswer>) {
  const scored = JOBS.filter((job) => clampHours(jobs[job.id]?.hours ?? 0) > 0);
  if (scored.length === 0) return 0;
  const points = scored.reduce((sum, job) => sum + (methodById(jobs[job.id].method)?.score ?? 0), 0);
  return Math.round((points / scored.length) * 5);
}

export function scoreAnswers(answers: Answers): ScoreResult {
  const lines = JOBS.map((job) => {
    const answer = answers.jobs[job.id];
    const method = methodById(answer.method) ?? METHODS[0];
    const hours = clampHours(answer.hours);
    const hoursBack = hours * method.save;
    return {
      job: job.id,
      label: job.label,
      hours,
      method: method.id,
      methodLabel: method.label,
      saveLabel: method.saveLabel,
      hoursBack,
    };
  });
  const hoursBack = lines.reduce((sum, line) => sum + line.hoursBack, 0);
  const score = titleScoreFromJobs(answers.jobs);
  const title = titleForScore(score);
  const bucket = hourBucket(hoursBack);
  const rate = answers.hourlyRate;
  const monthly = rate && rate > 0 ? hoursBack * rate * (52 / 12) : null;
  return {
    hoursBack,
    hoursLabel: formatHours(hoursBack),
    bucket,
    bucketLabel: bucketLabel(bucket),
    score,
    title: title.title,
    titleSlug: title.slug,
    bucketId: bucketId(bucket, title.slug),
    monthly,
    lines,
  };
}

export function clampHours(value: number) {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(15, Math.round(value)));
}

export function shareText(result: Pick<ScoreResult, "bucketLabel" | "title">) {
  const hours = result.bucketLabel;
  const unit = hours === "1" ? "hour" : "hours";
  return `AI owes me ${hours} ${unit} a week. I'm ${titleArticle(result.title)} "${result.title}". How many does it owe you?`;
}

export function tweetIntent(text: string, url: string) {
  return `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
}

export function reviewHref(trade: TradeId | "", hoursLabel: string) {
  const params = new URLSearchParams();
  if (trade) params.set("trade", trade);
  if (hoursLabel) params.set("hours", hoursLabel);
  const query = params.toString();
  return `/ai-for-contractors${query ? `?${query}` : ""}#review`;
}

export function landingShare() {
  return {
    title: "AI Hours Back: how many office hours could you get back?",
    description:
      "A free check for contractors. Pick your trade, tap how you do quotes, follow-ups, paperwork, scheduling and invoicing, and see the hours. Based on Ryan's own business.",
    url: `${AI_HOURS_ORIGIN}${AI_HOURS_PATH}`,
    image: AI_HOURS_LANDING_CARD,
  };
}

export function resultShare(id: string) {
  const parsed = parseBucketId(id);
  if (!parsed) return null;
  const hours = bucketLabel(parsed.bucket);
  const unit = hours === "1" ? "hour" : "hours";
  return {
    title: `AI owes me ${hours} ${unit} a week. I'm ${titleArticle(parsed.title)} ${parsed.title}.`,
    description: `AI Hours Back result: ${parsed.title}. Based on Ryan's own business. Check your own hours at theryanpon.com/ai-hours.`,
    url: resultUrl(parsed.id),
    image: cardPath(parsed.id),
  };
}

export function readStoredResult(): { answers: Answers; result: ScoreResult } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { answers?: Answers };
    if (!parsed.answers?.trade || !parsed.answers.jobs) return null;
    return { answers: parsed.answers, result: scoreAnswers(parsed.answers) };
  } catch {
    return null;
  }
}

export function storeAnswers(answers: Answers) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ answers }));
}
