import { wrapFetchWithSentry } from "@sentry/tanstackstart-react";
import handler, { createServerEntry } from "@tanstack/react-start/server-entry";
import type { ServerEntry } from "@tanstack/react-start/server-entry";
import { shareSite } from "./data/blog-share.ts";
import { redirectTarget } from "./lib/legacy-redirects.ts";
import { createHeadInjector, renderWebManifest } from "../scripts/grok-pwa-shared.mjs";
import { grokOgIdentity } from "virtual:grok-og-identity";

// instrument.server.mjs is not imported here. The Vite plugin loads it when
// the server build starts, which is earlier than this entry. Importing it
// again initializes the SDK twice.

function requestHost(request: Request): string {
  return (
    request.headers.get("x-forwarded-host") ??
    request.headers.get("host") ??
    new URL(request.url).host
  );
}

function redirectResponse(request: Request): Response | null {
  const target = redirectTarget(
    request.url,
    request.headers.get("host"),
    request.headers.get("x-forwarded-host"),
  );
  if (!target) return null;
  return Response.redirect(target, 301);
}

function manifestResponse(request: Request): Response | null {
  if ((request.method ?? "GET").toUpperCase() !== "GET") return null;
  const path = new URL(request.url).pathname;
  if (path !== "/__grok/manifest.webmanifest" && path !== "/__grok/manifest.json") return null;
  return new Response(renderWebManifest(requestHost(request)), {
    headers: {
      "content-type": "application/manifest+json; charset=utf-8",
      "cache-control": "no-cache",
    },
  });
}

/**
 * Same head pass the Nitro middleware used to run: OG/Twitter tags from the
 * baked site identity, plus the PWA manifest link and extensions.js.
 * Tags also live in `__root.tsx`, so a response still has the share card if
 * this stream cannot be transformed.
 */
function injectDocumentHead(response: Response, request: Request): Response {
  if (
    !response.body ||
    !String(response.headers.get("content-type") ?? "").includes("text/html") ||
    response.headers.get("content-encoding")
  ) {
    return response;
  }
  const injector = createHeadInjector({
    host: requestHost(request),
    // Blog pages have their own link preview. Every other page keeps the home page card.
    site: shareSite(new URL(request.url).pathname, grokOgIdentity.site),
  });
  const transformed = response.body.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        for (const out of injector.push(chunk)) controller.enqueue(out);
      },
      flush(controller) {
        for (const out of injector.flush()) controller.enqueue(out);
      },
    }),
  );
  const headers = new Headers(response.headers);
  headers.delete("content-length");
  return new Response(transformed, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

type AssetBinding = {
  fetch(request: Request): Promise<Response>;
};

/**
 * Static files and `_redirects` live on the assets binding. With
 * `run_worker_first`, the Worker sees those requests first so it can send
 * www to the apex, then hands the rest back to the binding.
 */
async function staticAsset(
  request: Request,
  env: { ASSETS?: AssetBinding } | undefined,
): Promise<Response | null> {
  const assets = env?.ASSETS;
  if (!assets) return null;
  const method = (request.method ?? "GET").toUpperCase();
  if (method !== "GET" && method !== "HEAD") return null;
  const asset = await assets.fetch(request);
  if (asset.status === 404) {
    await asset.body?.cancel();
    return null;
  }
  return asset;
}

const requestHandler: ServerEntry = wrapFetchWithSentry({
  async fetch(request: Request, env?: { ASSETS?: AssetBinding }) {
    const redirected = redirectResponse(request);
    if (redirected) return redirected;
    const manifest = manifestResponse(request);
    if (manifest) return manifest;
    const asset = await staticAsset(request, env);
    if (asset) return asset;
    const response = await handler.fetch(request);
    try {
      return injectDocumentHead(response, request);
    } catch (error) {
      console.error("share card injector failed", error);
      return response;
    }
  },
} as ServerEntry);

export default createServerEntry(requestHandler);
