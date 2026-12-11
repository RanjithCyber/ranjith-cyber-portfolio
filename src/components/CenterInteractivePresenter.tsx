"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { Crosshair } from "lucide-react";
import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  getIsCompactDevice,
  subscribeToCompactDevice,
} from "@/utils/device";
import {
  getPresenterFrameUrl,
  PRESENTER_BROWSE_END_INDEX,
  PRESENTER_CARD_END_INDEX,
  PRESENTER_PIP_FRAME_INDICES,
  TOTAL_PRESENTER_FRAMES,
} from "@/utils/presenterFrames";

export type SeasonNumber = 1 | 2 | 3 | 4 | 5 | 6;

export interface ExplorationTarget {
  label: string;
  detail: string;
  kind: "season" | "episode";
}

export type PresenterSceneState =
  | { mode: "seated" }
  | { mode: "standing" }
  | { mode: "season"; seasonNumber: SeasonNumber; seasonTitle: string }
  | { mode: "pointing"; title: string; subtitle?: string };

interface CenterInteractivePresenterProps {
  sceneState: PresenterSceneState;
  variant?: "backdrop" | "card" | "pip";
}

const PRESENTER_ACTION_FRAME_URLS = [
  "/images/ranjith-studio-center.jpg",
  "/images/ranjith-pocket-1.jpg",
  "/images/ranjith-pocket-2.jpg",
  "/images/ranjith-pocket-3.jpg",
];

const subscribeNoop = () => () => {};

function createPresenterImage(
  index: number,
  optimizedWidth?: number,
  onLoad?: () => void
) {
  const image = new window.Image();
  let usedFallback = false;
  image.decoding = "async";
  image.onload = onLoad ?? null;
  image.onerror = () => {
    if (usedFallback) {
      console.error(`Presenter frame ${index + 1} and studio fallback failed to load.`);
      return;
    }
    usedFallback = true;
    image.src = "/images/ranjith-studio-center.jpg";
  };
  image.src = getPresenterFrameUrl(index, optimizedWidth);
  return image;
}

