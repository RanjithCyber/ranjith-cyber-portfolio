"use client";

export type ReferrerSource =
  | "LinkedIn"
  | "WhatsApp"
  | "GitHub"
  | "Telegram"
  | "Direct";

export type DeviceType = "Mobile" | "Desktop" | "Tablet";

export type ProfileRole =
  | "HR / Recruiter"
  | "Security Lead / SOC Manager"
  | "Friend / Guest";

const LS_VISITOR_ID = "rcc_visitor_id_v1";
const LS_VISIT_COUNT = "rcc_visit_count_v1";
const SS_SESSION_RECORDED = "rcc_session_recorded_v1";
const SS_VISIT_ORDINAL = "rcc_session_ordinal_v1";
const SS_TELEGRAM_MSG_ID = "rcc_tg_msg_id_v1";
const SS_PROFILE_ROLE = "rcc_profile_role_v1";
const SS_VIEWER_PROFILE = "rcc_viewer_profile_v1";
const SS_RESUME_DOWNLOADED = "rcc_resume_downloaded_v1";
const SS_RESUME_COUNT = "rcc_resume_count_v1";
const SS_UNIQUE_TODAY = "rcc_unique_today_v1";
const SS_VIEWS_TODAY = "rcc_views_today_v1";
const SS_GEO_CACHE = "rcc_geo_cache_v1";

let initPromise: Promise<void> | null = null;

function generateVisitorId(): string {
  const bytes = new Uint8Array(12);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `v_${hex}`;
}

export function detectBotClient(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return true;
  }

  if (navigator.webdriver) {
    return true;
  }

  const ua = navigator.userAgent || "";
  if (
    /bot|crawler|spider|crawling|headless|phantomjs|puppeteer|playwright|selenium|slurp|bingpreview|facebookexternalhit|whatsapp|telegrambot|twitterbot|linkedinbot|curl|wget|python-requests|go-http-client|lighthouse|pagespeed|gtmetrix/i.test(
      ua
    )
  ) {
    return true;
  }

  const screenWidth = window.screen?.width ?? 0;
  const screenHeight = window.screen?.height ?? 0;
  if (screenWidth === 0 || screenHeight === 0) {
    return true;
  }

  return false;
}

export function detectReferrerSource(): ReferrerSource {
  if (typeof window === "undefined") return "Direct";

  const params = new URLSearchParams(window.location.search);
  const utmSource = (
    params.get("utm_source") ||
    params.get("ref") ||
    params.get("source") ||
    ""
  ).toLowerCase();
  const ref = (document.referrer || "").toLowerCase();
  const combined = `${utmSource} ${ref}`;

  if (/linkedin|lnkd\.in/.test(combined)) return "LinkedIn";
  if (/whatsapp|wa\.me/.test(combined)) return "WhatsApp";
  if (/github|githubusercontent/.test(combined)) return "GitHub";
  if (/telegram|t\.me/.test(combined)) return "Telegram";
  return "Direct";
}

export function detectDeviceType(): DeviceType {
  if (typeof navigator === "undefined" || typeof window === "undefined") {
    return "Desktop";
  }
  const ua = navigator.userAgent || "";
  if (/ipad|tablet|playbook|silk|(android(?!.*mobi))/i.test(ua)) {
    return "Tablet";
  }
  if (
    /mobile|iphone|ipod|android.*mobi|blackberry|iemobile|opera mini/i.test(ua)
  ) {
    return "Mobile";
  }
  if (window.innerWidth > 0 && window.innerWidth <= 767) {
    return "Mobile";
  }
  return "Desktop";
}

