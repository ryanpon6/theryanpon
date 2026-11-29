import { createFileRoute } from "@tanstack/react-router";
import { FixPage } from "@/components/fix-page";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return <FixPage />;
}