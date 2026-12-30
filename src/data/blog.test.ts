import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { shareSite } from "./blog-share.ts";
import { POSTS, SECTIONS } from "./blog.ts";

const root = new URL("../../", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), "utf8");
const bodyFile = (slug: string) => `src/content/blog/${slug}.tsx`;
const sectionKeys: string[] = SECTIONS.map((section) => section.key);
const slugs = POSTS.map((post) => post.slug);

test("slugs are unique, lowercase, hyphenated and never a section name", () => {
  assert.equal(new Set(slugs).size, slugs.length, "two posts share a slug");
  for (const slug of slugs) {
    assert.match(slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.ok(!sectionKeys.includes(slug), `${slug} is a section name`);
  }
});

test("every section has a route file", () => {
  for (const { key, path } of SECTIONS) {
    assert.equal(path, `/blog/${key}`);
    assert.ok(existsSync(new URL(`src/routes/blog/${key}.tsx`, root)), `no route file for ${key}`);
  }
});

test("every body file belongs to a post", () => {
  const files = readdirSync(new URL("src/content/blog/", root)).filter((name) => name.endsWith(".tsx"));
  assert.deepEqual(files.sort(), slugs.map((slug) => `${slug}.tsx`).sort());
});

for (const post of POSTS) {
  test(`${post.slug}: details`, () => {
    assert.ok(sectionKeys.includes(post.section), `unknown section ${post.section}`);
    assert.ok(post.title.includes(post.accent) && post.accent, "accent is not part of the title");
    assert.ok(post.seoTitle.length <= 60, `seoTitle is ${post.seoTitle.length} characters`);
    const length = post.description.length;
    assert.ok(length >= 140 && length <= 160, `description is ${length} characters`);
    for (const date of [post.datePublished, post.dateModified]) {
      assert.match(date, /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d-06:00$/);
      assert.ok(!Number.isNaN(Date.parse(date)), `${date} is not a real date`);
    }
  });

  test(`${post.slug}: cover`, () => {
    const { alt, src, src800, share } = post.cover;
    assert.ok(alt.length >= 80 && alt.length <= 150, `cover alt is ${alt.length} characters`);
    assert.doesNotMatch(alt, /^(image|photo)/i);
    for (const file of [src, src800, share]) {
      assert.ok(existsSync(new URL(`public${file}`, root)), `public${file} is missing`);
    }
  });

  test(`${post.slug}: template parts`, () => {
    assert.ok(post.quick.trim(), "no quick answer");
    assert.ok(post.field.trim(), "no from the field");
    assert.ok(post.working.trim(), "no working-with text");
    assert.ok(post.sources.length > 0 && post.sources.every(({ label }) => label.trim()), "no sources");
    // Widened on purpose: the types already say 3, this catches a cast.
    const faqs: readonly { q: string; a: string }[] = post.faqs;
    assert.equal(faqs.length, 3, `${faqs.length} FAQs`);
    assert.ok(faqs.every(({ q, a }) => q.trim() && a.trim()), "empty FAQ");
  });

  test(`${post.slug}: related posts`, () => {
    // 3 related posts, or all the others while the blog has fewer than 4 posts.
    const expected = Math.min(3, POSTS.length - 1);
    assert.equal(new Set(post.related).size, post.related.length, "a related post is listed twice");
    assert.equal(post.related.length, expected, `needs ${expected} related posts`);
    for (const slug of post.related) {
      assert.ok(slugs.includes(slug), `related post ${slug} doesn't exist`);
      assert.notEqual(slug, post.slug, "related to itself");
    }
  });

  test(`${post.slug}: no [CONFIRM, em dash or en dash`, () => {
    for (const text of [JSON.stringify(post), read(bodyFile(post.slug))]) {
      assert.ok(!text.includes("[CONFIRM"), "still has a [CONFIRM");
      assert.doesNotMatch(text, /[\u2013\u2014]|&[mn]dash;|\\u201[34]/, "has an em or en dash");
    }
  });
}

test("every section and post is in the sitemap", () => {
  const sitemap = read("public/sitemap.xml");
  const paths = ["/blog", ...SECTIONS.map(({ path }) => path), ...slugs.map((slug) => `/blog/${slug}`)];
  for (const path of paths) {
    assert.ok(sitemap.includes(`<loc>https://theryanpon.com${path}</loc>`), `${path} is not in public/sitemap.xml`);
  }
});

test("shared links: blog pages get their own card, everything else keeps the home page card", () => {
  const home = { title: "Home", description: "Home page", url: "https://theryanpon.com/", card: "custom" };
  for (const path of ["/", "/about", "/ai-for-contractors", "/blog/not-a-post", "/blogs", "/ai-hours/r/not-a-bucket"]) {
    assert.equal(shareSite(path, home), home, `${path} should keep the home page card`);
  }
  const tool = shareSite("/ai-hours", home);
  assert.equal(tool.url, "https://theryanpon.com/ai-hours");
  assert.equal(tool.image, "/img/ai-hours/share.png");
  const result = shareSite("/ai-hours/r/6-template-pro", home);
  assert.equal(result.url, "https://theryanpon.com/ai-hours/r/6-template-pro");
  assert.equal(result.image, "/img/ai-hours/6-template-pro.png");
  for (const post of POSTS) {
    const card = shareSite(`/blog/${post.slug}`, home);
    assert.equal(card.title, post.title);
    assert.equal(card.description, post.description);
    assert.equal(card.url, `https://theryanpon.com/blog/${post.slug}`);
    assert.equal(card.image, post.cover.share);
  }
  for (const path of ["/blog", ...SECTIONS.map((section) => section.path)]) {
    const card = shareSite(path, home);
    assert.equal(card.url, `https://theryanpon.com${path}`);
    assert.notEqual(card.title, home.title);
  }
});