function detectOsAndBrowser(): { os: string; browser: string } {
  const ua = typeof navigator !== "undefined" ? navigator.userAgent || "" : "";

  let os = "Unknown OS";
  if (/Windows NT 10/i.test(ua)) os = "Windows 10/11";
  else if (/Windows/i.test(ua)) os = "Windows";
  else if (/Mac OS X/i.test(ua) && !/iPhone|iPad/i.test(ua)) os = "macOS";
  else if (/Android/i.test(ua)) os = "Android";
  else if (/iPhone|iPad|iPod/i.test(ua)) os = "iOS";
  else if (/Linux/i.test(ua)) os = "Linux";

  let browser = "Unknown Browser";
  if (/Edg\//i.test(ua)) browser = "Edge";
  else if (/OPR\//i.test(ua)) browser = "Opera";
  else if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) browser = "Chrome";
  else if (/Firefox\//i.test(ua)) browser = "Firefox";
  else if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) browser = "Safari";

  return { os, browser };
}

function getHardwareSummary(): string {
  const cores =
    typeof navigator !== "undefined" && navigator.hardwareConcurrency
      ? `${navigator.hardwareConcurrency}c`
      : "?c";
  const navWithMem = navigator as Navigator & { deviceMemory?: number };
  const mem = navWithMem?.deviceMemory ? `${navWithMem.deviceMemory}GB` : "?GB";
  const res =
    typeof window !== "undefined"
      ? `${window.innerWidth}x${window.innerHeight}`
      : "0x0";
  return `${cores} / ${mem} / ${res}`;
}

function getOrCreateVisitorIdentity(): {
  visitorId: string;
  visitOrdinal: number;
} {
  let visitorId = "";
  try {
    visitorId = window.localStorage.getItem(LS_VISITOR_ID) || "";
    if (!/^[a-zA-Z0-9_-]{8,64}$/.test(visitorId)) {
      visitorId = generateVisitorId();
      window.localStorage.setItem(LS_VISITOR_ID, visitorId);
    }
  } catch {
    visitorId = generateVisitorId();
  }

  let visitOrdinal = 1;
  try {
    const existingSessionOrdinal = window.sessionStorage.getItem(SS_VISIT_ORDINAL);
    if (existingSessionOrdinal) {
      const parsed = Number.parseInt(existingSessionOrdinal, 10);
      if (Number.isFinite(parsed) && parsed > 0) {
        return { visitorId, visitOrdinal: parsed };
      }
    }

    const prevCount = Number.parseInt(
      window.localStorage.getItem(LS_VISIT_COUNT) || "0",
      10
    );
    visitOrdinal = Number.isFinite(prevCount) && prevCount >= 0 ? prevCount + 1 : 1;
    window.localStorage.setItem(LS_VISIT_COUNT, String(visitOrdinal));
    window.sessionStorage.setItem(SS_VISIT_ORDINAL, String(visitOrdinal));
  } catch {
    visitOrdinal = 1;
  }

  return { visitorId, visitOrdinal };
}

async function fetchIspGatewayGeo(): Promise<string> {
  try {
    const cached = window.sessionStorage.getItem(SS_GEO_CACHE);
    if (cached) return cached;
  } catch {
    // ignore storage errors
  }

  const fallback = "ISP Gateway Geo (Routing Node): Undisclosed";

  const fetchWithTimeout = async (url: string): Promise<Response> => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 2200);
    try {
      return await fetch(url, { signal: controller.signal });
    } finally {
      window.clearTimeout(timer);
    }
  };

  try {
    const res = await fetchWithTimeout("https://ipapi.co/json/");
    if (res.ok) {
      const data = (await res.json()) as {
        city?: string;
        region?: string;
        country_name?: string;
        org?: string;
      };
      const location = [data.city, data.region, data.country_name]
        .filter(Boolean)
        .join(", ");
      const isp = data.org ? ` [${data.org}]` : "";
      if (location) {
        const label = `${location}${isp}`.slice(0, 130);
        try {
          window.sessionStorage.setItem(SS_GEO_CACHE, label);
        } catch {
          // ignore
        }
        return label;
      }
    }
  } catch {
    // try backup provider
  }

  try {
    const res2 = await fetchWithTimeout("https://freeipapi.com/api/json");
    if (res2.ok) {
      const data = (await res2.json()) as {
        cityName?: string;
        regionName?: string;
        countryName?: string;
      };
      const location = [data.cityName, data.regionName, data.countryName]
        .filter(Boolean)
        .join(", ");
      if (location) {
        const label = location.slice(0, 130);
        try {
          window.sessionStorage.setItem(SS_GEO_CACHE, label);
        } catch {
          // ignore
        }
        return label;
      }
    }
  } catch {
    // ignore
  }

  return fallback;
}

