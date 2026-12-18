import * as Sentry from "@sentry/tanstackstart-react";
import { sentryInitOptions } from "./src/lib/sentry-public.mjs";

// Production: the sentryTanstackStart Vite plugin bundles this file into the
// server and loads it at startup. It also sets `globalThis.SENTRY_RELEASE`
// from the commit SHA (VERCEL_GIT_COMMIT_SHA, CF_PAGES_COMMIT_SHA, or
// WORKERS_CI_COMMIT_SHA) before this runs, so `release` is left unset here.
// Dev: `npm run dev` loads this file with `node --import` because `vite dev`
// does not produce that server build. The file is listed in package.json
// `sideEffects` so that bare import is kept.
Sentry.init(sentryInitOptions());
