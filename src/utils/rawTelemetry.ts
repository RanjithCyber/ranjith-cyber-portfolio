/**
 * Automated Deep SOC Telemetry Pipeline
 * Captures visitor fingerprints, hardware profiles, origin, network geo,
 * and persistent visitor statistics, then dispatches real-time alerts to Telegram.
 */

import { getTodayIST, waitForVisitorTrackingSummary, type VisitorTrackingSummary } from "./visitorTracker";

function escapeHtml(text: string): string {
  if (!text) return "";
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function getSourceApp(): string {
  if (typeof navigator === "undefined" || typeof window === "undefined") return "🔗 Direct / Shared Link";
  const ua = navigator.userAgent || "";
  const rawReferrer = (typeof document !== "undefined" && document.referrer) || "";
  const href = window.location.href || "";
  const refLower = rawReferrer.toLowerCase();
  const hrefLower = href.toLowerCase();
  const searchParams = new URLSearchParams(window.location.search);
  const utmSource = (searchParams.get("utm_source") || searchParams.get("ref") || searchParams.get("source") || "").toLowerCase();

  if (
    /linkedin/i.test(ua) ||
    refLower.includes("linkedin") ||
    refLower.includes("lnkd.in") ||
    refLower.includes("licdn") ||
    utmSource.includes("linkedin") ||
    searchParams.has("lipi") ||
    searchParams.has("li_fat_id") ||
    hrefLower.includes("lipi=")
  ) {
    return "💼 LinkedIn Link / In-App";
  }

  if (/whatsapp/i.test(ua) || refLower.includes("whatsapp") || refLower.includes("wa.me") || utmSource.includes("whatsapp")) {
    return "💬 WhatsApp Link / In-App";
  }

  if (refLower.includes("t.co") || refLower.includes("twitter.com") || refLower.includes("x.com") || /twitter/i.test(ua) || utmSource.includes("twitter") || utmSource.includes("x.com")) {
    return "🐦 Twitter / X Link";
  }

  if (refLower.includes("instagram") || refLower.includes("ig.me") || /instagram/i.test(ua) || utmSource.includes("instagram")) {
    return "📷 Instagram In-App / Link";
  }

  if (refLower.includes("facebook") || refLower.includes("fb.me") || refLower.includes("fb.com") || searchParams.has("fbclid") || utmSource.includes("facebook")) {
    return "📘 Facebook Link";
  }

  if (refLower.includes("t.me") || refLower.includes("telegram") || /telegram/i.test(ua) || utmSource.includes("telegram")) {
    return "✈️ Telegram Link / In-App";
  }

  if (refLower.includes("resume") || refLower.includes("cv") || utmSource.includes("resume") || utmSource.includes("cv")) {
    return "📄 Resume / CV Link";
  }

  if (rawReferrer.trim().length > 0) {
    return `🌐 Web Referrer: ${rawReferrer}`;
  }

  return "🔗 Direct / Shared Link";
}

function getDeviceAndOS(): { os: string; browser: string; screen: string } {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return { os: "Unknown OS", browser: "Unknown Browser", screen: "N/A" };
  }

  const dpr = window.devicePixelRatio ? `${window.devicePixelRatio}x scale` : "1x scale";
  const screen = window.screen ? `${window.screen.width}x${window.screen.height} (${dpr})` : "N/A";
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

  return { os, browser, screen };
}

function getHardwareSpecs(): { cores: string; ram: string; timezone: string } {
  if (typeof navigator === "undefined") {
    return { cores: "N/A", ram: "N/A", timezone: "N/A" };
  }

  const cores = navigator.hardwareConcurrency ? `${navigator.hardwareConcurrency} Cores` : "N/A";
  const ram = (navigator as unknown as { deviceMemory?: number }).deviceMemory
    ? `${(navigator as unknown as { deviceMemory?: number }).deviceMemory}GB RAM`
    : "N/A";

  let timezone = "N/A";
  try {
    timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "N/A";
  } catch {
    // fallback
  }

  return { cores, ram, timezone };
}

