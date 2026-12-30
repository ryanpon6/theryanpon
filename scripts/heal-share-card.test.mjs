import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync, cpSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { healShareCardFile, healShareCardSource } from "./heal-share-card.mjs";
import { checkShareCard } from "./check-share-card.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const sharedPath = join(root, "scripts/grok-pwa-shared.mjs");
const original = readFileSync(sharedPath, "utf8");

let importNonce = 0;
async function importFresh(file) {
  importNonce += 1;
  const url = pathToFileURL(file);
  url.searchParams.set("t", String(importNonce));
  return import(url.href);
}

/**
 * The shape a Grok platform refresh leaves behind: siteCanonicalUrl, og:url,
 * and twitter:image are gone, and a banner emits x:game tags on any site.
 */
function simulatePlatformRefresh(source) {
  let next = source;
  const canonicalFn =
    /\/\*\*\n \* Absolute https canonical URL[\s\S]*?\nexport function siteCanonicalUrl\(site = \{\}\) \{[\s\S]*?\n\}\n\n/;
  assert.match(next, canonicalFn, "fixture still has siteCanonicalUrl to strip");
  next = next.replace(canonicalFn, "\n");
  const hostBlock =
    /\n {2}\/\/ Custom domain: site\.json `url` pins og:url and the og:image host\.\n {2}const canonical = siteCanonicalUrl\(site\);\n {2}const publicHost = canonical \? new URL\(canonical\)\.host : resolvePublicHost\(host\);/;
  assert.match(next, hostBlock);
  next = next.replace(hostBlock, "\n  const publicHost = resolvePublicHost(host);");
  const ogUrl =
    /\n {2}if \(canonical\) \{\n {4}tags\.push\(`<meta property="og:url" content="\$\{escapeHtml\(canonical\)\}">`\);\n {2}\}/;
  assert.match(next, ogUrl);
  next = next.replace(ogUrl, "");
  const twitter =
    /\n {4}tags\.push\(`<meta name="twitter:image" content="\$\{escapeHtml\(image\)\}">`\);/;
  assert.match(next, twitter);
  next = next.replace(twitter, "");
  const gameGuard = /if \(banner && String\(site\.type \?\? ""\)\.toLowerCase\(\) === "x:game"\)/;
  assert.match(next, gameGuard);
  next = next.replace(gameGuard, "if (banner)");
  assert.doesNotMatch(next, /function\s+siteCanonicalUrl/);
  assert.doesNotMatch(next, /property="og:url"/);
  assert.doesNotMatch(next, /name="twitter:image"/);
  assert.match(next, /if \(banner\)/);
  return next;
}

const refreshed = simulatePlatformRefresh(original);

function writeShared(dir, source) {
  const scripts = join(dir, "scripts");
  mkdirSync(scripts, { recursive: true });
  const file = join(scripts, "grok-pwa-shared.mjs");
  writeFileSync(file, source);
  return file;
}

test("the checked-in share card is already healed and left untouched", () => {
  const result = healShareCardSource(original);
  assert.equal(result.ok, true, result.message);
  assert.equal(result.changed, false);
  assert.equal(result.source, original);
});

