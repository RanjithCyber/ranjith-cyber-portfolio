/**
 * Server-side Daily Visitor Log Aggregation & Telegram Recap Dispatcher
 * Silent, zero-clutter persistence architecture:
 * 1. Upstash Redis / Vercel KV REST API (if configured in environment variables)
 * 2. Silent Abacus Cloud Counters (Zero-config HTTP persistence across serverless cold starts)
 * 3. Serverless Memory Cache (Instant local execution)
 *
 * Telegram is used ONLY for:
 * - Real-time visitor alerts (1 message per visitor)
 * - 11:59 PM IST Daily Traffic Summary Report (1 message per day)
 */

interface DayCounters {
  views: number;
  uniqueVisitors: Set<string>;
  uniqueCount: number;
  resumeClicks: number;
  bots: number;
  referrers: {
    LinkedIn: number;
    WhatsApp: number;
    Direct: number;
    Resume: number;
    [key: string]: number;
  };
  devices: {
    Mobile: number;
    Desktop: number;
    Tablet: number;
    [key: string]: number;
  };
}

// In-memory fallback for local development and warm serverless continuity
const memoryStore = new Map<string, DayCounters>();

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

export function getTodayIST(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function getFormattedDateIST(): string {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date());
}

function formatISTDateFromYMD(year: number, monthIndex: number, day: number): string {
  // Noon UTC corresponds to 17:30 IST on the exact same calendar date
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(Date.UTC(year, monthIndex, day, 12, 0, 0)));
}

/**
 * Calculates the exact target date for end-of-day (11:59 PM IST) reporting.
 * If executed in early morning hours (00:00 - 03:59 IST) due to runner delay,
 * automatically maps to yesterday's completed day.
 */
export function getReportTargetDateInfo(overrideDate?: string): {
  dateKey: string;
  dateFormatted: string;
  executionTimeIST: string;
} {
  const executionTimeIST = new Date().toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "medium",
  });

  if (overrideDate && overrideDate.trim()) {
    const raw = overrideDate.trim();
    let dt: Date | null = null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
      const parts = raw.split("-").map(Number);
      const y = parts[0];
      const m = parts[1];
      const d = parts[2];
      if (y !== undefined && m !== undefined && d !== undefined) {
        dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
      }
    } else {
      const parsed = Date.parse(raw);
      if (!isNaN(parsed)) {
        dt = new Date(parsed + IST_OFFSET_MS);
      }
    }

    if (dt) {
      const year = dt.getUTCFullYear();
      const monthIndex = dt.getUTCMonth();
      const dayNum = dt.getUTCDate();
      const dateKey = `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;
      const dateFormatted = formatISTDateFromYMD(year, monthIndex, dayNum);
      return { dateKey, dateFormatted, executionTimeIST };
    }
  }

  const istNow = new Date(Date.now() + IST_OFFSET_MS);
  const hour = istNow.getUTCHours();

  // If running in early AM (00:00 - 03:59 IST) from a delayed cron execution, use yesterday's date
  if (hour < 4) {
    istNow.setUTCDate(istNow.getUTCDate() - 1);
  }

  const year = istNow.getUTCFullYear();
  const monthIndex = istNow.getUTCMonth();
  const dayNum = istNow.getUTCDate();
  const dateKey = `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;
  const dateFormatted = formatISTDateFromYMD(year, monthIndex, dayNum);

  return { dateKey, dateFormatted, executionTimeIST };
}

function getOrCreateMemoryCounters(dateKey: string): DayCounters {
  let counters = memoryStore.get(dateKey);
  if (!counters) {
    counters = {
      views: 0,
      uniqueVisitors: new Set<string>(),
      uniqueCount: 0,
      resumeClicks: 0,
      bots: 0,
      referrers: {
        LinkedIn: 0,
        WhatsApp: 0,
        Direct: 0,
        Resume: 0,
      },
      devices: {
        Mobile: 0,
        Desktop: 0,
        Tablet: 0,
      },
    };
    memoryStore.set(dateKey, counters);
  }
  return counters;
}

