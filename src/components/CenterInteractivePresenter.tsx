"use client";

import { Compass, Eye, Sparkles, X } from "lucide-react";
import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";
import { HERO_DATA } from "@/data/portfolio";

export interface ExplorationTarget {
  label: string;
  detail: string;
  kind: "season" | "episode";
}

interface CenterInteractivePresenterProps {
  activeExploration: ExplorationTarget | null;
  onClearExploration?: () => void;
}

export function CenterInteractivePresenter({
  activeExploration,
  onClearExploration,
}: CenterInteractivePresenterProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const isPresenting = activeExploration !== null;

  const [motionState, setMotionState] = useState({
    rx: 0,
    ry: 0,
    tx: 0,
    ty: 0,
    scrub: 0, // -1 (left) .. 0 (center) .. +1 (right)
    lightX: 50,
    lightY: 36,
  });

  const animRef = useRef({
    currentRx: 0,
    targetRx: 0,
    currentRy: 0,
    targetRy: 0,
    currentTx: 0,
    targetTx: 0,
    currentTy: 0,
    targetTy: 0,
    currentScrub: 0,
    targetScrub: 0,
    currentLightX: 50,
    targetLightX: 50,
    currentLightY: 36,
    targetLightY: 36,
  });

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const handleMouseMove = (e: MouseEvent) => {
      const vw = Math.max(window.innerWidth, 1);
      const vh = Math.max(window.innerHeight, 1);

      const stageRect = stageRef.current?.getBoundingClientRect();
      const centerX = stageRect
        ? stageRect.left + stageRect.width * 0.5
        : vw * 0.5;
      const centerY = stageRect
        ? stageRect.top + stageRect.height * 0.45
        : vh * 0.4;

      const nx = Math.max(-1, Math.min(1, (e.clientX - centerX) / (vw * 0.42)));
      const ny = Math.max(-1, Math.min(1, (e.clientY - centerY) / (vh * 0.42)));

      // Smooth 3D body reaction to cursor movements
      animRef.current.targetRy = nx * 15;
      animRef.current.targetRx = -ny * 10;
      animRef.current.targetTx = nx * 10;
      animRef.current.targetTy = ny * 6;
      animRef.current.targetScrub = nx;
      animRef.current.targetLightX = 50 + nx * 36;
      animRef.current.targetLightY = 36 + ny * 28;
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    let rafId = 0;
    const tick = () => {
      const s = animRef.current;
      if (prefersReducedMotion) {
        s.currentRx = 0;
        s.currentRy = 0;
        s.currentTx = 0;
        s.currentTy = 0;
        s.currentScrub = 0;
      } else {
        s.currentRx += (s.targetRx - s.currentRx) * 0.11;
        s.currentRy += (s.targetRy - s.currentRy) * 0.11;
        s.currentTx += (s.targetTx - s.currentTx) * 0.11;
        s.currentTy += (s.targetTy - s.currentTy) * 0.11;
        s.currentScrub += (s.targetScrub - s.currentScrub) * 0.14;
        s.currentLightX += (s.targetLightX - s.currentLightX) * 0.12;
        s.currentLightY += (s.targetLightY - s.currentLightY) * 0.12;
      }

      setMotionState({
        rx: s.currentRx,
        ry: s.currentRy,
        tx: s.currentTx,
        ty: s.currentTy,
        scrub: s.currentScrub,
        lightX: s.currentLightX,
        lightY: s.currentLightY,
      });

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  // Only scrub/blend into left & right hand-gesture poses when user clicked a season or content
  const leftOpacity = isPresenting
    ? Math.max(0, Math.min(1, -motionState.scrub * 1.35))
    : 0;
  const rightOpacity = isPresenting
    ? Math.max(0, Math.min(1, motionState.scrub * 1.35))
    : 0;

  return (
    <div
      ref={stageRef}
      className="relative mx-auto flex w-full max-w-[300px] flex-col items-center select-none"
    >
      {/* Half-size mode indicator */}
      <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#070709]/80 px-3 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#00F0FF] backdrop-blur-sm">
        <Sparkles className="h-3 w-3 text-[#F5C518]" />
        {isPresenting ? "Presenting Selection" : "3D Body Reaction • Half-Size"}
      </div>

      {/* Seamless Dark-Studio 3D Stage */}
      <div
        className="relative h-[320px] w-[260px]"
        style={{ perspective: "950px" }}
      >
        {/* Inverse-depth Crimson & Cyan atmospheric halo */}
        <div
          aria-hidden="true"
          style={{
            transform: `translate3d(${(-motionState.tx * 1.4).toFixed(1)}px, ${(-motionState.ty * 1.2).toFixed(1)}px, -28px)`,
          }}
          className={`pointer-events-none absolute -inset-4 rounded-full blur-2xl transition-colors duration-500 ${
            isPresenting
              ? "bg-[radial-gradient(circle,rgba(229,9,20,0.34),rgba(0,240,255,0.22),transparent_72%)]"
              : "bg-[radial-gradient(circle,rgba(0,240,255,0.22),rgba(229,9,20,0.16),transparent_74%)]"
          }`}
        />

        {/* 3D Reactive Subject Layer */}
        <div
          style={{
            transform: `rotateX(${motionState.rx.toFixed(2)}deg) rotateY(${motionState.ry.toFixed(2)}deg) translate3d(${motionState.tx.toFixed(1)}px, ${motionState.ty.toFixed(1)}px, 0px)`,
            transformStyle: "preserve-3d",
          }}
          className="relative h-full w-full overflow-hidden rounded-3xl"
        >
          {/* Base Studio Center Portrait (Always active, reacts in 3D to cursor) */}
          <Image
            src="/images/ranjith-studio-center.jpg"
            alt="Ranjith A — 3D Studio Centerpiece"
            width={520}
            height={640}
            priority
            className="absolute inset-0 h-full w-full object-cover object-top"
          />

          {/* Left-Gaze + Glasses Hand Pose (Blends in ONLY when presenting & cursor moves left) */}
          <Image
            src="/images/ranjith-pose-left.jpg"
            alt="Ranjith A — Inspecting Left"
            width={520}
            height={640}
            priority
            style={{ opacity: leftOpacity }}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-150"
          />

          {/* Right-Gaze + Presenting Hand Pose (Blends in ONLY when presenting & cursor moves right) */}
          <Image
            src="/images/ranjith-pose-right.jpg"
            alt="Ranjith A — Presenting Right"
            width={520}
            height={640}
            priority
            style={{ opacity: rightOpacity }}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-150"
          />

          {/* Seamless radial & bottom theater fade into #070709 */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_42%,transparent_48%,#070709_96%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/15 to-transparent"
          />

          {/* Cursor-following studio rim light */}
          <div
            aria-hidden="true"
            style={{
              background: `radial-gradient(circle at ${motionState.lightX.toFixed(0)}% ${motionState.lightY.toFixed(0)}%, rgba(0,240,255,0.2), transparent 52%)`,
            }}
            className="pointer-events-none absolute inset-0 mix-blend-screen"
          />

          {/* Top HUD Identity Tag */}
          <div
            style={{ transform: "translateZ(20px)" }}
            className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full border border-white/15 bg-[#070709]/75 px-2.5 py-0.5 backdrop-blur-md"
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isPresenting
                  ? "animate-ping bg-[#E50914]"
                  : "animate-pulse bg-[#00F0FF]"
              }`}
            />
            <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-white">
              {HERO_DATA.name} &bull; {HERO_DATA.gender}
            </span>
          </div>

          {/* Translucent Floating Foreground Glass Card (just like the video reference!) */}
          <div
            style={{ transform: "translateZ(32px)" }}
            className="absolute inset-x-2.5 bottom-2.5 rounded-xl border border-white/15 bg-[#12131a]/75 p-3 shadow-[0_14px_34px_rgba(0,0,0,0.65)] backdrop-blur-md"
          >
            {isPresenting && activeExploration ? (
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#E50914]">
                    <Compass className="h-3 w-3 text-[#00F0FF]" />
                    {activeExploration.kind === "season"
                      ? "Showing Season"
                      : "Showing Case Study"}
                  </div>
                  <p className="mt-0.5 truncate text-xs font-extrabold text-white">
                    {activeExploration.label}
                  </p>
                  <p className="truncate text-[10px] text-gray-300">
                    {activeExploration.detail}
                  </p>
                </div>
                {onClearExploration && (
                  <button
                    type="button"
                    onClick={onClearExploration}
                    aria-label="Reset presenter to 3D idle mode"
                    className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border border-white/20 bg-[#070709]/80 text-gray-300 transition-colors hover:border-[#E50914] hover:text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            ) : (
              <div className="text-center">
                <div className="flex items-center justify-center gap-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#00F0FF]">
                  <Eye className="h-3 w-3 text-[#F5C518]" />
                  3D Body Tracking Active
                </div>
                <p className="mt-0.5 text-[11px] font-medium text-gray-200">
                  Click any Season or Episode to see my hand guide
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