function createPresenterPoseImage(
  src: string,
  optimizedWidth?: number,
  onLoad?: () => void
) {
  const image = new window.Image();
  let usedFallback = false;
  const optimize = (url: string) =>
    optimizedWidth
      ? `/_next/image?url=${encodeURIComponent(url)}&w=${optimizedWidth}&q=75`
      : url;
  image.decoding = "async";
  image.onload = onLoad ?? null;
  image.onerror = () => {
    if (usedFallback) {
      console.error(`Presenter pose ${src} and studio fallback failed to load.`);
      return;
    }
    usedFallback = true;
    image.src = optimize("/images/ranjith-studio-center.jpg");
  };
  image.src = optimize(src);
  return image;
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  canvasW: number,
  canvasH: number,
  compactStage = false,
  alpha = 1,
  alignTop = false
) {
  if (!img.complete || img.naturalWidth === 0) return;
  const imgAspect = img.naturalWidth / img.naturalHeight;
  const canvasAspect = canvasW / canvasH;

  let drawW = canvasW;
  let drawH = canvasH;
  let offsetX = 0;
  let offsetY = 0;

  if (alignTop && imgAspect <= canvasAspect) {
    drawW = canvasW;
    drawH = canvasW / imgAspect;
  } else if (alignTop) {
    drawH = canvasH;
    drawW = canvasH * imgAspect;
    offsetX = (canvasW - drawW) * 0.5;
  } else if (!compactStage && imgAspect < 1 && canvasAspect < 1) {
    drawH = canvasH;
    drawW = drawH * imgAspect;
    offsetX = (canvasW - drawW) * 0.5;
  } else if (compactStage && canvasW < 1024) {
    drawH = Math.min(canvasH * 0.78, canvasW * 1.5);
    drawW = drawH * imgAspect;
    offsetX = (canvasW - drawW) * 0.5;
    offsetY = Math.max(64, (canvasH - drawH) * 0.22 + 60);
  } else if (canvasAspect > imgAspect) {
    drawW = canvasW;
    drawH = canvasW / imgAspect;
    // Keep top of hair cleanly below the sticky top navbar
    offsetY = Math.max(72, (canvasH - drawH) * 0.08 + 72);
  } else {
    drawH = canvasH * 0.92;
    drawW = drawH * imgAspect;
    offsetX = (canvasW - drawW) * 0.5;
    offsetY = Math.max(48, canvasH - drawH);
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
}

export function CenterInteractivePresenter({
  sceneState,
  variant = "backdrop",
}: CenterInteractivePresenterProps) {
  const isHydrated = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );
  const isCompactDevice = useSyncExternalStore(
    subscribeToCompactDevice,
    getIsCompactDevice,
    () => false
  );
  const prefersReducedMotion = useReducedMotion();
  const shouldAnimate =
    isHydrated && !prefersReducedMotion;
  const sceneTitle =
    sceneState.mode === "pointing" ? sceneState.title : undefined;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cardCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const framesRef = useRef<HTMLImageElement[]>([]);
  const compactFramesRef = useRef(new Map<number, HTMLImageElement>());
  const actionFramesRef = useRef<(HTMLImageElement | undefined)[]>([]);
  const lastRenderedFrameRef = useRef<{
    index: number;
    image: HTMLImageElement;
  } | null>(null);
  const previousRenderedFrameRef = useRef<HTMLImageElement | null>(null);
  const frameFadeStartedAtRef = useRef(0);
  const scrollFrameRef = useRef<number>(0);
  const sceneModeRef = useRef<PresenterSceneState["mode"]>(sceneState.mode);
  const pointingTitleRef = useRef<string | undefined>(sceneTitle);
  const pointingStartedAtRef = useRef<number>(0);
  const scheduleRenderRef = useRef<(() => void) | null>(null);

  const isPointing = sceneState.mode === "pointing";

  // Keep the latest scene state available to the canvas animation loop.
  useEffect(() => {
    if (variant !== "backdrop") return;
    const prev = sceneModeRef.current;
    sceneModeRef.current = sceneState.mode;
    if (
      sceneState.mode === "pointing" &&
      (prev !== "pointing" || pointingTitleRef.current !== sceneTitle)
    ) {
      pointingStartedAtRef.current = performance.now();
    }
    pointingTitleRef.current = sceneTitle;
    scheduleRenderRef.current?.();
  }, [sceneState.mode, sceneTitle, variant]);

  // Smooth spring-driven subtle 3D parallax & cursor targeting reticle
  const rawNx = useMotionValue(0);
  const rawNy = useMotionValue(0);
  const nx = useSpring(rawNx, { stiffness: 110, damping: 20, mass: 0.6 });
  const ny = useSpring(rawNy, { stiffness: 110, damping: 20, mass: 0.6 });

  const rotateY = useTransform(nx, [-1, 1], [-5, 5]);
  const rotateX = useTransform(ny, [-1, 1], [3.5, -3.5]);
  const translateX = useTransform(nx, [-1, 1], [-10, 10]);
  const translateY = useTransform(ny, [-1, 1], [-6, 6]);

  const reticleX = useMotionValue(0);
  const reticleY = useMotionValue(0);
  const [reticleActive, setReticleActive] = useState(false);

  // Desktop keeps its original preloaded sequence; compact screens load a tiny
  // optimized frame window on demand to keep image decode and memory bounded.
  useEffect(() => {
    if (variant !== "backdrop" || isCompactDevice || getIsCompactDevice()) return;
    if (framesRef.current.length === TOTAL_PRESENTER_FRAMES) return;
    const loaded: HTMLImageElement[] = [];
    for (let i = 0; i < TOTAL_PRESENTER_FRAMES; i += 1) {
      const img = createPresenterImage(i);
      if (typeof img.decode === "function") {
        void img.decode().catch(() => null);
      }
      loaded.push(img);
    }
    framesRef.current = loaded;
  }, [isCompactDevice, variant]);

  // The card variants share the same action, but the mobile PiP samples five
  // optimized frames instead of decoding the full pocket-draw sequence.
  useEffect(() => {
    if (variant !== "card" && variant !== "pip") return;
    const canvas = cardCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const frameIndices =
      variant === "pip"
        ? PRESENTER_PIP_FRAME_INDICES
        : Array.from(
            { length: PRESENTER_CARD_END_INDEX - PRESENTER_BROWSE_END_INDEX + 1 },
            (_, index) => PRESENTER_BROWSE_END_INDEX + index
          );
    const isCompactPiP = variant === "pip";
    const imgs = frameIndices.map((index) =>
      createPresenterImage(index, isCompactPiP ? 256 : undefined)
    );

    const startTime = performance.now();
    const durationMs = isCompactPiP ? 1200 : 780;
    let rafId = 0;

    const renderCard = (now: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, isCompactPiP ? 1 : 2);
      const w = canvas.clientWidth || (isCompactPiP ? 84 : 176);
      const h = canvas.clientHeight || (isCompactPiP ? 104 : 160);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const t = prefersReducedMotion
        ? 1
        : Math.min(1, (now - startTime) / durationMs);
      // Ease-out cubic for crisp handover snap (draw single whole frame — zero ghost blur)
      const eased = 1 - Math.pow(1 - t, 3);
      const exactIdx = Math.round(eased * (imgs.length - 1));
      const frame = imgs[exactIdx];
      if (frame) {
        drawCoverImage(ctx, frame, w, h, false, 1, isCompactPiP);
      }

      if (t < 1 && !prefersReducedMotion) {
        rafId = window.requestAnimationFrame(renderCard);
      }
    };

    rafId = window.requestAnimationFrame(renderCard);
    return () => window.cancelAnimationFrame(rafId);
  }, [variant, sceneTitle, prefersReducedMotion]);

  // Backdrop variant: continuous desktop scrubbing and on-demand, throttled
  // mobile drawing that sleeps when the current frame is settled.
  useEffect(() => {
    if (variant !== "backdrop") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const compact = isCompactDevice || getIsCompactDevice();
    const frameInterval = compact ? 1000 / 18 : 0;

    const updateScrollTarget = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const scrollNorm =
        docHeight > 0 ? Math.max(0, Math.min(1, window.scrollY / docHeight)) : 0;
      scrollFrameRef.current = scrollNorm * PRESENTER_BROWSE_END_INDEX;
      scheduleRender();
    };

    let currentFrame = scrollFrameRef.current;
    let rafId = 0;
    let lastFrameTime = 0;
    let disposed = false;

    const scheduleRender = () => {
      if (!disposed && !rafId) {
        rafId = window.requestAnimationFrame(renderLoop);
      }
    };

    const getFrame = (index: number) => {
      if (!compact) return framesRef.current[index];

      let frame = compactFramesRef.current.get(index);
      if (frame) {
        compactFramesRef.current.delete(index);
        compactFramesRef.current.set(index, frame);
        return frame;
      }

      frame = createPresenterImage(index, 828, scheduleRender);
      compactFramesRef.current.set(index, frame);
      while (compactFramesRef.current.size > 3) {
        const oldestIndex = compactFramesRef.current.keys().next().value;
        if (oldestIndex === undefined) break;
        compactFramesRef.current.delete(oldestIndex);
      }
      return frame;
    };

    const getActionFrame = (index: number) => {
      let frame = actionFramesRef.current[index];
      if (!frame) {
        frame = createPresenterPoseImage(
          PRESENTER_ACTION_FRAME_URLS[index],
          compact ? 828 : undefined,
          scheduleRender
        );
        actionFramesRef.current[index] = frame;
      }
      return frame;
    };

    const renderLoop = (now: number) => {
      rafId = 0;
      if (compact && now - lastFrameTime < frameInterval) {
        scheduleRender();
        return;
      }
      lastFrameTime = now;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || document.documentElement.clientWidth || 1280;
      const h = canvas.clientHeight || window.innerHeight || 720;

      if (
        canvas.width !== Math.round(w * dpr) ||
        canvas.height !== Math.round(h * dpr)
      ) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      let targetFrame = scrollFrameRef.current;
      let actionFrameIndex: number | null = null;
      if (sceneModeRef.current === "pointing") {
        const elapsed = Math.max(0, now - pointingStartedAtRef.current);
        const progress = prefersReducedMotion
          ? 1
          : Math.min(1, elapsed / (compact ? 1200 : 780));
        actionFrameIndex = Math.round(
          progress * (PRESENTER_ACTION_FRAME_URLS.length - 1)
        );
      } else if (sceneModeRef.current === "standing") {
        targetFrame = Math.max(targetFrame, 4);
      }

      if (compact || prefersReducedMotion) {
        currentFrame = targetFrame;
      } else {
        const lerpRate = sceneModeRef.current === "pointing" ? 0.3 : 0.16;
        const delta = targetFrame - currentFrame;
        if (Math.abs(delta) < 0.12) {
          currentFrame = targetFrame;
        } else {
          currentFrame += delta * lerpRate;
        }
      }

      const snappedIdx = Math.max(
        0,
        Math.min(PRESENTER_CARD_END_INDEX, Math.round(currentFrame))
      );

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const activeImg =
        actionFrameIndex === null
          ? getFrame(snappedIdx)
          : getActionFrame(actionFrameIndex);
      const renderedIndex =
        actionFrameIndex === null
          ? snappedIdx
          : TOTAL_PRESENTER_FRAMES + actionFrameIndex;
      if (activeImg?.complete && activeImg.naturalWidth > 0) {
        const lastRendered = lastRenderedFrameRef.current;
        if (lastRendered?.index !== renderedIndex) {
          previousRenderedFrameRef.current = compact ? lastRendered?.image ?? null : null;
          lastRenderedFrameRef.current = { index: renderedIndex, image: activeImg };
          frameFadeStartedAtRef.current = now;
        }
      }
      const displayedFrame = lastRenderedFrameRef.current;
      const previousFrame = previousRenderedFrameRef.current;
      const fadeProgress =
        compact &&
        shouldAnimate &&
        sceneModeRef.current !== "pointing" &&
        previousFrame
          ? Math.min(1, (now - frameFadeStartedAtRef.current) / 140)
          : 1;
      if (displayedFrame) {
        if (previousFrame && fadeProgress < 1) {
          drawCoverImage(
            ctx,
            previousFrame,
            w,
            h,
            compact,
            1 - fadeProgress,
            compact
          );
          drawCoverImage(
            ctx,
            displayedFrame.image,
            w,
            h,
            compact,
            fadeProgress,
            compact
          );
        } else {
          drawCoverImage(ctx, displayedFrame.image, w, h, compact, 1, compact);
          previousRenderedFrameRef.current = null;
        }
      }

      const isPointingTransition =
        sceneModeRef.current === "pointing" &&
        now - pointingStartedAtRef.current < (compact ? 1200 : 780);
      const isMoving =
        sceneModeRef.current !== "pointing" &&
        Math.abs(targetFrame - currentFrame) >= 0.12;
      if (
        !activeImg?.complete ||
        fadeProgress < 1 ||
        (shouldAnimate && (isPointingTransition || isMoving))
      ) {
        scheduleRender();
      }
    };

    updateScrollTarget();
    window.addEventListener("scroll", updateScrollTarget, { passive: true });
    window.addEventListener("resize", updateScrollTarget, { passive: true });
    scheduleRenderRef.current = scheduleRender;
    scheduleRender();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      scheduleRenderRef.current = null;
      window.removeEventListener("scroll", updateScrollTarget);
      window.removeEventListener("resize", updateScrollTarget);
    };
  }, [variant, prefersReducedMotion, isCompactDevice, shouldAnimate]);

  // Pointer tracking works with a mouse, stylus, or touch without rendering the
  // React tree for each pointer event.
  useEffect(() => {
    if (variant !== "backdrop" || !shouldAnimate) return;

    const handlePointerMove = (e: PointerEvent) => {
      const vw = Math.max(window.innerWidth, 1);
      const vh = Math.max(window.innerHeight, 1);
      const pointerX = Math.max(-1, Math.min(1, (e.clientX / vw - 0.5) * 2));
      const pointerY = Math.max(-1, Math.min(1, (e.clientY / vh - 0.5) * 2));
      if (isCompactDevice) {
        stageRef.current?.style.setProperty(
          "--mobile-pointer-rotate-x",
          `${pointerY * -3.5}deg`
        );
        stageRef.current?.style.setProperty(
          "--mobile-pointer-rotate-y",
          `${pointerX * 5}deg`
        );
        return;
      }
      rawNx.set(pointerX);
      rawNy.set(pointerY);
      reticleX.set(e.clientX - 14);
      reticleY.set(e.clientY - 14);
      setReticleActive(true);
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return;
      setReticleActive(false);
      if (isCompactDevice) {
        stageRef.current?.style.setProperty("--mobile-pointer-rotate-x", "0deg");
        stageRef.current?.style.setProperty("--mobile-pointer-rotate-y", "0deg");
      }
    };

    const handlePointerLeave = () => setReticleActive(false);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerMove, { passive: true });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
    window.addEventListener("pointercancel", handlePointerUp, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
      document.removeEventListener("mouseleave", handlePointerLeave);
    };
  }, [variant, shouldAnimate, isCompactDevice, rawNx, rawNy, reticleX, reticleY]);

  if (variant === "card" || variant === "pip") {
    const label =
      sceneTitle
        ? `SHOWING: ${sceneTitle}`
        : variant === "pip"
        ? "LIVE PRESENTER"
        : "PRESENTING CARD";
    if (variant === "pip") {
      return (
        <div className="relative flex w-[84px] flex-shrink-0 flex-col items-center gap-1">
          <div className="h-[104px] w-full overflow-hidden rounded-xl border border-[#E50914]/65 bg-[#070709] shadow-[0_0_22px_rgba(229,9,20,0.3),0_0_18px_rgba(0,240,255,0.25)]">
            <canvas ref={cardCanvasRef} aria-label={label} className="h-full w-full" />
          </div>
          <div
            title={label}
            className="w-full rounded border border-white/10 bg-[#070709]/90 px-1 py-1 text-center font-mono leading-[9px]"
          >
            <span className="block text-[6px] font-bold text-[#00F0FF]">
              SHOWING
            </span>
            <span className="line-clamp-2 block break-words text-[7px] font-semibold text-white">
              {sceneTitle ?? "Live Presenter"}
            </span>
          </div>
        </div>
      );
    }

    return (
      <div className="relative flex flex-col items-end gap-2">
        <div className="relative h-40 w-52 flex-shrink-0 overflow-hidden rounded-xl border border-[#E50914]/60 bg-[#070709] shadow-[0_0_32px_rgba(217,22,168,0.28),0_0_20px_rgba(229,9,20,0.25)]">
          <canvas
            ref={cardCanvasRef}
            aria-label={label}
            className="h-full w-full"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709]/60 via-transparent to-transparent"
          />
        </div>
        <div className="inline-flex max-w-[215px] items-center gap-1.5 rounded-full border border-[#D916A8]/50 bg-[#070709]/90 px-2.5 py-1 font-mono text-[10px] font-bold text-[#f5f7fa] shadow-lg">
          <Crosshair className="h-3 w-3 flex-shrink-0 text-[#E50914]" />
          <span className="truncate">{label}</span>
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="presenter-stage pointer-events-none fixed inset-0 z-0 flex items-center justify-center overflow-hidden select-none"
      style={{ perspective: "1200px" }}
    >
      {/* Desktop keeps the original glow; compact viewports use crimson and cyan. */}
      <div
        className={`studio-rim-light pointer-events-none absolute inset-0 transition-opacity duration-500 ${
          isPointing ? "opacity-100" : "opacity-80"
        } bg-[radial-gradient(circle_at_15%_45%,rgba(217,22,168,0.22),transparent_48%),radial-gradient(circle_at_85%_50%,rgba(229,9,20,0.24),transparent_48%)]`}
      />

      {/* Canvas frame stage stays fixed behind the page at every viewport. */}
      <motion.div
        ref={stageRef}
        style={
          shouldAnimate && !isCompactDevice
            ? {
                rotateX,
                rotateY,
                x: translateX,
                y: translateY,
                willChange: "transform",
              }
            : undefined
        }
        animate={
          shouldAnimate && !isCompactDevice
            ? { scale: isPointing ? 1.045 : 1.01 }
            : undefined
        }
        transition={
          isCompactDevice ? undefined : { type: "spring", stiffness: 110, damping: 20 }
        }
        className={`relative h-full w-full opacity-100 filter-none lg:opacity-95 ${
          isCompactDevice ? "mobile-pointer-stage transform-gpu" : ""
        }`}
      >
        <canvas
          ref={canvasRef}
          className="h-full w-full opacity-100 filter-none transform-gpu lg:opacity-95"
        />

        <div className="presenter-canvas-vignette pointer-events-none absolute inset-0 hidden bg-[radial-gradient(ellipse_at_50%_44%,transparent_48%,rgba(7,7,9,0.68)_95%)] lg:block" />
        <div className="pointer-events-none absolute inset-0 hidden bg-gradient-to-t from-[#070709]/90 via-transparent to-[#070709]/30 lg:block" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#070709] via-[#070709]/60 to-transparent lg:hidden" />
      </motion.div>

      {/* Dynamic Pocket-Draw Emergence Flare + HUD Pill when Presenting a Clicked Episode / Card */}
      <AnimatePresence>
        {isPointing && sceneState.mode === "pointing" && (
          <>
            <motion.div
              key="pocket-flare"
              initial={{ opacity: 0.9, scale: 0.2 }}
              animate={{ opacity: 0, scale: 2.2 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.65, ease: "easeOut" }}
              className="pointer-events-none fixed left-[47%] top-[58%] z-10 h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#D916A8]/80 bg-[radial-gradient(circle,rgba(229,9,20,0.45),rgba(217,22,168,0.2),transparent_70%)] shadow-[0_0_40px_rgba(217,22,168,0.6)]"
            />
          </>
        )}
      </AnimatePresence>

      {/* Synchronized cursor/touch reticle */}
      {shouldAnimate && reticleActive && (
        <motion.div
          style={{ x: reticleX, y: reticleY }}
          className={`pointer-events-none fixed left-0 top-0 h-7 w-7 rounded-full border transition-colors duration-200 ${
            isPointing
              ? "border-[#E50914]/85 bg-[#D916A8]/15 shadow-[0_0_18px_rgba(229,9,20,0.55)]"
              : "border-[#00F0FF]/45 shadow-[0_0_12px_rgba(0,240,255,0.25)]"
          }`}
        >
          <span className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E50914]" />
        </motion.div>
      )}
    </div>
  );
}
