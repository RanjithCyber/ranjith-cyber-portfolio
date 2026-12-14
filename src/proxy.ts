import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";

const ALLOWED_METHODS = new Set(["GET", "HEAD", "POST", "OPTIONS"]);
const MAX_URL_LENGTH = 2048;
const MAX_QUERY_LENGTH = 512;
const MAX_QUERY_PARAMS = 12;

// CVE-2025-29927 & internal Next.js header spoofing defense
const SPOOFED_INTERNAL_HEADERS = [
  "x-middleware-subrequest",
  "x-middleware-rewrite",
  "x-middleware-next",
  "x-invoke-path",
  "x-invoke-query",
];

const BLOCKED_PROBE_PREFIXES = [
  "/.env",
  "/.git",
  "/.svn",
  "/.hg",
  "/.aws",
  "/.ssh",
  "/.htaccess",
  "/.htpasswd",
  "/.ds_store",
  "/wp-admin",
  "/wp-login",
  "/wp-content",
  "/xmlrpc.php",
  "/phpinfo",
  "/phpmyadmin",
  "/cgi-bin",
  "/actuator",
  "/server-status",
];

const STATIC_SECURITY_HEADERS: Record<string, string> = {
  "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "X-Permitted-Cross-Domain-Policies": "none",
  "X-DNS-Prefetch-Control": "off",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Resource-Policy": "same-origin",
  "Origin-Agent-Cluster": "?1",
  "Permissions-Policy":
    "camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=(), accelerometer=(), autoplay=(), display-capture=(), encrypted-media=(), gyroscope=(), hid=(), idle-detection=(), magnetometer=(), midi=(), picture-in-picture=(), screen-wake-lock=(), serial=(), xr-spatial-tracking=()",
};

function buildCsp(nonce: string, isDev: boolean): string {
  const scriptSrc = isDev
    ? `'self' 'nonce-${nonce}' 'unsafe-eval' https://va.vercel-scripts.com`
    : `'self' 'nonce-${nonce}' https://va.vercel-scripts.com`;

  const directives = [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    "connect-src 'self' https://vitals.vercel-insights.com https://va.vercel-scripts.com https://ipapi.co https://freeipapi.com",
    "worker-src 'none'",
    "child-src 'none'",
    "frame-src 'none'",
    "manifest-src 'self'",
    "media-src 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ];

  if (!isDev) {
    directives.push("upgrade-insecure-requests");
  }

  return `${directives.join("; ")};`;
}

function applySecurityHeaders(
  headers: Headers,
  cspHeader?: string,
  isApiRoute?: boolean
): void {
  for (const [key, value] of Object.entries(STATIC_SECURITY_HEADERS)) {
    headers.set(key, value);
  }
  if (cspHeader) {
    headers.set("Content-Security-Policy", cspHeader);
  }
  if (isApiRoute) {
    headers.set("Cache-Control", "no-store, max-age=0");
    headers.set("Pragma", "no-cache");
  }
  headers.delete("x-powered-by");
  headers.delete("server");
}

function hasMaliciousPathPattern(rawPath: string): boolean {
  const lower = rawPath.toLowerCase();
  if (
    lower.includes("..") ||
    lower.includes("%2e%2e") ||
    lower.includes("%00") ||
    rawPath.includes("\0") ||
    rawPath.includes("\\") ||
    lower.includes("%5c")
  ) {
    return true;
  }

  // Safely check decoded path for scanner probes (preserve /.well-known/security.txt)
  let decoded = lower;
  try {
    decoded = decodeURIComponent(lower);
  } catch {
    return true; // malformed percent-encoding
  }

  if (decoded.includes("..") || decoded.includes("\\") || decoded.includes("\0")) {
    return true;
  }

  return BLOCKED_PROBE_PREFIXES.some(
    (prefix) => decoded === prefix || decoded.startsWith(`${prefix}/`) || decoded.startsWith(`${prefix}.`)
  );
}

export function proxy(request: NextRequest) {
  const method = request.method.toUpperCase();
  if (!ALLOWED_METHODS.has(method)) {
    const res = NextResponse.json(
      { ok: false, error: "Method Not Allowed" },
      { status: 405, headers: { Allow: "GET, HEAD, POST, OPTIONS" } }
    );
    applySecurityHeaders(res.headers, "default-src 'none';", true);
    return res;
  }

  for (const headerName of SPOOFED_INTERNAL_HEADERS) {
    if (request.headers.has(headerName)) {
      const res = NextResponse.json(
        { ok: false, error: "Forbidden" },
        { status: 403 }
      );
      applySecurityHeaders(res.headers, "default-src 'none';", true);
      return res;
    }
  }

  const pathname = request.nextUrl.pathname;
  const search = request.nextUrl.search || "";
  const rawPathAndQuery = pathname + search;

  if (
    request.url.length > MAX_URL_LENGTH ||
    rawPathAndQuery.length > MAX_URL_LENGTH ||
    search.length > MAX_QUERY_LENGTH
  ) {
    const res = NextResponse.json(
      { ok: false, error: "URI Too Long" },
      { status: 414 }
    );
    applySecurityHeaders(res.headers, "default-src 'none';", true);
    return res;
  }

  let rawPathFromUrl = pathname;
  try {
    rawPathFromUrl = new URL(request.url).pathname;
  } catch {
    // fallback to nextUrl.pathname
  }

  if (
    hasMaliciousPathPattern(pathname) ||
    hasMaliciousPathPattern(rawPathFromUrl)
  ) {
    const res = NextResponse.json(
      { ok: false, error: "Forbidden" },
      { status: 403 }
    );
    applySecurityHeaders(res.headers, "default-src 'none';", true);
    return res;
  }

  if (Array.from(request.nextUrl.searchParams.keys()).length > MAX_QUERY_PARAMS) {
    const res = NextResponse.json(
      { ok: false, error: "Too many query parameters" },
      { status: 400 }
    );
    applySecurityHeaders(res.headers, "default-src 'none';", true);
    return res;
  }

  const isApiRoute = pathname.startsWith("/api/");
  if (isApiRoute) {
    const response = NextResponse.next();
    applySecurityHeaders(response.headers, "default-src 'none';", true);
    return response;
  }

  const nonce = crypto.randomBytes(16).toString("base64");
  const isDev = process.env.NODE_ENV === "development";
  const cspHeader = buildCsp(nonce, isDev);

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", cspHeader);

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  applySecurityHeaders(response.headers, cspHeader, false);
  return response;
}

export const config = {
  matcher: [
    {
      source: "/((?!_next/static|_next/image|favicon.ico).*)",
    },
  ],
};
