export const SEVEN_DAYS_TTL_SEC = 604800;

export const REFERRER_SOURCES = [
  "Resume",
  "LinkedIn",
  "Direct",
  "WhatsApp",
  "Telegram",
  "GitHub",
] as const;
export type ReferrerSource = (typeof REFERRER_SOURCES)[number];

export const DEVICE_TYPES = ["Mobile", "Desktop", "Tablet"] as const;
export type DeviceType = (typeof DEVICE_TYPES)[number];

export const BROWSER_TYPES = [
  "Chrome",
  "Safari",
  "Edge",
  "Firefox",
  "Other",
] as const;
export type BrowserType = (typeof BROWSER_TYPES)[number];

export interface DailyStats {
  dateIst: string;
  uniqueToday: number;
  viewsToday: number;
  returningToday: number;
  referrers: Record<ReferrerSource, number>;
  devices: Record<DeviceType, number>;
  browsers: Record<BrowserType, number>;
  resumeToday: number;
  contactsToday: number;
  botsToday: number;
  storageMode?: "upstash-redis" | "memory-fallback";
}

interface MemoryEntry {
  value: string | Set<string>;
  expiresAt: number;
}

const globalForRedis = globalThis as unknown as {
  __cyberCinemaRedisFallback?: Map<string, MemoryEntry>;
};

function getMemoryStore(): Map<string, MemoryEntry> {
  if (!globalForRedis.__cyberCinemaRedisFallback) {
    globalForRedis.__cyberCinemaRedisFallback = new Map<string, MemoryEntry>();
  }
  return globalForRedis.__cyberCinemaRedisFallback;
}

function getFreshMemoryEntry(key: string): MemoryEntry | undefined {
  const store = getMemoryStore();
  const entry = store.get(key);
  if (!entry) return undefined;
  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return undefined;
  }
  return entry;
}

function cleanEnvSecret(raw?: string): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim().replace(/^["']|["']$/g, "").trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function getUpstashConfig(): { url: string; token: string } | null {
  const url =
    cleanEnvSecret(process.env.UPSTASH_REDIS_REST_URL) ??
    cleanEnvSecret(process.env.KV_REST_API_URL) ??
    cleanEnvSecret(process.env.STORAGE_REST_API_URL);
  const token =
    cleanEnvSecret(process.env.UPSTASH_REDIS_REST_TOKEN) ??
    cleanEnvSecret(process.env.KV_REST_API_TOKEN) ??
    cleanEnvSecret(process.env.STORAGE_REST_API_TOKEN);
  if (!url || !token) return null;

  if (!/^https?:\/\//i.test(url)) {
    throw new Error(
      "Invalid Upstash Redis REST URL protocol (must start with https://)"
    );
  }
  return { url: url.replace(/\/+$/, ""), token };
}

async function runUpstashPipeline(
  commands: Array<Array<string | number>>
): Promise<Array<{ result?: unknown; error?: string }>> {
  const config = getUpstashConfig();
  if (!config) {
    throw new Error("Upstash Redis is not configured");
  }

  const res = await fetch(`${config.url}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(commands),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Upstash Redis HTTP ${res.status}`);
  }

  const payload = (await res.json()) as Array<{
    result?: unknown;
    error?: string;
  }>;
  if (!Array.isArray(payload)) {
    throw new Error("Upstash Redis returned unexpected pipeline response");
  }
  const cmdErr = payload.find((entry) => typeof entry?.error === "string")?.error;
  if (cmdErr) {
    throw new Error(`Upstash Redis command failed: ${cmdErr}`);
  }
  return payload;
}

function memSadd(key: string, member: string, ttlSec: number): number {
  const store = getMemoryStore();
  const existing = getFreshMemoryEntry(key);
  const set =
    existing && existing.value instanceof Set
      ? existing.value
      : new Set<string>();
  const prevSize = set.size;
  set.add(member);
  store.set(key, { value: set, expiresAt: Date.now() + ttlSec * 1000 });
  return set.size - prevSize;
}

function memScard(key: string): number {
  const existing = getFreshMemoryEntry(key);
  if (!existing || !(existing.value instanceof Set)) return 0;
  return existing.value.size;
}

function memIncr(key: string, ttlSec: number): number {
  const store = getMemoryStore();
  const existing = getFreshMemoryEntry(key);
  const current =
    existing && typeof existing.value === "string"
      ? Number.parseInt(existing.value, 10) || 0
      : 0;
  const next = current + 1;
  store.set(key, {
    value: String(next),
    expiresAt: Date.now() + ttlSec * 1000,
  });
  return next;
}

function memGet(key: string): string | null {
  const existing = getFreshMemoryEntry(key);
  if (!existing || typeof existing.value !== "string") return null;
  return existing.value;
}

function memSet(key: string, value: string, ttlSec: number): void {
  getMemoryStore().set(key, {
    value,
    expiresAt: Date.now() + ttlSec * 1000,
  });
}

function memDel(key: string): void {
  getMemoryStore().delete(key);
}

