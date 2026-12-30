import { createFileRoute, notFound } from "@tanstack/react-router";
import { AiHoursResult } from "@/components/ai-hours-result";
import { parseBucketId, resultShare } from "@/data/ai-hours";

export const Route = createFileRoute("/ai-hours/r/$bucket")({
  loader: ({ params }) => {
    if (!parseBucketId(params.bucket)) throw notFound();
  },
  head: ({ params }) => {
    const card = resultShare(params.bucket);
    if (!card) return { meta: [{ title: "Not found | Ryan Pon" }, { name: "robots", content: "noindex" }] };
    return {
      meta: [
        { title: `${card.title} | Ryan Pon` },
        { name: "description", content: card.description },
      ],
      links: [{ rel: "canonical", href: card.url }],
    };
  },
  component: ResultRoute,
});

function ResultRoute() {
  const { bucket } = Route.useParams();
  return parseBucketId(bucket) ? <AiHoursResult bucketId={bucket} /> : null;
}
