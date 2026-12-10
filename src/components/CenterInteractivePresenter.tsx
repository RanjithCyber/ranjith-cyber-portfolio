"use client";

import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";

export interface ExplorationTarget {
  label: string;
  detail: string;
  kind: "season" | "episode";
}

interface CenterInteractivePresenterProps {
  actionNonce: number;
  variant?: "backdrop" | "card";
}

type ActionPhase = 0 | 1 | 2 | 3;

export function CenterInteractivePresenter({
  actionNonce,
  variant = "backdrop",
}: CenterInteractivePresenterProps) {
  const [phase, setPhase] = useState<ActionPhase>(0);
  const [motionState, setMotionState] = useState({
    rx: 0,
    ry: 0,
    tx: 0,
    ty: 0,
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
    currentLightX: 50,
    targetLightX: 50,
    currentLightY: 34,
    targetLightY: 34,
  });

  // Trigger full 3-frame pocket-draw sequence on every click (actionNonce > 0)
  useEffect(() => {
    if (actionNonce <= 0) return;

    const t0 = window.setTimeout(() => setPhase(1), 0);
    const t1 = window.setTimeout(() => setPhase(2), 240);
    const t2 = window.setTimeout(() => setPhase(3), 520);
    const t3 = window.setTimeout(() => setPhase(0), 1450);

    return () => {
      window.clearTimeout(t0);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [actionNonce]);

  // Continuous 3D cursor body reaction
  useEffect(() => {
    if (variant !== "backdrop") return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const handleMouseMove = (e: MouseEvent) => {
      const vw = Math.max(window.innerWidth, 1);
      const vh = Math.max(window.innerHeight, 1);

      const nx = Math.max(-1, Math.min(1, (e.clientX / vw - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, (e.clientY / vh - 0.5) * 2));

      animRef.current.targetRy = nx * 11;
      animRef.current.targetRx = -ny * 7;
      animRef.current.targetTx = nx * 16;
      animRef.current.targetTy = ny * 8;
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
      } else {
        s.currentRx += (s.targetRx - s.currentRx) * 0.1;
        s.currentRy += (s.targetRy - s.currentRy) * 0.1;
        s.currentTx += (s.targetTx - s.currentTx) * 0.1;
        s.currentTy += (s.targetTy - s.currentTy) * 0.1;
        s.currentLightX += (s.targetLightX - s.currentLightX) * 0.11;
        s.currentLightY += (s.targetLightY - s.currentLightY) * 0.11;
      }

      setMotionState({
        rx: s.currentRx,
        ry: s.currentRy,
        tx: s.currentTx,
        ty: s.currentTy,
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
  }, [variant]);

  const isActionPlaying = phase !== 0;

  if (variant === "card") {
    return (
      <div className="relative h-44 w-36 flex-shrink-0 overflow-hidden rounded-xl border border-[#F5C518]/45 bg-[#070709] shadow-[0_0_28px_rgba(245,197,24,0.22)]">
        <Image
          src="/images/ranjith-studio-center.jpg"
          alt="Ranjith A"
          fill
          sizes="160px"
          className="object-cover object-top"
        />
        <Image
          src="/images/ranjith-pocket-1.jpg"
          alt=""
          fill
          sizes="160px"
          style={{ opacity: phase === 1 ? 1 : 0 }}
          className="object-cover object-top transition-opacity duration-150"
        />
        <Image
          src="/images/ranjith-pocket-2.jpg"
          alt=""
          fill
          sizes="160px"
          style={{ opacity: phase === 2 ? 1 : 0 }}
          className="object-cover object-top transition-opacity duration-150"
        />
        <Image
          src="/images/ranjith-pocket-3.jpg"
          alt=""
          fill
          sizes="160px"
          style={{ opacity: phase === 3 ? 1 : 0 }}
          className="object-cover object-top transition-opacity duration-150"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709]/70 via-transparent to-transparent"
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center overflow-hidden select-none"
      style={{ perspective: "1100px" }}
    >
      {/* Atmospheric halo — flashes gold/crimson during pocket-draw action */}
      <div
        style={{
          transform: `translate3d(${(-motionState.tx * 0.9).toFixed(1)}px, ${(-motionState.ty * 0.8).toFixed(1)}px, -40px)`,
        }}
        className={`absolute h-[580px] w-[580px] rounded-full blur-3xl transition-all duration-300 ${
          isActionPlaying
            ? "scale-110 bg-[radial-gradient(circle,rgba(245,197,24,0.34),rgba(229,9,20,0.26),transparent_70%)]"
            : "scale-100 bg-[radial-gradient(circle,rgba(0,240,255,0.16),rgba(229,9,20,0.14),transparent_72%)]"
        }`}
      />

      {/* Centered Full-Height Dark-Studio Figure */}
      <div
        style={{
          transform: `rotateX(${motionState.rx.toFixed(2)}deg) rotateY(${motionState.ry.toFixed(2)}deg) translate3d(${motionState.tx.toFixed(1)}px, ${motionState.ty.toFixed(1)}px, 0px) scale(${isActionPlaying ? 1.035 : 1})`,
          transformStyle: "preserve-3d",
          transition: "transform 160ms ease-out",
        }}
        className="relative h-[86vh] max-h-[760px] w-full max-w-[560px] sm:max-w-[640px]"
      >
        <Image
          src="/images/ranjith-studio-center.jpg"
          alt="Ranjith A — Centered Studio Backdrop"
          fill
          priority
          sizes="(max-width: 768px) 100vw, 640px"
          className="object-cover object-top opacity-90"
        />

        {/* Sequential Pocket-Draw Action Keyframes */}
        <Image
          src="/images/ranjith-pocket-1.jpg"
          alt=""
          fill
          priority
          sizes="(max-width: 768px) 100vw, 640px"
          style={{ opacity: phase === 1 ? 0.95 : 0 }}
          className="object-cover object-top transition-opacity duration-150"
        />

        <Image
          src="/images/ranjith-pocket-2.jpg"
          alt=""
          fill
          priority
          sizes="(max-width: 768px) 100vw, 640px"
          style={{ opacity: phase === 2 ? 0.96 : 0 }}
          className="object-cover object-top transition-opacity duration-150"
        />

        <Image
          src="/images/ranjith-pocket-3.jpg"
          alt=""
          fill
          priority
          sizes="(max-width: 768px) 100vw, 640px"
          style={{ opacity: phase === 3 ? 0.98 : 0 }}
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
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,transparent_40%,#070709_90%)]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#070709] via-transparent to-[#070709]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-transparent to-[#070709]/45" />
      </div>
    </div>
  );
}
