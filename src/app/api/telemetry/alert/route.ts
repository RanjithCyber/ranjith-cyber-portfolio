import { NextRequest } from "next/server";
import {
  apiJson,
  asBoundedInt,
  asBoundedString,
  asOptionalBoundedString,
  assertAllowedKeys,
  checkRateLimit,
  getClientIp,
  isDeviceType,
  isProfileRole,
  isReferrerSource,
  readBoundedJson,
  verifySameOrigin,
  VISITOR_ID_REGEX,
} from "@/lib/server/security";
import {
  formatViewerAlertHtml,
  sendOrEditTelegramMessage,
  ViewerAlertPayload,
} from "@/lib/server/telegram";

const ALLOWED_ALERT_KEYS = new Set([
  "isBot",
  "visitorId",
  "visitOrdinal",
  "referrerSource",
  "deviceType",
  "os",
  "browser",
  "hardware",
  "route",
  "geo",
  "uniqueToday",
  "viewsToday",
  "viewerName",
  "profileRole",
  "resumeDownloaded",
  "resumeCount",
  "messageId",
]);

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return apiJson({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  const ip = getClientIp(request);
  const rl = checkRateLimit(`alert:${ip}`, 25, 60_000);
  if (!rl.allowed) {
    return apiJson(
      { ok: false, error: "Too Many Requests" },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  const parsed = await readBoundedJson(request, 8192);
  if (!parsed.ok) {
    return apiJson({ ok: false, error: parsed.error }, { status: parsed.status });
  }

  const body = parsed.data;
  const unexpectedKey = assertAllowedKeys(body, ALLOWED_ALERT_KEYS);
  if (unexpectedKey) {
    return apiJson(
      { ok: false, error: "Unexpected field in payload" },
      { status: 400 }
    );
  }
  if (body.isBot === true) {
    return apiJson(
      { ok: false, error: "Bots are not permitted on alert endpoint" },
      { status: 400 }
    );
  }

  if (
    typeof body.visitorId !== "string" ||
    !VISITOR_ID_REGEX.test(body.visitorId)
  ) {
    return apiJson({ ok: false, error: "Invalid 'visitorId'" }, { status: 400 });
  }

  const visitOrdinal = asBoundedInt(body.visitOrdinal, 1, 100_000);
  if (visitOrdinal === null) {
    return apiJson(
      { ok: false, error: "Invalid 'visitOrdinal'" },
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

  const os = asBoundedString(body.os, 1, 60);
  const browser = asBoundedString(body.browser, 1, 60);
  const hardware = asBoundedString(body.hardware, 1, 120);
  const route = asBoundedString(body.route, 1, 120);
  const geo = asOptionalBoundedString(
    body.geo,
    140,
    "ISP Gateway Geo (Routing Node): Unavailable"
  );
  const viewerName = asOptionalBoundedString(body.viewerName, 60, "");
  const uniqueToday = asBoundedInt(body.uniqueToday, 0, 10_000_000);
  const viewsToday = asBoundedInt(body.viewsToday, 0, 10_000_000);

  if (
    !os ||
    !browser ||
    !hardware ||
    !route ||
    geo === null ||
    viewerName === null ||
    uniqueToday === null ||
    viewsToday === null
  ) {
    return apiJson(
      { ok: false, error: "Missing or invalid telemetry metadata fields" },
      { status: 400 }
    );
  }

  let profileRole: ViewerAlertPayload["profileRole"];
  if (body.profileRole !== undefined && body.profileRole !== null) {
    if (!isProfileRole(body.profileRole)) {
      return apiJson(
        { ok: false, error: "Invalid 'profileRole'" },
        { status: 400 }
      );
    }
    profileRole = body.profileRole;
  }

  let messageId: number | undefined;
  if (body.messageId !== undefined && body.messageId !== null) {
    const validId = asBoundedInt(body.messageId, 1, 2_147_483_647);
    if (validId === null) {
      return apiJson(
        { ok: false, error: "Invalid 'messageId'" },
        { status: 400 }
      );
    }
    messageId = validId;
  }

  const resumeDownloaded = body.resumeDownloaded === true;
  let resumeCount: number | undefined;
  if (body.resumeCount !== undefined && body.resumeCount !== null) {
    const validRc = asBoundedInt(body.resumeCount, 0, 10_000_000);
    if (validRc === null) {
      return apiJson(
        { ok: false, error: "Invalid 'resumeCount'" },
        { status: 400 }
      );
    }
    resumeCount = validRc;
  }

  const html = formatViewerAlertHtml({
    visitorId: body.visitorId,
    visitOrdinal,
    referrerSource: body.referrerSource,
    deviceType: body.deviceType,
    os,
    browser,
    hardware,
    route,
    geo,
    uniqueToday,
    viewsToday,
    viewerName: viewerName || undefined,
    profileRole,
    resumeDownloaded,
    resumeCount,
  });

  const result = await sendOrEditTelegramMessage(html, messageId);
  if (!result.ok) {
    return apiJson(
      { ok: false, error: "Failed to deliver telemetry alert" },
      { status: 502 }
    );
  }

  return apiJson({
    ok: true,
    messageId: result.messageId ?? messageId ?? null,
    skipped: Boolean(result.skipped),
  });
}
