import { createFileRoute } from "@tanstack/react-router";
import { AiHoursPage } from "@/components/ai-hours-page";
import { landingShare } from "@/data/ai-hours";

const CARD = landingShare();

export const Route = createFileRoute("/ai-hours/")({
  head: () => ({
    meta: [
      { title: `${CARD.title} | Ryan Pon` },
      { name: "description", content: CARD.description },
    ],
    links: [{ rel: "canonical", href: CARD.url }],
  }),
  component: AiHoursPage,
});
