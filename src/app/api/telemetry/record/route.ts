import { NextRequest } from "next/server";
import { getIstDateKey } from "@/lib/server/ist";
import {
  BrowserType,
  getDailyStats,
  incrementResumeDownload,
  recordBotHit,
  recordHumanVisit,
} from "@/lib/server/redis";
import {
  apiJson,
  asBoundedInt,
  assertAllowedKeys,
  checkRateLimit,
  getClientIp,
  isBrowserType,
  isDeviceType,
  isReferrerSource,
  readBoundedJson,
  verifySameOrigin,
  VISITOR_ID_REGEX,
} from "@/lib/server/security";

const ALLOWED_EVENTS = new Set(["pageview", "resume_download", "profile_select"]);
const ALLOWED_RECORD_KEYS = new Set([
  "isBot",
  "eventType",
  "visitorId",
  "referrerSource",
  "deviceType",
  "browser",
  "visitOrdinal",
]);

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return apiJson({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  const ip = getClientIp(request);
  const rl = checkRateLimit(`record:${ip}`, 40, 60_000);
  if (!rl.allowed) {
    return apiJson(
      { ok: false, error: "Too Many Requests" },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  const parsed = await readBoundedJson(request, 4096);
  if (!parsed.ok) {
    return apiJson({ ok: false, error: parsed.error }, { status: parsed.status });
  }

  const body = parsed.data;
  const unexpectedKey = assertAllowedKeys(body, ALLOWED_RECORD_KEYS);
  if (unexpectedKey) {
    return apiJson(
      { ok: false, error: "Unexpected field in payload" },
      { status: 400 }
    );
  }
  const dateIst = getIstDateKey();

  if (typeof body.isBot !== "boolean") {
    return apiJson(
      { ok: false, error: "Field 'isBot' must be a boolean" },
      { status: 400 }
    );
  }

  if (body.isBot) {
    try {
      await recordBotHit(dateIst);
    } catch (err) {
      console.error("[telemetry/record] Bot telemetry persistence error:", err);
      return apiJson(
        { ok: false, error: "Telemetry storage unavailable" },
        { status: 502 }
      );
    }
    return apiJson({ ok: true, isBot: true, dateIst });
  }

  const eventType =
    typeof body.eventType === "string" ? body.eventType : "pageview";
  if (!ALLOWED_EVENTS.has(eventType)) {
    return apiJson(
      { ok: false, error: "Invalid 'eventType'" },
      { status: 400 }
    );
  }

  if (
    typeof body.visitorId !== "string" ||
    !VISITOR_ID_REGEX.test(body.visitorId)
  ) {
    return apiJson(
      { ok: false, error: "Invalid 'visitorId'" },
      { status: 400 }
    );
  }

  if (!isReferrerSource(body.referrerSource)) {
    return apiJson(
      { ok: false, error: "Invalid 'referrerSource'" },
      { status: 400 }
    );
  }

  if (!isDeviceType(body.deviceType)) {
    return apiJson(
      { ok: false, error: "Invalid 'deviceType'" },
      { status: 400 }
    );
  }

  try {
    if (eventType === "resume_download") {
      const totals = await incrementResumeDownload(dateIst);
      return apiJson({
        ok: true,
        dateIst,
        uniqueToday: totals.uniqueToday,
        viewsToday: totals.viewsToday,
        resumeToday: totals.resumeToday,
      });
    }

    if (eventType === "profile_select") {
      const stats = await getDailyStats(dateIst);
      return apiJson({
        ok: true,
        dateIst,
        uniqueToday: stats.uniqueToday,
        viewsToday: stats.viewsToday,
        storageMode: stats.storageMode,
      });
    }

    let browserType: BrowserType = "Other";
    if (body.browser !== undefined && body.browser !== null) {
      if (!isBrowserType(body.browser)) {
        return apiJson(
          { ok: false, error: "Invalid 'browser'" },
          { status: 400 }
        );
      }
      browserType = body.browser;
    }

    let isReturning = false;
    if (body.visitOrdinal !== undefined && body.visitOrdinal !== null) {
      const validOrdinal = asBoundedInt(body.visitOrdinal, 1, 100_000);
      if (validOrdinal === null) {
        return apiJson(
          { ok: false, error: "Invalid 'visitOrdinal'" },
          { status: 400 }
        );
      }
      isReturning = validOrdinal > 1;
    }

    const totals = await recordHumanVisit(
      dateIst,
      body.visitorId,
      body.referrerSource,
      body.deviceType,
      browserType,
      isReturning
    );

    return apiJson({
      ok: true,
      dateIst,
      uniqueToday: totals.uniqueToday,
      viewsToday: totals.viewsToday,
      returningToday: totals.returningToday,
      storageMode: totals.storageMode,
    });
  } catch (err) {
    console.error("[telemetry/record] Persistence error:", err);
    return apiJson(
      { ok: false, error: "Telemetry storage unavailable" },
      { status: 502 }
    );
  }
}
