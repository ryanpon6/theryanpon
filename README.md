# Ryan Pon

Studio site for Ryan Pon. Landscape, photographs, websites, the shop, and Blabara.

Edmonton. Built to replace the Squarespace site at theryanpon.com.

## Cloudflare Workers

The production build is a [Cloudflare Worker with static assets](https://developers.cloudflare.com/workers/static-assets/) (TanStack Start on the Cloudflare Vite plugin). It is not a Vercel project and not Cloudflare Pages.

Workers Builds, on every push to `main`:

| Setting | Command |
| --- | --- |
| Build command | `npm ci && npm run build` |
| Deploy command | `npx wrangler deploy` |

`npm run build` does not migrate a database. Postgres and Better Auth are unused.

### Worker secret

The two forms POST to a Google Apps Script web app. Set this on the Worker (runtime secret, not a build variable and not a value in the repo):

`REVIEW_FORM_WEB_APP_URL`

`SENTRY_AUTH_TOKEN` is optional. It is a Workers Builds **build** secret. When it is set, the Sentry Vite plugin uploads source maps. The release name is `VERCEL_GIT_COMMIT_SHA`, then `CF_PAGES_COMMIT_SHA`, then `WORKERS_CI_COMMIT_SHA`.

### Redirects

`public/_redirects` has the 57 old Squarespace paths (`/portraits`, `/landscape/`, `/contact`, `/store`, and the rest), each a 301 to `/`. The Worker applies the same list, and sends `www.theryanpon.com` to `https://theryanpon.com` with the path and query kept.

Attach `www` to this Worker only when DNS is ready to move. This repo does not set routes or change DNS.

### Local Worker

```sh
npm ci
npm run build
npx wrangler dev --local
```

`npm run dev` is still the Vite dev server.