// Telegram credentials
const TELEGRAM_BOT_TOKEN =
  process.env["TELEGRAM_BOT_TOKEN"] ||
  process.env["VITE_TELEGRAM_BOT_TOKEN"] ||
  "8632241749:AAHDQHTbNpRYp--Ql26DJR_q9_353FLpVCQ";

const TELEGRAM_CHAT_ID =
  process.env["TELEGRAM_CHAT_ID"] ||
  process.env["VITE_TELEGRAM_CHAT_ID"] ||
  "931155647";

// Upstash Redis helper
const REDIS_URL =
  process.env["UPSTASH_REDIS_REST_URL"] ||
  process.env["KV_REST_API_URL"] ||
  process.env["VITE_UPSTASH_REDIS_REST_URL"] ||
  "";

const REDIS_TOKEN =
  process.env["UPSTASH_REDIS_REST_TOKEN"] ||
  process.env["KV_REST_API_TOKEN"] ||
  process.env["VITE_UPSTASH_REDIS_REST_TOKEN"] ||
  "";

async function executeRedisCommand(command: (string | number)[]): Promise<any> {
  if (!REDIS_URL || !REDIS_TOKEN || REDIS_URL.includes("master-ant-31189.upstash.io")) return null;
  try {
    const res = await fetch(REDIS_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${REDIS_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(command),
    });
    if (res.ok) {
      const data = await res.json();
      return data.result;
    }
  } catch (err) {
    console.warn("[Redis] Command error:", err);
  }
  return null;
}

// ============================================================================
// SILENT CLOUD COUNTER STORAGE (abacus.jasoncameron.dev)
// Zero Telegram chat clutter, zero setup, persistent across cold starts
// ============================================================================
const ABACUS_NAMESPACE = process.env["TELEMETRY_NAMESPACE"] || "ranjithcyber_soc_93115";

async function abacusHit(key: string): Promise<number | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(`https://abacus.jasoncameron.dev/hit/${ABACUS_NAMESPACE}/${key}`, {
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (res.ok) {
      const data = (await res.json()) as { value?: number };
      return typeof data.value === "number" ? data.value : null;
    }
  } catch (err) {
    console.warn(`[Abacus] Hit error for ${key}:`, err);
  }
  return null;
}

async function abacusGet(key: string): Promise<number> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(`https://abacus.jasoncameron.dev/get/${ABACUS_NAMESPACE}/${key}`, {
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (res.ok) {
      const data = (await res.json()) as { value?: number };
      return typeof data.value === "number" ? data.value : 0;
    }
  } catch {
    // 404 or network fallback -> 0
  }
  return 0;
}

