import { createFileRoute } from "@tanstack/react-router";
import { sectionHead } from "@/components/blog/blog-head";
import { SectionPage } from "@/components/blog/list-pages";

export const Route = createFileRoute("/blog/contractors")({
  head: () => sectionHead("contractors"),
  component: () => <SectionPage sectionKey="contractors" />,
});
