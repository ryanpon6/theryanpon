import { createFileRoute } from "@tanstack/react-router";
import { FixPage } from "@/components/fix-page";

const TITLE = "Ryan Pon | AI Automation & Websites for Edmonton Small Businesses";
const DESCRIPTION =
  "Edmonton business owner since 2009. I help small businesses hand off quotes, follow-ups, booking and paperwork to AI, tested on my own company first.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [{ title: TITLE }, { name: "description", content: DESCRIPTION }],
    links: [
      { rel: "canonical", href: "https://theryanpon.com/" },
      { rel: "preload", as: "image", href: "/img/hero-background-crisp.webp" },
      { rel: "preload", as: "image", href: "/img/hero-foreground-crisp.webp" },
    ],
  }),
  component: Home,
});

function Home() {
  return <FixPage />;
}