export async function recordTelemetryEvent(payload: {
  type: "view" | "resume";
  isUnique?: boolean;
  referrerCategory?: string;
  visitorId?: string;
  device?: string;
  timestamp?: string;
  isBot?: boolean;
}): Promise<{ dateKey: string; totalVisitors: number; views: number }> {
  const today = getTodayIST();
  const memory = getOrCreateMemoryCounters(today);

  // 1. Bot/crawler hits are filtered into `bots` only (never counted as human visitors/devices)
  if (payload.isBot) {
    memory.bots = (memory.bots || 0) + 1;

    await Promise.all([
      abacusHit(`bots_${today}`),
      REDIS_URL && REDIS_TOKEN && !REDIS_URL.includes("master-ant-31189.upstash.io")
        ? executeRedisCommand(["INCR", `bots:${today}`]).catch(() => {})
        : Promise.resolve(null),
    ]);

    const [abViews, abUnique] = await Promise.all([
      abacusGet(`views_${today}`),
      abacusGet(`unique_${today}`),
    ]);
    const latestViews = Math.max(memory.views, abViews);
    const latestUnique = Math.max(memory.uniqueCount, memory.uniqueVisitors.size, abUnique);

    return {
      dateKey: today,
      totalVisitors: latestUnique > 0 ? latestUnique : latestViews,
      views: latestViews,
    };
  }

  const dev = payload.device === "Mobile" || payload.device === "Tablet" ? payload.device : "Desktop";
  const category = payload.referrerCategory || "Direct";
  const refKey =
    category === "LinkedIn"
      ? "linkedin"
      : category === "WhatsApp"
      ? "whatsapp"
      : category === "Resume"
      ? "resume"
      : "direct";
  const devKey = dev.toLowerCase();

  let shouldCountUnique = Boolean(payload.isUnique);

  // 2. Update local warm memory
  if (payload.type === "view") {
    memory.views += 1;
    const vid = payload.visitorId || `anon_${Date.now()}`;
    if (payload.isUnique || !memory.uniqueVisitors.has(vid)) {
      if (!memory.uniqueVisitors.has(vid)) {
        shouldCountUnique = true;
      }
      memory.uniqueVisitors.add(vid);
      memory.uniqueCount = Math.max(memory.uniqueCount, memory.uniqueVisitors.size);
    }

    if (category in memory.referrers) {
      memory.referrers[category] = (memory.referrers[category] || 0) + 1;
    } else {
      memory.referrers.Direct += 1;
    }

    memory.devices[dev] = (memory.devices[dev] || 0) + 1;
  } else if (payload.type === "resume") {
    memory.resumeClicks += 1;
  }

  // 3. Persist silently in parallel to Abacus cloud counters & Redis (if configured)
  let abViews: number | null = null;
  let abUnique: number | null = null;

  if (payload.type === "view") {
    const tasks: Promise<any>[] = [
      abacusHit(`views_${today}`).then((v) => {
        abViews = v;
      }),
      shouldCountUnique
        ? abacusHit(`unique_${today}`).then((u) => {
            abUnique = u;
          })
        : abacusGet(`unique_${today}`).then((u) => {
            abUnique = u;
          }),
      abacusHit(`ref_${refKey}_${today}`),
      abacusHit(`dev_${devKey}_${today}`),
    ];

    if (REDIS_URL && REDIS_TOKEN && !REDIS_URL.includes("master-ant-31189.upstash.io")) {
      const vid = payload.visitorId || `anon_${Date.now()}`;
      tasks.push(
        executeRedisCommand(["INCR", `views:${today}`]).catch(() => {}),
        executeRedisCommand(["SADD", `unique:${today}`, vid]).catch(() => {}),
        executeRedisCommand(["INCR", `referrers:${today}:${category}`]).catch(() => {}),
        executeRedisCommand(["INCR", `devices:${today}:${dev}`]).catch(() => {})
      );
    }

    await Promise.all(tasks);
  } else if (payload.type === "resume") {
    const tasks: Promise<any>[] = [abacusHit(`resume_${today}`)];
    if (REDIS_URL && REDIS_TOKEN && !REDIS_URL.includes("master-ant-31189.upstash.io")) {
      tasks.push(executeRedisCommand(["INCR", `resume:${today}`]).catch(() => {}));
    }
    await Promise.all(tasks);
  }

  const latestViews = Math.max(memory.views, abViews ?? 0);
  const latestUnique = Math.max(memory.uniqueCount, memory.uniqueVisitors.size, abUnique ?? 0);

  return {
    dateKey: today,
    totalVisitors: latestUnique > 0 ? latestUnique : latestViews,
    views: latestViews,
  };
}

