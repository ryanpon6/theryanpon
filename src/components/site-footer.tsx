import { useRouterState } from "@tanstack/react-router";

function pathOf(pathname: string) {
  if (pathname.length > 1 && pathname.endsWith("/")) return pathname.slice(0, -1);
  return pathname;
}

function current(pathname: string, href: string) {
  return pathOf(href) === pathname ? "page" : undefined;
}

export function SiteFooter() {
  const pathname = pathOf(useRouterState({ select: (state) => state.location.pathname }));
  const year = new Date().getFullYear();

  return (
    <footer>
      <div className="wrap">
        <p className="foot-copy">© {year} Ryan Pon · Edmonton, Alberta</p>
        <nav className="social" aria-label="Elsewhere">
          <div className="foot-row">
            <a href="https://www.instagram.com/ryan_keaton_pon/" target="_blank" rel="noreferrer" aria-label="Instagram">
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
              </svg>
            </a>
            <a href="https://www.facebook.com/ryan.pon.1" target="_blank" rel="noreferrer" aria-label="Facebook">
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor">
                <path d="M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H8v3h2v7h3v-7h2.6l.4-3H13v-2c0-.6.4-1 1-1z" />
              </svg>
            </a>
            <a href="https://www.linkedin.com/in/theryanpon" target="_blank" rel="noreferrer" aria-label="LinkedIn">
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor">
                <path d="M6.5 9H3.7v11h2.8V9zM5.1 3.3A1.7 1.7 0 1 0 5.1 6.7 1.7 1.7 0 0 0 5.1 3.3zM20.3 13.4c0-3.1-1.6-4.6-3.8-4.6-1.8 0-2.6 1-3.1 1.7V9H10.6c0 1.3 0 11 0 11h2.8v-6.1c0-.3 0-.7.1-1 .3-.7.9-1.4 2-1.4 1.4 0 2 1.1 2 2.6V20h2.8v-6.6z" />
              </svg>
            </a>
            <a href="https://blabara.com/" target="_blank" rel="noreferrer">
              Blabara
            </a>
            <a href="https://nextaibreakout.com/" target="_blank" rel="noreferrer">
              NextAiBreakout
            </a>
          </div>
          <div className="foot-row">
            <a href="/about" aria-current={current(pathname, "/about")}>
              About
            </a>
            <a href="/blog" aria-current={current(pathname, "/blog")}>
              Blog
            </a>
            <a href="/ai-for-small-business" aria-current={current(pathname, "/ai-for-small-business")}>
              AI for small business
            </a>
            <a href="/ai-for-contractors" aria-current={current(pathname, "/ai-for-contractors")}>
              AI for contractors
            </a>
          </div>
          <div className="foot-row">
            <a href="/privacy" aria-current={current(pathname, "/privacy")}>
              Privacy
            </a>
            <a href="https://landscapespecialists.ca/" target="_blank" rel="noreferrer">
              Landscape Specialists
            </a>
          </div>
        </nav>
      </div>
    </footer>
  );
}
