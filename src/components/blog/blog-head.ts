import { BLOG_DESCRIPTION, BLOG_TITLE, sectionOf, type SectionKey } from "@/data/blog";
import { absolute } from "@/components/blog/blog-schema";

function listHead(title: string, description: string, path: string) {
  return {
    meta: [{ title: `${title} | Ryan Pon` }, { name: "description", content: description }],
    links: [{ rel: "canonical", href: absolute(path) }],
  };
}

export const blogHead = () => listHead(BLOG_TITLE, BLOG_DESCRIPTION, "/blog");

export function sectionHead(key: SectionKey) {
  const section = sectionOf(key);
  return listHead(section.seoTitle, section.description, section.path);
}
