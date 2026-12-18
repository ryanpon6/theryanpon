import assert from "node:assert/strict";
import test from "node:test";
import { REVIEW_FIELD_KEYS, fitQuestionDelivery, reviewRequestDelivery } from "./review-payload.ts";

const fitBase = {
  name: "Ada Lovelace",
  contact: "ada@example.com",
  businessType: "Retail shop",
  timeSink: "Invoices pile up",
  companyFax: "",
};

test("fit question keeps the sheet columns and the old payload when new fields are absent", () => {
  const result = fitQuestionDelivery(fitBase);
  assert.equal(result.status, "ready");
  if (result.status !== "ready") return;
  assert.deepEqual(Object.keys(result.fields), [...REVIEW_FIELD_KEYS]);
  assert.deepEqual(result.fields, {
    name: "Ada Lovelace",
    company: "Retail shop",
    website: "",
    email: "ada@example.com",
    phone: "",
    trade: "Retail shop",
    businessType: "Retail shop",
    leak: "Invoices pile up",
    companyFax: "",
    form: "fit-question",
  });
});

test("fit question still accepts a phone number in the contact line", () => {
  const result = fitQuestionDelivery({
    ...fitBase,
    contact: "780-555-0199",
  });
  assert.equal(result.status, "ready");
  if (result.status !== "ready") return;
  assert.equal(result.fields.email, "");
  assert.equal(result.fields.phone, "780-555-0199");
  assert.equal(result.fields.company, "Retail shop");
  assert.equal(result.fields.website, "");
});

test("fit question forwards company, website, and phone without dropping the contact email", () => {
  const result = fitQuestionDelivery({
    ...fitBase,
    company: "  Pine & Co  ",
    website: " pine.example ",
    phone: " 780 555 0100 ",
  });
  assert.equal(result.status, "ready");
  if (result.status !== "ready") return;
  assert.equal(result.fields.company, "Pine & Co");
  assert.equal(result.fields.website, "pine.example");
  assert.equal(result.fields.phone, "780 555 0100");
  assert.equal(result.fields.email, "ada@example.com");
  assert.equal(result.fields.businessType, "Retail shop");
  assert.equal(result.fields.leak, "Invoices pile up");
  assert.equal(result.fields.form, "fit-question");
});

test("a blank website and phone stay blank when the contact line is the email", () => {
  const result = fitQuestionDelivery({
    ...fitBase,
    company: "Pine & Co",
    website: "   ",
    phone: "",
  });
  assert.equal(result.status, "ready");
  if (result.status !== "ready") return;
  assert.equal(result.fields.company, "Pine & Co");
  assert.equal(result.fields.website, "");
  assert.equal(result.fields.phone, "");
  assert.equal(result.fields.email, "ada@example.com");
});

test("an optional phone does not replace a phone already typed in the contact line when it is blank", () => {
  const result = fitQuestionDelivery({
    ...fitBase,
    contact: "780-555-0199",
    company: "Pine & Co",
    website: "",
    phone: "   ",
  });
  assert.equal(result.status, "ready");
  if (result.status !== "ready") return;
  assert.equal(result.fields.phone, "780-555-0199");
  assert.equal(result.fields.email, "");
});

test("a filled optional phone is the number that gets forwarded", () => {
  const result = fitQuestionDelivery({
    ...fitBase,
    contact: "780-555-0199",
    company: "Pine & Co",
    phone: "780-555-0100",
  });
  assert.equal(result.status, "ready");
  if (result.status !== "ready") return;
  assert.equal(result.fields.phone, "780-555-0100");
  assert.equal(result.fields.email, "");
});

test("a note in the optional phone field does not reject a valid email submission", () => {
  const result = fitQuestionDelivery({
    ...fitBase,
    company: "Pine & Co",
    phone: "ask for Sam",
  });
  assert.equal(result.status, "ready");
  if (result.status !== "ready") return;
  assert.equal(result.fields.phone, "ask for Sam");
  assert.equal(result.fields.email, "ada@example.com");
});

test("fit question still rejects a submission with no usable contact", () => {
  const result = fitQuestionDelivery({
    ...fitBase,
    contact: "not-a-contact",
    company: "Pine & Co",
    website: "pine.example",
    phone: "12",
  });
  assert.deepEqual(result, { status: "invalid" });
});

test("fit question honeypot still skips delivery", () => {
  const result = fitQuestionDelivery({
    ...fitBase,
    company: "Pine & Co",
    companyFax: "filled",
  });
  assert.deepEqual(result, { status: "honeypot" });
});

test("review request still forwards website and phone and keeps its form name", () => {
  const result = reviewRequestDelivery({
    name: "Ada Lovelace",
    company: "Pine & Co",
    website: "",
    email: "ada@example.com",
    phone: "",
    businessType: "Retail shop",
    trade: "",
    leak: "Quotes",
    companyFax: "",
  });
  assert.equal(result.status, "ready");
  if (result.status !== "ready") return;
  assert.deepEqual(Object.keys(result.fields), [...REVIEW_FIELD_KEYS]);
  assert.equal(result.fields.website, "");
  assert.equal(result.fields.phone, "");
  assert.equal(result.fields.company, "Pine & Co");
  assert.equal(result.fields.form, "fixed-price-review");
  assert.equal(result.fields.trade, "Retail shop");
});

test("review request still requires a trade only for trades and construction", () => {
  const missingTrade = reviewRequestDelivery({
    name: "Ada",
    company: "Pine & Co",
    website: "pine.example",
    email: "ada@example.com",
    phone: "780-555-0100",
    businessType: "Trades & construction",
    trade: "",
    leak: "",
    companyFax: "",
  });
  assert.deepEqual(missingTrade, { status: "invalid" });

  const withTrade = reviewRequestDelivery({
    name: "Ada",
    company: "Pine & Co",
    website: "pine.example",
    email: "ada@example.com",
    phone: "780-555-0100",
    businessType: "Trades & construction",
    trade: "Landscaping",
    leak: "Scheduling",
    companyFax: "",
  });
  assert.equal(withTrade.status, "ready");
  if (withTrade.status !== "ready") return;
  assert.equal(withTrade.fields.trade, "Landscaping");
  assert.equal(withTrade.fields.website, "pine.example");
  assert.equal(withTrade.fields.phone, "780-555-0100");
});
