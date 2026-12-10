import { NextRequest } from "next/server";
import { getIstDateKey, getIstTimestamp } from "@/lib/server/ist";
import { incrementContacts } from "@/lib/server/redis";
import {
  apiJson,
  asBoundedInt,
  asBoundedString,
  asOptionalBoundedString,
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

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return apiJson({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  const ip = getClientIp(request);
  const rl = checkRateLimit(`contact:${ip}`, 5, 60_000);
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

  const name = asBoundedString(body.name, 1, 80);
  const company = asOptionalBoundedString(body.company, 80, "");
  const role = asOptionalBoundedString(body.role, 80, "");
  const message = asBoundedString(body.message, 1, 800);

  if (!name || company === null || role === null || !message) {
    return apiJson(
      {
        ok: false,
        error: "Valid 'name' (1-80 chars) and 'message' (1-800 chars) are required",
      },
      { status: 400 }
    );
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

  const dateIst = getIstDateKey();
  const counters = await incrementContacts(dateIst);

  const ctx =
    body.sessionContext &&
    typeof body.sessionContext === "object" &&
    !Array.isArray(body.sessionContext)
      ? (body.sessionContext as Record<string, unknown>)
      : {};

  const visitorId =
    typeof ctx.visitorId === "string" && VISITOR_ID_REGEX.test(ctx.visitorId)
      ? ctx.visitorId
      : "direct_session";
  const visitOrdinal = asBoundedInt(ctx.visitOrdinal, 1, 100_000) ?? 1;
  const referrerSource = isReferrerSource(ctx.referrerSource)
    ? ctx.referrerSource
    : "Direct";
  const deviceType = isDeviceType(ctx.deviceType) ? ctx.deviceType : "Desktop";
  const os = asOptionalBoundedString(ctx.os, 60, "Unknown OS") || "Unknown OS";
  const browser =
    asOptionalBoundedString(ctx.browser, 60, "Unknown Browser") ||
    "Unknown Browser";
  const hardware =
    asOptionalBoundedString(ctx.hardware, 120, "Standard Viewport") ||
    "Standard Viewport";
  const route = asOptionalBoundedString(ctx.route, 120, "/") || "/";
  const geo =
    asOptionalBoundedString(
      ctx.geo,
      140,
      "ISP Gateway Geo (Routing Node): Unavailable"
    ) || "ISP Gateway Geo (Routing Node): Unavailable";
  const profileRole: ViewerAlertPayload["profileRole"] = isProfileRole(
    ctx.profileRole
  )
    ? ctx.profileRole
    : undefined;
  const resumeDownloaded = ctx.resumeDownloaded === true;
  const resumeCount = asBoundedInt(ctx.resumeCount, 0, 10_000_000) ?? undefined;

  const html = formatViewerAlertHtml({
    visitorId,
    visitOrdinal,
    referrerSource,
    deviceType,
    os,
    browser,
    hardware,
    route,
    geo,
    uniqueToday: counters.uniqueToday,
    viewsToday: counters.viewsToday,
    profileRole,
    resumeDownloaded,
    resumeCount,
    contactInfo: {
      name,
      company: company || undefined,
      role: role || undefined,
      message,
      submittedAtIst: getIstTimestamp(),
    },
  });

  const telegramResult = await sendOrEditTelegramMessage(html, messageId);
  if (!telegramResult.ok) {
    return apiJson(
      { ok: false, error: "Failed to deliver contact dispatch" },
      { status: 502 }
    );
  }

  return apiJson({
    ok: true,
    contactsToday: counters.contactsToday,
    messageId: telegramResult.messageId ?? messageId ?? null,
    skipped: Boolean(telegramResult.skipped),
  });
}
