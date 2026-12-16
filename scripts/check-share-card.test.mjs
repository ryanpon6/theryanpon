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