function toCount(val: unknown): number {
  if (typeof val === "number") return Number.isFinite(val) ? val : 0;
  if (typeof val === "string") {
    const parsed = Number.parseInt(val, 10);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

export async function recordHumanVisit(
  dateIst: string,
  visitorId: string,
  referrerSource: ReferrerSource,
  deviceType: DeviceType,
  browserType: BrowserType = "Other",
  isReturning = false
): Promise<{
  uniqueToday: number;
  viewsToday: number;
  returningToday: number;
  storageMode: "upstash-redis" | "memory-fallback";
}> {
  const uniqueKey = `cinema:unique:${dateIst}`;
  const visitsKey = `cinema:visits:${dateIst}`;
  const returningKey = `cinema:returning:${dateIst}`;
  const srcKey = `cinema:sources:${dateIst}:${referrerSource}`;
  const devKey = `cinema:devices:${dateIst}:${deviceType}`;
  const browserKey = `cinema:browsers:${dateIst}:${browserType}`;

  if (getUpstashConfig()) {
    const pipeline: Array<Array<string | number>> = [
      ["SADD", uniqueKey, visitorId],
      ["EXPIRE", uniqueKey, SEVEN_DAYS_TTL_SEC],
      ["SCARD", uniqueKey],
      ["INCR", visitsKey],
      ["EXPIRE", visitsKey, SEVEN_DAYS_TTL_SEC],
      ["INCR", srcKey],
      ["EXPIRE", srcKey, SEVEN_DAYS_TTL_SEC],
      ["INCR", devKey],
      ["EXPIRE", devKey, SEVEN_DAYS_TTL_SEC],
      ["INCR", browserKey],
      ["EXPIRE", browserKey, SEVEN_DAYS_TTL_SEC],
      isReturning
        ? ["INCR", returningKey]
        : ["GET", returningKey],
      ["EXPIRE", returningKey, SEVEN_DAYS_TTL_SEC],
    ];

    const results = await runUpstashPipeline(pipeline);

    return {
      uniqueToday: toCount(results[2]?.result),
      viewsToday: toCount(results[3]?.result),
      returningToday: toCount(results[11]?.result),
      storageMode: "upstash-redis",
    };
  }

  memSadd(uniqueKey, visitorId, SEVEN_DAYS_TTL_SEC);
  const uniqueToday = memScard(uniqueKey);
  const viewsToday = memIncr(visitsKey, SEVEN_DAYS_TTL_SEC);
  memIncr(srcKey, SEVEN_DAYS_TTL_SEC);
  memIncr(devKey, SEVEN_DAYS_TTL_SEC);
  memIncr(browserKey, SEVEN_DAYS_TTL_SEC);
  const returningToday = isReturning
    ? memIncr(returningKey, SEVEN_DAYS_TTL_SEC)
    : toCount(memGet(returningKey));

  return {
    uniqueToday,
    viewsToday,
    returningToday,
    storageMode: "memory-fallback",
  };
}

export async function recordBotHit(dateIst: string): Promise<number> {
  const botsKey = `cinema:bots:${dateIst}`;
  if (getUpstashConfig()) {
    const results = await runUpstashPipeline([
      ["INCR", botsKey],
      ["EXPIRE", botsKey, SEVEN_DAYS_TTL_SEC],
    ]);
    return toCount(results[0]?.result);
  }
  return memIncr(botsKey, SEVEN_DAYS_TTL_SEC);
}

export async function incrementResumeDownload(
  dateIst: string
): Promise<{ uniqueToday: number; viewsToday: number; resumeToday: number }> {
  const uniqueKey = `cinema:unique:${dateIst}`;
  const visitsKey = `cinema:visits:${dateIst}`;
  const resumeKey = `cinema:resume_dl:${dateIst}`;

  if (getUpstashConfig()) {
    const results = await runUpstashPipeline([
      ["INCR", resumeKey],
      ["EXPIRE", resumeKey, SEVEN_DAYS_TTL_SEC],
      ["SCARD", uniqueKey],
      ["GET", visitsKey],
    ]);
    return {
      resumeToday: toCount(results[0]?.result),
      uniqueToday: toCount(results[2]?.result),
      viewsToday: toCount(results[3]?.result),
    };
  }

  const resumeToday = memIncr(resumeKey, SEVEN_DAYS_TTL_SEC);
  return {
    resumeToday,
    uniqueToday: memScard(uniqueKey),
    viewsToday: toCount(memGet(visitsKey)),
  };
}

export async function incrementContacts(
  dateIst: string
): Promise<{ contactsToday: number; uniqueToday: number; viewsToday: number }> {
  const uniqueKey = `cinema:unique:${dateIst}`;
  const visitsKey = `cinema:visits:${dateIst}`;
  const contactsKey = `cinema:contacts:${dateIst}`;

  if (getUpstashConfig()) {
    const results = await runUpstashPipeline([
      ["INCR", contactsKey],
      ["EXPIRE", contactsKey, SEVEN_DAYS_TTL_SEC],
      ["SCARD", uniqueKey],
      ["GET", visitsKey],
    ]);
    return {
      contactsToday: toCount(results[0]?.result),
      uniqueToday: toCount(results[2]?.result),
      viewsToday: toCount(results[3]?.result),
    };
  }

  const contactsToday = memIncr(contactsKey, SEVEN_DAYS_TTL_SEC);
  return {
    contactsToday,
    uniqueToday: memScard(uniqueKey),
    viewsToday: toCount(memGet(visitsKey)),
  };
}

export async function getDailyStats(dateIst: string): Promise<DailyStats> {
  const uniqueKey = `cinema:unique:${dateIst}`;
  const visitsKey = `cinema:visits:${dateIst}`;
  const returningKey = `cinema:returning:${dateIst}`;
  const resumeKey = `cinema:resume_dl:${dateIst}`;
  const contactsKey = `cinema:contacts:${dateIst}`;
  const botsKey = `cinema:bots:${dateIst}`;

  if (getUpstashConfig()) {
    const commands: Array<Array<string | number>> = [
      ["SCARD", uniqueKey],
      ["GET", visitsKey],
      ["GET", returningKey],
      ["GET", resumeKey],
      ["GET", contactsKey],
      ["GET", botsKey],
      ...REFERRER_SOURCES.map((s) => ["GET", `cinema:sources:${dateIst}:${s}`]),
      ...DEVICE_TYPES.map((d) => ["GET", `cinema:devices:${dateIst}:${d}`]),
      ...BROWSER_TYPES.map((b) => ["GET", `cinema:browsers:${dateIst}:${b}`]),
    ];

    const results = await runUpstashPipeline(commands);
    const refOffset = 6;
    const devOffset = refOffset + REFERRER_SOURCES.length;
    const browserOffset = devOffset + DEVICE_TYPES.length;

    const referrers = {} as Record<ReferrerSource, number>;
    REFERRER_SOURCES.forEach((src, idx) => {
      referrers[src] = toCount(results[refOffset + idx]?.result);
    });

    const devices = {} as Record<DeviceType, number>;
    DEVICE_TYPES.forEach((dev, idx) => {
      devices[dev] = toCount(results[devOffset + idx]?.result);
    });

    const browsers = {} as Record<BrowserType, number>;
    BROWSER_TYPES.forEach((br, idx) => {
      browsers[br] = toCount(results[browserOffset + idx]?.result);
    });

    return {
      dateIst,
      uniqueToday: toCount(results[0]?.result),
      viewsToday: toCount(results[1]?.result),
      returningToday: toCount(results[2]?.result),
      resumeToday: toCount(results[3]?.result),
      contactsToday: toCount(results[4]?.result),
      botsToday: toCount(results[5]?.result),
      referrers,
      devices,
      browsers,
      storageMode: "upstash-redis",
    };
  }

  const referrers = {} as Record<ReferrerSource, number>;
  for (const src of REFERRER_SOURCES) {
    referrers[src] = toCount(memGet(`cinema:sources:${dateIst}:${src}`));
  }

  const devices = {} as Record<DeviceType, number>;
  for (const dev of DEVICE_TYPES) {
    devices[dev] = toCount(memGet(`cinema:devices:${dateIst}:${dev}`));
  }

  const browsers = {} as Record<BrowserType, number>;
  for (const br of BROWSER_TYPES) {
    browsers[br] = toCount(memGet(`cinema:browsers:${dateIst}:${br}`));
  }

  return {
    dateIst,
    uniqueToday: memScard(uniqueKey),
    viewsToday: toCount(memGet(visitsKey)),
    returningToday: toCount(memGet(returningKey)),
    resumeToday: toCount(memGet(resumeKey)),
    contactsToday: toCount(memGet(contactsKey)),
    botsToday: toCount(memGet(botsKey)),
    referrers,
    devices,
    browsers,
    storageMode: "memory-fallback",
  };
}

export async function isReportSent(dateIst: string): Promise<boolean> {
  const key = `cinema:report_sent:${dateIst}`;
  if (getUpstashConfig()) {
    const results = await runUpstashPipeline([["GET", key]]);
    return results[0]?.result !== null && results[0]?.result !== undefined;
  }
  return memGet(key) !== null;
}

export async function markReportSent(
  dateIst: string,
  timestampIso: string
): Promise<void> {
  const key = `cinema:report_sent:${dateIst}`;
  if (getUpstashConfig()) {
    await runUpstashPipeline([
      ["SET", key, timestampIso, "EX", SEVEN_DAYS_TTL_SEC],
    ]);
    return;
  }
  memSet(key, timestampIso, SEVEN_DAYS_TTL_SEC);
}

export async function clearReportSent(dateIst: string): Promise<void> {
  const key = `cinema:report_sent:${dateIst}`;
  if (getUpstashConfig()) {
    await runUpstashPipeline([["DEL", key]]);
    return;
  }
  memDel(key);
}
