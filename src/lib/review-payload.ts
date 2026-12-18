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

export const REVIEW_FIELD_KEYS = [
  "name",
  "company",
  "website",
  "email",
  "phone",
  "trade",
  "businessType",
  "leak",
  "companyFax",
  "form",
] as const;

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
  /** Omitted by clients from before the company field. Still a valid submission. */
  company?: string;
  /** Omitted by older clients. Blank is fine: the website is optional. */
  website?: string;
  /** Omitted by older clients. The contact line can still be the phone. */
  phone?: string;
};

export type ReviewFields = Record<(typeof REVIEW_FIELD_KEYS)[number], string>;

export type ReviewDelivery =
  { status: "honeypot" } | { status: "invalid" } | { status: "ready"; fields: ReviewFields };

export function clean(value: unknown, max: number) {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

export function isBusinessType(value: string) {
  return (BUSINESS_TYPES as readonly string[]).includes(value);
}

export function isReviewTrade(value: string) {
  return (REVIEW_TRADES as readonly string[]).includes(value);
}

export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function fields(values: ReviewFields): ReviewFields {
  return values;
}

export function reviewRequestDelivery(data: ReviewRequest): ReviewDelivery {
  const companyFax = clean(data.companyFax, 200);
  if (companyFax) return { status: "honeypot" };

  const name = clean(data.name, 120);
  const company = clean(data.company, 160);
  const website = clean(data.website, 200);
  const email = clean(data.email, 160);
  const phone = clean(data.phone, 40);
  const businessType = clean(data.businessType, 80);
  const tradePick = clean(data.trade, 80);
  const leak = String(data.leak ?? "")
    .trim()
    .slice(0, 2000);

  const tradeOk = businessType === TRADES_TYPE ? isReviewTrade(tradePick) : tradePick === "";
  if (!name || !company || !isEmail(email) || !isBusinessType(businessType) || !tradeOk) {
    return { status: "invalid" };
  }

  const trade = businessType === TRADES_TYPE ? tradePick : businessType;

  return {
    status: "ready",
    fields: fields({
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
    }),
  };
}

export function fitQuestionDelivery(data: FitQuestion): ReviewDelivery {
  const companyFax = clean(data.companyFax, 200);
  if (companyFax) return { status: "honeypot" };

  const name = clean(data.name, 120);
  const contact = clean(data.contact, 160);
  const businessType = clean(data.businessType, 80);
  const timeSink = String(data.timeSink ?? "")
    .trim()
    .slice(0, 2000);
  const email = isEmail(contact) ? contact : "";
  const phoneFromContact = email ? "" : contact;
  const phoneField = clean(data.phone, 40);
  const phone = phoneField || phoneFromContact;
  const phoneOk = phoneFromContact.replace(/\D/g, "").length >= 7;
  const companyName = clean(data.company, 160);
  const website = clean(data.website, 200);

  if (!name || !timeSink || !isBusinessType(businessType) || (!email && !phoneOk)) {
    return { status: "invalid" };
  }

  return {
    status: "ready",
    fields: fields({
      name,
      // Older clients had no company field and stored the business type here.
      // A blank company keeps that shape so those submissions still land.
      company: companyName || businessType,
      website,
      email,
      phone,
      trade: businessType,
      businessType,
      leak: timeSink,
      companyFax,
      form: "fit-question",
    }),
  };
}