interface GeoData {
  cityName: string;
  regionName: string;
  countryName: string;
  isp: string;
}

// Cleans up special diacritics like Puliyangūdi -> Puliyangudi
function normalizeCityName(city: string): string {
  if (!city) return "Unknown City";
  return city
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

async function fetchNetworkGeo(): Promise<GeoData> {
  const fallback: GeoData = {
    cityName: "Unknown City",
    regionName: "Unknown Region",
    countryName: "Unknown Country",
    isp: "Unknown ISP",
  };

  // 1. Primary endpoint: ipwho.is (fast, highly accurate regional telecom routing)
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);
    const res = await fetch("https://ipwho.is/", { signal: controller.signal });
    clearTimeout(timeoutId);
    if (res.ok) {
      const data = await res.json();
      if (data.success !== false) {
        return {
          cityName: normalizeCityName(data.city || fallback.cityName),
          regionName: data.region || fallback.regionName,
          countryName: data.country || fallback.countryName,
          isp: data.connection?.isp || data.connection?.org || fallback.isp,
        };
      }
    }
  } catch {
    // Fallback to secondary endpoint
  }

  // 2. Secondary endpoint: ipinfo.io
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);
    const res = await fetch("https://ipinfo.io/json", { signal: controller.signal });
    clearTimeout(timeoutId);
    if (res.ok) {
      const data = await res.json();
      if (data.city || data.region) {
        return {
          cityName: normalizeCityName(data.city || fallback.cityName),
          regionName: data.region || fallback.regionName,
          countryName: data.country === "IN" ? "India" : (data.country || fallback.countryName),
          isp: typeof data.org === "string" ? data.org.replace(/^AS\d+\s+/, "") : fallback.isp,
        };
      }
    }
  } catch {
    // Fallback to tertiary endpoint
  }

  // 3. Tertiary endpoint: freeipapi.com
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);
    const res = await fetch("https://freeipapi.com/api/json", { signal: controller.signal });
    clearTimeout(timeoutId);
    if (res.ok) {
      const data = await res.json();
      return {
        cityName: normalizeCityName(data.cityName || fallback.cityName),
        regionName: data.regionName || fallback.regionName,
        countryName: data.countryName || fallback.countryName,
        isp: data.asnOrganization || (data.asn ? `ASN ${data.asn}` : fallback.isp),
      };
    }
  } catch {
    // Fallback to geojs.io
  }

  // 4. Quaternary endpoint: get.geojs.io
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);
    const res = await fetch("https://get.geojs.io/v1/ip/geo.json", { signal: controller.signal });
    clearTimeout(timeoutId);
    if (res.ok) {
      const data = await res.json();
      return {
        cityName: normalizeCityName(data.city || fallback.cityName),
        regionName: data.region || fallback.regionName,
        countryName: data.country || fallback.countryName,
        isp: data.organization_name || fallback.isp,
      };
    }
  } catch {
    // Silent fallback
  }

  return fallback;
}

function getVisitorFingerprint(): { visitorId: string; visitCount: number } {
  let visitorId = "";
  let visitCount = 1;

  if (typeof localStorage === "undefined") {
    return { visitorId: `VIS-${Math.floor(1000 + Math.random() * 9000)}`, visitCount: 1 };
  }

  try {
    visitorId = localStorage.getItem("visitor_id") || "";
    if (!visitorId) {
      visitorId = `VIS-${Math.floor(1000 + Math.random() * 9000)}`;
      localStorage.setItem("visitor_id", visitorId);
    }

    const storedCount = parseInt(localStorage.getItem("visit_count") || "0", 10);
    visitCount = (isNaN(storedCount) ? 0 : storedCount) + 1;
    localStorage.setItem("visit_count", visitCount.toString());
  } catch {
    visitorId = `VIS-${Math.floor(1000 + Math.random() * 9000)}`;
    visitCount = 1;
  }

  return { visitorId, visitCount };
}


export interface BotDetectionResult {
  isBot: boolean;
  reason?: string;
}

