import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import appCss from "../styles.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      {
        title: "Ryan Pon | Edmonton AI Automation, Web Design & Business Fixer",
      },
      {
        name: "description",
        content:
          "Ryan Pon is an Edmonton entrepreneur who fixes what slows a business down: AI automation, websites, quoting systems, client portals, apps and marketing.",
      },
      { name: "author", content: "Ryan Pon" },
      {
        name: "robots",
        content: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
      },
      { name: "theme-color", content: "#F2EEE6" },
      // og:* and twitter:card/title/image/description are injected by the platform
      // (scripts/grok-pwa-shared.mjs, fed by src/lib/og/site.json). These two are not.
      { name: "twitter:site", content: "@ryanpon" },
      { name: "twitter:creator", content: "@ryanpon" },
    ],
    links: [
      { rel: "canonical", href: "https://theryanpon.com/" },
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
