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
 * production and preview come from the host that built the app. Vercel sets
 * `VERCEL_ENV`. Workers Builds sets `WORKERS_CI` / `WORKERS_CI_BRANCH`, and
 * Pages sets `CF_PAGES` / `CF_PAGES_BRANCH`. Anything else uses `NODE_ENV`,
 * and a production build with no branch name is `"production"`.
 *
 * On the client this reads the meta tag rendered by the server. Vite replaces
 * `process.env.SENTRY_ENVIRONMENT` at build time so the Worker runtime does
 * not need the CI variables. The release is separate: the Sentry Vite plugin
 * writes a `sentry-release` meta tag from the commit SHA.
 *
 * @returns {"production" | "preview" | "development"}
 */
export function sentryEnvironment() {
  const fromDom = readEnvironmentMeta();
  if (fromDom) return fromDom;
  const baked = readBakedEnvironment();
  if (baked) return baked;
  return resolveSentryEnvironment(readProcessEnv());
}

/**
 * Commit SHA for the Sentry release, in the order the host might set it.
 * Empty when none are set so the Vite plugin can still use the local git SHA.
 *
 * @param {NodeJS.ProcessEnv} [env]
 * @returns {string | undefined}
 */
export function sentryReleaseName(env = readProcessEnv()) {
  for (const key of [
    "SENTRY_RELEASE",
    "VERCEL_GIT_COMMIT_SHA",
    "CF_PAGES_COMMIT_SHA",
    "WORKERS_CI_COMMIT_SHA",
  ]) {
    const value = String(env[key] ?? "").trim();
    if (value && value !== key) return value;
  }
  return undefined;
}

/**
 * @param {NodeJS.ProcessEnv} [env]
 * @returns {"production" | "preview" | "development"}
 */
export function resolveSentryEnvironment(env = readProcessEnv()) {
  const named = String(env.SENTRY_ENVIRONMENT || env.VERCEL_ENV || "").trim();
  if (named === "production" || named === "preview" || named === "development") return named;
  const onCi = Boolean(
    env.WORKERS_CI === "1" ||
      env.CF_PAGES === "1" ||
      env.WORKERS_CI_COMMIT_SHA ||
      env.CF_PAGES_COMMIT_SHA,
  );
  if (onCi) {
    const branch = String(env.WORKERS_CI_BRANCH || env.CF_PAGES_BRANCH || "").trim();
    if (!branch) return "production";
    return branch === "main" || branch === "master" ? "production" : "preview";
  }
  if (env.NODE_ENV === "production") return "production";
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

function readProcessEnv() {
  if (typeof process === "undefined" || typeof process.env === "undefined") return {};
  return process.env;
}

/** Vite `define` replaces this access in the built client and server. */
function readBakedEnvironment() {
  if (typeof process === "undefined" || typeof process.env === "undefined") return;
  const value = process.env.SENTRY_ENVIRONMENT;
  if (value === "production" || value === "preview" || value === "development") return value;
}
