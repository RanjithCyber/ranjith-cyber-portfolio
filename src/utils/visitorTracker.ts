/**
 * Client-Side Daily Visit Collector & Session Throttler
 * Captures unique visits per session, guards against refresh inflation,
 * persists daily visit logs locally, and dispatches telemetry increments.
 */

export interface DailyVisitLogEntry {
  sessionHash: string;
  timestamp: string; // ISO string
  istTime: string;
  referrer: string;
  referrerCategory: "LinkedIn" | "WhatsApp" | "Resume" | "Direct" | string;
  device: string;
  page: string;
}

export interface DailyVisitorLog {
  date: string; // YYYY-MM-DD IST
  totalCount: number;
  visits: DailyVisitLogEntry[];
}

export function getTodayIST(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function getISTTimestamp(): string {
  return new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "medium",
  });
}

function getSessionHash(): string {
  if (typeof sessionStorage === "undefined") {
    return `sess_${Math.random().toString(36).substring(2, 10)}`;
  }

  let hash = sessionStorage.getItem("visitor_session_hash");
  if (!hash) {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      hash = `sess_${crypto.randomUUID().slice(0, 8)}`;
    } else {
      hash = `sess_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 6)}`;
    }
    sessionStorage.setItem("visitor_session_hash", hash);
  }
  return hash;
}

export function getPersistentVisitorId(): string {
  if (typeof localStorage !== "undefined") {
    try {
      let visitorId = localStorage.getItem("visitor_id") || "";
      if (!visitorId) {
        visitorId = `VIS-${Math.floor(1000 + Math.random() * 9000)}`;
        localStorage.setItem("visitor_id", visitorId);
      }
      return visitorId;
    } catch {
      // Fallback to session hash if localStorage is blocked
    }
  }
  return getSessionHash();
}

export function getReferrerCategory(): { rawReferrer: string; category: string } {
  if (typeof document === "undefined" || typeof window === "undefined") {
    return { rawReferrer: "Direct", category: "Direct" };
  }

  const rawReferrer = document.referrer || "";
  const ua = (typeof navigator !== "undefined" && navigator.userAgent) || "";
  const href = window.location.href || "";
  const refLower = rawReferrer.toLowerCase();
  const uaLower = ua.toLowerCase();
  const hrefLower = href.toLowerCase();
  const searchParams = new URLSearchParams(window.location.search);
  const utmSource = (searchParams.get("utm_source") || searchParams.get("ref") || searchParams.get("source") || "").toLowerCase();

  // 1. LinkedIn Detection (linkedin.com, lnkd.in, licdn, lipi, tracking IDs)
  if (
    refLower.includes("linkedin") ||
    refLower.includes("lnkd.in") ||
    refLower.includes("licdn") ||
    uaLower.includes("linkedin") ||
    utmSource.includes("linkedin") ||
    utmSource.includes("lnkd") ||
    searchParams.has("lipi") ||
    searchParams.has("li_fat_id") ||
    searchParams.has("li_sv") ||
    hrefLower.includes("lipi=")
  ) {
    return { rawReferrer: rawReferrer || "LinkedIn Link", category: "LinkedIn" };
  }

  // 2. WhatsApp Detection (whatsapp.com, wa.me, api.whatsapp)
  if (
    refLower.includes("whatsapp") ||
    refLower.includes("wa.me") ||
    uaLower.includes("whatsapp") ||
    utmSource.includes("whatsapp")
  ) {
    return { rawReferrer: rawReferrer || "WhatsApp Link", category: "WhatsApp" };
  }

  // 3. Twitter / X Detection (t.co shortener, twitter.com, x.com)
  if (
    refLower.includes("t.co") ||
    refLower.includes("twitter.com") ||
    refLower.includes("x.com") ||
    uaLower.includes("twitter") ||
    utmSource.includes("twitter") ||
    utmSource.includes("x.com")
  ) {
    return { rawReferrer: rawReferrer || "Twitter / X Link", category: "Twitter / X" };
  }

  // 4. Instagram Detection (instagram.com, ig.me, l.instagram.com)
  if (
    refLower.includes("instagram") ||
    refLower.includes("ig.me") ||
    uaLower.includes("instagram") ||
    utmSource.includes("instagram")
  ) {
    return { rawReferrer: rawReferrer || "Instagram Link", category: "Instagram" };
  }

  // 5. Facebook Detection (facebook.com, fb.me, fb.com, fbclid)
  if (
    refLower.includes("facebook") ||
    refLower.includes("fb.me") ||
    refLower.includes("fb.com") ||
    searchParams.has("fbclid") ||
    utmSource.includes("facebook")
  ) {
    return { rawReferrer: rawReferrer || "Facebook Link", category: "Facebook" };
  }

  // 6. Telegram Detection (t.me, telegram.me, telegram.org)
  if (
    refLower.includes("t.me") ||
    refLower.includes("telegram") ||
    uaLower.includes("telegram") ||
    utmSource.includes("telegram")
  ) {
    return { rawReferrer: rawReferrer || "Telegram Link", category: "Telegram" };
  }

  // 7. Resume / CV Link Detection
  if (
    refLower.includes("resume") ||
    refLower.includes("cv") ||
    utmSource.includes("resume") ||
    utmSource.includes("cv") ||
    window.location.pathname.toLowerCase().includes("resume")
  ) {
    return { rawReferrer: rawReferrer || "Resume / CV Link", category: "Resume" };
  }

  if (rawReferrer.length > 0) {
    try {
      const parsed = new URL(rawReferrer);
      return { rawReferrer, category: parsed.hostname.replace(/^www\./, "") };
    } catch {
      return { rawReferrer, category: "Web Referrer" };
    }
  }

  return { rawReferrer: "Direct", category: "Direct" };
}

