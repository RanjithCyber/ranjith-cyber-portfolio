import { getIstTimestamp } from "./ist";
import { DailyStats, DeviceType, ReferrerSource } from "./redis";
import { escapeHtml, ProfileRole } from "./security";

export interface ViewerAlertPayload {
  visitorId: string;
  visitOrdinal: number;
  referrerSource: ReferrerSource;
  deviceType: DeviceType;
  os: string;
  browser: string;
  hardware: string;
  route: string;
  geo: string;
  uniqueToday: number;
  viewsToday: number;
  viewerName?: string;
  profileRole?: ProfileRole;
  resumeDownloaded?: boolean;
  resumeCount?: number;
  contactInfo?: {
    name: string;
    company?: string;
    role?: string;
    message: string;
    submittedAtIst: string;
  };
}

export interface TelegramSendResult {
  ok: boolean;
  messageId?: number;
  status?: number;
  error?: string;
  skipped?: boolean;
}

function getTelegramConfig(): { token: string; chatId: string } | null {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) return null;
  return { token, chatId };
}

function ordinalLabel(n: number): string {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th visit`;
  switch (n % 10) {
    case 1:
      return `${n}st visit`;
    case 2:
      return `${n}nd visit`;
    case 3:
      return `${n}rd visit`;
    default:
      return `${n}th visit`;
  }
}

function formatTrafficSourceLabel(source: ReferrerSource): string {
  switch (source) {
    case "Resume":
      return "📄 Resume PDF Click";
    case "LinkedIn":
      return "💼 LinkedIn";
    case "WhatsApp":
      return "💬 WhatsApp";
    case "Telegram":
      return "✈️ Telegram";
    case "GitHub":
      return "💻 GitHub";
    case "Direct":
    default:
      return "🔗 Direct / Copied Link";
  }
}

export function formatViewerAlertHtml(payload: ViewerAlertPayload): string {
  const shortId = escapeHtml(payload.visitorId.slice(0, 14));
  const visitLabel = escapeHtml(ordinalLabel(payload.visitOrdinal));
  const viewerNameLine = payload.viewerName
    ? `👤 <b>Reviewer Name:</b> ${escapeHtml(payload.viewerName)}\n`
    : "";
  const roleLine = payload.profileRole
    ? `🎭 <b>Reviewer Role:</b> ${escapeHtml(payload.profileRole)}\n`
    : `🎭 <b>Reviewer Role:</b> Pending selection\n`;
  const companyLine = payload.contactInfo?.company
    ? `🏢 <b>Company / Org:</b> ${escapeHtml(payload.contactInfo.company)}\n`
    : "";

  const resumeLine = payload.resumeDownloaded
    ? `📄 <b>Resume Action:</b> Downloaded (Total today: ${payload.resumeCount ?? 1})\n`
    : "";

  const contactBlock = payload.contactInfo
    ? `\n📩 <b>Direct Dispatch / Check-In</b> (${escapeHtml(payload.contactInfo.submittedAtIst)})\n` +
      `• <b>Name:</b> ${escapeHtml(payload.contactInfo.name)}\n` +
      (payload.contactInfo.company
        ? `• <b>Organization:</b> ${escapeHtml(payload.contactInfo.company)}\n`
        : "") +
      (payload.contactInfo.role
        ? `• <b>Role:</b> ${escapeHtml(payload.contactInfo.role)}\n`
        : "") +
      `• <b>Message:</b> <i>${escapeHtml(payload.contactInfo.message)}</i>\n`
    : "";

  return (
    `🎬 [CINEMA EDITION] <b>VIEWER TELEMETRY</b>\n` +
    `━━━━━━━━━━━━━━━━━━━━━━\n` +
    `🆔 <b>Visitor ID:</b> <code>${shortId}</code> (${visitLabel})\n` +
    viewerNameLine +
    roleLine +
    companyLine +
    `🔗 <b>Traffic Source:</b> ${escapeHtml(formatTrafficSourceLabel(payload.referrerSource))}\n` +
    `📍 <b>Route:</b> <code>${escapeHtml(payload.route)}</code>\n` +
    `💻 <b>Device &amp; OS:</b> ${escapeHtml(payload.deviceType)} • ${escapeHtml(payload.os)}\n` +
    `🌐 <b>Browser &amp; Screen:</b> ${escapeHtml(payload.browser)} • ${escapeHtml(payload.hardware)}\n` +
    `🛰️ <b>ISP Gateway Geo:</b> ${escapeHtml(payload.geo)}\n` +
    resumeLine +
    `📊 <b>Live Today Totals (IST):</b> ${payload.uniqueToday} unique | ${payload.viewsToday} visits\n` +
    `🕒 <b>Timestamp (IST):</b> ${escapeHtml(getIstTimestamp())}` +
    contactBlock
  );
}

export function formatDailyReportHtml(
  stats: DailyStats,
  executionTimeIst: string
): string {
  const refLines = Object.entries(stats.referrers)
    .map(([src, count]) => `• ${escapeHtml(src)}: <b>${count}</b>`)
    .join("\n");

  const devLines = Object.entries(stats.devices)
    .map(([dev, count]) => `• ${escapeHtml(dev)}: <b>${count}</b>`)
    .join("\n");

  const browserLines = Object.entries(stats.browsers)
    .map(([br, count]) => `• ${escapeHtml(br)}: <b>${count}</b>`)
    .join("\n");

  const storageWarning =
    stats.storageMode === "memory-fallback" && process.env.VERCEL === "1"
      ? `\n\n⚠️ <i>Note: Upstash Redis REST env vars inactive on this deployment — using ephemeral memory fallback.</i>`
      : "";

  return (
    `🎬 [CINEMA EDITION] <b>DAILY TELEMETRY REPORT</b>\n` +
    `━━━━━━━━━━━━━━━━━━━━━━\n` +
    `📅 <b>Date (IST):</b> <code>${escapeHtml(stats.dateIst)}</code>\n` +
    `⏱️ <b>Execution Time (IST):</b> <code>${escapeHtml(executionTimeIst)}</code>\n\n` +
    `👥 <b>Unique Visitors:</b> <b>${stats.uniqueToday}</b>\n` +
    `👁️ <b>Total Visits:</b> <b>${stats.viewsToday}</b>\n` +
    `🔁 <b>Returning Visitors:</b> <b>${stats.returningToday}</b>\n\n` +
    `🔗 <b>Traffic Sources</b>\n${refLines}\n\n` +
    `📱 <b>Devices</b>\n${devLines}\n\n` +
    `🌐 <b>Browsers</b>\n${browserLines}\n\n` +
    `📄 <b>Resume &amp; Contact Engagement</b>\n` +
    `• Resume Downloads: <b>${stats.resumeToday}</b>\n` +
    `• Contact Dispatches: <b>${stats.contactsToday}</b>\n\n` +
    `🤖 <b>Bots Filtered:</b> <b>${stats.botsToday}</b>` +
    storageWarning
  );
}

export async function sendOrEditTelegramMessage(
  html: string,
  existingMessageId?: number
): Promise<TelegramSendResult> {
  const cfg = getTelegramConfig();
  if (!cfg) {
    return { ok: true, skipped: true };
  }

  const baseUrl = `https://api.telegram.org/bot${cfg.token}`;

  if (existingMessageId && Number.isInteger(existingMessageId) && existingMessageId > 0) {
    const editRes = await fetch(`${baseUrl}/editMessageText`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: cfg.chatId,
        message_id: existingMessageId,
        text: html,
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
      cache: "no-store",
    });

    const editJson = (await editRes.json().catch(() => null)) as {
      ok?: boolean;
      description?: string;
      result?: { message_id?: number };
    } | null;

    if (editRes.ok && editJson?.ok) {
      return {
        ok: true,
        messageId: editJson.result?.message_id ?? existingMessageId,
        status: editRes.status,
      };
    }

    const desc = editJson?.description ?? "";
    if (desc.toLowerCase().includes("message is not modified")) {
      return { ok: true, messageId: existingMessageId, status: 200 };
    }

    // Only fall back to sendMessage if the message no longer exists; otherwise preserve 1-message-per-viewer
    if (!desc.toLowerCase().includes("message to edit not found")) {
      return {
        ok: false,
        status: editRes.status,
        error: desc || `Telegram editMessageText failed (${editRes.status})`,
      };
    }
  }

  const sendRes = await fetch(`${baseUrl}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: cfg.chatId,
      text: html,
      parse_mode: "HTML",
      disable_web_page_preview: true,
    }),
    cache: "no-store",
  });

  const sendJson = (await sendRes.json().catch(() => null)) as {
    ok?: boolean;
    description?: string;
    result?: { message_id?: number };
  } | null;

  if (!sendRes.ok || !sendJson?.ok) {
    return {
      ok: false,
      status: sendRes.status,
      error:
        sendJson?.description || `Telegram sendMessage failed (${sendRes.status})`,
    };
  }

  return {
    ok: true,
    messageId: sendJson.result?.message_id,
    status: sendRes.status,
  };
}

export async function sendTelegramReport(
  html: string
): Promise<TelegramSendResult> {
  const cfg = getTelegramConfig();
  if (!cfg) {
    return {
      ok: false,
      status: 500,
      error: "Telegram bot credentials are not configured",
    };
  }

  const sendRes = await fetch(
    `https://api.telegram.org/bot${cfg.token}/sendMessage`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: cfg.chatId,
        text: html,
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
      cache: "no-store",
    }
  );

  const sendJson = (await sendRes.json().catch(() => null)) as {
    ok?: boolean;
    description?: string;
    result?: { message_id?: number };
  } | null;

  if (!sendRes.ok || !sendJson?.ok) {
    return {
      ok: false,
      status: sendRes.status,
      error:
        sendJson?.description || `Telegram HTTP ${sendRes.status}`,
    };
  }

  return {
    ok: true,
    messageId: sendJson.result?.message_id,
    status: sendRes.status,
  };
}
