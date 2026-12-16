import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { BROWSER_TYPES, DEVICE_TYPES, REFERRER_SOURCES } from "./redis";

export const PROFILE_ROLES = [
  "HR / Recruiter",
  "Security Lead / SOC Manager",
  "Friend / Guest",
] as const;
export type ProfileRole = (typeof PROFILE_ROLES)[number];

export const VISITOR_ID_REGEX = /^[a-zA-Z0-9_-]{8,64}$/;

const globalForRateLimit = globalThis as unknown as {
  __cyberCinemaRateLimit?: Map<string, number[]>;
};

function getRateLimitMap(): Map<string, number[]> {
  if (!globalForRateLimit.__cyberCinemaRateLimit) {
    globalForRateLimit.__cyberCinemaRateLimit = new Map<string, number[]>();
  }
  return globalForRateLimit.__cyberCinemaRateLimit;
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function getClientIp(request: NextRequest): string {
  const xff = request.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 64);
  return "127.0.0.1";
}

export function checkRateLimit(
  bucketKey: string,
  limit: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  const store = getRateLimitMap();
  const now = Date.now();
  const windowStart = now - windowMs;

  // Periodic lightweight pruning if map grows large
  if (store.size > 5000) {
    for (const [k, timestamps] of store.entries()) {
      const fresh = timestamps.filter((t) => t > windowStart);
      if (fresh.length === 0) store.delete(k);
      else store.set(k, fresh);
    }
  }

  const timestamps = (store.get(bucketKey) ?? []).filter((t) => t > windowStart);
  if (timestamps.length >= limit) {
    const oldest = timestamps[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    store.set(bucketKey, timestamps);
    return { allowed: false, retryAfterSec };
  }

  timestamps.push(now);
  store.set(bucketKey, timestamps);
  return { allowed: true, retryAfterSec: 0 };
}

function sha256Digest(value: string): Buffer {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}

export function verifyCronAuth(request: NextRequest):
  | { ok: true }
  | { ok: false; status: 401 | 403; error: string } {
  const cronSecret = process.env.CRON_SECRET?.trim();
  if (!cronSecret) {
    return { ok: false, status: 401, error: "Unauthorized" };
  }

  const authHeader = request.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return { ok: false, status: 401, error: "Missing Bearer authorization" };
  }

  const provided = authHeader.slice("Bearer ".length).trim();
  if (!provided) {
    return { ok: false, status: 401, error: "Empty Bearer token" };
  }

  const expectedHash = sha256Digest(cronSecret);
  const providedHash = sha256Digest(provided);

  if (!crypto.timingSafeEqual(expectedHash, providedHash)) {
    return { ok: false, status: 403, error: "Forbidden" };
  }

  return { ok: true };
}

function normalizeHostHeader(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/:(80|443)$/, "");
}

export function verifySameOrigin(request: NextRequest): boolean {
  const secFetchSite = request.headers.get("sec-fetch-site");
  if (secFetchSite && secFetchSite !== "same-origin") {
    return false;
  }

  const candidateHosts = new Set<string>();
  const rawForwardedHost = request.headers.get("x-forwarded-host");
  if (rawForwardedHost) {
    for (const part of rawForwardedHost.split(",")) {
      const normalized = normalizeHostHeader(part);
      if (normalized) candidateHosts.add(normalized);
    }
  }
  const rawHost = request.headers.get("host");
  if (rawHost) {
    const normalized = normalizeHostHeader(rawHost);
    if (normalized) candidateHosts.add(normalized);
  }
  if (request.nextUrl.host) {
    candidateHosts.add(normalizeHostHeader(request.nextUrl.host));
  }

  if (candidateHosts.size === 0) {
    return false;
  }

  const originHeader = request.headers.get("origin");
  if (originHeader) {
    try {
      const originUrl = new URL(originHeader);
      return candidateHosts.has(normalizeHostHeader(originUrl.host));
    } catch {
      return false;
    }
  }

  const refererHeader = request.headers.get("referer");
  if (refererHeader) {
    try {
      const refererUrl = new URL(refererHeader);
      return candidateHosts.has(normalizeHostHeader(refererUrl.host));
    } catch {
      return false;
    }
  }

  return false;
}

export async function readBoundedJson(
  request: NextRequest,
  maxBytes = 8192
): Promise<
  | { ok: true; data: Record<string, unknown> }
  | { ok: false; status: 400 | 413 | 415; error: string }
