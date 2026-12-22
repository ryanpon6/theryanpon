// Makes every image a blog post needs from one original.
//   node scripts/blog-cover.mjs <input> <slug>
// Center-crops to 16:7, then writes public/img/blog/<slug>.webp (1920x840, under
// 200 KB) and public/img/blog/<slug>-800.webp (800x350). It also center-crops to
// 1200x630 for the link preview, public/img/blog/<slug>-share.jpg.
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";

const [input, slug] = process.argv.slice(2);
if (!input || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug ?? "")) {
  console.error("Usage: node scripts/blog-cover.mjs <input> <slug>");
  process.exit(1);
}

// sharp isn't a direct dependency. It comes with wrangler, through miniflare.
function loadSharp() {
  try {
    const fromWrangler = createRequire(createRequire(import.meta.url).resolve("wrangler/package.json"));
    return createRequire(fromWrangler.resolve("miniflare"))("sharp");
  } catch {
    console.error("sharp isn't available. Run npm ci first.");
    process.exit(1);
  }
}

const sharp = loadSharp();
const MAX_BYTES = 200 * 1024;

async function write(width, height, name) {
  const format = name.endsWith(".jpg") ? "jpeg" : "webp";
  const image = sharp(input).rotate().resize(width, height, { fit: "cover", position: "centre" });
  let quality = 84;
  let data = await image.clone()[format]({ quality }).toBuffer();
  while (data.length >= MAX_BYTES && quality > 40) {
    quality -= 6;
    data = await image.clone()[format]({ quality }).toBuffer();
  }
  if (data.length >= MAX_BYTES) throw new Error(`${name} is still over 200 KB`);
  writeFileSync(new URL(`../public/img/blog/${name}`, import.meta.url), data);
  console.log(`${name}  ${width}x${height}  ${Math.round(data.length / 1024)} KB`);
}

await write(1920, 840, `${slug}.webp`);
await write(800, 350, `${slug}-800.webp`);
await write(1200, 630, `${slug}-share.jpg`);
