/** Worker bindings. `REVIEW_FORM_WEB_APP_URL` is a secret, not a wrangler var. */
declare module "cloudflare:workers" {
  export const env: Record<string, string | undefined>;
}
