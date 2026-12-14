import * as Sentry from "@sentry/tanstackstart-react";
import { sentryInitOptions } from "./lib/sentry-public.mjs";

// Runs when this module is evaluated. client.tsx imports it first.
// Release is omitted so the browser SDK reads the `sentry-release` meta tag
// the Vite plugin injects from VERCEL_GIT_COMMIT_SHA.
Sentry.init(sentryInitOptions());
