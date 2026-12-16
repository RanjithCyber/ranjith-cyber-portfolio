import { NextRequest } from "next/server";
import {
  getCronTargetIstDate,
  getIstTimestamp,
} from "@/lib/server/ist";
import {
  clearReportSent,
  getDailyStats,
  isReportSent,
  markReportSent,
} from "@/lib/server/redis";
import { apiJson, verifyCronAuth } from "@/lib/server/security";
import {
  formatDailyReportHtml,
  sendTelegramReport,
} from "@/lib/server/telegram";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const auth = verifyCronAuth(request);
  if (!auth.ok) {
    return apiJson({ ok: false, error: auth.error }, { status: auth.status });
  }

  const searchParams = request.nextUrl.searchParams;
  const explicitDate = searchParams.get("date");
  const force = searchParams.get("force") === "true";
  const reset = searchParams.get("reset") === "true";

  const target = getCronTargetIstDate(new Date(), explicitDate);
  if (!target.ok) {
    return apiJson({ ok: false, error: target.error }, { status: 400 });
  }

  const dateIst = target.dateIst;

  try {
    if (reset) {
      await clearReportSent(dateIst);
    }

    const alreadySent = await isReportSent(dateIst);
    if (alreadySent && !force) {
      return apiJson({
        ok: true,
        skipped: true,
        reason: "already_sent",
        dateIst,
      });
    }

    const stats = await getDailyStats(dateIst);
    const executionTimeIst = getIstTimestamp();
    const reportHtml = formatDailyReportHtml(stats, executionTimeIst);

    const telegramResult = await sendTelegramReport(reportHtml);
    if (!telegramResult.ok) {
      return apiJson(
        {
          ok: false,
          dateIst,
          executionTimeIst,
          telegramStatus: telegramResult.status ?? 502,
          error: telegramResult.error ?? "Telegram delivery failed",
          storageMode: stats.storageMode,
        },
        { status: 502 }
      );
    }

    await markReportSent(dateIst, new Date().toISOString());

    return apiJson({
      ok: true,
      skipped: false,
      dateIst,
      executionTimeIst,
      messageId: telegramResult.messageId ?? null,
      stats,
    });
  } catch (err) {
    console.error("[cron/daily-report] Unexpected error:", err);
    return apiJson(
      {
        ok: false,
        dateIst,
        error: err instanceof Error ? err.message : "Cron report execution failed",
      },
      { status: 502 }
    );
  }
}
