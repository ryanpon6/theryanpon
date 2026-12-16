#!/usr/bin/env node
/**
 * theryanpon.com share-card guard. Runs before every build (package.json
 * "build") so a Grok App Builder publish can't ship the wrong link preview.
 *
 * Fails the build when the head the injector would emit for theryanpon.com
 * does not have og:url / og:image / twitter:image on https://theryanpon.com/,
 * or still has x:game tags (they turn the X preview into a grey card).
 *
 * Fix when it fails (do not delete this check):
 *   - src/lib/og/site.json must keep "url": "https://theryanpon.com/" and
 *     "card": "custom", with no "type": "x:game" and no "banner".
 *   - public/og.jpg must exist (1200x630).
 *   - scripts/grok-pwa-shared.mjs grokOgHeadTags must keep siteCanonicalUrl
 *     (custom-domain og:url + og:image host) and twitter:image.
 */
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { grokOgHeadTags, snapshotOgIdentity } from "./grok-pwa-shared.mjs";

export const CANONICAL = "https://theryanpon.com/";
export const CARD = "https://theryanpon.com/og.jpg";

function metaContent(tags, key) {
  for (const tag of tags) {
    const m = tag.match(/(?:property|name)="([^"]+)"[^>]*content="([^"]*)"/);
    if (m && m[1] === key) return m[2];
  }
  return null;
}

export function checkShareCard(root) {
  const problems = [];
  if (!existsSync(join(root, "public/og.jpg"))) problems.push("public/og.jpg is missing");
  const { site } = snapshotOgIdentity(root);
  if (String(site.url ?? "").trim() !== CANONICAL)
    problems.push('src/lib/og/site.json "url" must be "' + CANONICAL + '"');
  // Same host the live Vercel function sees, so the check matches production.
  const tags = grokOgHeadTags({ host: "theryanpon.grok.me", site, cwd: root });
  const want = { "og:url": CANONICAL, "og:image": CARD, "twitter:image": CARD, "twitter:card": "summary_large_image" };
  for (const [key, value] of Object.entries(want)) {
    const got = metaContent(tags, key);
    if (got !== value) problems.push(key + " is " + JSON.stringify(got) + ", expected " + JSON.stringify(value));
  }
  if (tags.some((t) => /property="x:game/.test(t)))
    problems.push("x:game tags are emitted (remove \"banner\"/\"type\" from site.json; theryanpon.com is not a game)");
  return { problems, tags };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const { problems } = checkShareCard(root);
  if (problems.length) {
    console.error("check-share-card: theryanpon.com link preview would break:\n  - " + problems.join("\n  - "));
    console.error("See the header of scripts/check-share-card.mjs and AGENTS.md (theryanpon.com share card).");
    process.exit(1);
  }
  console.log("check-share-card: ok (og:url, og:image, twitter:image on theryanpon.com; no x:game)");
}