export function getSavedMessageId(): number | undefined {
  try {
    const raw = window.sessionStorage.getItem(SS_TELEGRAM_MSG_ID);
    if (!raw) return undefined;
    const parsed = Number.parseInt(raw, 10);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
  } catch {
    return undefined;
  }
}

function saveMessageId(messageId: unknown): void {
  if (typeof messageId === "number" && Number.isInteger(messageId) && messageId > 0) {
    try {
      window.sessionStorage.setItem(SS_TELEGRAM_MSG_ID, String(messageId));
    } catch {
      // ignore
    }
  }
}

export function getSavedProfileRole(): ProfileRole | undefined {
  const viewerProfile = getSavedViewerProfile();
  if (viewerProfile) return viewerProfile.role;

  try {
    const val = window.sessionStorage.getItem(SS_PROFILE_ROLE);
    if (
      val === "HR / Recruiter" ||
      val === "Security Lead / SOC Manager" ||
      val === "Friend / Guest"
    ) {
      return val;
    }
  } catch {
    // ignore
  }
  return undefined;
}

interface SavedViewerProfile {
  role: ProfileRole;
  viewerName: string;
  viewerCompany: string;
}

function isProfileRole(value: unknown): value is ProfileRole {
  return (
    value === "HR / Recruiter" ||
    value === "Security Lead / SOC Manager" ||
    value === "Friend / Guest"
  );
}

function getSavedViewerProfile(): SavedViewerProfile | undefined {
  try {
    const raw = window.sessionStorage.getItem(SS_VIEWER_PROFILE);
    if (!raw) return undefined;

    const profile = JSON.parse(raw) as {
      role?: unknown;
      viewerName?: unknown;
      viewerCompany?: unknown;
    };
    if (!isProfileRole(profile.role)) return undefined;

    return {
      role: profile.role,
      viewerName: typeof profile.viewerName === "string" ? profile.viewerName : "",
      viewerCompany:
        typeof profile.viewerCompany === "string" ? profile.viewerCompany : "",
    };
  } catch {
    return undefined;
  }
}

export function getSavedViewerName(): string | undefined {
  const viewerName = getSavedViewerProfile()?.viewerName.trim();
  return viewerName || undefined;
}

export function saveViewerProfile(
  role: ProfileRole,
  viewerName: string,
  viewerCompany: string
): boolean {
  try {
    window.sessionStorage.setItem(
      SS_VIEWER_PROFILE,
      JSON.stringify({ role, viewerName, viewerCompany })
    );
    return true;
  } catch {
    return false;
  }
}

export async function getSessionTelemetrySnapshot() {
  const { visitorId, visitOrdinal } = getOrCreateVisitorIdentity();
  const referrerSource = detectReferrerSource();
  const deviceType = detectDeviceType();
  const { os, browser } = detectOsAndBrowser();
  const hardware = getHardwareSummary();
  const route =
    typeof window !== "undefined"
      ? `${window.location.pathname}${window.location.search}`.slice(0, 120) || "/"
      : "/";
  const geo = await fetchIspGatewayGeo();

  let uniqueToday = 1;
  let viewsToday = 1;
  let resumeDownloaded = false;
  let resumeCount = 0;

  try {
    uniqueToday =
      Number.parseInt(window.sessionStorage.getItem(SS_UNIQUE_TODAY) || "1", 10) ||
      1;
    viewsToday =
      Number.parseInt(window.sessionStorage.getItem(SS_VIEWS_TODAY) || "1", 10) ||
      1;
    resumeDownloaded =
      window.sessionStorage.getItem(SS_RESUME_DOWNLOADED) === "true";
    resumeCount =
      Number.parseInt(window.sessionStorage.getItem(SS_RESUME_COUNT) || "0", 10) ||
      0;
  } catch {
    // ignore
  }

  return {
    visitorId,
    visitOrdinal,
    referrerSource,
    deviceType,
    os,
    browser,
    hardware,
    route,
    geo,
    uniqueToday,
    viewsToday,
    profileRole: getSavedProfileRole(),
    resumeDownloaded,
    resumeCount,
    messageId: getSavedMessageId(),
  };
}