export async function getDailyMetricsForDate(dateKey: string): Promise<{
  views: number;
  unique: number;
  resume: number;
  linkedin: number;
  whatsapp: number;
  direct: number;
  mobile: number;
  desktop: number;
  tablet: number;
  bots: number;
}> {
  const memory = getOrCreateMemoryCounters(dateKey);

  // 1. Read from Upstash Redis (if configured)
  let redisViews: number | null = null;
  let redisUnique: number | null = null;
  let redisResume: number | null = null;
  let redisLinkedin: number | null = null;
  let redisWhatsapp: number | null = null;
  let redisDirect: number | null = null;
  let redisResumeRef: number | null = null;
  let redisMobile: number | null = null;
  let redisDesktop: number | null = null;
  let redisTablet: number | null = null;
  let redisBots: number | null = null;

  const redisPromise =
    REDIS_URL && REDIS_TOKEN && !REDIS_URL.includes("master-ant-31189.upstash.io")
      ? Promise.all([
          executeRedisCommand(["GET", `views:${dateKey}`]),
          executeRedisCommand(["SCARD", `unique:${dateKey}`]),
          executeRedisCommand(["GET", `resume:${dateKey}`]),
          executeRedisCommand(["GET", `referrers:${dateKey}:LinkedIn`]),
          executeRedisCommand(["GET", `referrers:${dateKey}:WhatsApp`]),
          executeRedisCommand(["GET", `referrers:${dateKey}:Direct`]),
          executeRedisCommand(["GET", `referrers:${dateKey}:Resume`]),
          executeRedisCommand(["GET", `devices:${dateKey}:Mobile`]),
          executeRedisCommand(["GET", `devices:${dateKey}:Desktop`]),
          executeRedisCommand(["GET", `devices:${dateKey}:Tablet`]),
          executeRedisCommand(["GET", `bots:${dateKey}`]),
        ])
      : Promise.resolve(null);

  // 2. Read from silent Abacus cloud counters in parallel
  const abacusPromise = Promise.all([
    abacusGet(`views_${dateKey}`),
    abacusGet(`unique_${dateKey}`),
    abacusGet(`resume_${dateKey}`),
    abacusGet(`ref_linkedin_${dateKey}`),
    abacusGet(`ref_whatsapp_${dateKey}`),
    abacusGet(`ref_direct_${dateKey}`),
    abacusGet(`ref_resume_${dateKey}`),
    abacusGet(`dev_mobile_${dateKey}`),
    abacusGet(`dev_desktop_${dateKey}`),
    abacusGet(`dev_tablet_${dateKey}`),
    abacusGet(`bots_${dateKey}`),
  ]);

  const [redisRes, abacusRes] = await Promise.all([
    redisPromise.catch(() => null),
    abacusPromise,
  ]);

  if (redisRes) {
    const [v, u, r, l, w, d, rr, devM, devD, devT, b] = redisRes;
    if (v !== null && v !== undefined) redisViews = parseInt(v, 10);
    if (u !== null && u !== undefined) redisUnique = parseInt(u, 10);
    if (r !== null && r !== undefined) redisResume = parseInt(r, 10);
    if (l !== null && l !== undefined) redisLinkedin = parseInt(l, 10);
    if (w !== null && w !== undefined) redisWhatsapp = parseInt(w, 10);
    if (d !== null && d !== undefined) redisDirect = parseInt(d, 10);
    if (rr !== null && rr !== undefined) redisResumeRef = parseInt(rr, 10);
    if (devM !== null && devM !== undefined) redisMobile = parseInt(devM, 10);
    if (devD !== null && devD !== undefined) redisDesktop = parseInt(devD, 10);
    if (devT !== null && devT !== undefined) redisTablet = parseInt(devT, 10);
    if (b !== null && b !== undefined) redisBots = parseInt(b, 10);
  }

  const [abV, abU, abR, abL, abW, abD, abRr, abM, abDesk, abTab, abB] = abacusRes;

  // 3. Merge sources using Math.max so serverless restarts never lose counts
  let views = Math.max(redisViews ?? 0, abV, memory.views || 0);
  let unique = Math.max(
    redisUnique ?? 0,
    abU,
    memory.uniqueCount || 0,
    memory.uniqueVisitors.size || 0
  );

  const resume = Math.max(redisResume ?? 0, abR, memory.resumeClicks || 0);
  const linkedin = Math.max(redisLinkedin ?? 0, abL, memory.referrers.LinkedIn || 0);
  const whatsapp = Math.max(redisWhatsapp ?? 0, abW, memory.referrers.WhatsApp || 0);
  const directBase = Math.max(redisDirect ?? 0, abD, memory.referrers.Direct || 0);
  const resumeRefBase = Math.max(redisResumeRef ?? 0, abRr, memory.referrers.Resume || 0);
  const direct = directBase + resumeRefBase;
  const mobile = Math.max(redisMobile ?? 0, abM, memory.devices.Mobile || 0);
  const desktop = Math.max(redisDesktop ?? 0, abDesk, memory.devices.Desktop || 0);
  const tablet = Math.max(redisTablet ?? 0, abTab, memory.devices.Tablet || 0);
  const bots = Math.max(redisBots ?? 0, abB, memory.bots || 0);

  if (views === 0 && (linkedin > 0 || whatsapp > 0 || direct > 0 || mobile > 0 || desktop > 0 || tablet > 0)) {
    views = Math.max(1, linkedin + whatsapp + direct, mobile + desktop + tablet);
  }
  if (unique === 0 && views > 0) {
    unique = Math.max(1, Math.min(views, (linkedin > 0 ? 1 : 0) + (whatsapp > 0 ? 1 : 0) + (direct > 0 ? 1 : 0) || 1));
  }

  return { views, unique, resume, linkedin, whatsapp, direct, mobile, desktop, tablet, bots };
}