export function getDeviceInfo(): "Mobile" | "Tablet" | "Desktop" {
  if (typeof navigator === "undefined") return "Desktop";
  const ua = navigator.userAgent || "";
  const uaLower = ua.toLowerCase();

  // 1. Tablet check first (iPad, tablet, Kindle, PlayBook, or Android without Mobile)
  if (
    /ipad|tablet|playbook|silk/i.test(uaLower) ||
    (/android/i.test(uaLower) && !/mobile/i.test(uaLower)) ||
    (typeof navigator !== "undefined" && navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  ) {
    return "Tablet";
  }

  // 2. Mobile check (iPhone, Android mobile, Blackberry, Opera Mini)
  if (/mobile|iphone|ipod|android.*mobile|blackberry|iemobile|opera mini|webos/i.test(uaLower)) {
    return "Mobile";
  }

  // 3. Fallback on screen width if in browser
  if (typeof window !== "undefined" && window.innerWidth > 0 && window.innerWidth < 768) {
    return "Mobile";
  }

  return "Desktop";
}

function saveToLocalDailyLog(entry: DailyVisitLogEntry) {
  if (typeof localStorage === "undefined") return;

  try {
    const today = getTodayIST();
    const stored = localStorage.getItem("daily_visitor_log");
    let log: DailyVisitorLog;

    if (stored) {
      try {
        const parsed = JSON.parse(stored) as DailyVisitorLog;
        if (parsed.date === today && Array.isArray(parsed.visits)) {
          log = parsed;
        } else {
          log = { date: today, totalCount: 0, visits: [] };
        }
      } catch {
        log = { date: today, totalCount: 0, visits: [] };
      }
    } else {
      log = { date: today, totalCount: 0, visits: [] };
    }

    log.visits.push(entry);
    log.totalCount = log.visits.length;

    // Keep up to 200 recent entries for today to bound storage
    if (log.visits.length > 200) {
      log.visits = log.visits.slice(-200);
    }

    localStorage.setItem("daily_visitor_log", JSON.stringify(log));
  } catch (e) {
    console.warn("[VisitorTracker] Failed to update localStorage daily log:", e);
  }
}

import { detectBotOrCrawler } from "./rawTelemetry";

export interface VisitorTrackingSummary {
  dateKey: string;
  totalVisitors: number;
  views: number;
}

let activeTrackerPromise: Promise<VisitorTrackingSummary | null> | null = null;

export function waitForVisitorTrackingSummary(timeoutMs = 2500): Promise<VisitorTrackingSummary | null> {
  if (typeof sessionStorage !== "undefined") {
    try {
      const cached = sessionStorage.getItem("visitor_daily_summary");
      if (cached) {
        const parsed = JSON.parse(cached) as VisitorTrackingSummary;
        if (parsed.dateKey === getTodayIST()) {
          return Promise.resolve(parsed);
        }
      }
    } catch {}
  }
  if (!activeTrackerPromise) return Promise.resolve(null);
  return Promise.race([
    activeTrackerPromise,
    new Promise<null>((resolve) => setTimeout(() => resolve(null), timeoutMs)),
  ]);
}

/**
 * Initializes visitor tracking for the current session.
 * Guaranteed to run only once per IST day/session using sessionStorage,
 * ensuring refreshing doesn't inflate daily counts.
 */
export async function initVisitorTracker(): Promise<VisitorTrackingSummary | null> {
  if (typeof window === "undefined" || typeof sessionStorage === "undefined") {
    return null;
  }

  const today = getTodayIST();

  // 1. Anti-inflation Guard: Prevent refreshing from inflating the count on the same IST day
  try {
    const visitedDate = sessionStorage.getItem("visited_session_date");
    if (visitedDate === today) {
      return waitForVisitorTrackingSummary(500);
    }
    sessionStorage.setItem("visited_session_date", today);
  } catch {
    // Storage restricted (e.g. strict sandbox), safely continue
  }

  const run = async (): Promise<VisitorTrackingSummary | null> => {
    try {
      const sessionHash = getSessionHash();
      const visitorId = getPersistentVisitorId();
      const istTime = getISTTimestamp();
      const { rawReferrer, category: referrerCategory } = getReferrerCategory();
      const device = getDeviceInfo();
      const page = window.location.pathname || "/";
      const ua = typeof navigator !== "undefined" ? navigator.userAgent || "" : "";
      const webdriver = typeof navigator !== "undefined" ? navigator.webdriver : false;
      const screenWidth = typeof window !== "undefined" && window.screen ? window.screen.width : 1024;
      const screenHeight = typeof window !== "undefined" && window.screen ? window.screen.height : 768;

      const botResult = detectBotOrCrawler(ua, undefined, { webdriver, screenWidth, screenHeight });

      // 2. Check if first time today across sessions for this browser
      let isUniqueToday = false;
      try {
        if (typeof localStorage !== "undefined") {
          const lastDailyVisit = localStorage.getItem("last_daily_visitor_date");
          if (lastDailyVisit !== today) {
            isUniqueToday = true;
            localStorage.setItem("last_daily_visitor_date", today);
          }
        } else {
          isUniqueToday = true;
        }
      } catch {
        isUniqueToday = true;
      }

      const visitEntry: DailyVisitLogEntry = {
        sessionHash,
        timestamp: new Date().toISOString(),
        istTime,
        referrer: rawReferrer,
        referrerCategory,
        device,
        page,
      };

      // 3. Save entry to structured local daily log
      saveToLocalDailyLog(visitEntry);

      // 4. Authoritative single-dispatch telemetry increment per session
      const res = await fetch("/api/telemetry/record", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
        body: JSON.stringify({
          type: "view",
          isUnique: isUniqueToday,
          referrerCategory,
          visitorId,
          device,
          isBot: botResult.isBot,
          timestamp: visitEntry.timestamp,
        }),
      });

      if (res.ok) {
        const data = (await res.json()) as Partial<VisitorTrackingSummary>;
        if (typeof data.totalVisitors === "number" && typeof data.views === "number") {
          const summary: VisitorTrackingSummary = {
            dateKey: data.dateKey || today,
            totalVisitors: data.totalVisitors,
            views: data.views,
          };
          try {
            sessionStorage.setItem("visitor_daily_summary", JSON.stringify(summary));
          } catch {}
          return summary;
        }
      }
    } catch (err) {
      console.warn("[VisitorTracker] Error during tracking execution:", err);
    }
    return null;
  };

  activeTrackerPromise = run();
  return activeTrackerPromise;
}

