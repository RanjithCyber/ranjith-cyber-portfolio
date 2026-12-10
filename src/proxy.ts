import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";

const BLOCKED_METHODS = new Set(["TRACE", "TRACK"]);
const MAX_URL_LENGTH = 2048;

const STATIC_SECURITY_HEADERS: Record<string, string> = {
  "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Resource-Policy": "same-origin",
  "Origin-Agent-Cluster": "?1",
  "Permissions-Policy":
    "camera=(), microphone=(), geolocation=(), payment=(), usb=(), bluetooth=()",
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

export function proxy(request: NextRequest) {
  const method = request.method.toUpperCase();
  if (BLOCKED_METHODS.has(method)) {
    const res = NextResponse.json(
      { ok: false, error: "Method Not Allowed" },
      { status: 405 }
    );
    applySecurityHeaders(res.headers, "default-src 'none';", true);
    return res;
  }

  const rawPathAndQuery =
    request.nextUrl.pathname + (request.nextUrl.search || "");
  if (
    request.url.length > MAX_URL_LENGTH ||
    rawPathAndQuery.length > MAX_URL_LENGTH
  ) {
    const res = NextResponse.json(
      { ok: false, error: "URI Too Long" },
      { status: 414 }
    );
    applySecurityHeaders(res.headers, "default-src 'none';", true);
    return res;
  }

  const isApiRoute = request.nextUrl.pathname.startsWith("/api/");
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
