import type { ComponentType } from "react";
import type { PostSlug } from "@/data/blog";
import WhatIsACrmBody from "./what-is-a-crm-plain-english-guide";
import WhatIsAClientPortalBody from "./what-is-a-client-portal-contractors";
import WhatCanAiDoBody from "./what-can-ai-do-small-business-edmonton";
import CrmBody from "./why-im-building-my-own-crm";
import LawnQuoteBody from "./lawn-maintenance-quote-what-to-check-edmonton";
import RentVsOwnBody from "./rent-vs-own-ai-tool-small-business";

/** One body per post. A post in src/data/blog.ts without an entry here fails the typecheck. */
const BODIES: Record<PostSlug, ComponentType> = {
  "what-is-a-crm-plain-english-guide": WhatIsACrmBody,
  "what-is-a-client-portal-contractors": WhatIsAClientPortalBody,
  "what-can-ai-do-small-business-edmonton": WhatCanAiDoBody,
  "why-im-building-my-own-crm": CrmBody,
  "rent-vs-own-ai-tool-small-business": RentVsOwnBody,
  "lawn-maintenance-quote-what-to-check-edmonton": LawnQuoteBody,
};

export function bodyOf(slug: string): ComponentType {
  const body = BODIES[slug as PostSlug];
  if (!body) throw new Error(`No body for blog post: ${slug}`);
  return body;
}
