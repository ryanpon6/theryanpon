export function env(key: string): string | undefined {
  try {
    const v = process.env[key]?.trim();
    return v || undefined;
  } catch {
    // Workers without process (nodejs_compat off) still have the binding.
    return undefined;
  }
}

/**
 * `process.env` via nodejs_compat, then the Worker binding from
 * `cloudflare:workers`. Secrets set in the dashboard are bindings, and
 * Workers Builds does not copy them into the Node process at request time.
 */
export async function workerEnv(key: string): Promise<string | undefined> {
  const fromProcess = env(key);
  if (fromProcess) return fromProcess;
  try {
    const mod = (await import("cloudflare:workers")) as { env?: Record<string, unknown> };
    const value = mod.env?.[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  } catch {
    // Node tests and Vite without the Workers runtime.
  }
  return undefined;
}

/**
 * Workspace preview vs deployed app. The deployer writes GROK_PROJECT_ID on
 * every publish; the sandbox preview never has it. Single source of truth for
 * the split — gate audience, gate endpoints and connector-token semantics all
 * key off this predicate.
 */
export function isWorkspacePreview(): boolean {
  return !env("GROK_PROJECT_ID");
}
