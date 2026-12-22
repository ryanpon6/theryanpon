import { formatDate, sectionOf, type Post, type Section } from "@/data/blog";
import { readMinutes } from "@/components/blog/read-time";
import "@/blog.css";

export function SectionPill({ section }: { section: Section }) {
  return (
    <a className={`sec-pill ${section.pillStyle}`} href={section.path}>
      {section.label}
    </a>
  );
}

/** The one card style: index, sections, related posts and the "From the blog" strip. */
export function PostCard({ post, featured = false }: { post: Post; featured?: boolean }) {
  return (
    <article className={`post-card${featured ? " featured" : ""}`}>
      <img
        src={post.cover.src800}
        srcSet={`${post.cover.src800} 800w, ${post.cover.src} 1920w`}
        sizes={featured ? "(min-width: 861px) 60vw, 100vw" : "(min-width: 861px) 420px, 100vw"}
        alt={post.cover.alt}
        width={800}
        height={350}
        loading="lazy"
        decoding="async"
      />
      <div className="post-card-copy">
        <SectionPill section={sectionOf(post.section)} />
        <h3>
          <a href={`/blog/${post.slug}`}>{post.title}</a>
        </h3>
        <p>{post.excerpt}</p>
        <p className="post-card-meta">
          <time dateTime={post.datePublished}>{formatDate(post.datePublished)}</time> · {readMinutes(post.slug)} min read
        </p>
      </div>
    </article>
  );
}

export function PostGrid({ posts }: { posts: readonly Post[] }) {
  return (
    <div className="post-grid">
      {posts.map((post) => (
        <PostCard key={post.slug} post={post} />
      ))}
    </div>
  );
}
