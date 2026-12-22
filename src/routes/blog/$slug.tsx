import { createFileRoute, notFound } from "@tanstack/react-router";
import { postUrl } from "@/components/blog/blog-schema";
import { PostLayout } from "@/components/blog/post-layout";
import { findPost, sectionOf } from "@/data/blog";

export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => {
    if (!findPost(params.slug)) throw notFound();
  },
  head: ({ params }) => {
    const post = findPost(params.slug);
    if (!post) return { meta: [{ title: "Not found | Ryan Pon" }, { name: "robots", content: "noindex" }] };
    return {
      meta: [
        { title: `${post.seoTitle} | Ryan Pon` },
        { name: "description", content: post.description },
        { property: "article:published_time", content: post.datePublished },
        { property: "article:modified_time", content: post.dateModified },
        { property: "article:section", content: sectionOf(post.section).label },
        { property: "article:author", content: "https://theryanpon.com/" },
      ],
      links: [{ rel: "canonical", href: postUrl(post) }],
    };
  },
  component: PostRoute,
});

function PostRoute() {
  const post = findPost(Route.useParams().slug);
  return post ? <PostLayout post={post} /> : null;
}
