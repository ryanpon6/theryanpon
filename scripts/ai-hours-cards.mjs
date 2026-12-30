#!/usr/bin/env node
/**
 * Pre-build the AI Hours Back share cards: one 1200x630 PNG per hours bucket
 * and office title, plus the landing card. Run after the scoring lists change.
 *
 *   node scripts/ai-hours-cards.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "public/img/ai-hours");
const FONT_UNBOUNDED = "file:///tmp/ai-hours-fonts/unbounded.ttf";
const FONT_INTER = "file:///tmp/ai-hours-fonts/inter-tight.ttf";

const BUCKETS = [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20];
const TITLES = [
  { slug: "paper-pusher", title: "Paper Pusher" },
  { slug: "spreadsheet-hero", title: "Spreadsheet Hero" },
  { slug: "template-pro", title: "Template Pro" },
  { slug: "systems-builder", title: "Systems Builder" },
  { slug: "office-manager", title: "Office Manager" },
  { slug: "fully-automated", title: "Fully Automated" },
];

function hoursLine(bucket) {
  if (bucket === 20) return "AI owes me 20+ hours a week";
  if (bucket === 1) return "AI owes me 1 hour a week";
  return `AI owes me ${bucket} hours a week`;
}

function pageHtml({ heading, sub, foot }) {
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<style>
@font-face{font-family:Unbounded;src:url("${FONT_UNBOUNDED}") format("truetype");font-weight:500 800}
@font-face{font-family:"Inter Tight";src:url("${FONT_INTER}") format("truetype");font-weight:400 600}
html,body{margin:0;width:1200px;height:630px;background:#F6F3EE;color:#0F445C}
.card{box-sizing:border-box;width:1200px;height:630px;padding:56px 64px;display:flex;flex-direction:column;justify-content:space-between;position:relative;overflow:hidden}
.card:before{content:"";position:absolute;right:-80px;top:-90px;width:340px;height:340px;border-radius:50%;background:rgba(255,132,73,.18)}
.card:after{content:"";position:absolute;left:0;top:0;bottom:0;width:16px;background:#FF8449}
.kicker{font-family:"Inter Tight",sans-serif;font-weight:600;font-size:22px;letter-spacing:.08em;text-transform:uppercase;color:#E56A28}
h1{margin:18px 0 0;font-family:Unbounded,sans-serif;font-weight:800;font-size:64px;line-height:.98;letter-spacing:-.04em;max-width:980px}
.sub{margin-top:22px;font-family:"Inter Tight",sans-serif;font-weight:600;font-size:32px;color:#0F445C}
.foot{display:flex;justify-content:space-between;align-items:flex-end;font-family:"Inter Tight",sans-serif;font-size:24px;color:#3A6072}
.brand{font-family:Unbounded,sans-serif;font-weight:800;font-size:22px;color:#0F445C}
</style>
</head>
<body>
  <div class="card">
    <div>
      <div class="kicker">AI Hours Back</div>
      <h1>${heading}</h1>
      <div class="sub">${sub}</div>
    </div>
    <div class="foot">
      <div class="brand">ryan pon</div>
      <div>${foot}</div>
    </div>
  </div>
</body>
</html>`;
}

mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });

async function shot(name, html) {
  await page.setContent(html, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  const buf = await page.screenshot({ type: "png" });
  writeFileSync(join(outDir, name), buf);
  console.log(name);
}

await shot(
  "share.png",
  pageHtml({
    heading: "How many hours does AI owe your shop?",
    sub: "A free check for contractors",
    foot: "theryanpon.com/ai-hours",
  }),
);

for (const bucket of BUCKETS) {
  for (const title of TITLES) {
    await shot(
      `${bucket}-${title.slug}.png`,
      pageHtml({
        heading: hoursLine(bucket),
        sub: title.title,
        foot: "theryanpon.com/ai-hours",
      }),
    );
  }
}

await browser.close();
