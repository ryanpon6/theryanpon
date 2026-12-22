import { sectionOf, type SectionKey } from "@/data/blog";
import { absolute } from "@/components/blog/blog-schema";

export const BLOG_TITLE = "Blog: AI, CRMs and Lawn Care";
export const BLOG_DESCRIPTION =
  "Ryan Pon writes about AI, CRMs and websites for contractors, and lawn maintenance for Edmonton homeowners. Plain answers from someone who still runs a crew.";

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
