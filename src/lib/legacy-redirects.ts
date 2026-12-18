/**
 * Old Squarespace paths. Each root covers the bare path, the trailing slash,
 * and every subpath — the same 57 rules that lived in vercel.json.
 * `www.theryanpon.com` is not a `_redirects` rule (Workers static assets
 * cannot match a hostname there); the Worker sends that host to the apex.
 */
export const LEGACY_REDIRECT_ROOTS = [
  "portraits",
  "wildlife-animals",
  "animals",
  "candidportraits",
  "landscape",
  "norway",
  "bali",
  "denmark",
  "lisbon",
  "madrid",
  "portugal",
  "spain",
  "industrial",
  "photography",
  "contact",
  "products",
  "custom-products",
  "store",
  "welding",
] as const;

const APEX_HOST = "theryanpon.com";
const WWW_HOST = "www.theryanpon.com";

function bareHost(value: string | null | undefined): string {
  return String(value ?? "")
    .split(",")[0]
    .trim()
    .toLowerCase()
    .replace(/:\d+$/, "");
}

function isLegacyRoot(pathname: string): boolean {
  const root = pathname.split("/").filter(Boolean)[0] ?? "";
  return (LEGACY_REDIRECT_ROOTS as readonly string[]).includes(root);
}

/**
 * Absolute URL to send, or null when this request should be served.
 * www keeps the path and query, unless the path is a Squarespace redirect,
 * which collapses to `/` in the same response.
 */
export function redirectTarget(
  requestUrl: string,
  hostHeader?: string | null,
  forwardedHost?: string | null,
): string | null {
  const url = new URL(requestUrl);
  const hosts = [url.hostname, bareHost(hostHeader), bareHost(forwardedHost)].filter(Boolean);
  const dest = new URL(url.href);
  let changed = false;
  if (hosts.includes(WWW_HOST)) {
    dest.protocol = "https:";
    dest.hostname = APEX_HOST;
    dest.port = "";
    changed = true;
  }
  if (isLegacyRoot(dest.pathname)) {
    dest.pathname = "/";
    dest.search = "";
    dest.hash = "";
    changed = true;
  }
  return changed ? dest.toString() : null;
}

/** `public/_redirects` lines. Every static rule comes before every splat. */
export function redirectsFileLines(): string[] {
  const lines = [
    "# Old Squarespace URLs. 57 rules, each a 301 to /.",
    "# www.theryanpon.com is redirected by the Worker (src/lib/legacy-redirects.ts).",
    "# Static rules come before splats so Workers matches them first.",
  ];
  for (const root of LEGACY_REDIRECT_ROOTS) {
    lines.push(`/${root} / 301`);
    lines.push(`/${root}/ / 301`);
  }
  for (const root of LEGACY_REDIRECT_ROOTS) {
    lines.push(`/${root}/* / 301`);
  }
  return lines;
}
