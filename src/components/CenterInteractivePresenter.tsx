"use client";

import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";

export interface ExplorationTarget {
  label: string;
  detail: string;
  kind: "season" | "episode";
}

interface CenterInteractivePresenterProps {
  activeExploration: ExplorationTarget | null;
}

export function CenterInteractivePresenter({
  activeExploration,
}: CenterInteractivePresenterProps) {
  const isPresenting = activeExploration !== null;

  const [motionState, setMotionState] = useState({
    rx: 0,
    ry: 0,
    tx: 0,
    ty: 0,
    scrub: 0,
    lightX: 50,
    lightY: 34,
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
    currentLightY: 34,
    targetLightY: 34,
  });

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const handleMouseMove = (e: MouseEvent) => {
      const vw = Math.max(window.innerWidth, 1);
      const vh = Math.max(window.innerHeight, 1);

      const nx = Math.max(-1, Math.min(1, (e.clientX / vw - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, (e.clientY / vh - 0.5) * 2));

      // Smooth 3D body reaction to cursor across the viewport
      animRef.current.targetRy = nx * 11;
      animRef.current.targetRx = -ny * 7;
      animRef.current.targetTx = nx * 16;
      animRef.current.targetTy = ny * 8;
      animRef.current.targetScrub = nx;
      animRef.current.targetLightX = 50 + nx * 32;
      animRef.current.targetLightY = 34 + ny * 24;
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
        s.currentRx += (s.targetRx - s.currentRx) * 0.1;
        s.currentRy += (s.targetRy - s.currentRy) * 0.1;
        s.currentTx += (s.targetTx - s.currentTx) * 0.1;
        s.currentTy += (s.targetTy - s.currentTy) * 0.1;
        s.currentScrub += (s.targetScrub - s.currentScrub) * 0.13;
        s.currentLightX += (s.targetLightX - s.currentLightX) * 0.11;
        s.currentLightY += (s.targetLightY - s.currentLightY) * 0.11;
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

  // Real photographic hand poses activate ONLY when a viewer clicks a Season or Content item
  const leftOpacity = isPresenting
    ? Math.max(0, Math.min(1, -motionState.scrub * 1.3))
    : 0;
  const rightOpacity = isPresenting
    ? Math.max(0, Math.min(1, motionState.scrub * 1.3))
    : 0;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden select-none"
      style={{ perspective: "1100px" }}
    >
      {/* Subtle atmospheric aura behind centered figure */}
      <div
        style={{
          transform: `translate3d(${(-motionState.tx * 0.9).toFixed(1)}px, ${(-motionState.ty * 0.8).toFixed(1)}px, -40px)`,
        }}
        className={`absolute h-[540px] w-[540px] rounded-full blur-3xl transition-colors duration-700 ${
          isPresenting
            ? "bg-[radial-gradient(circle,rgba(229,9,20,0.28),rgba(0,240,255,0.16),transparent_70%)]"
            : "bg-[radial-gradient(circle,rgba(0,240,255,0.16),rgba(229,9,20,0.14),transparent_72%)]"
        }`}
      />

      {/* Full-Height Centered Studio Subject (zero borders, zero overlay boxes) */}
      <div
        style={{
          transform: `rotateX(${motionState.rx.toFixed(2)}deg) rotateY(${motionState.ry.toFixed(2)}deg) translate3d(${motionState.tx.toFixed(1)}px, ${motionState.ty.toFixed(1)}px, 0px)`,
          transformStyle: "preserve-3d",
        }}
        className="relative h-full w-full max-w-[540px] sm:max-w-[600px]"
      >
        <Image
          src="/images/ranjith-studio-center.jpg"
          alt="Ranjith A — Centered Studio Backdrop"
          fill
          priority
          sizes="(max-width: 768px) 100vw, 600px"
          className="object-cover object-top opacity-90"
        />

        <Image
          src="/images/ranjith-pose-left.jpg"
          alt=""
          fill
          priority
          sizes="(max-width: 768px) 100vw, 600px"
          style={{ opacity: leftOpacity * 0.92 }}
          className="object-cover object-top transition-opacity duration-150"
        />

        <Image
          src="/images/ranjith-pose-right.jpg"
          alt=""
          fill
          priority
          sizes="(max-width: 768px) 100vw, 600px"
          style={{ opacity: rightOpacity * 0.92 }}
          className="object-cover object-top transition-opacity duration-150"
        />

        {/* Cursor-aligned studio rim light */}
        <div
          style={{
            background: `radial-gradient(circle at ${motionState.lightX.toFixed(0)}% ${motionState.lightY.toFixed(0)}%, rgba(0,240,255,0.18), transparent 52%)`,
          }}
          className="absolute inset-0 mix-blend-screen"
        />

        {/* Seamless 4-side edge melt into #070709 pitch-black theater */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,transparent_38%,#070709_88%)]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#070709] via-transparent to-[#070709]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-transparent to-[#070709]/45" />
      </div>
    </div>
  );
}
