const IST_TIMEZONE = "Asia/Kolkata";

export function getIstDateKey(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: IST_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = parts.find((p) => p.type === "year")?.value ?? "1970";
  const month = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

export function getIstTimestamp(date: Date = new Date()): string {
  const formatted = new Intl.DateTimeFormat("en-GB", {
    timeZone: IST_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date);

  return `${formatted.replace(",", "")} IST`;
}

export function getIstHour(date: Date = new Date()): number {
  const hourStr = new Intl.DateTimeFormat("en-US", {
    timeZone: IST_TIMEZONE,
    hour: "2-digit",
    hour12: false,
  }).format(date);

  const parsed = Number.parseInt(hourStr, 10);
  return Number.isFinite(parsed) ? parsed % 24 : 0;
}

export function isValidDateKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function getCronTargetIstDate(
  now: Date = new Date(),
  explicitDate?: string | null
): { ok: true; dateIst: string } | { ok: false; error: string } {
  if (explicitDate) {
    if (!isValidDateKey(explicitDate)) {
      return { ok: false, error: "Invalid date parameter; expected YYYY-MM-DD" };
    }
    return { ok: true, dateIst: explicitDate };
  }

  const istHour = getIstHour(now);
  if (istHour >= 0 && istHour <= 3) {
    // Handle early-AM cron delay jitter (00:00 - 03:59 IST) by targeting yesterday's completed IST date
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    return { ok: true, dateIst: getIstDateKey(yesterday) };
  }

  return { ok: true, dateIst: getIstDateKey(now) };
}
