import { createFileRoute } from "@tanstack/react-router";
import { PlanPage } from "@/components/plan-page";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return <PlanPage />;
}