test("a platform refresh is healed, passes the share-card check, and is idempotent", async () => {
  const dir = mkdtempSync(join(tmpdir(), "share-card-refresh-"));
  const file = writeShared(dir, refreshed);
  const broken = await importFresh(file);
  const before = checkShareCard(root, broken).problems;
  assert.ok(before.some((problem) => problem.includes('"og:url"') || problem.startsWith("og:url is ")));
  assert.ok(before.some((problem) => problem.startsWith("twitter:image is ")));
  assert.ok(before.some((problem) => problem.startsWith("og:image is ")));
  assert.ok(before.some((problem) => problem.includes("theryanpon.grok.me")));

  const healed = healShareCardFile(file);
  assert.equal(healed.ok, true, healed.message);
  assert.equal(healed.changed, true);
  assert.match(healed.source, /export function siteCanonicalUrl\s*\(/);
  assert.match(healed.source, /property="og:url"/);
  assert.match(healed.source, /name="twitter:image"/);
  assert.match(healed.source, /banner && String\(site\.type \?\? ""\)\.toLowerCase\(\) === "x:game"/);
  assert.equal(healed.source.match(/function\s+siteCanonicalUrl\s*\(/g).length, 1);
  assert.equal(healed.source.match(/function\s+grokOgHeadTags\s*\(/g).length, 1);
  assert.match(healed.source, /function stripGrokExtensionsScript/);
  assert.match(healed.source, /export function injectGrokPwaHead/);

  const mod = await importFresh(file);
  assert.deepEqual(checkShareCard(root, mod).problems, []);

  const plain = mod
    .grokOgHeadTags({
      host: "theryanpon.grok.me",
      site: {
        title: "T",
        card: "custom",
        image: "/og.jpg",
        url: "https://theryanpon.com/",
        banner: "/x-banner.jpg",
      },
      cwd: root,
    })
    .join("\n");
  assert.match(plain, /property="og:url" content="https:\/\/theryanpon\.com\/"/);
  assert.match(plain, /property="og:image" content="https:\/\/theryanpon\.com\/og\.jpg"/);
  assert.match(plain, /name="twitter:image" content="https:\/\/theryanpon\.com\/og\.jpg"/);
  assert.match(plain, /name="twitter:card" content="summary_large_image"/);
  assert.doesNotMatch(plain, /x:game/);

  const game = mod
    .grokOgHeadTags({
      host: "wild-race.grok.me",
      site: {
        title: "Wild Race",
        type: "x:game",
        card: "custom",
        banner: "/x-banner.jpg",
        url: "",
      },
      cwd: mkdtempSync(join(tmpdir(), "share-card-empty-")),
    })
    .join("\n");
  assert.match(game, /property="x:game:image" content="https:\/\/wild-race\.grok\.me\/x-banner\.jpg"/);

  const html = mod.injectGrokPwaHead("<html><head><title>Hi</title></head></html>", {
    host: "theryanpon.grok.me",
    cwd: root,
    site: mod.snapshotOgIdentity(root).site,
  });
  assert.match(html, /property="og:url" content="https:\/\/theryanpon\.com\/"/);
  assert.match(html, /name="twitter:image" content="https:\/\/theryanpon\.com\/og\.jpg"/);
  assert.doesNotMatch(html, /x:game/);

  const bytes = readFileSync(file, "utf8");
  const again = healShareCardFile(file);
  assert.equal(again.ok, true, again.message);
  assert.equal(again.changed, false);
  assert.equal(readFileSync(file, "utf8"), bytes);
  assert.equal(healShareCardSource(bytes).source, bytes);
  assert.equal(existsSync(file + ".heal-tmp"), false);
});

test("minor upstream formatting and additive edits still heal", async () => {
  const variants = [
    {
      name: "multiline publicHost",
      source: refreshed.replace(
        "  const publicHost = resolvePublicHost(host);",
        "  const publicHost =\n    resolvePublicHost(host);",
      ),
    },
    {
      name: "let and tight banner if",
      source: refreshed
        .replace("const publicHost = resolvePublicHost(host);", "let publicHost = resolvePublicHost(host);")
        .replace("if (banner) {", "if(banner){"),
    },
    {
      name: "one-line tags array",
      source: refreshed.replace(
        /const tags = \[\n {4}`<meta name="twitter:card" content="summary_large_image">`,\n {4}`<meta property="og:title" content="\$\{escapeHtml\(title\)\}">`,\n {2}\];/,
        'const tags = [ `<meta name="twitter:card" content="summary_large_image">`, `<meta property="og:title" content="${escapeHtml(title)}">` ];',
      ),
    },
    {
      name: "double-quoted image height",
      source: refreshed.replace(
        'tags.push(`<meta property="og:image:height" content="630">`);',
        'tags.push("<meta property=\\"og:image:height\\" content=\\"630\\">");',
      ),
    },
    {
      name: "extra parameter and og:site_name",
      source: refreshed
        .replace(
          "cwd = process.cwd(),\n} = {}) {",
          'cwd = process.cwd(),\n  locale = "",\n} = {}) {',
        )
        .replace(
          "  ];\n  const description",
          "  ];\n  tags.push(`<meta property=\"og:site_name\" content=\"${escapeHtml(title)}\">`);\n  const description",
        ),
    },
  ];

  for (const variant of variants) {
    assert.notEqual(variant.source, refreshed, variant.name + " fixture did not change");
    const result = healShareCardSource(variant.source);
    assert.equal(result.ok, true, variant.name + "\n" + result.message);
    assert.equal(result.changed, true, variant.name);
    const second = healShareCardSource(result.source);
    assert.equal(second.changed, false, variant.name);
    assert.equal(second.source, result.source, variant.name);
    if (variant.name === "extra parameter and og:site_name") {
      assert.match(result.source, /locale = ""/);
      assert.match(result.source, /property="og:site_name"/);
    }
    if (variant.name === "double-quoted image height") {
      assert.match(result.source, /property=\\"og:image:height\\"|property="og:image:height"/);
    }
    const file = writeShared(mkdtempSync(join(tmpdir(), "share-card-fmt-")), result.source);
    const mod = await importFresh(file);
    assert.deepEqual(checkShareCard(root, mod).problems, [], variant.name);
    const tagged = mod
      .grokOgHeadTags({
        host: "theryanpon.grok.me",
        site: {
          title: "T",
          card: "custom",
          image: "/og.jpg",
          url: "https://theryanpon.com/",
          banner: "/x-banner.jpg",
        },
        cwd: root,
      })
      .join("\n");
    assert.doesNotMatch(tagged, /x:game/, variant.name);
    assert.match(tagged, /twitter:image/, variant.name);
  }
});

test("healing does not duplicate siteCanonicalUrl when only the call sites were stripped", () => {
  let partial = original;
  partial = partial.replace(
    /\n {2}\/\/ Custom domain: site\.json `url` pins og:url and the og:image host\.\n {2}const canonical = siteCanonicalUrl\(site\);\n {2}const publicHost = canonical \? new URL\(canonical\)\.host : resolvePublicHost\(host\);/,
    "\n  const publicHost = resolvePublicHost(host);",
  );
  partial = partial.replace(
    /\n {2}if \(canonical\) \{\n {4}tags\.push\(`<meta property="og:url" content="\$\{escapeHtml\(canonical\)\}">`\);\n {2}\}/,
    "",
  );
  partial = partial.replace(
    /\n {4}tags\.push\(`<meta name="twitter:image" content="\$\{escapeHtml\(image\)\}">`\);/,
    "",
  );
  partial = partial.replace(
    /if \(banner && String\(site\.type \?\? ""\)\.toLowerCase\(\) === "x:game"\)/,
    "if (banner)",
  );
  assert.match(partial, /function\s+siteCanonicalUrl\s*\(/);
  const result = healShareCardSource(partial);
  assert.equal(result.ok, true, result.message);
  assert.equal(result.source.match(/function\s+siteCanonicalUrl\s*\(/g).length, 1);
  assert.match(result.source, /name="twitter:image"/);
  const second = healShareCardSource(result.source);
  assert.equal(second.changed, false);
  assert.equal(second.source, result.source);
});

test("an unrecognizable rewrite fails clearly and does not modify the file", () => {
  const cases = [
    {
      name: "empty head",
      source:
        'export function snapshotOgIdentity(){ return { site: {} }; }\nexport function grokOgHeadTags(){ return []; }\n',
    },
    {
      name: "missing function",
      source: "export const VERSION = 1;\n",
    },
    {
      name: "unclosed signature",
      source: "export function grokOgHeadTags( {\n",
    },
  ];
  for (const item of cases) {
    const result = healShareCardSource(item.source);
    assert.equal(result.ok, false, item.name);
    assert.equal(result.changed, false, item.name);
    assert.equal(result.source, item.source, item.name);
    assert.match(result.message, /siteCanonicalUrl/, item.name);
    assert.match(result.message, /twitter:image/, item.name);
    assert.match(result.message, /og:url/, item.name);
    assert.match(result.message, /check-share-card/, item.name);

    const dir = mkdtempSync(join(tmpdir(), "share-card-bad-"));
    const file = writeShared(dir, item.source);
    const written = healShareCardFile(file);
    assert.equal(written.ok, false, item.name);
    assert.equal(readFileSync(file, "utf8"), item.source, item.name);
    assert.equal(existsSync(file + ".heal-tmp"), false, item.name);
  }
});

function stageProject(sharedSource) {
  const dir = mkdtempSync(join(tmpdir(), "share-card-proj-"));
  mkdirSync(join(dir, "scripts"), { recursive: true });
  mkdirSync(join(dir, "src/lib/og"), { recursive: true });
  mkdirSync(join(dir, "public"), { recursive: true });
  writeFileSync(join(dir, "scripts/grok-pwa-shared.mjs"), sharedSource);
  writeFileSync(join(dir, "scripts/heal-share-card.mjs"), readFileSync(join(root, "scripts/heal-share-card.mjs")));
  writeFileSync(join(dir, "scripts/check-share-card.mjs"), readFileSync(join(root, "scripts/check-share-card.mjs")));
  writeFileSync(join(dir, "src/lib/og/site.json"), readFileSync(join(root, "src/lib/og/site.json")));
  writeFileSync(join(dir, "public/og.jpg"), "x");
  const cards = join(root, "public/img/ai-hours");
  if (existsSync(cards)) cpSync(cards, join(dir, "public/img/ai-hours"), { recursive: true });
  return dir;
}

function runNode(file) {
  return spawnSync(process.execPath, [file], { encoding: "utf8" });
}

test("check-share-card.mjs heals a refreshed grok-pwa-shared.mjs in place and then passes", () => {
  const dir = stageProject(refreshed);
  const shared = join(dir, "scripts/grok-pwa-shared.mjs");
  const before = readFileSync(shared, "utf8");
  const check = runNode(join(dir, "scripts/check-share-card.mjs"));
  assert.equal(check.status, 0, check.stdout + "\n" + check.stderr);
  assert.match(check.stdout, /restored siteCanonicalUrl and twitter:image/);
  assert.match(check.stdout, /check-share-card: ok/);
  const healedBytes = readFileSync(shared, "utf8");
  assert.notEqual(healedBytes, before);
  assert.match(healedBytes, /function\s+siteCanonicalUrl/);
  assert.match(healedBytes, /twitter:image/);

  const second = runNode(join(dir, "scripts/check-share-card.mjs"));
  assert.equal(second.status, 0, second.stdout + "\n" + second.stderr);
  assert.doesNotMatch(second.stdout, /restored siteCanonicalUrl/);
  assert.match(second.stdout, /check-share-card: ok/);
  assert.equal(readFileSync(shared, "utf8"), healedBytes);
});

test("npm run check:share-card order heals first and stays idempotent", () => {
  const dir = stageProject(refreshed);
  const shared = join(dir, "scripts/grok-pwa-shared.mjs");
  const heal = runNode(join(dir, "scripts/heal-share-card.mjs"));
  assert.equal(heal.status, 0, heal.stdout + "\n" + heal.stderr);
  assert.match(heal.stdout, /restored siteCanonicalUrl and twitter:image/);
  const healedBytes = readFileSync(shared, "utf8");

  const check = runNode(join(dir, "scripts/check-share-card.mjs"));
  assert.equal(check.status, 0, check.stdout + "\n" + check.stderr);
  assert.match(check.stdout, /check-share-card: ok/);
  assert.equal(readFileSync(shared, "utf8"), healedBytes);

  const again = runNode(join(dir, "scripts/heal-share-card.mjs"));
  assert.equal(again.status, 0, again.stdout + "\n" + again.stderr);
  assert.match(again.stdout, /already present/);
  assert.equal(readFileSync(shared, "utf8"), healedBytes);
});

test("the heal CLI refuses an unpatchable refresh without writing it", () => {
  const dir = stageProject(
    'export function snapshotOgIdentity(){ return { site: {} }; }\nexport function grokOgHeadTags(){ return ["<meta name=\\"twitter:card\\" content=\\"summary\\">"]; }\n',
  );
  const shared = join(dir, "scripts/grok-pwa-shared.mjs");
  const before = readFileSync(shared, "utf8");
  const heal = runNode(join(dir, "scripts/heal-share-card.mjs"));
  assert.equal(heal.status, 1);
  assert.match(heal.stderr, /publicHost = resolvePublicHost/);
  assert.match(heal.stderr, /twitter:image/);
  assert.match(heal.stderr, /siteCanonicalUrl/);
  assert.equal(readFileSync(shared, "utf8"), before);

  const check = runNode(join(dir, "scripts/check-share-card.mjs"));
  assert.equal(check.status, 1);
  assert.match(check.stderr, /could not restore the theryanpon.com share card/);
  assert.equal(readFileSync(shared, "utf8"), before);
});