export async function initSessionTelemetry(): Promise<void> {
  if (typeof window === "undefined") return;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    try {
      const alreadyRecorded =
        window.sessionStorage.getItem(SS_SESSION_RECORDED) === "true";
      if (alreadyRecorded) return;
      // Claim session lock immediately before async calls to prevent StrictMode double-fire
      window.sessionStorage.setItem(SS_SESSION_RECORDED, "true");
    } catch {
      // continue even if sessionStorage is restricted
    }

    const isBot = detectBotClient();
    if (isBot) {
      await fetch("/api/telemetry/record", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isBot: true }),
      }).catch(() => null);
      return;
    }

    const snapshot = await getSessionTelemetrySnapshot();

    const recordRes = await fetch("/api/telemetry/record", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        isBot: false,
        eventType: "pageview",
        visitorId: snapshot.visitorId,
        referrerSource: snapshot.referrerSource,
        deviceType: snapshot.deviceType,
      }),
    }).catch(() => null);

    let uniqueToday = snapshot.uniqueToday;
    let viewsToday = snapshot.viewsToday;

    if (recordRes && recordRes.ok) {
      const recordData = (await recordRes.json().catch(() => null)) as {
        uniqueToday?: number;
        viewsToday?: number;
      } | null;
      if (typeof recordData?.uniqueToday === "number") {
        uniqueToday = recordData.uniqueToday;
      }
      if (typeof recordData?.viewsToday === "number") {
        viewsToday = recordData.viewsToday;
      }
      try {
        window.sessionStorage.setItem(SS_UNIQUE_TODAY, String(uniqueToday));
        window.sessionStorage.setItem(SS_VIEWS_TODAY, String(viewsToday));
      } catch {
        // ignore
      }
    }

    const alertRes = await fetch("/api/telemetry/alert", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        isBot: false,
        visitorId: snapshot.visitorId,
        visitOrdinal: snapshot.visitOrdinal,
        referrerSource: snapshot.referrerSource,
        deviceType: snapshot.deviceType,
        os: snapshot.os,
        browser: snapshot.browser,
        hardware: snapshot.hardware,
        route: snapshot.route,
        geo: snapshot.geo,
        uniqueToday,
        viewsToday,
        profileRole: snapshot.profileRole,
        resumeDownloaded: snapshot.resumeDownloaded,
        resumeCount: snapshot.resumeCount,
        messageId: getSavedMessageId(),
      }),
    }).catch(() => null);

    if (alertRes && alertRes.ok) {
      const alertData = (await alertRes.json().catch(() => null)) as {
        messageId?: number | null;
      } | null;
      saveMessageId(alertData?.messageId);
    }
  })();

  return initPromise;
}

export async function updateTelemetryProfileRole(
  role: ProfileRole
): Promise<void> {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(SS_PROFILE_ROLE, role);
  } catch {
    // ignore
  }

  if (detectBotClient()) return;

  // Ensure initial telemetry finished first so we edit the existing messageId instead of spawning a second message
  if (initPromise) {
    await initPromise.catch(() => null);
  }

  const snapshot = await getSessionTelemetrySnapshot();
  const viewerProfile = getSavedViewerProfile();

  const alertRes = await fetch("/api/telemetry/alert", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      isBot: false,
      visitorId: snapshot.visitorId,
      visitOrdinal: snapshot.visitOrdinal,
      referrerSource: snapshot.referrerSource,
      deviceType: snapshot.deviceType,
      os: snapshot.os,
      browser: snapshot.browser,
      hardware: snapshot.hardware,
      route: snapshot.route,
      geo: snapshot.geo,
      uniqueToday: snapshot.uniqueToday,
      viewsToday: snapshot.viewsToday,
      profileRole: role,
      viewerName:
        viewerProfile?.role === role ? viewerProfile.viewerName : "",
      viewerCompany:
        viewerProfile?.role === role ? viewerProfile.viewerCompany : "",
      resumeDownloaded: snapshot.resumeDownloaded,
      resumeCount: snapshot.resumeCount,
      messageId: getSavedMessageId(),
    }),
  }).catch(() => null);

  if (alertRes && alertRes.ok) {
    const alertData = (await alertRes.json().catch(() => null)) as {
      messageId?: number | null;
    } | null;
    saveMessageId(alertData?.messageId);
  }
}

