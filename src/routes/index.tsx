import { createFileRoute } from "@tanstack/react-router";
import { FixPage } from "@/components/fix-page";

export const Route = createFileRoute("/")({
  head: () => ({
    links: [{ rel: "canonical", href: "https://theryanpon.com/" }],
  }),
  component: Home,
});

function Home() {
  return <FixPage />;
}
