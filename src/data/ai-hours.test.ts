import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import {
  HOUR_BUCKETS,
  JOBS,
  METHODS,
  TITLES,
  allBucketIds,
  cardPath,
  emptyJobs,
  hasHoursToScore,
  hourBucket,
  parseBucketId,
  resultShare,
  scoreAnswers,
  shareText,
  titleForScore,
  tweetIntent,
} from "./ai-hours.ts";

const root = new URL("../../", import.meta.url);

test("title ladder covers 0 to 15 with office titles", () => {
  assert.equal(TITLES[0].title, "Paper Pusher");
  assert.equal(TITLES[TITLES.length - 1].title, "Fully Automated");
  assert.equal(titleForScore(0).title, "Paper Pusher");
  assert.equal(titleForScore(3).title, "Paper Pusher");
  assert.equal(titleForScore(4).title, "Spreadsheet Hero");
  assert.equal(titleForScore(6).title, "Spreadsheet Hero");
  assert.equal(titleForScore(7).title, "Template Pro");
  assert.equal(titleForScore(9).title, "Template Pro");
  assert.equal(titleForScore(10).title, "Systems Builder");
  assert.equal(titleForScore(12).title, "Systems Builder");
  assert.equal(titleForScore(13).title, "Fully Automated");
  assert.equal(titleForScore(15).title, "Fully Automated");
});

test("savings rates match Ryan's numbers", () => {
  assert.deepEqual(
    METHODS.map((method) => method.save),
    [0.5, 0.3, 0.15, 0],
  );
});

test("hours back is hours times the savings rate", () => {
  const jobs = emptyJobs();
  jobs.quotes = { hours: 4, method: "hand" };
  jobs["follow-ups"] = { hours: 2, method: "templates" };
  jobs.paperwork = { hours: 4, method: "software" };
  jobs.scheduling = { hours: 2, method: "automated" };
  jobs.invoicing = { hours: 0, method: "hand" };
  const result = scoreAnswers({ trade: "landscaping", jobs, hourlyRate: 40 });
  assert.equal(result.hoursBack, 4 * 0.5 + 2 * 0.3 + 4 * 0.15 + 0 + 0);
  // Title score is the average of jobs with hours, times 5. Invoicing is 0 hours, so it is skipped.
  // (0 + 1 + 2 + 3) / 4 * 5 = 7.5, which rounds to 8.
  assert.equal(result.score, 8);
  assert.equal(result.title, "Template Pro");
  assert.ok(result.monthly && result.monthly > 0);
});

test("only invoicing at 5 hours already automated is Fully Automated", () => {
  const jobs = emptyJobs();
  jobs.invoicing = { hours: 5, method: "automated" };
  const result = scoreAnswers({ trade: "landscaping", jobs, hourlyRate: null });
  assert.equal(result.score, 15);
  assert.equal(result.title, "Fully Automated");
  assert.notEqual(result.title, "Paper Pusher");
});

test("all 0 hours cannot be submitted", () => {
  const jobs = emptyJobs();
  assert.equal(hasHoursToScore(jobs), false);
  jobs.invoicing = { hours: 5, method: "automated" };
  assert.equal(hasHoursToScore(jobs), true);
});

test("hour buckets cover the card list", () => {
  assert.equal(hourBucket(0), 0);
  assert.equal(hourBucket(0.4), 0);
  assert.equal(hourBucket(6.2), 6);
  assert.equal(hourBucket(7), 6);
  assert.equal(hourBucket(7.1), 8);
  assert.equal(hourBucket(18), 20);
  assert.equal(hourBucket(30), 20);
  assert.deepEqual([...HOUR_BUCKETS], [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20]);
});

test("every bucket has a parseable id, share card and result tags", () => {
  const ids = allBucketIds();
  assert.equal(ids.length, HOUR_BUCKETS.length * TITLES.length);
  for (const id of ids) {
    const parsed = parseBucketId(id);
    assert.ok(parsed, id);
    const share = resultShare(id);
    assert.ok(share);
    assert.equal(share.url, `https://theryanpon.com/ai-hours/r/${id}`);
    assert.equal(share.image, cardPath(id));
    assert.ok(existsSync(new URL(`public${cardPath(id)}`, root)), `missing card for ${id}`);
  }
  assert.equal(parseBucketId("99-paper-pusher"), null);
  assert.equal(parseBucketId("6-not-a-title"), null);
});

test("share text and X intent stay editable and never post for the user", () => {
  const text = shareText({ bucketLabel: "6", title: "Template Pro" });
  assert.equal(text, `AI owes me 6 hours a week. I'm a "Template Pro". How many does it owe you?`);
  assert.equal(
    shareText({ bucketLabel: "12", title: "Systems Builder" }),
    `AI owes me 12 hours a week. I'm a "Systems Builder". How many does it owe you?`,
  );
  const href = tweetIntent(text, "https://theryanpon.com/ai-hours/r/6-template-pro");
  assert.match(href, /^https:\/\/x\.com\/intent\/post\?text=/);
  assert.match(href, /url=/);
});

test("copy has no em dash, en dash, spaced double hyphen or the word belt", () => {
  const blob = JSON.stringify({ JOBS, METHODS, TITLES });
  assert.doesNotMatch(blob, /[\u2013\u2014]/);
  assert.doesNotMatch(blob, / -- /);
  assert.doesNotMatch(blob, /belt/i);
});
