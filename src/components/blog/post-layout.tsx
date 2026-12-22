import { bodyOf } from "@/content/blog";
import { findPost, formatDate, sectionOf, type Post } from "@/data/blog";
import { postSchema } from "@/components/blog/blog-schema";
import { BlogShell, CtaLink, SectionCta } from "@/components/blog/blog-shell";
import { PostGrid, SectionPill } from "@/components/blog/post-card";
import { readMinutes } from "@/components/blog/read-time";

/** Set to true to add FAQPage JSON-LD to every post. */
const POST_FAQ_SCHEMA: boolean = false;

function Title({ title, accent }: { title: string; accent: string }) {
  const at = title.indexOf(accent);
  if (!accent || at < 0) return <h1>{title}</h1>;
  return (
    <h1>
      {title.slice(0, at)}
      <span className="mark">{accent}</span>
      {title.slice(at + accent.length)}
    </h1>
  );
}

/** Every post renders through here, in this order. No part is optional. */
export function PostLayout({ post }: { post: Post }) {
  const section = sectionOf(post.section);
  const Body = bodyOf(post.slug);
  const related = post.related.map(findPost).filter((item) => item !== undefined);

  return (
    <BlogShell schema={postSchema(post, POST_FAQ_SCHEMA)}>
      <article>
        <header className="wrap post-hero">
          <a className="post-back" href={section.path}>
            <span aria-hidden="true">←</span> {section.label}
          </a>
          <SectionPill section={section} />
          <Title title={post.title} accent={post.accent} />
          <p className="post-meta">
            <a href="/#story">Ryan Pon</a> · <time dateTime={post.datePublished}>{formatDate(post.datePublished)}</time> ·{" "}
            {readMinutes(post.slug)} min read · Edmonton, AB
          </p>
        </header>

        <div className="wrap">
          <div className="post-shot post-cover">
            <img
              src={post.cover.src}
              srcSet={`${post.cover.src800} 800w, ${post.cover.src} 1920w`}
              sizes="(min-width: 1360px) 1280px, 100vw"
              alt={post.cover.alt}
              width={1920}
              height={840}
              fetchPriority="high"
            />
            {post.cover.concept ? <span className="concept-tag">Concept render</span> : null}
          </div>
        </div>

        <div className="wrap">
          <div className="post-col">
            <div className="post-quick">
              <h2>Quick answer</h2>
              <p>{post.quick}</p>
            </div>

            <div className="post-body">
              <Body />
            </div>

            <blockquote className="post-field">
              <p className="kick">From the field</p>
              <p>{post.field}</p>
            </blockquote>

            <h2 className="post-h2">Common Questions</h2>
            <div className="post-faq">
              {post.faqs.map(({ q, a }) => (
                <details key={q}>
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>

            <div className="post-working">
              <h2>{section.workingHeading}</h2>
              <p>{post.working}</p>
              <CtaLink section={section} />
            </div>

            <div className="post-sources">
              <h2>Sources</h2>
              <ul>
                {post.sources.map(({ label, href, checked }) => (
                  <li key={label}>
                    {href ? (
                      <a href={href} target="_blank" rel="noreferrer">
                        {label}
                      </a>
                    ) : (
                      label
                    )}
                    {checked ? `, checked ${checked}` : null}
                  </li>
                ))}
              </ul>
            </div>

            <div className="post-author">
              <img
                src="/img/ryan-pon-edmonton-entrepreneur.webp"
                alt="Ryan Pon, owner of Landscape Specialists Ltd., in Edmonton"
                width={96}
                height={96}
                loading="lazy"
                decoding="async"
              />
              <div>
                <p className="post-author-name">Ryan Pon</p>
                <p>
                  Ryan Pon has run Landscape Specialists Ltd. in Edmonton since 2009. He builds websites, portals and AI
                  systems for his own company first, then for other trades.
                </p>
                <p className="post-author-links">
                  <a href="/#story">My story</a>
                  <a href="https://www.linkedin.com/in/theryanpon" target="_blank" rel="noreferrer">
                    LinkedIn
                  </a>
                  <a href="https://x.com/ryanpon" target="_blank" rel="noreferrer">
                    X
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </article>

      <div className="wrap post-related">
        <h2 className="post-h2">Keep reading</h2>
        <PostGrid posts={related} />
      </div>
      <SectionCta section={section} />
    </BlogShell>
  );
}
