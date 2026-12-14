import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import { SENTRY_ENVIRONMENT_META, sentryEnvironment } from "@/lib/sentry-public.mjs";
import appCss from "../styles.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: SENTRY_ENVIRONMENT_META, content: sentryEnvironment() },
      {
        title: "Ryan Pon | AI Automation & Websites for Edmonton Small Businesses",
      },
      {
        name: "description",
        content:
          "Edmonton business owner since 2009. I help small businesses hand off quotes, follow-ups, booking and paperwork to AI, tested on my own company first.",
      },
      { name: "author", content: "Ryan Pon" },
      { name: "geo.region", content: "CA-AB" },
      { name: "geo.placename", content: "Edmonton" },
      {
        name: "robots",
        content: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
      },
      { name: "theme-color", content: "#0F445C" },
      // og:* and twitter:card/title/image/description are injected by the platform
      // (scripts/grok-pwa-shared.mjs, fed by src/lib/og/site.json). These two are not.
      { name: "twitter:site", content: "@ryanpon" },
      { name: "twitter:creator", content: "@ryanpon" },
    ],
    links: [
      { rel: "icon", type: "image/png", href: "/favicon.png" },
      { rel: "stylesheet", href: appCss },
      { rel: "manifest", href: "/__grok/manifest.webmanifest" },
      { rel: "apple-touch-icon", href: "/__grok/icon-180.png" },
      {
        rel: "preconnect",
        href: "https://fonts.googleapis.com",
      },
      {
        rel: "preconnect",
        href: "https://fonts.gstatic.com",
        crossOrigin: "anonymous",
      },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Unbounded:wght@500;700;800&family=Inter+Tight:wght@400;500;600&display=swap",
      },
    ],
    // Google Analytics 4 (theryanpon.com). gtag.js only, loaded once.
    scripts: [
      { src: "https://www.googletagmanager.com/gtag/js?id=G-40TJ0E2G08", async: true },
      {
        children:
          "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-40TJ0E2G08');",
      },
    ],
  }),
  component: () => (
    <html lang="en-CA" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        <PreviewHostBridge />
        <AuthProvider>
          <Outlet />
        </AuthProvider>
        <Scripts />
      </body>
    </html>
  ),
});
