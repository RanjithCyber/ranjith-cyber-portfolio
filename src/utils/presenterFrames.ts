export const TOTAL_PRESENTER_FRAMES = 30;
export const PRESENTER_BROWSE_END_INDEX = 15;
export const PRESENTER_CARD_END_INDEX = 29;
export const PRESENTER_PIP_FRAME_INDICES = [16, 19, 22, 25, 29] as const;

export function getPresenterFrameUrl(index: number, optimizedWidth?: number) {
  const frameNumber = String(
    Math.min(TOTAL_PRESENTER_FRAMES, Math.max(1, index + 1))
  ).padStart(3, "0");
  const path = `/frames/presenter/ezgif-frame-${frameNumber}.jpg`;

  return optimizedWidth
    ? `/_next/image?url=${encodeURIComponent(path)}&w=${optimizedWidth}&q=75`
    : path;
}
