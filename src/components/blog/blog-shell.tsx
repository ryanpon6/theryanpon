import type { ReactNode } from "react";
import type { Section } from "@/data/blog";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import "@/fix.css";
import "@/blog.css";

/** Header, schema and footer shared by every blog page. */
export function BlogShell({ schema, children }: { schema: object; children: ReactNode }) {
  return (
    <div className="fix pv bl">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <SiteNav
        scrolled
        links={[
          { href: "/blog", label: "Blog" },
          { href: "/blog/contractors", label: "For Contractors" },
          { href: "/blog/homeowners", label: "For Homeowners" },
          { href: "/about", label: "About" },
        ]}
        cta={{ href: "/ai-for-contractors#review", label: "Book a company review", className: "book" }}
        hireHref="/ai-for-contractors#review"
      />
      <main>{children}</main>
      <SiteFooter />
    </div>
  );
}

export function CtaLink({ section }: { section: Section }) {
  const { href, label } = section.cta;
  const external = href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {};
  return (
    <a className="pill" href={href} {...external}>
      {label} <span aria-hidden="true">→</span>
    </a>
  );
}

export function SectionCta({ section }: { section: Section }) {
  return (
    <section className="cta">
      <div className="wrap">
        <div className="box">
          <div>
            <h2>{section.cta.heading}</h2>
            <p className="cta-sub">{section.cta.body}</p>
          </div>
          <div className="links">
            <CtaLink section={section} />
          </div>
        </div>
      </div>
    </section>
  );
}