export function detectBotOrCrawler(
  ua: string,
  ispOrg?: string,
  extra?: { webdriver?: boolean; screenWidth?: number; screenHeight?: number; timezone?: string }
): BotDetectionResult {
  if (typeof navigator !== "undefined" && navigator.webdriver) {
    return { isBot: true, reason: "Automated Webdriver signature" };
  }
  if (extra?.webdriver) {
    return { isBot: true, reason: "Automated Webdriver signature" };
  }

  const botUaPattern = /bot|crawler|spider|headless|bingbot|googlebot|slurp|facebookexternalhit|bytespider|gptbot|claudebot|axios|curl|wget|lighthouse|puppeteer|selenium|phantom|playwright|prerender|uptimerobot|headlesschrome/i;
  if (ua && botUaPattern.test(ua)) {
    return { isBot: true, reason: `Headless/Bot User-Agent (${ua.slice(0, 30)})` };
  }

  if (extra) {
    if (typeof extra.screenWidth === "number" && typeof extra.screenHeight === "number") {
      if (extra.screenWidth === 0 || extra.screenHeight === 0) {
        return { isBot: true, reason: "Zero Screen Dimension" };
      }
    }
  }

  return { isBot: false };
}

export interface UnifiedVisitorSnapshot {
  visitorId: string;
  visitSuffix: string;
  sourceApp: string;
  isp: string;
  geoText: string;
  deviceLine: string;
  hardwareLine: string;
  page: string;
  visitedIST: string;
  summary: VisitorTrackingSummary | null;
}

export function formatUnifiedVisitorMessage(
  snapshot: UnifiedVisitorSnapshot,
  verifiedName?: string,
  verifiedIST?: string
): string {
  const isVerified = Boolean(verifiedName && verifiedName.trim().length > 0);
  const header = isVerified
    ? "🚨 <b>[PORTFOLIO VISITOR VERIFIED]</b>"
    : "🛡️ <b>[PORTFOLIO VISITOR ALERT]</b>";

  const identityLine = isVerified
    ? `👤 <b>Visitor / Handle:</b> <code>${escapeHtml(verifiedName!.trim())}</code> (<code>${escapeHtml(snapshot.visitorId)}</code> • ${escapeHtml(snapshot.visitSuffix)})`
    : `👤 <b>Visitor Profile:</b> <code>${escapeHtml(snapshot.visitorId)}</code> (${escapeHtml(snapshot.visitSuffix)})`;

  const gateLine = isVerified
    ? "🔐 <b>Access Gate:</b> ✅ Verified"
    : "🔐 <b>Access Gate:</b> ⏳ Pending Verification";

  const trafficLine = snapshot.summary
    ? `📊 <b>Today's Traffic:</b> ${snapshot.summary.totalVisitors} Visitor${snapshot.summary.totalVisitors === 1 ? "" : "s"} • ${snapshot.summary.views} View${snapshot.summary.views === 1 ? "" : "s"}`
    : "📊 <b>Today's Traffic:</b> Live count synced";

  const lines = [
    header,
    "",
    identityLine,
    gateLine,
    `🌐 <b>Origin / Source:</b> ${escapeHtml(snapshot.sourceApp)}`,
    `🏢 <b>ISP / Network:</b> <code>${escapeHtml(snapshot.isp)}</code>`,
    `📍 <b>ISP Gateway Geo:</b> ${escapeHtml(snapshot.geoText)} <i>(ISP Routing Node)</i>`,
    `💻 <b>Device:</b> ${escapeHtml(snapshot.deviceLine)}`,
    `⚙️ <b>Hardware:</b> ${escapeHtml(snapshot.hardwareLine)}`,
    `📄 <b>Target Page:</b> <code>${escapeHtml(snapshot.page)}</code>`,
    trafficLine,
    `🕒 <b>Visited (IST):</b> ${escapeHtml(snapshot.visitedIST)}`,
  ];

  if (isVerified && verifiedIST) {
    lines.push(`🕒 <b>Verified (IST):</b> ${escapeHtml(verifiedIST)}`);
  }

  return lines.join("\n");
}

let pendingInitialAlertPromise: Promise<void> | null = null;

