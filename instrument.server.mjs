import * as Sentry from "@sentry/tanstackstart-react";
import { sentryInitOptions } from "./src/lib/sentry-public.mjs";

// Production: the sentryTanstackStart Vite plugin bundles this file into the
// Nitro server and loads it at startup. It also sets `globalThis.SENTRY_RELEASE`
// from VERCEL_GIT_COMMIT_SHA before this runs, so `release` is left unset here.
// Dev: `npm run dev` loads this file with `node --import` because `vite dev`
// does not produce that server build. The file is listed in package.json
// `sideEffects` so that bare import is kept.
Sentry.init(sentryInitOptions());