export async function handleCronDailyReport(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const isForce = url.searchParams.get("force") === "true";
  const dateParam = url.searchParams.get("date") || undefined;

  const { dateKey, dateFormatted, executionTimeIST } = getReportTargetDateInfo(dateParam);

  // Deduping check: Prevent duplicate dispatches if report was already sent today
  if (!isForce) {
    if (REDIS_URL && REDIS_TOKEN) {
      const alreadySent = await executeRedisCommand(["GET", `report_sent:${dateKey}`]);
      if (alreadySent === "1" || alreadySent === "true") {
        console.log(`[DailyReport] Report for ${dateKey} already dispatched in Redis. Skipping duplicate.`);
        return new Response(
          JSON.stringify({
            success: true,
            skipped: true,
            message: `Report for ${dateKey} was already dispatched today.`,
            date: dateFormatted,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
    }

    const abacusSentCount = await abacusGet(`report_sent_${dateKey}`);
    if (abacusSentCount > 0) {
      console.log(`[DailyReport] Report for ${dateKey} already dispatched. Skipping duplicate.`);
      return new Response(
        JSON.stringify({
          success: true,
          skipped: true,
          message: `Report for ${dateKey} was already dispatched today.`,
          date: dateFormatted,
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
  }

  const metrics = await getDailyMetricsForDate(dateKey);
  const visitorCount = metrics.unique > 0 ? metrics.unique : metrics.views;

  const reportText = [
    "📊 DAILY PORTFOLIO TRAFFIC REPORT",
    `📅 Report Date: ${dateFormatted}`,
    `⏰ Target: 11:59 PM IST (Executed at ${executionTimeIST})`,
    "",
    `👥 TOTAL VISITORS TODAY: ${visitorCount} members visited`,
    `👁️ Total Page Views: ${metrics.views}`,
    "",
    "🌐 REFERRAL SOURCES (Categorized):",
    `  • LinkedIn: ${metrics.linkedin}`,
    `  • WhatsApp: ${metrics.whatsapp}`,
    `  • Direct / Other: ${metrics.direct}`,
    "",
    "📱 DEVICE BREAKDOWN (Categorized):",
    `  • Mobile: ${metrics.mobile}`,
    `  • Desktop: ${metrics.desktop}`,
    `  • Tablet: ${metrics.tablet}`,
    "",
    "📄 ENGAGEMENT / INTERACTIONS:",
    `  • Resume Downloads / Views: ${metrics.resume}`,
    "",
    `🤖 BOT / CRAWLER PREVIEWS FILTERED: ${metrics.bots}`,
    "✅ End-of-Day Traffic Summary logged.",
  ].join("\n");

  let telegramSuccess = false;
  try {
    const tgRes = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text: reportText,
      }),
    });
    telegramSuccess = tgRes.ok;
  } catch (err) {
    console.error("[DailyCron] Telegram dispatch failed:", err);
  }

  if (telegramSuccess) {
    await abacusHit(`report_sent_${dateKey}`).catch(() => {});

    if (REDIS_URL && REDIS_TOKEN) {
      executeRedisCommand(["SET", `report_sent:${dateKey}`, "1", "EX", "86400"]).catch(() => {});
      executeRedisCommand(["EXPIRE", `views:${dateKey}`, "604800"]).catch(() => {});
      executeRedisCommand(["EXPIRE", `unique:${dateKey}`, "604800"]).catch(() => {});
      executeRedisCommand(["EXPIRE", `resume:${dateKey}`, "604800"]).catch(() => {});
      executeRedisCommand(["EXPIRE", `devices:${dateKey}:Mobile`, "604800"]).catch(() => {});
      executeRedisCommand(["EXPIRE", `devices:${dateKey}:Desktop`, "604800"]).catch(() => {});
      executeRedisCommand(["EXPIRE", `devices:${dateKey}:Tablet`, "604800"]).catch(() => {});
      executeRedisCommand(["EXPIRE", `bots:${dateKey}`, "604800"]).catch(() => {});
    }
  }

  return new Response(
    JSON.stringify({
      success: true,
      report_sent: telegramSuccess,
      date: dateFormatted,
      dateKey,
      metrics,
    }),
    {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }
  );
}

export async function handleGetDailyStats(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const dateParam = url.searchParams.get("date") || undefined;
  const isReset = url.searchParams.get("reset") === "true";
  const { dateKey, dateFormatted } = getReportTargetDateInfo(dateParam);

  if (isReset) {
    memoryStore.delete(dateKey);
    if (REDIS_URL && REDIS_TOKEN && !REDIS_URL.includes("master-ant-31189.upstash.io")) {
      try {
        await Promise.all([
          executeRedisCommand(["DEL", `views:${dateKey}`]),
          executeRedisCommand(["DEL", `unique:${dateKey}`]),
          executeRedisCommand(["DEL", `resume:${dateKey}`]),
          executeRedisCommand(["DEL", `referrers:${dateKey}:LinkedIn`]),
          executeRedisCommand(["DEL", `referrers:${dateKey}:WhatsApp`]),
          executeRedisCommand(["DEL", `referrers:${dateKey}:Direct`]),
          executeRedisCommand(["DEL", `referrers:${dateKey}:Resume`]),
          executeRedisCommand(["DEL", `devices:${dateKey}:Mobile`]),
          executeRedisCommand(["DEL", `devices:${dateKey}:Desktop`]),
          executeRedisCommand(["DEL", `devices:${dateKey}:Tablet`]),
          executeRedisCommand(["DEL", `bots:${dateKey}`]),
          executeRedisCommand(["DEL", `report_sent:${dateKey}`]),
        ]);
      } catch {}
    }
  }

  const metrics = await getDailyMetricsForDate(dateKey);

  const refList: { name: string; count: number }[] = [
    { name: "LinkedIn", count: metrics.linkedin },
    { name: "WhatsApp", count: metrics.whatsapp },
    { name: "Direct", count: metrics.direct },
  ]
    .filter((r) => r.count > 0)
    .sort((a, b) => b.count - a.count);

  const topSources = refList.length > 0 ? refList.map((r) => r.name).join(", ") : "Direct";
  const visitorCount = metrics.unique > 0 ? metrics.unique : metrics.views;

  return new Response(
    JSON.stringify({
      success: true,
      date: dateFormatted,
      dateKey,
      totalVisitors: visitorCount,
      topSources,
      metrics,
    }),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    }
  );
}

export async function handleTelemetryRecord(request: Request): Promise<Response> {
  if (request.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const body = await request.json();
    const summary = await recordTelemetryEvent(body);
    return new Response(JSON.stringify({ success: true, ...summary }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    return new Response(JSON.stringify({ success: false }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }
}
