// First import. The module calls Sentry.init while it evaluates, before the
// router module loads. It is listed in package.json `sideEffects` so the
// bundler keeps this import.
import "./instrument.client";
import { StartClient } from "@tanstack/react-start/client";
import { StrictMode, startTransition } from "react";
import { hydrateRoot } from "react-dom/client";

startTransition(() => {
  hydrateRoot(
    document,
    <StrictMode>
      <StartClient />
    </StrictMode>,
  );
});
