import { createFileRoute } from "@tanstack/react-router";
import { ContractorsPage } from "@/components/contractors-page";

const URL = "https://theryanpon.com/ai-for-contractors";
const TITLE = "Contractor Websites & Custom CRM in Edmonton, AB | Ryan Pon";
const DESCRIPTION =
  "A website that gets found on Google and a custom CRM for Edmonton and Alberta trades. No monthly fee from me. Start with a $795 + GST Company Review.";

export const Route = createFileRoute("/ai-for-contractors")({
  head: () => ({
    meta: [{ title: TITLE }, { name: "description", content: DESCRIPTION }],
    links: [{ rel: "canonical", href: URL }],
  }),
  component: ContractorsPage,
});