export async function waitForInitialVisitorAlert(timeoutMs = 3000): Promise<void> {
  if (!pendingInitialAlertPromise) return;
  await Promise.race([
    pendingInitialAlertPromise,
    new Promise<void>((resolve) => setTimeout(resolve, timeoutMs)),
  ]);
}

export async function initAutomatedTelemetry(): Promise<void> {
  // Guard against SSR
  if (typeof window === "undefined" || typeof sessionStorage === "undefined") return;

  const todayDate = getTodayIST();

  // Session throttle guard: prevent duplicate alerts on refresh or internal navigation
  try {
    if (sessionStorage.getItem("telemetry_sent_date") === todayDate) {
      return;
    }
    sessionStorage.setItem("telemetry_sent_date", todayDate);
  } catch {
    // Storage access blocked; continue safely
  }

  const run = async () => {
    try {
      const sourceApp = getSourceApp();
      const { os, browser, screen } = getDeviceAndOS();
      const { cores, ram, timezone } = getHardwareSpecs();
      const { visitorId, visitCount } = getVisitorFingerprint();

      // Fetch ISP geo & wait for live visitor count in parallel
      const [geo, summary] = await Promise.all([
        fetchNetworkGeo(),
        waitForVisitorTrackingSummary(2500),
      ]);

      const ua = typeof navigator !== "undefined" ? navigator.userAgent || "" : "";
      const screenWidth = typeof window !== "undefined" && window.screen ? window.screen.width : 0;
      const screenHeight = typeof window !== "undefined" && window.screen ? window.screen.height : 0;
      const webdriver = typeof navigator !== "undefined" ? navigator.webdriver : false;

      const botResult = detectBotOrCrawler(ua, geo.isp, { webdriver, screenWidth, screenHeight, timezone });

      // Filter out cloud crawlers & bots from triggering real-time Telegram alerts
      if (botResult.isBot) {
        console.log(`[SOC Telemetry] Suppressed real-time alert for cloud crawler/bot (${botResult.reason}).`);
        return;
      }

      const visitSuffix = visitCount > 1 ? `${visitCount}th visit` : "1st visit";
      const istTime = new Date().toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        dateStyle: "medium",
        timeStyle: "medium",
      });
      const page = (window.location.pathname || "/") + (window.location.search || "");

      const snapshot: UnifiedVisitorSnapshot = {
        visitorId,
        visitSuffix,
        sourceApp,
        isp: geo.isp || "Unknown ISP",
        geoText: `${geo.cityName}, ${geo.regionName}, ${geo.countryName}`,
        deviceLine: `${os} • ${browser} (${screen})`,
        hardwareLine: `${cores} | ${ram} | ${timezone}`,
        page,
        visitedIST: istTime,
        summary,
      };

      try {
        sessionStorage.setItem("visitor_alert_snapshot", JSON.stringify(snapshot));
      } catch {}

      let verifiedName: string | undefined;
      try {
        const storedName = sessionStorage.getItem("visitor_name")?.trim();
        if (storedName) verifiedName = storedName;
      } catch {}

      const messageText = formatUnifiedVisitorMessage(
        snapshot,
        verifiedName,
        verifiedName ? istTime : undefined
      );

      const token =
        (typeof import.meta !== "undefined" && import.meta.env?.["VITE_TELEGRAM_BOT_TOKEN"]) ||
        "8632241749:AAHDQHTbNpRYp--Ql26DJR_q9_353FLpVCQ";

      const chatId =
        (typeof import.meta !== "undefined" && import.meta.env?.["VITE_TELEGRAM_CHAT_ID"]) ||
        "931155647";

      const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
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

      if (res.ok) {
        const data = await res.json();
        const msgId = data.result?.message_id;
        if (msgId) {
          try {
            sessionStorage.setItem("visitor_alert_msg_id", String(msgId));
          } catch {}
        }
      }
    } catch (err) {
      console.warn("[SOC Telemetry] Auto dispatch error:", err);
    }
  };

  pendingInitialAlertPromise = run();
  await pendingInitialAlertPromise;
}