> {
  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  if (!contentType.startsWith("application/json")) {
    return {
      ok: false,
      status: 415,
      error: "Content-Type must be application/json",
    };
  }

  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const contentLength = Number.parseInt(contentLengthHeader, 10);
    if (Number.isFinite(contentLength) && contentLength > maxBytes) {
      return { ok: false, status: 413, error: "Payload Too Large" };
    }
  }

  const reader = request.body?.getReader();
  if (!reader) {
    return { ok: false, status: 400, error: "Empty request body" };
  }

  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        try {
          await reader.cancel();
        } catch {
          // ignore stream cancel error
        }
        return { ok: false, status: 413, error: "Payload Too Large" };
      }
      chunks.push(value);
    }
  }

  const rawText = Buffer.concat(chunks.map((c) => Buffer.from(c))).toString(
    "utf8"
  );

  try {
    const parsed = JSON.parse(rawText) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { ok: false, status: 400, error: "JSON body must be an object" };
    }
    if (hasDangerousJsonStructure(parsed)) {
      return {
        ok: false,
        status: 400,
        error: "Disallowed or overly nested JSON payload",
      };
    }
    return { ok: true, data: parsed as Record<string, unknown> };
  } catch {
    return { ok: false, status: 400, error: "Invalid JSON payload" };
  }
}

const DANGEROUS_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function hasDangerousJsonStructure(value: unknown, depth = 0): boolean {
  if (depth > 8) return true;
  if (!value || typeof value !== "object") return false;
  if (Array.isArray(value)) {
    if (value.length > 64) return true;
    return value.some((item) => hasDangerousJsonStructure(item, depth + 1));
  }
  const keys = Object.keys(value as Record<string, unknown>);
  if (keys.length > 32) return true;
  for (const key of keys) {
    if (DANGEROUS_KEYS.has(key)) return true;
    if (
      hasDangerousJsonStructure(
        (value as Record<string, unknown>)[key],
        depth + 1
      )
    ) {
      return true;
    }
  }
  return false;
}

export function assertAllowedKeys(
  obj: Record<string, unknown>,
  allowedKeys: ReadonlySet<string>
): string | null {
  for (const key of Object.keys(obj)) {
    if (!allowedKeys.has(key)) {
      return key;
    }
  }
  return null;
}

function cleanUserText(raw: string): string | null {
  // Reject null bytes outright; strip invisible bidi overrides & control chars (except \n/\r/\t)
  if (raw.includes("\0")) return null;
  return raw
    .replace(/[\u0001-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/[\u202A-\u202E\u2066-\u2069]/g, "")
    .trim();
}

export function asBoundedString(
  val: unknown,
  minLen: number,
  maxLen: number
): string | null {
  if (typeof val !== "string") return null;
  const trimmed = cleanUserText(val);
  if (trimmed === null) return null;
  if (trimmed.length < minLen || trimmed.length > maxLen) return null;
  return trimmed;
}

export function asOptionalBoundedString(
  val: unknown,
  maxLen: number,
  fallback = ""
): string | null {
  if (val === undefined || val === null) return fallback;
  if (typeof val !== "string") return null;
  const trimmed = cleanUserText(val);
  if (trimmed === null) return null;
  if (trimmed.length > maxLen) return null;
  return trimmed;
}

export function asBoundedInt(
  val: unknown,
  min: number,
  max: number
): number | null {
  if (typeof val !== "number" || !Number.isInteger(val)) return null;
  if (val < min || val > max) return null;
  return val;
}

export function isReferrerSource(
  val: unknown
): val is (typeof REFERRER_SOURCES)[number] {
  return (
    typeof val === "string" &&
    (REFERRER_SOURCES as readonly string[]).includes(val)
  );
}

export function isDeviceType(
  val: unknown
): val is (typeof DEVICE_TYPES)[number] {
  return (
    typeof val === "string" &&
    (DEVICE_TYPES as readonly string[]).includes(val)
  );
}

export function isBrowserType(
  val: unknown
): val is (typeof BROWSER_TYPES)[number] {
  return (
    typeof val === "string" &&
    (BROWSER_TYPES as readonly string[]).includes(val)
  );
}

export function isProfileRole(val: unknown): val is ProfileRole {
  return (
    typeof val === "string" &&
    (PROFILE_ROLES as readonly string[]).includes(val)
  );
}

export function apiJson(
  body: unknown,
  init?: { status?: number; headers?: Record<string, string> }
): NextResponse {
  const response = NextResponse.json(body, { status: init?.status ?? 200 });
  response.headers.set("Cache-Control", "no-store, max-age=0");
  response.headers.set("Pragma", "no-cache");
  response.headers.set("X-Content-Type-Options", "nosniff");
  if (init?.headers) {
    for (const [k, v] of Object.entries(init.headers)) {
      response.headers.set(k, v);
    }
  }
  return response;
}
