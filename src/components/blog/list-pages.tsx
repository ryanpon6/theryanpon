import { POSTS, SECTIONS, postsIn, sectionOf, type SectionKey } from "@/data/blog";
import { BLOG_DESCRIPTION, BLOG_TITLE } from "@/components/blog/blog-head";
import { listSchema } from "@/components/blog/blog-schema";
import { BlogShell, SectionCta } from "@/components/blog/blog-shell";
import { PostCard, PostGrid } from "@/components/blog/post-card";

function Filters({ current }: { current: string }) {
  const items = [{ path: "/blog", label: "All posts" }, ...SECTIONS];
  return (
    <nav className="blog-filters" aria-label="Blog sections">
      {items.map((item) => (
        <a key={item.path} href={item.path} aria-current={item.path === current ? "page" : undefined}>
          {item.label}
        </a>
      ))}
    </nav>
  );
}

export function BlogIndex() {
  const [newest, ...rest] = POSTS;
  return (
    <BlogShell schema={listSchema(BLOG_TITLE, BLOG_DESCRIPTION, POSTS)}>
      <div className="wrap blog-list">
        <p className="kick">Blog</p>
        <h1>
          For contractors and <span className="mark">homeowners.</span>
        </h1>
        <Filters current="/blog" />
        <h2 className="vh">Latest posts</h2>
        {newest ? <PostCard post={newest} featured /> : null}
        <PostGrid posts={rest} />
      </div>
    </BlogShell>
  );
}

export function SectionPage({ sectionKey }: { sectionKey: SectionKey }) {
  const section = sectionOf(sectionKey);
  const posts = postsIn(sectionKey);
  return (
    <BlogShell schema={listSchema(section.seoTitle, section.description, posts, section)}>
      <div className="wrap blog-list">
        <p className="kick">Blog</p>
        <h1>{section.label}</h1>
        <p className="blog-intro">{section.intro}</p>
        <Filters current={section.path} />
        <h2 className="vh">Posts</h2>
        <PostGrid posts={posts} />
      </div>
      <SectionCta section={section} />
    </BlogShell>
  );
}
