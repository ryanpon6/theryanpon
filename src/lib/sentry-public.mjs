/**
 * Shared Sentry settings for the browser and the server.
 *
 * The DSN is a public client key. `SENTRY_AUTH_TOKEN` is not read here.
 */

export const SENTRY_DSN =
  "https://e949badd9b067703a32c8a3e08d0c20d@o4512597903343616.ingest.us.sentry.io/4512597913042944";

/** Meta tag the document shell writes so the client can read the environment after SSR. */
export const SENTRY_ENVIRONMENT_META = "sentry-environment";

export const SENTRY_IGNORE_ERRORS = [
  "ResizeObserver loop limit exceeded",
  "ResizeObserver loop completed with undelivered notifications",
];

/**
 * production and preview come from Vercel. Everything else, including local
 * dev, is development so those events stay out of the production environment.
 *
 * On the client this reads the meta tag rendered by the server. The release
 * is separate: the Sentry Vite plugin writes a `sentry-release` meta tag
 * from `VERCEL_GIT_COMMIT_SHA` without putting the SHA in the client chunks.
 *
 * @returns {"production" | "preview" | "development"}
 */
export function sentryEnvironment() {
  const fromDom = readEnvironmentMeta();
  if (fromDom) return fromDom;
  const vercel = readVercelEnv();
  if (vercel === "production" || vercel === "preview") return vercel;
  return "development";
}

/**
 * Drop user identity and query strings. Auth redirects put state in the query,
 * and SDK 11 collects user info unless `dataCollection.userInfo` is off.
 *
 * @param {import("@sentry/core").ErrorEvent} event
 * @returns {import("@sentry/core").ErrorEvent}
 */
export function scrubSentryEvent(event) {
  const request = event.request;
  if (request?.url) {
    const query = request.url.indexOf("?");
    if (query !== -1) request.url = request.url.slice(0, query);
  }
  if (request) delete request.query_string;
  delete event.user;
  return event;
}

/**
 * Errors and a 10% trace sample. No replay, no feedback, no profiling.
 * `sendDefaultPii` is the v10 name; SDK 11 uses `dataCollection` instead,
 * and both are set so identity stays off either way.
 *
 * `@sentry/tanstackstart-react` 11.27 (Node request-data integration and the
 * browser HttpContext integration) sends incoming headers and, on the server,
 * request bodies unless told not to. `httpHeaders: false` drops header names
 * and values, including X-Forwarded-For. `httpBodies: []` keeps the server
 * SDK from reading POST bodies, so the two forms are not included.
 * `cookies: false` is already honored there. This package does not set a
 * cookie, and the browser defaults do not enable the HttpClient integration
 * (the only browser integration that would read `document.cookie`).
 */
export function sentryInitOptions() {
  return {
    dsn: SENTRY_DSN,
    environment: sentryEnvironment(),
    sendDefaultPii: false,
    tracesSampleRate: 0.1,
    dataCollection: {
      userInfo: false,
      cookies: false,
      urlQueryParams: false,
      httpHeaders: false,
      httpBodies: [],
    },
    ignoreErrors: SENTRY_IGNORE_ERRORS,
    beforeSend: scrubSentryEvent,
  };
}

/** @returns {"production" | "preview" | "development" | undefined} */
function readEnvironmentMeta() {
  if (typeof document === "undefined" || typeof document.querySelector !== "function") return;
  const content = document
    .querySelector(`meta[name="${SENTRY_ENVIRONMENT_META}"]`)
    ?.getAttribute("content");
  if (content === "production" || content === "preview" || content === "development")
    return content;
}

function readVercelEnv() {
  if (typeof process === "undefined" || typeof process.env === "undefined") return;
  return process.env.VERCEL_ENV;
}
