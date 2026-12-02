/**
 * Telegram Dispatcher for Cyber Access Gate Telemetry
 * Updates the unified visitor alert in-place via editMessageText so each viewer
 * generates a single clean, structured Telegram message.
 */

import {
  formatUnifiedVisitorMessage,
  waitForInitialVisitorAlert,
  type UnifiedVisitorSnapshot,
} from "./rawTelemetry";
import { getPersistentVisitorId, getReferrerCategory, waitForVisitorTrackingSummary } from "./visitorTracker";

function getFallbackDeviceDescription(): string {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return "Server / Unknown";
  }

  const dpr = window.devicePixelRatio ? `${window.devicePixelRatio}x scale` : "1x scale";
  const screenDim = window.screen ? `${window.screen.width}x${window.screen.height} (${dpr})` : "Unknown Res";
  const ua = navigator.userAgent || "";

  let os = "Unknown OS";
  if (/android/i.test(ua)) os = "Android";
  else if (/iphone|ipad|ipod/i.test(ua)) os = "iOS";
  else if (/windows/i.test(ua)) os = "Windows";
  else if (/macintosh|mac os x/i.test(ua)) os = "macOS";
  else if (/linux/i.test(ua)) os = "Linux";

  let browser = "Browser";
  if (/edg/i.test(ua)) browser = "Edge";
  else if (/chrome|crios/i.test(ua)) browser = "Chrome";
  else if (/firefox|fxios/i.test(ua)) browser = "Firefox";
  else if (/safari/i.test(ua) && !/chrome/i.test(ua)) browser = "Safari";

  return `${os} • ${browser} (${screenDim})`;
}

export async function sendTelegramAlert(visitorName: string): Promise<boolean> {
  const name = visitorName && visitorName.trim().length > 0 ? visitorName.trim() : "Anonymous Guest";

  // Wait briefly if the initial page-load telemetry alert is currently in flight
  await waitForInitialVisitorAlert(3000);

  const istTime = new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "medium",
  });

  const token =
    (typeof import.meta !== "undefined" && import.meta.env?.["VITE_TELEGRAM_BOT_TOKEN"]) ||
    "8632241749:AAHDQHTbNpRYp--Ql26DJR_q9_353FLpVCQ";

  const chatId =
    (typeof import.meta !== "undefined" && import.meta.env?.["VITE_TELEGRAM_CHAT_ID"]) ||
    "931155647";

  let existingMsgId: number | null = null;
  let snapshot: UnifiedVisitorSnapshot | null = null;

  if (typeof sessionStorage !== "undefined") {
    try {
      const rawId = sessionStorage.getItem("visitor_alert_msg_id");
      if (rawId) {
        const parsedId = parseInt(rawId, 10);
        if (!isNaN(parsedId)) existingMsgId = parsedId;
      }
      const rawSnap = sessionStorage.getItem("visitor_alert_snapshot");
      if (rawSnap) {
        snapshot = JSON.parse(rawSnap) as UnifiedVisitorSnapshot;
      }
    } catch {
      // Ignore storage errors
    }
  }

  // Ensure latest live traffic summary is reflected in the unified message
  const latestSummary = await waitForVisitorTrackingSummary(800);

  if (snapshot && latestSummary) {
    snapshot.summary = latestSummary;
  }

  // 1. In-place upgrade of the existing initial visitor message (1 viewer = 1 message)
  if (existingMsgId && snapshot) {
    const updatedText = formatUnifiedVisitorMessage(snapshot, name, istTime);
    try {
      const editRes = await fetch(`https://api.telegram.org/bot${token}/editMessageText`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          chat_id: chatId,
          message_id: existingMsgId,
          parse_mode: "HTML",
          text: updatedText,
        }),
      });
      if (editRes.ok) {
        return true;
      }
    } catch {
      // Fall back to sending a unified message below if edit fails
    }
  }

  // 2. Fallback: Build a single unified snapshot if initial alert was blocked/skipped
  const { category } = getReferrerCategory();
  const page =
    typeof window !== "undefined"
      ? (window.location.pathname || "/") + (window.location.search || "")
      : "/";

  const fallbackSnapshot: UnifiedVisitorSnapshot = snapshot ?? {
    visitorId: getPersistentVisitorId(),
    visitSuffix: "verified session",
    sourceApp: category,
    isp: "Network Detected",
    geoText: "ISP Gateway (Unavailable)",
    deviceLine: getFallbackDeviceDescription(),
    hardwareLine: "Standard Profile",
    page,
    visitedIST: istTime,
    summary: latestSummary,
  };

  const messageText = formatUnifiedVisitorMessage(fallbackSnapshot, name, istTime);

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        chat_id: chatId,
        parse_mode: "HTML",
        text: messageText,
      }),
    });

    if (!response.ok) {
      console.warn("[Telegram Alert] Dispatch response status:", response.status);
      return false;
    }

    const data = await response.json();
    const msgId = data.result?.message_id;
    if (msgId && typeof sessionStorage !== "undefined") {
      try {
        sessionStorage.setItem("visitor_alert_msg_id", String(msgId));
        sessionStorage.setItem("visitor_alert_snapshot", JSON.stringify(fallbackSnapshot));
      } catch {}
    }
    return true;
  } catch (err) {
    console.warn("[Telegram Alert] Failed to dispatch alert:", err);
    return false;
  }
}
