export const SEVEN_DAYS_TTL_SEC = 604800;

export const REFERRER_SOURCES = [
  "LinkedIn",
  "WhatsApp",
  "GitHub",
  "Telegram",
  "Direct",
] as const;
export type ReferrerSource = (typeof REFERRER_SOURCES)[number];

export const DEVICE_TYPES = ["Mobile", "Desktop", "Tablet"] as const;
export type DeviceType = (typeof DEVICE_TYPES)[number];

export interface DailyStats {
  dateIst: string;
  uniqueToday: number;
  viewsToday: number;
  referrers: Record<ReferrerSource, number>;
  devices: Record<DeviceType, number>;
  resumeToday: number;
  contactsToday: number;
  botsToday: number;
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

function getUpstashConfig(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;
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
  deviceType: DeviceType
): Promise<{ uniqueToday: number; viewsToday: number }> {
  const uniqueKey = `unique:${dateIst}`;
  const viewsKey = `views:${dateIst}`;
  const refKey = `referrers:${dateIst}:${referrerSource}`;
  const devKey = `devices:${dateIst}:${deviceType}`;

  if (getUpstashConfig()) {
    const results = await runUpstashPipeline([
      ["SADD", uniqueKey, visitorId],
      ["EXPIRE", uniqueKey, SEVEN_DAYS_TTL_SEC],
      ["SCARD", uniqueKey],
      ["INCR", viewsKey],
      ["EXPIRE", viewsKey, SEVEN_DAYS_TTL_SEC],
      ["INCR", refKey],
      ["EXPIRE", refKey, SEVEN_DAYS_TTL_SEC],
      ["INCR", devKey],
      ["EXPIRE", devKey, SEVEN_DAYS_TTL_SEC],
    ]);

    return {
      uniqueToday: toCount(results[2]?.result),
      viewsToday: toCount(results[3]?.result),
    };
  }

  memSadd(uniqueKey, visitorId, SEVEN_DAYS_TTL_SEC);
  const uniqueToday = memScard(uniqueKey);
  const viewsToday = memIncr(viewsKey, SEVEN_DAYS_TTL_SEC);
  memIncr(refKey, SEVEN_DAYS_TTL_SEC);
  memIncr(devKey, SEVEN_DAYS_TTL_SEC);

  return { uniqueToday, viewsToday };
}

export async function recordBotHit(dateIst: string): Promise<number> {
  const botsKey = `bots:${dateIst}`;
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
  const uniqueKey = `unique:${dateIst}`;
  const viewsKey = `views:${dateIst}`;
  const resumeKey = `resume:${dateIst}`;

  if (getUpstashConfig()) {
    const results = await runUpstashPipeline([
      ["INCR", resumeKey],
      ["EXPIRE", resumeKey, SEVEN_DAYS_TTL_SEC],
      ["SCARD", uniqueKey],
      ["GET", viewsKey],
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
    viewsToday: toCount(memGet(viewsKey)),
  };
}

export async function incrementContacts(
  dateIst: string
): Promise<{ contactsToday: number; uniqueToday: number; viewsToday: number }> {
  const uniqueKey = `unique:${dateIst}`;
  const viewsKey = `views:${dateIst}`;
  const contactsKey = `contacts:${dateIst}`;

  if (getUpstashConfig()) {
    const results = await runUpstashPipeline([
      ["INCR", contactsKey],
      ["EXPIRE", contactsKey, SEVEN_DAYS_TTL_SEC],
      ["SCARD", uniqueKey],
      ["GET", viewsKey],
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
    viewsToday: toCount(memGet(viewsKey)),
  };
}

export async function getDailyStats(dateIst: string): Promise<DailyStats> {
  const uniqueKey = `unique:${dateIst}`;
  const viewsKey = `views:${dateIst}`;
  const resumeKey = `resume:${dateIst}`;
  const contactsKey = `contacts:${dateIst}`;
  const botsKey = `bots:${dateIst}`;

  if (getUpstashConfig()) {
    const commands: Array<Array<string | number>> = [
      ["SCARD", uniqueKey],
      ["GET", viewsKey],
      ["GET", resumeKey],
      ["GET", contactsKey],
      ["GET", botsKey],
      ...REFERRER_SOURCES.map((s) => ["GET", `referrers:${dateIst}:${s}`]),
      ...DEVICE_TYPES.map((d) => ["GET", `devices:${dateIst}:${d}`]),
    ];

    const results = await runUpstashPipeline(commands);
    const referrers = {} as Record<ReferrerSource, number>;
    REFERRER_SOURCES.forEach((src, idx) => {
      referrers[src] = toCount(results[5 + idx]?.result);
    });

    const devices = {} as Record<DeviceType, number>;
    DEVICE_TYPES.forEach((dev, idx) => {
      devices[dev] = toCount(results[5 + REFERRER_SOURCES.length + idx]?.result);
    });

    return {
      dateIst,
      uniqueToday: toCount(results[0]?.result),
      viewsToday: toCount(results[1]?.result),
      resumeToday: toCount(results[2]?.result),
      contactsToday: toCount(results[3]?.result),
      botsToday: toCount(results[4]?.result),
      referrers,
      devices,
    };
  }

  const referrers = {} as Record<ReferrerSource, number>;
  for (const src of REFERRER_SOURCES) {
    referrers[src] = toCount(memGet(`referrers:${dateIst}:${src}`));
  }

  const devices = {} as Record<DeviceType, number>;
  for (const dev of DEVICE_TYPES) {
    devices[dev] = toCount(memGet(`devices:${dateIst}:${dev}`));
  }

  return {
    dateIst,
    uniqueToday: memScard(uniqueKey),
    viewsToday: toCount(memGet(viewsKey)),
    resumeToday: toCount(memGet(resumeKey)),
    contactsToday: toCount(memGet(contactsKey)),
    botsToday: toCount(memGet(botsKey)),
    referrers,
    devices,
  };
}

export async function isReportSent(dateIst: string): Promise<boolean> {
  const key = `report_sent:${dateIst}`;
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
  const key = `report_sent:${dateIst}`;
  if (getUpstashConfig()) {
    await runUpstashPipeline([
      ["SET", key, timestampIso, "EX", SEVEN_DAYS_TTL_SEC],
    ]);
    return;
  }
  memSet(key, timestampIso, SEVEN_DAYS_TTL_SEC);
}

export async function clearReportSent(dateIst: string): Promise<void> {
  const key = `report_sent:${dateIst}`;
  if (getUpstashConfig()) {
    await runUpstashPipeline([["DEL", key]]);
    return;
  }
  memDel(key);
}
