import test from "node:test";
import assert from "node:assert/strict";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { grokOgHeadTags } from "./grok-pwa-shared.mjs";
import { checkShareCard } from "./check-share-card.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

test("theryanpon.com share card passes the guard", () => {
  assert.deepEqual(checkShareCard(root).problems, []);
});

test("site.json url pins og:url, og:image and twitter:image to the custom domain", () => {
  const tags = grokOgHeadTags({
    host: "theryanpon.grok.me",
    site: { title: "T", card: "custom", image: "/og.jpg", url: "https://theryanpon.com/" },
    cwd: root,
  }).join("\n");
  assert.match(tags, /property="og:url" content="https:\/\/theryanpon\.com\/"/);
  assert.match(tags, /property="og:image" content="https:\/\/theryanpon\.com\/og\.jpg"/);
  assert.match(tags, /name="twitter:image" content="https:\/\/theryanpon\.com\/og\.jpg"/);
});

test("a banner on a non-game site does not emit x:game tags", () => {
  const tags = grokOgHeadTags({
    host: "theryanpon.grok.me",
    site: { title: "T", card: "custom", image: "/og.jpg", url: "https://theryanpon.com/", banner: "/x-banner.jpg" },
    cwd: root,
  }).join("\n");
  assert.doesNotMatch(tags, /x:game/);
});

test("the guard still rejects a refreshed head that omits the custom domain", () => {
  const problems = checkShareCard(root, {
    snapshotOgIdentity: () => ({
      site: { url: "https://theryanpon.com/", card: "custom", image: "/og.jpg" },
    }),
    grokOgHeadTags: () => [
      '<meta name="twitter:card" content="summary_large_image">',
      '<meta property="og:image" content="https://theryanpon.grok.me/og.jpg">',
    ],
  }).problems;
  assert.ok(problems.some((problem) => problem.startsWith("og:url is ")));
  assert.ok(problems.some((problem) => problem.startsWith("twitter:image is ")));
  assert.ok(problems.some((problem) => problem.startsWith("og:image is ")));
});

test("x:game tags still fail the guard", () => {
  const problems = checkShareCard(root, {
    snapshotOgIdentity: () => ({
      site: { url: "https://theryanpon.com/", card: "custom", image: "/og.jpg" },
    }),
    grokOgHeadTags: () => [
      '<meta property="og:url" content="https://theryanpon.com/">',
      '<meta property="og:image" content="https://theryanpon.com/og.jpg">',
      '<meta name="twitter:image" content="https://theryanpon.com/og.jpg">',
      '<meta name="twitter:card" content="summary_large_image">',
      '<meta property="x:game:image" content="https://theryanpon.com/x-banner.jpg">',
    ],
  }).problems;
  assert.ok(problems.some((problem) => problem.includes("x:game")));
});
