import assert from "node:assert/strict";
import { createRequire } from "node:module";
import http from "node:http";
import { readFileSync } from "node:fs";
import test from "node:test";
import { getDefaultIntegrations as getBrowserDefaultIntegrations } from "@sentry/browser";
import * as Sentry from "@sentry/tanstackstart-react";
import {
  resolveSentryEnvironment,
  sentryInitOptions,
  sentryReleaseName,
} from "../src/lib/sentry-public.mjs";

const require = createRequire(import.meta.url);
const sentryPackage = require("@sentry/tanstackstart-react/package.json");

const FORM_NAME = "Ada Lovelace";
const FORM_EMAIL = "ada@example.com";
const FORM_NOTE = "payroll-hours-note";
const FORWARDED_FOR = "203.0.113.50";
const COOKIE_VALUE = "super-secret-cookie";
const AUTH_TOKEN = "super-secret-token";
const SECRETS = [FORM_NAME, FORM_EMAIL, FORM_NOTE, FORWARDED_FOR, COOKIE_VALUE, AUTH_TOKEN];

test("sentry 11 init drops headers, cookies, and request bodies", () => {
  assert.match(sentryPackage.version, /^11\./);

  const options = sentryInitOptions();
  assert.equal(options.dataCollection.httpHeaders, false);
  assert.deepEqual(options.dataCollection.httpBodies, []);
  assert.equal(options.dataCollection.cookies, false);
  assert.equal(options.dataCollection.userInfo, false);
  assert.equal(options.dataCollection.urlQueryParams, false);
  assert.equal(options.sendDefaultPii, false);

  const browserIntegrations = getBrowserDefaultIntegrations({}).map((integration) => integration.name);
  assert.equal(browserIntegrations.includes("HttpClient"), false);
  assert.equal(browserIntegrations.includes("HttpContext"), true);
});

test("a posted form and its headers are not sent to Sentry", async () => {
  const envelopes = [];
  const client = Sentry.init({
    ...sentryInitOptions(),
    // Sample every server span so the test also sees span attributes.
    tracesSampleRate: 1,
    transport() {
      return {
        send(envelope) {
          envelopes.push(envelope);
          return Promise.resolve({});
        },
        flush() {
          return Promise.resolve(true);
        },
      };
    },
  });
  assert.ok(client);

  const resolved = client.getDataCollectionOptions();
  assert.equal(resolved.httpHeaders.request, false);
  assert.equal(resolved.httpHeaders.response, false);
  assert.deepEqual(resolved.httpBodies, []);
  assert.equal(resolved.cookies, false);
  assert.equal(client.getIntegrationByName("HttpClient"), undefined);
  assert.ok(client.getIntegrationByName("RequestData"));

  // Read with request.on("data") inside the request's async context. That is the
  // listener the Node SDK patches, and it is when a captured body is copied
  // onto the event. An `end` callback on its own runs outside that context,
  // so it would hide a body leak.
  const server = http.createServer(async (request, response) => {
    const chunks = [];
    await new Promise((resolve) => {
      request.on("data", (chunk) => chunks.push(chunk));
      request.on("end", resolve);
    });
    Buffer.concat(chunks);
    Sentry.captureException(new Error("privacy probe"));
    response.writeHead(500);
    response.end("no");
  });

  try {
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const { port } = server.address();
    await postForm(port, "/warmup");
    envelopes.length = 0;
    await postForm(port, "/_serverFn/sendReviewRequest?token=query-secret");
    await Sentry.flush(5000);

    const sent = JSON.stringify(envelopes);
    assert.match(sent, /privacy probe/);
    assert.match(sent, /\/_serverFn\/sendReviewRequest/);
    assert.equal(sent.includes("query-secret"), false);
    for (const secret of SECRETS) {
      assert.equal(sent.includes(secret), false, `sent payload included ${secret}`);
    }

    const events = envelopes.flatMap((envelope) => envelope[1].map((item) => item[1]));
    const errorEvent = events.find((event) => event?.exception);
    assert.ok(errorEvent);
    assert.equal(errorEvent.request?.data, undefined);
    assert.deepEqual(errorEvent.request?.headers ?? {}, {});
    assert.deepEqual(errorEvent.request?.cookies ?? {}, {});
    assert.equal(errorEvent.user, undefined);
  } finally {
    await Sentry.close(2000);
    await new Promise((resolve) => server.close(resolve));
  }
});

