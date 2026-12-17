import { createFileRoute } from "@tanstack/react-router";
import { AboutPage } from "@/components/about-page";

const URL = "https://theryanpon.com/about";
const TITLE = "About Ryan Pon | Edmonton Contractor Since 2009";
const DESCRIPTION =
  "Ryan Pon has run Landscape Specialists in Edmonton since 2009. Now he helps contractors ready to scale fix their systems, starting with a Company Review.";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [{ title: TITLE }, { name: "description", content: DESCRIPTION }],
    links: [{ rel: "canonical", href: URL }],
  }),
  component: AboutPage,
});
