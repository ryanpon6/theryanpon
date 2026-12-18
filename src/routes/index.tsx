import { createFileRoute } from "@tanstack/react-router";
import { FixPage } from "@/components/fix-page";

const TITLE = "Ryan Pon | Edmonton Contractor & Business Systems Builder";
const DESCRIPTION =
  "Edmonton contractor since 2009. I build trades a website that gets found on Google and their own custom CRM, with no monthly fee from me.";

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