test("sentry release and environment follow Workers Builds as well as Vercel", () => {
  assert.equal(
    sentryReleaseName({
      VERCEL_GIT_COMMIT_SHA: "vercel-sha",
      WORKERS_CI_COMMIT_SHA: "workers-sha",
    }),
    "vercel-sha",
  );
  assert.equal(
    sentryReleaseName({ CF_PAGES_COMMIT_SHA: "pages-sha", WORKERS_CI_COMMIT_SHA: "workers-sha" }),
    "pages-sha",
  );
  assert.equal(sentryReleaseName({ WORKERS_CI_COMMIT_SHA: "workers-sha" }), "workers-sha");
  assert.equal(sentryReleaseName({ WORKERS_CI_COMMIT_SHA: "WORKERS_CI_COMMIT_SHA" }), undefined);
  assert.equal(resolveSentryEnvironment({ VERCEL_ENV: "preview", NODE_ENV: "production" }), "preview");
  assert.equal(
    resolveSentryEnvironment({ WORKERS_CI: "1", WORKERS_CI_BRANCH: "main" }),
    "production",
  );
  assert.equal(
    resolveSentryEnvironment({ WORKERS_CI: "1", WORKERS_CI_BRANCH: "cursor/cloudflare-workers" }),
    "preview",
  );
  assert.equal(resolveSentryEnvironment({ CF_PAGES: "1", CF_PAGES_BRANCH: "main" }), "production");
  assert.equal(resolveSentryEnvironment({ WORKERS_CI_COMMIT_SHA: "abc" }), "production");
  assert.equal(resolveSentryEnvironment({ NODE_ENV: "production" }), "production");
  assert.equal(resolveSentryEnvironment({ NODE_ENV: "development" }), "development");
  assert.equal(resolveSentryEnvironment({}), "development");
});

test("privacy page uses the approved Sentry wording", () => {
  const privacy = readFileSync(new URL("../src/routes/privacy.tsx", import.meta.url), "utf8");
  assert.match(privacy, /Updated December 17, 2026\./);
  assert.equal(privacy.includes("Updated December 18, 2026."), false);
  assert.match(privacy, /Fonts, hosting, and extra scripts/);
  assert.equal(privacy.includes("Fonts, hosting, and one extra script"), false);
  assert.match(privacy, /A normal visit can leave three kinds of records:/);
  assert.equal(privacy.includes("two kinds of records"), false);
  assert.match(privacy, /Error and speed reports from Sentry, described below\./);
  assert.match(
    privacy,
    /The site also uses Sentry to tell me when a page breaks\. If an error happens, and for about 1 in 10 page loads, your browser or the site's server sends Sentry a report with the error, the page address \(with anything after a "\?" removed\), your browser and device type, how long the page took to load, and a rough location \(country and city\) that Sentry works out from your connection\. We've set Sentry not to store your IP address, the report doesn't include what you type into the forms, and Sentry deletes reports automatically after 30 days\./,
  );
  assert.match(privacy, /Google \(Analytics and Fonts\), Cloudflare, Sentry, and grok\.com are not\./);
  assert.match(privacy, /The site is hosted by Cloudflare\./);
  assert.equal(privacy.includes("hosted by Vercel"), false);
});

function postForm(port, path) {
  const body = new URLSearchParams({
    name: FORM_NAME,
    email: FORM_EMAIL,
    leak: FORM_NOTE,
  }).toString();
  return new Promise((resolve, reject) => {
    const request = http.request(
      {
        hostname: "127.0.0.1",
        port,
        path,
        method: "POST",
        headers: {
          "content-type": "application/x-www-form-urlencoded",
          "content-length": Buffer.byteLength(body),
          cookie: `session=${COOKIE_VALUE}`,
          "x-forwarded-for": FORWARDED_FOR,
          authorization: `Bearer ${AUTH_TOKEN}`,
          "user-agent": "PrivacyProbe/1.0",
        },
      },
      (response) => {
        response.resume();
        response.on("end", resolve);
      },
    );
    request.on("error", reject);
    request.end(body);
  });
}
