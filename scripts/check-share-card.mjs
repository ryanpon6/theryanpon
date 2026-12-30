#!/usr/bin/env node
/**
 * theryanpon.com share-card guard. Runs before every build (package.json
 * "build") so a Grok App Builder publish can't ship the wrong link preview.
 *
 * A platform refresh overwrites scripts/grok-pwa-shared.mjs and drops
 * siteCanonicalUrl / twitter:image. This script restores them
 * (scripts/heal-share-card.mjs) and then fails the build when the head the
 * healed injector would emit for theryanpon.com does not have og:url /
 * og:image / twitter:image on https://theryanpon.com/, or still has x:game
 * tags (they turn the X preview into a grey card).
 *
 * Fix when it fails (do not delete this check):
 *   - src/lib/og/site.json must keep "url": "https://theryanpon.com/" and
 *     "card": "custom", with no "type": "x:game" and no "banner".
 *   - public/og.jpg must exist (1200x630).
 *   - If the heal message says grokOgHeadTags could not be patched, put
 *     siteCanonicalUrl, og:url, and twitter:image back in that function.
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { grokOgHeadTags, snapshotOgIdentity } from "./grok-pwa-shared.mjs";
import { healShareCardFile } from "./heal-share-card.mjs";

export const CANONICAL = "https://theryanpon.com/";
export const CARD = "https://theryanpon.com/og.jpg";

function metaContent(tags, key) {
  for (const tag of tags) {
    const m = tag.match(/(?:property|name)="([^"]+)"[^>]*content="([^"]*)"/);
    if (m && m[1] === key) return m[2];
  }
  return null;
}

export function checkShareCard(root, api = {}) {
  const readIdentity = api.snapshotOgIdentity ?? snapshotOgIdentity;
  const headTags = api.grokOgHeadTags ?? grokOgHeadTags;
  const problems = [];
  if (!existsSync(join(root, "public/og.jpg"))) problems.push("public/og.jpg is missing");
  const { site } = readIdentity(root);
  if (String(site.url ?? "").trim() !== CANONICAL)
    problems.push('src/lib/og/site.json "url" must be "' + CANONICAL + '"');
  // Same host the live Vercel function sees, so the check matches production.
  const tags = headTags({ host: "theryanpon.grok.me", site, cwd: root });
  const want = { "og:url": CANONICAL, "og:image": CARD, "twitter:image": CARD, "twitter:card": "summary_large_image" };
  for (const [key, value] of Object.entries(want)) {
    const got = metaContent(tags, key);
    if (got !== value) problems.push(key + " is " + JSON.stringify(got) + ", expected " + JSON.stringify(value));
  }
  if (tags.some((t) => /property="x:game/.test(t)))
    problems.push("x:game tags are emitted (remove \"banner\"/\"type\" from site.json; theryanpon.com is not a game)");
  problems.push(...checkAiHoursCards(root, headTags, site));
  return { problems, tags };
}

const AI_HOURS_BUCKETS = [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20];
const AI_HOURS_TITLES = [
  "paper-pusher",
  "spreadsheet-hero",
  "template-pro",
  "systems-builder",
  "office-manager",
  "fully-automated",
];

function pngSize(file) {
  const buf = readFileSync(file);
  if (buf.length < 24 || buf.toString("ascii", 1, 4) !== "PNG") return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

function checkAiHoursCards(root, headTags, homeSite) {
  const problems = [];
  const cards = ["share.png", ...AI_HOURS_BUCKETS.flatMap((bucket) => AI_HOURS_TITLES.map((title) => `${bucket}-${title}.png`))];
  for (const name of cards) {
    const file = join(root, "public/img/ai-hours", name);
    if (!existsSync(file)) {
      problems.push(`public/img/ai-hours/${name} is missing`);
      continue;
    }
    const size = pngSize(file);
    if (!size || size.width !== 1200 || size.height !== 630)
      problems.push(`public/img/ai-hours/${name} must be a 1200x630 PNG`);
  }
  const sample = {
    ...homeSite,
    title: "AI Hours Back sample",
    description: "Sample",
    url: "https://theryanpon.com/ai-hours/r/6-template-pro",
    image: "/img/ai-hours/6-template-pro.png",
  };
  const sampleTags = headTags({ host: "theryanpon.grok.me", site: sample, cwd: root });
  const want = {
    "og:url": "https://theryanpon.com/ai-hours/r/6-template-pro",
    "og:image": "https://theryanpon.com/img/ai-hours/6-template-pro.png",
    "twitter:image": "https://theryanpon.com/img/ai-hours/6-template-pro.png",
    "twitter:card": "summary_large_image",
  };
  for (const [key, value] of Object.entries(want)) {
    const got = metaContent(sampleTags, key);
    if (got !== value) problems.push("AI Hours " + key + " is " + JSON.stringify(got) + ", expected " + JSON.stringify(value));
  }
  return problems;
}

async function main() {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const sharedPath = join(root, "scripts/grok-pwa-shared.mjs");
  const healed = healShareCardFile(sharedPath);
  if (!healed.ok) {
    console.error("check-share-card: " + healed.message);
    process.exit(1);
  }
  if (healed.changed) {
    console.log(
      "check-share-card: restored siteCanonicalUrl and twitter:image in scripts/grok-pwa-shared.mjs",
    );
  }
  // The static import at the top may still be the pre-heal module: Publish
  // runs this file in one process. Verify the bytes just written.
  let mod;
  try {
    const url = pathToFileURL(sharedPath);
    url.searchParams.set("healed", String(Date.now()));
    mod = await import(url.href);
  } catch (err) {
    console.error(
      "check-share-card: scripts/grok-pwa-shared.mjs did not load after the share-card restore:\n" +
        (err?.message || err),
    );
    console.error(
      "A platform refresh changed grokOgHeadTags into a shape that could not be patched safely. Restore siteCanonicalUrl, og:url, and twitter:image in that function. See scripts/heal-share-card.mjs.",
    );
    process.exit(1);
  }
  if (typeof mod.grokOgHeadTags !== "function" || typeof mod.snapshotOgIdentity !== "function") {
    console.error(
      "check-share-card: scripts/grok-pwa-shared.mjs must export grokOgHeadTags and snapshotOgIdentity.",
    );
    process.exit(1);
  }
  const { problems } = checkShareCard(root, mod);
  if (problems.length) {
    console.error(
      "check-share-card: theryanpon.com link preview would break:\n  - " + problems.join("\n  - "),
    );
    console.error(
      "See the header of scripts/check-share-card.mjs and AGENTS.md (theryanpon.com share card).",
    );
    process.exit(1);
  }
  console.log("check-share-card: ok (og:url, og:image, twitter:image on theryanpon.com; no x:game)");
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  main().catch((err) => {
    console.error("check-share-card: " + (err?.stack || err));
    process.exit(1);
  });
}
