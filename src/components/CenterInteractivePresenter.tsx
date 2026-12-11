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
  variant?: "backdrop" | "card";
}

const TOTAL_FRAMES = 30;
const BROWSE_END_INDEX = 15; // Frames 001-016: smooth gaze & posture shift across scroll
const CARD_END_INDEX = 29; // Frames 017-030: reach into blazer pocket -> draw & hand glowing glass card

function frameUrl(index: number): string {
  const num = String(Math.min(TOTAL_FRAMES, Math.max(1, index + 1))).padStart(
    3,
    "0"
  );
  return `/frames/presenter/ezgif-frame-${num}.jpg`;
}

const subscribeNoop = () => () => {};

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  canvasW: number,
  canvasH: number
) {
  if (!img.complete || img.naturalWidth === 0) return;
  const imgAspect = img.naturalWidth / img.naturalHeight;
  const canvasAspect = canvasW / canvasH;

  let drawW = canvasW;
  let drawH = canvasH;
  let offsetX = 0;
  let offsetY = 0;

  if (canvasAspect > imgAspect) {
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
  ctx.globalAlpha = 1;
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
    isHydrated && !prefersReducedMotion && !isCompactDevice;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cardCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const framesRef = useRef<HTMLImageElement[]>([]);
  const scrollFrameRef = useRef<number>(0);
  const sceneModeRef = useRef<PresenterSceneState["mode"]>(sceneState.mode);
  const pointingStartedAtRef = useRef<number>(0);

  const isPointing = sceneState.mode === "pointing";

  // Keep latest sceneMode in ref for the 60fps RAF loop
  useEffect(() => {
    const prev = sceneModeRef.current;
    sceneModeRef.current = sceneState.mode;
    if (sceneState.mode === "pointing" && prev !== "pointing") {
      pointingStartedAtRef.current = performance.now();
    }
  }, [sceneState.mode]);

  // Smooth spring-driven subtle 3D parallax & cursor targeting reticle
  const rawNx = useMotionValue(0);
  const rawNy = useMotionValue(0);
  const nx = useSpring(rawNx, { stiffness: 110, damping: 20, mass: 0.6 });
  const ny = useSpring(rawNy, { stiffness: 110, damping: 20, mass: 0.6 });

  const rotateY = useTransform(nx, [-1, 1], [-5, 5]);
  const rotateX = useTransform(ny, [-1, 1], [3.5, -3.5]);
  const translateX = useTransform(nx, [-1, 1], [-10, 10]);
  const translateY = useTransform(ny, [-1, 1], [-6, 6]);

  const [reticlePos, setReticlePos] = useState<{
    x: number;
    y: number;
    active: boolean;
  }>({ x: 0, y: 0, active: false });

  // Keep the full-resolution frame sequence on larger screens only.
  useEffect(() => {
    if (variant !== "backdrop" || isCompactDevice || getIsCompactDevice()) return;
    if (framesRef.current.length === TOTAL_FRAMES) return;
    const loaded: HTMLImageElement[] = [];
    for (let i = 0; i < TOTAL_FRAMES; i += 1) {
      const img = new window.Image();
      img.decoding = "async";
      img.src = frameUrl(i);
      if (typeof img.decode === "function") {
        void img.decode().catch(() => null);
      }
      loaded.push(img);
    }
    framesRef.current = loaded;
  }, [isCompactDevice, variant]);

  // Card variant: plays the pocket-draw -> extend-glass-card frames (016 -> 030) smoothly on open
  useEffect(() => {
    if (variant !== "card") return;
    const canvas = cardCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const imgs: HTMLImageElement[] = [];
    for (let i = BROWSE_END_INDEX; i <= CARD_END_INDEX; i += 1) {
      const img = new window.Image();
      img.src = frameUrl(i);
      imgs.push(img);
    }

    const startTime = performance.now();
    const durationMs = 780;
    let rafId = 0;

    const renderCard = (now: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 176;
      const h = canvas.clientHeight || 160;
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
        drawCoverImage(ctx, frame, w, h);
      }

      if (t < 1 && !prefersReducedMotion) {
        rafId = window.requestAnimationFrame(renderCard);
      }
    };

    rafId = window.requestAnimationFrame(renderCard);
    return () => window.cancelAnimationFrame(rafId);
  }, [variant, sceneState, prefersReducedMotion]);

  // Backdrop variant: 60fps continuous scroll-scrubbing + click-triggered glass-card handover
  useEffect(() => {
    if (
      variant !== "backdrop" ||
      isCompactDevice ||
      getIsCompactDevice()
    ) {
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const updateScrollTarget = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const scrollNorm =
        docHeight > 0 ? Math.max(0, Math.min(1, window.scrollY / docHeight)) : 0;
      // Map page scroll smoothly across browse frames 0..15
      scrollFrameRef.current = scrollNorm * BROWSE_END_INDEX;
    };

    updateScrollTarget();
    window.addEventListener("scroll", updateScrollTarget, { passive: true });
    window.addEventListener("resize", updateScrollTarget, { passive: true });

    let currentFrame = scrollFrameRef.current;
    let rafId = 0;

    const renderLoop = (now: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth || 1280;
      const h = window.innerHeight || 720;

      if (
        canvas.width !== Math.round(w * dpr) ||
        canvas.height !== Math.round(h * dpr)
      ) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      let targetFrame = scrollFrameRef.current;
      if (sceneModeRef.current === "pointing") {
        // Immediately jump to pocket-reach frame (16) and sweep swiftly through draw -> extend glass card (29)
        if (currentFrame < BROWSE_END_INDEX) {
          currentFrame = BROWSE_END_INDEX;
        }
        const elapsed = Math.max(0, now - pointingStartedAtRef.current);
        const progress = prefersReducedMotion
          ? 1
          : Math.min(1, elapsed / 480);
        const eased = 1 - Math.pow(1 - progress, 3);
        targetFrame =
          BROWSE_END_INDEX + eased * (CARD_END_INDEX - BROWSE_END_INDEX);
      }

      if (prefersReducedMotion) {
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
        Math.min(CARD_END_INDEX, Math.round(currentFrame))
      );

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const imgs = framesRef.current;
      const activeImg = imgs[snappedIdx];
      if (activeImg) {
        drawCoverImage(ctx, activeImg, w, h);
      }

      rafId = window.requestAnimationFrame(renderLoop);
    };

    rafId = window.requestAnimationFrame(renderLoop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", updateScrollTarget);
      window.removeEventListener("resize", updateScrollTarget);
    };
  }, [variant, prefersReducedMotion, isCompactDevice]);

  // Cursor subtle 3D parallax & reticle tracking
  useEffect(() => {
    if (
      variant !== "backdrop" ||
      !shouldAnimate ||
      isCompactDevice ||
      getIsCompactDevice()
    ) {
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      const vw = Math.max(window.innerWidth, 1);
      const vh = Math.max(window.innerHeight, 1);
      rawNx.set(Math.max(-1, Math.min(1, (e.clientX / vw - 0.5) * 2)));
      rawNy.set(Math.max(-1, Math.min(1, (e.clientY / vh - 0.5) * 2)));
      setReticlePos({ x: e.clientX, y: e.clientY, active: true });
    };

    const handleMouseLeave = () => {
      setReticlePos((prev) => ({ ...prev, active: false }));
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [variant, shouldAnimate, isCompactDevice, rawNx, rawNy]);

  if (variant === "card") {
    const label =
      sceneState.mode === "pointing"
        ? `SHOWING: ${sceneState.title}`
        : "PRESENTING CARD";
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

  if (isCompactDevice) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center overflow-hidden select-none"
      style={{ perspective: "1200px" }}
    >
      {/* Magenta-Left & Crimson-Right Studio Smoke Ambient Glow */}
      <div
        className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
          isPointing ? "opacity-100" : "opacity-80"
        } bg-[radial-gradient(circle_at_15%_45%,rgba(217,22,168,0.22),transparent_48%),radial-gradient(circle_at_85%_50%,rgba(229,9,20,0.24),transparent_48%)]`}
      />

      {/* 60fps Canvas Video-Sequence Layer */}
      <motion.div
        style={
          shouldAnimate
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
          shouldAnimate
            ? { scale: isPointing ? 1.045 : 1.01 }
            : { scale: 1 }
        }
        transition={{ type: "spring", stiffness: 110, damping: 20 }}
        className="relative h-full w-full"
      >
        <canvas
          ref={canvasRef}
          className="h-full w-full opacity-100"
        />

        {/* Subtle dark theater contrast vignette leaving center portrait & pocket-draw crystal clear */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_44%,transparent_48%,rgba(7,7,9,0.68)_95%)]" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709]/90 via-transparent to-[#070709]/30" />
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
            <motion.div
              key="showing-hud-tag"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="pointer-events-none fixed bottom-6 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#D916A8]/55 bg-[#0a0810]/85 px-4 py-1.5 font-mono text-[11px] font-bold text-white shadow-[0_0_28px_rgba(217,22,168,0.35),0_0_18px_rgba(229,9,20,0.3)] backdrop-blur-md"
            >
              <span className="mr-2 inline-block h-2 w-2 animate-ping rounded-full bg-[#E50914]" />
              SHOWING: {sceneState.title}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Synchronized Magenta/Crimson Cursor Laser Reticle */}
      {shouldAnimate && reticlePos.active && (
        <div
          style={{
            transform: `translate3d(${reticlePos.x - 14}px, ${reticlePos.y - 14}px, 0)`,
            willChange: "transform",
          }}
          className={`pointer-events-none fixed left-0 top-0 h-7 w-7 rounded-full border transition-colors duration-200 ${
            isPointing
              ? "border-[#E50914]/85 bg-[#D916A8]/15 shadow-[0_0_18px_rgba(229,9,20,0.55)]"
              : "border-[#D916A8]/50 shadow-[0_0_12px_rgba(217,22,168,0.3)]"
          }`}
        >
          <span className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E50914]" />
        </div>
      )}
    </div>
  );
}