export async function trackResumeDownload(): Promise<void> {
  if (typeof window === "undefined") return;
  if (detectBotClient()) return;

  if (initPromise) {
    await initPromise.catch(() => null);
  }

  const snapshot = await getSessionTelemetrySnapshot();

  const recordRes = await fetch("/api/telemetry/record", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      isBot: false,
      eventType: "resume_download",
      visitorId: snapshot.visitorId,
      referrerSource: snapshot.referrerSource,
      deviceType: snapshot.deviceType,
    }),
  }).catch(() => null);

  let resumeCount = snapshot.resumeCount + 1;
  let uniqueToday = snapshot.uniqueToday;
  let viewsToday = snapshot.viewsToday;

  if (recordRes && recordRes.ok) {
    const data = (await recordRes.json().catch(() => null)) as {
      resumeToday?: number;
      uniqueToday?: number;
      viewsToday?: number;
    } | null;
    if (typeof data?.resumeToday === "number") resumeCount = data.resumeToday;
    if (typeof data?.uniqueToday === "number") uniqueToday = data.uniqueToday;
    if (typeof data?.viewsToday === "number") viewsToday = data.viewsToday;
  }

  try {
    window.sessionStorage.setItem(SS_RESUME_DOWNLOADED, "true");
    window.sessionStorage.setItem(SS_RESUME_COUNT, String(resumeCount));
    window.sessionStorage.setItem(SS_UNIQUE_TODAY, String(uniqueToday));
    window.sessionStorage.setItem(SS_VIEWS_TODAY, String(viewsToday));
  } catch {
    // ignore
  }

  const alertRes = await fetch("/api/telemetry/alert", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      isBot: false,
      visitorId: snapshot.visitorId,
      visitOrdinal: snapshot.visitOrdinal,
      referrerSource: snapshot.referrerSource,
      deviceType: snapshot.deviceType,
      os: snapshot.os,
      browser: snapshot.browser,
      hardware: snapshot.hardware,
      route: snapshot.route,
      geo: snapshot.geo,
      uniqueToday,
      viewsToday,
      profileRole: snapshot.profileRole,
      resumeDownloaded: true,
      resumeCount,
      messageId: getSavedMessageId(),
    }),
  }).catch(() => null);

  if (alertRes && alertRes.ok) {
    const alertData = (await alertRes.json().catch(() => null)) as {
      messageId?: number | null;
    } | null;
    saveMessageId(alertData?.messageId);
  }
}

export async function submitContactDispatch(payload: {
  name: string;
  company: string;
  role: string;
  message: string;
}): Promise<{ ok: boolean; error?: string }> {
  if (initPromise) {
    await initPromise.catch(() => null);
  }

  const snapshot = await getSessionTelemetrySnapshot();

  const res = await fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...payload,
      messageId: getSavedMessageId(),
      sessionContext: {
        visitorId: snapshot.visitorId,
        visitOrdinal: snapshot.visitOrdinal,
        referrerSource: snapshot.referrerSource,
        deviceType: snapshot.deviceType,
        os: snapshot.os,
        browser: snapshot.browser,
        hardware: snapshot.hardware,
        route: snapshot.route,
        geo: snapshot.geo,
        profileRole: snapshot.profileRole,
        resumeDownloaded: snapshot.resumeDownloaded,
        resumeCount: snapshot.resumeCount,
      },
    }),
  });

  const data = (await res.json().catch(() => null)) as {
    ok?: boolean;
    messageId?: number | null;
    error?: string;
  } | null;

  if (!res.ok || !data?.ok) {
    return {
      ok: false,
      error: data?.error || "Unable to send dispatch right now.",
    };
  }

  saveMessageId(data.messageId);
  return { ok: true };
}
