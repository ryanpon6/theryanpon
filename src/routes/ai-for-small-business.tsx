import { createFileRoute } from "@tanstack/react-router";
import { SmallBusinessPage } from "@/components/small-business-page";

const URL = "https://theryanpon.com/ai-for-small-business";
const TITLE = "AI for Small Business in Edmonton | Ryan Pon";
const DESCRIPTION =
  "Can AI actually help your business? A plain-English answer from an Edmonton owner who tested it on his own company. Ask a quick question or book a Fixed-price review.";

export const Route = createFileRoute("/ai-for-small-business")({
  head: () => ({
    meta: [{ title: TITLE }, { name: "description", content: DESCRIPTION }],
    links: [{ rel: "canonical", href: URL }],
  }),
  component: SmallBusinessPage,
});
