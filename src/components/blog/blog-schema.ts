import { SITE } from "@/data/seo";
import { sectionOf, type Post, type Section } from "@/data/blog";

const PERSON_ID = `${SITE}#ryan`;

/** "/blog" to "https://theryanpon.com/blog" */
export const absolute = (path: string) => new URL(path, SITE).href;
export const postUrl = (post: Post) => absolute(`/blog/${post.slug}`);

function breadcrumbs(items: [name: string, url: string][]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, item], index) => ({ "@type": "ListItem", position: index + 1, name, item })),
  };
}

export function postSchema(post: Post, withFaq: boolean) {
  const section = sectionOf(post.section);
  const url = postUrl(post);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${url}#post`,
        headline: post.title,
        description: post.description,
        image: absolute(post.cover.src),
        datePublished: post.datePublished,
        dateModified: post.dateModified,
        author: {
          "@type": "Person",
          "@id": PERSON_ID,
          name: "Ryan Pon",
          url: SITE,
          sameAs: ["https://www.linkedin.com/in/theryanpon", "https://x.com/ryanpon"],
        },
        publisher: { "@id": PERSON_ID },
        mainEntityOfPage: url,
        url,
        inLanguage: "en-CA",
        articleSection: section.label,
      },
      breadcrumbs([
        ["Home", SITE],
        ["Blog", absolute("/blog")],
        [section.label, absolute(section.path)],
        [post.title, url],
      ]),
      ...(withFaq
        ? [
            {
              "@type": "FAQPage",
              "@id": `${url}#faq`,
              mainEntity: post.faqs.map(({ q, a }) => ({
                "@type": "Question",
                name: q,
                acceptedAnswer: { "@type": "Answer", text: a },
              })),
            },
          ]
        : []),
    ],
  };
}

/** Schema for /blog, or for one section page when a section is given. */
export function listSchema(name: string, description: string, posts: readonly Post[], section?: Section) {
  const url = absolute(section?.path ?? "/blog");
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${url}#webpage`,
        url,
        name,
        description,
        inLanguage: "en-CA",
        isPartOf: { "@id": `${SITE}#website` },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: posts.map((post, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: post.title,
            url: postUrl(post),
          })),
        },
      },
      breadcrumbs([
        ["Home", SITE],
        ["Blog", absolute("/blog")],
        ...(section ? [[section.label, url] as [string, string]] : []),
      ]),
    ],
  };
}
