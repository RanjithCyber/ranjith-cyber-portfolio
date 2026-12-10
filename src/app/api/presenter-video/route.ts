import fs from "fs";
import path from "path";
import { apiJson } from "@/lib/server/security";

export const dynamic = "force-dynamic";

export async function GET() {
  const videoPath = path.join(
    process.cwd(),
    "public",
    "media",
    "ranjith-presenter.mp4"
  );
  const hasVideo = fs.existsSync(videoPath);

  return apiJson({
    ok: true,
    hasVideo,
    src: hasVideo ? "/media/ranjith-presenter.mp4" : null,
  });
}
