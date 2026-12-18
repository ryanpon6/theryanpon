import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteNav } from "@/components/site-nav";
import "@/fix.css";

const URL = "https://theryanpon.com/privacy";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy | Ryan Pon" },
      {
        name: "description",
        content:
          "How theryanpon.com handles visits. Two forms email Ryan Pon. Google Analytics, Google Fonts, Cloudflare hosting, and how to ask about your information.",
      },
    ],
    links: [{ rel: "canonical", href: URL }],
  }),
  component: PrivacyPage,
});

function PrivacyPage() {
  const year = new Date().getFullYear();
  return (
    <div className="fix pv">
      <SiteNav
        scrolled
        links={[
          { href: "/about", label: "About" },
          { href: "/privacy", label: "Privacy", current: true },
        ]}
        cta={{ href: "mailto:hello@theryanpon.com", label: "Email me" }}
        hireHref="/ai-for-contractors#review"
      />
      <main>
        <div className="wrap pv-body">
          <p className="kick">Privacy</p>
          <h1>How this site treats a visit.</h1>
          <p className="pv-updated">Updated December 18, 2026.</p>

          <h2>Who's responsible</h2>
          <p>
            This site is run by Ryan Pon, in Edmonton, Alberta. Privacy questions go to{" "}
            <a href="mailto:hello@theryanpon.com">hello@theryanpon.com</a>. You can also use the short question form on the{" "}
            <a href="/ai-for-small-business#ask">small business page</a>, or the Company Review form on the{" "}
            <a href="/ai-for-contractors#review">contractors page</a>. When you send either form, what you type is saved in a private Google Sheet and emailed to me, both in my Google Workspace account. I use them to reply to you. The short question asks for your name, your company, an email, an optional website, an optional phone, the type of business, and what eats most of your time. The Company Review form asks for your name, company, website, email, phone, type of business, your trade if you are in construction, and a note.
          </p>

          <h2>What gets collected</h2>
          <p>There are no accounts or shopping carts. The only things you type into this site are those two forms.</p>
          <p>A normal visit can leave three kinds of records:</p>
          <ul>
            <li>Server logs from the host: the page requested, the time, your IP address, and the browser you used.</li>
            <li>Visit counts from Google Analytics 4, which uses cookies.</li>
            <li>Error and speed reports from Sentry, described below.</li>
          </ul>
          <p>If you email me, I keep that email so I can reply. Both forms are stored in a private Google Sheet and my email, not on this site's host.</p>

          <h2>Google Analytics</h2>
          <p>
            The site uses Google Analytics 4, measurement ID G-40TJ0E2G08. Google may set cookies (including ones named _ga) to tell a new visit from a return visit and to see which pages are used. I use that to see if the site is being read.
          </p>
          <p>
            To opt out, you can install{" "}
            <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noreferrer">
              Google's Analytics opt-out browser add-on
            </a>
            , or block cookies for theryanpon.com in your browser. There is no separate cookie banner on this site.
          </p>

          <h2>Fonts, hosting, and extra scripts</h2>
          <p>
            The typefaces are loaded from Google Fonts (fonts.googleapis.com and fonts.gstatic.com). Your browser requests those files from Google, and that request can include your IP address.
          </p>
          <p>
            The site is hosted by Cloudflare. The server logs stay on Cloudflare's servers. I do not download them or keep a copy on my own computer. I do not ask Cloudflare to keep them longer than its normal schedule.
          </p>
          <p>
            Pages also load a script from grok.com, at https://grok.com/grok-app-builder/extensions.js. It is there because this site is published with the Grok app builder. Your browser requests that file from grok.com.
          </p>
          <p>
            The site also uses Sentry to tell me when a page breaks. If an error happens, and for about 1 in 10 page loads, your browser or the site's server sends Sentry a report with the error, the page address (with anything after a "?" removed), your browser and device type, how long the page took to load, and a rough location (country and city) that Sentry works out from your connection. We've set Sentry not to store your IP address, the report doesn't include what you type into the forms, and Sentry deletes reports automatically after 30 days.
          </p>

          <h2>Outside Canada</h2>
          <p>
            I am in Canada. Google (Analytics and Fonts), Cloudflare, Sentry, and grok.com are not. They process that visit information in the United States. Google also processes both forms (the Sheet and email) in the United States.
          </p>

          <h2>Ask to see it, or fix it</h2>
          <p>
            Email hello@theryanpon.com and ask, in writing, to see the personal information I have about you, or to correct it. I will answer in writing.
          </p>
          <p>
            You can also ask, in writing, for a written description of these practices. This page is that description. If you want a copy sent to you, email me and I will send it.
          </p>
        </div>
      </main>
      <section className="cta">
        <div className="wrap">
          <div className="box">
            <h2>Want a quick look at your company?</h2>
            <div className="links">
              <a className="pill" href="/ai-for-contractors#review">
                Book a company review <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </div>
      </section>
      <footer>
        <div className="wrap">
          <span>© {year} Ryan Pon · Edmonton, Alberta</span>
          <nav aria-label="Elsewhere">
            <Link to="/">Home</Link>
            <Link to="/ai-for-small-business">AI for small business</Link>
            <Link to="/ai-for-contractors">AI for contractors</Link>
            <a href="mailto:hello@theryanpon.com">hello@theryanpon.com</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
