import { createFileRoute } from "@tanstack/react-router";
import { sectionHead } from "@/components/blog/blog-head";
import { SectionPage } from "@/components/blog/list-pages";

export const Route = createFileRoute("/blog/homeowners")({
  head: () => sectionHead("homeowners"),
  component: () => <SectionPage sectionKey="homeowners" />,
});
