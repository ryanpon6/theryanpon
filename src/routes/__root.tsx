import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { AuthProvider } from "@/lib/auth/provider";
import { PreviewHostBridge } from "@/components/preview-host-bridge";
import appCss from "../styles.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Ryan Pon | Edmonton Entrepreneur, Web Designer and Problem Solver" },
      {
        name: "description",
        content:
          "Ryan Pon has run Landscape Specialists Ltd. in Edmonton since 2009. He fixes what slows a business down: websites, quoting, marketing, sales, apps and AI automation.",
      },
      { name: "theme-color", content: "#F2EEE6" },
      { property: "og:title", content: "Ryan Pon | I fix what slows a business down" },
      {
        property: "og:description",
        content:
          "Seventeen years running every job in my own company. Now I fix other people's. Websites, quoting, marketing, apps and AI automation.",
      },
      { property: "og:image", content: "https://theryanpon.grok.me/og.jpg" },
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
  }),
  component: () => (
    <html lang="en" suppressHydrationWarning>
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
