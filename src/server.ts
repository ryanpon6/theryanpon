import { wrapFetchWithSentry } from "@sentry/tanstackstart-react";
import handler, { createServerEntry } from "@tanstack/react-start/server-entry";
import type { ServerEntry } from "@tanstack/react-start/server-entry";

// instrument.server.mjs is not imported here. The Vite plugin loads it when
// the Nitro server starts, which is earlier than this entry. Importing it
// again initializes the SDK twice.

const requestHandler: ServerEntry = wrapFetchWithSentry({
  fetch(request, opts) {
    return handler.fetch(request, opts);
  },
});

export default createServerEntry(requestHandler);
