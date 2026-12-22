import { createFileRoute } from "@tanstack/react-router";
import { blogHead } from "@/components/blog/blog-head";
import { BlogIndex } from "@/components/blog/list-pages";

export const Route = createFileRoute("/blog/")({
  head: blogHead,
  component: BlogIndex,
});
