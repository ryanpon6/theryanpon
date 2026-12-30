import { createFileRoute } from "@tanstack/react-router";
import { FixPage } from "@/components/fix-page";

const TITLE = "Ryan Pon | Websites and Simple Business Apps, Edmonton";
const DESCRIPTION =
  "I build websites that get found on Google and one simple app (a CRM) for quotes, schedules, customers and invoices. For Edmonton trades and small businesses.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [{ title: TITLE }, { name: "description", content: DESCRIPTION }],
    links: [
      { rel: "canonical", href: "https://theryanpon.com/" },
      { rel: "preload", as: "image", href: "/img/hero-background-crisp.webp" },
      { rel: "preload", as: "image", href: "/img/hero-foreground-crisp.webp" },
      { rel: "preload", as: "image", href: "/img/ryan-pon-signature.webp" },
    ],
  }),
  component: Home,
});

function Home() {
  return <FixPage />;
}
