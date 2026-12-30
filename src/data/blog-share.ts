import { landingShare, resultShare } from "./ai-hours.ts";
import { BLOG_DESCRIPTION, BLOG_TITLE, SECTIONS, findPost } from "./blog.ts";

type ShareSite = { title?: string; description?: string; url?: string; card?: string; image?: string };

const ORIGIN = "https://theryanpon.com";

/**
 * The link preview for one page, in the shape of src/lib/og/site.json. src/server.ts
 * hands the result to the shared head injector. Posts get their own title and cover,
 * /blog and the section pages get their own title, AI Hours Back pages get their
 * own card, and every other path gets `home` back untouched.
 */
export function shareSite<T extends ShareSite>(pathname: string, home: T): T & ShareSite {
  const path = pathname.length > 1 ? pathname.replace(/\/$/, "") : pathname;
  const url = `${ORIGIN}${path}`;
  if (path === "/blog") return { ...home, title: BLOG_TITLE, description: BLOG_DESCRIPTION, url };
  const section = SECTIONS.find((item) => item.path === path);
  if (section) return { ...home, title: section.seoTitle, description: section.description, url };
  const post = path.startsWith("/blog/") ? findPost(path.slice("/blog/".length)) : undefined;
  if (post) return { ...home, title: post.title, description: post.description, url, image: post.cover.share };
  if (path === "/ai-hours") {
    const card = landingShare();
    return { ...home, title: card.title, description: card.description, url: card.url, image: card.image };
  }
  if (path.startsWith("/ai-hours/r/")) {
    const card = resultShare(path.slice("/ai-hours/r/".length));
    if (card) return { ...home, title: card.title, description: card.description, url: card.url, image: card.image };
  }
  return home;
}
