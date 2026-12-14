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
  canvasH: number,
  isLowSpec: boolean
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
    offsetY = Math.max(48, (canvasH - drawH) * 0.08 + 48);
  } else {
    // Portrait / mobile screens: start hair cleanly below 2-row sticky mobile navbar (~100px)
    // and occupy the full remaining viewport height down to the bottom edge (never half-height)
    const topPadding = canvasW < 768 ? 100 : 52;
    drawH = canvasW < 768 ? Math.max(canvasH - topPadding, 460) : canvasH * 0.92;
    drawW = drawH * imgAspect;
    offsetX = (canvasW - drawW) * 0.5;
    offsetY = topPadding;
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = isLowSpec ? "medium" : "high";
  ctx.globalAlpha = 1;
  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
}

function getIsLowSpecDevice(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return false;
  }
  const navWithMem = navigator as Navigator & { deviceMemory?: number };
  return (
    window.innerWidth < 768 ||
    (typeof navWithMem.deviceMemory === "number" &&
      navWithMem.deviceMemory <= 4) ||
    (typeof navigator.hardwareConcurrency === "number" &&
      navigator.hardwareConcurrency <= 4)
  );
}

function resolveNearestLoadedFrame(
  imgs: HTMLImageElement[],
  targetIdx: number
): HTMLImageElement | undefined {
  const direct = imgs[targetIdx];
  if (direct && direct.complete && direct.naturalWidth > 0) return direct;
  for (let offset = 1; offset < TOTAL_FRAMES; offset += 1) {
    const up = imgs[targetIdx + offset];
    if (up && up.complete && up.naturalWidth > 0) return up;
    const down = imgs[targetIdx - offset];
    if (down && down.complete && down.naturalWidth > 0) return down;
  }
  return undefined;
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
  const isFinePointer = useSyncExternalStore(
    subscribeNoop,
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(pointer: fine)").matches,
    () => false
  );
  const prefersReducedMotion = useReducedMotion();
  const shouldAnimate = isHydrated && !prefersReducedMotion;
  const shouldParallax = shouldAnimate && isFinePointer;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cardCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const framesRef = useRef<HTMLImageElement[]>([]);
  const scrollFrameRef = useRef<number>(0);
  const sceneModeRef = useRef<PresenterSceneState["mode"]>(sceneState.mode);
  const pointingStartedAtRef = useRef<number>(0);
  const wakeLoopRef = useRef<(() => void) | null>(null);

  const isPointing = sceneState.mode === "pointing";

  // Keep latest sceneMode in ref and wake loop on mode changes
  useEffect(() => {
    const prev = sceneModeRef.current;
    sceneModeRef.current = sceneState.mode;
    if (sceneState.mode === "pointing" && prev !== "pointing") {
      pointingStartedAtRef.current = performance.now();
    }
    if (prev !== sceneState.mode) {
      wakeLoopRef.current?.();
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

  // Preload keyframes (adaptive budget: sparse keyframes on low-RAM mobile, full 30 on desktop)
  useEffect(() => {
    if (framesRef.current.length === TOTAL_FRAMES) return;
    const isLowSpec = getIsLowSpecDevice();
    const loaded: HTMLImageElement[] = [];

    for (let i = 0; i < TOTAL_FRAMES; i += 1) {
      const img = new window.Image();
      img.decoding = "async";
      // On mobile / <=4GB RAM devices, eagerly load keyframes (0,2,4... + 15, 16, 29) to slash RAM usage by ~50%
      const shouldLoadUpfront =
        !isLowSpec || i % 2 === 0 || i === 15 || i === 29;
      if (shouldLoadUpfront) {
        img.onload = () => wakeLoopRef.current?.();
        img.src = frameUrl(i);
        if (!isLowSpec && typeof img.decode === "function") {
          void img.decode().catch(() => null);
        }
      }
      loaded.push(img);
    }
    framesRef.current = loaded;
  }, []);

  // Card variant: plays the pocket-draw -> extend-glass-card frames (016 -> 030) smoothly on open
  useEffect(() => {
    if (variant !== "card") return;
    const canvas = cardCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isLowSpec = getIsLowSpecDevice();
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
      const dpr = Math.min(window.devicePixelRatio || 1, isLowSpec ? 1 : 2);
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
        drawCoverImage(ctx, frame, w, h, isLowSpec);
      }

      if (t < 1 && !prefersReducedMotion) {
        rafId = window.requestAnimationFrame(renderCard);
      }
    };

    rafId = window.requestAnimationFrame(renderCard);
    return () => window.cancelAnimationFrame(rafId);
  }, [variant, sceneState, prefersReducedMotion]);

  // Backdrop variant: demand-driven canvas rendering (0% idle GPU/CPU burn, crisp mobile & desktop scrubbing)
  useEffect(() => {
    if (variant !== "backdrop") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isLowSpec = getIsLowSpecDevice();
    let stableW = window.innerWidth || 1280;
    let stableH = window.innerHeight || 720;
    let lastDrawnIdx = -1;
    let lastDrawnW = 0;
    let lastDrawnH = 0;
    let currentFrame = 0;
    let rafId = 0;

    const computeScrollTarget = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const scrollNorm =
        docHeight > 0 ? Math.max(0, Math.min(1, window.scrollY / docHeight)) : 0;
      scrollFrameRef.current = scrollNorm * BROWSE_END_INDEX;
    };

    const scheduleFrame = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(renderLoop);
    };

    wakeLoopRef.current = scheduleFrame;

    const onScroll = () => {
      computeScrollTarget();
      scheduleFrame();
    };

    const onResize = () => {
      const nextW = window.innerWidth || 1280;
      const nextH = window.innerHeight || 720;
      // Avoid reallocating canvas during mobile browser address bar show/hide while scrolling
      if (
        isLowSpec &&
        nextW === stableW &&
        Math.abs(nextH - stableH) < 140
      ) {
        return;
      }
      stableW = nextW;
      stableH = nextH;
      computeScrollTarget();
      scheduleFrame();
    };

    computeScrollTarget();
    currentFrame = scrollFrameRef.current;

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    const renderLoop = (now: number) => {
      rafId = 0;
      if (document.hidden) return;

      const dpr = Math.min(window.devicePixelRatio || 1, isLowSpec ? 1 : 2);
      const w = stableW;
      const h = stableH;

      let targetFrame = scrollFrameRef.current;
      let sweepingPointing = false;
      if (sceneModeRef.current === "pointing") {
        if (currentFrame < BROWSE_END_INDEX) {
          currentFrame = BROWSE_END_INDEX;
        }
        const elapsed = Math.max(0, now - pointingStartedAtRef.current);
        const isMobile = w < 768;
        const sweepMs = isMobile ? 700 : 360;
        const progress = prefersReducedMotion
          ? 1
          : Math.min(1, elapsed / sweepMs);
        // Smoothstep on mobile keeps hand visibly inside blazer (0..340ms) before emerging with card (340..700ms)
        const eased = isMobile
          ? progress * progress * (3 - 2 * progress)
          : 1 - Math.pow(1 - progress, 3);
        targetFrame =
          BROWSE_END_INDEX + eased * (CARD_END_INDEX - BROWSE_END_INDEX);
        sweepingPointing = progress < 1 && !prefersReducedMotion;
      }

      if (prefersReducedMotion) {
        currentFrame = targetFrame;
      } else {
        const lerpRate = sceneModeRef.current === "pointing" ? 0.36 : 0.24;
        const delta = targetFrame - currentFrame;
        if (Math.abs(delta) < 0.08) {
          currentFrame = targetFrame;
        } else {
          currentFrame += delta * lerpRate;
        }
      }

      const snappedIdx = Math.max(
        0,
        Math.min(CARD_END_INDEX, Math.round(currentFrame))
      );

      // Ensure odd frame is fetched on demand if user stops cleanly on it
      const imgs = framesRef.current;
      const requested = imgs[snappedIdx];
      if (requested && !requested.src) {
        requested.onload = () => scheduleFrame();
        requested.src = frameUrl(snappedIdx);
      }

      const activeImg = resolveNearestLoadedFrame(imgs, snappedIdx);
      const dimensionsChanged =
        canvas.width !== Math.round(w * dpr) ||
        canvas.height !== Math.round(h * dpr) ||
        w !== lastDrawnW ||
        h !== lastDrawnH;

      if (dimensionsChanged) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      if (activeImg && (snappedIdx !== lastDrawnIdx || dimensionsChanged)) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        drawCoverImage(ctx, activeImg, w, h, isLowSpec);
        lastDrawnIdx = snappedIdx;
        lastDrawnW = w;
        lastDrawnH = h;
      }

      const stillMoving =
        sweepingPointing ||
        (!prefersReducedMotion && Math.abs(targetFrame - currentFrame) >= 0.08) ||
        !activeImg;

      if (stillMoving) {
        scheduleFrame();
      }
    };

    scheduleFrame();

    return () => {
      wakeLoopRef.current = null;
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [variant, prefersReducedMotion]);

  // Cursor subtle 3D parallax & reticle tracking (desktop fine pointers only)
  useEffect(() => {
    if (variant !== "backdrop" || !shouldAnimate) return;
    const isFinePointer =
      typeof window !== "undefined" &&
      window.matchMedia("(pointer: fine)").matches;
    if (!isFinePointer) return;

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
  }, [variant, shouldAnimate, rawNx, rawNy]);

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
          shouldParallax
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
          shouldParallax
            ? { scale: isPointing ? 1.045 : 1.01 }
            : undefined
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
              className="pointer-events-none fixed left-[47%] top-[60%] z-10 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#D916A8]/80 bg-[radial-gradient(circle,rgba(229,9,20,0.45),rgba(217,22,168,0.2),transparent_70%)] shadow-[0_0_40px_rgba(217,22,168,0.6)] md:top-[58%] md:h-28 md:w-28"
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
