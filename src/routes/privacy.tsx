import { createFileRoute, Link } from "@tanstack/react-router";
import "@/fix.css";

const URL = "https://theryanpon.com/privacy";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy | Ryan Pon" },
      {
        name: "description",
        content:
          "How theryanpon.com handles visits. No forms. Google Analytics, Google Fonts, Vercel hosting, and how to ask Ryan Pon about your information.",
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
      <header className="top scrolled">
        <div className="wrap">
          <a className="logo" href="/">
            ryan pon
          </a>
          <a className="pill" href="mailto:hello@theryanpon.com">
            Email me
          </a>
        </div>
      </header>
      <main>
        <div className="wrap pv-body">
          <p className="kick">Privacy</p>
          <h1>How this site treats a visit.</h1>
          <p className="pv-updated">Updated December 4, 2026.</p>

          <h2>Who's responsible</h2>
          <p>
            This site is run by Ryan Pon, in Edmonton, Alberta. Privacy questions go to{" "}
            <a href="mailto:hello@theryanpon.com">hello@theryanpon.com</a>. That is also the only way to contact me from the site.
          </p>

          <h2>What gets collected</h2>
          <p>There are no forms, accounts, or shopping carts. You don't type anything into this site.</p>
          <p>A normal visit can leave two kinds of records:</p>
          <ul>
            <li>Server logs from the host: the page requested, the time, your IP address, and the browser you used.</li>
            <li>Visit counts from Google Analytics 4, which uses cookies.</li>
          </ul>
          <p>If you email me, I keep that email so I can reply. It is not stored by a form on this site.</p>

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

          <h2>Fonts, hosting, and one extra script</h2>
          <p>
            The typefaces are loaded from Google Fonts (fonts.googleapis.com and fonts.gstatic.com). Your browser requests those files from Google, and that request can include your IP address.
          </p>
          <p>
            The site is hosted by Vercel. The server logs stay on Vercel's servers. I do not download them or keep a copy on my own computer. Vercel deletes them on a short schedule: about an hour on its free plan, and longer only on a paid plan. I do not ask them to keep the logs any longer than that.
          </p>
          <p>
            Pages also load a script from grok.com, at https://grok.com/grok-app-builder/extensions.js. It is there because this site is published with the Grok app builder. Your browser requests that file from grok.com.
          </p>

          <h2>Outside Canada</h2>
          <p>
            I am in Canada. Google (Analytics and Fonts), Vercel, and grok.com are not. They process that visit information in the United States.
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
      <footer>
        <div className="wrap">
          <span>© {year} Ryan Pon · Edmonton, Alberta</span>
          <nav aria-label="Elsewhere">
            <Link to="/">Home</Link>
            <Link to="/ai-for-contractors">AI for contractors</Link>
            <a href="mailto:hello@theryanpon.com">hello@theryanpon.com</a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
