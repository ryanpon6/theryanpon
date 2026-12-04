import { createFileRoute } from "@tanstack/react-router";
import { ContractorsPage } from "@/components/contractors-page";

const URL = "https://theryanpon.com/ai-for-contractors";
const TITLE = "AI for Contractors & Trades in Edmonton | Ryan Pon";
const DESCRIPTION =
  "Edmonton contractor since 2009 helping trades with AI: estimates, timesheets, accounting automation, scheduling, portals and full website builds that win clients.";

export const Route = createFileRoute("/ai-for-contractors")({
  head: () => ({
    meta: [{ title: TITLE }, { name: "description", content: DESCRIPTION }],
    links: [{ rel: "canonical", href: URL }],
  }),
  component: ContractorsPage,
});
