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
import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";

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

function getPoseAsset(sceneState: PresenterSceneState): {
  src: string;
  key: string;
  scale: number;
  yOffset: number;
  badge: string;
} {
  switch (sceneState.mode) {
    case "seated":
      return {
        src: "/images/pose-seated-idle.png",
        key: "pose-seated-idle",
        scale: 0.96,
        yOffset: 14,
        badge: "IDLE • SEATED",
      };
    case "standing":
      return {
        src: "/images/pose-standing-walk.png",
        key: "pose-standing-walk",
        scale: 1.04,
        yOffset: -6,
        badge: "ACTIVE • STANDING",
      };
    case "season":
      return {
        src: `/images/pose-season-${sceneState.seasonNumber}.png`,
        key: `pose-season-${sceneState.seasonNumber}`,
        scale: 1.03,
        yOffset: -4,
        badge: `SEASON 0${sceneState.seasonNumber}`,
      };
    case "pointing":
      return {
        src: "/images/pose-hand-point.png",
        key: "pose-hand-point",
        scale: 1.06,
        yOffset: -10,
        badge: `SHOWING: ${sceneState.title}`,
      };
  }
}

export function CenterInteractivePresenter({
  sceneState,
  variant = "backdrop",
}: CenterInteractivePresenterProps) {
  const prefersReducedMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const pose = getPoseAsset(sceneState);
  const isPointing = sceneState.mode === "pointing";

  // Smooth spring-driven normalized cursor values (-1..1) and viewport pixel coords
  const rawNx = useMotionValue(0);
  const rawNy = useMotionValue(0);
  const rawBeamAngle = useMotionValue(-14);

  const springConfig = { stiffness: 130, damping: 20, mass: 0.6 };
  const nx = useSpring(rawNx, springConfig);
  const ny = useSpring(rawNy, springConfig);
  const beamAngle = useSpring(rawBeamAngle, { stiffness: 170, damping: 22 });

  const rotateY = useTransform(nx, [-1, 1], [-12, 12]);
  const rotateX = useTransform(ny, [-1, 1], [8, -8]);
  const translateX = useTransform(nx, [-1, 1], [-16, 16]);
  const translateY = useTransform(ny, [-1, 1], [-8, 8]);
  const auraX = useTransform(nx, [-1, 1], [18, -18]);
  const auraY = useTransform(ny, [-1, 1], [12, -12]);

  const [reticlePos, setReticlePos] = useState<{
    x: number;
    y: number;
    active: boolean;
  }>({ x: 0, y: 0, active: false });

  useEffect(() => {
    if (variant !== "backdrop" || prefersReducedMotion) return;

    const handleMouseMove = (e: MouseEvent) => {
      const vw = Math.max(window.innerWidth, 1);
      const vh = Math.max(window.innerHeight, 1);

      const normX = Math.max(-1, Math.min(1, (e.clientX / vw - 0.5) * 2));
      const normY = Math.max(-1, Math.min(1, (e.clientY / vh - 0.5) * 2));

      rawNx.set(normX);
      rawNy.set(normY);

      const stageRect = stageRef.current?.getBoundingClientRect();
      const handOriginX = stageRect
        ? stageRect.left + stageRect.width * 0.64
        : vw * 0.54;
      const handOriginY = stageRect
        ? stageRect.top + stageRect.height * 0.62
        : vh * 0.58;

      const angleDeg =
        (Math.atan2(e.clientY - handOriginY, e.clientX - handOriginX) * 180) /
        Math.PI;
      rawBeamAngle.set(angleDeg);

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
  }, [variant, prefersReducedMotion, rawNx, rawNy, rawBeamAngle]);

  if (variant === "card") {
    return (
      <div className="relative flex flex-col items-end gap-2">
        <div className="relative h-44 w-36 flex-shrink-0 overflow-hidden rounded-xl border border-[#00F0FF]/55 bg-[#070709] shadow-[0_0_30px_rgba(0,240,255,0.28)]">
          <Image
            src="/images/pose-hand-point.png"
            alt={pose.badge}
            fill
            sizes="160px"
            className="object-cover object-top"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709]/80 via-transparent to-transparent"
          />
          {/* Holographic pointer beam extending left toward modal title */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-[62%] h-[2px] w-16 bg-gradient-to-l from-[#00F0FF] via-[#E50914] to-transparent shadow-[0_0_12px_#00F0FF]"
          />
        </div>
        <div className="inline-flex max-w-[190px] items-center gap-1.5 rounded-full border border-[#00F0FF]/45 bg-[#070709]/90 px-2.5 py-1 font-mono text-[10px] font-bold text-[#00F0FF] shadow-lg">
          <Crosshair className="h-3 w-3 flex-shrink-0 text-[#E50914]" />
          <span className="truncate">{pose.badge}</span>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={stageRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center overflow-hidden select-none"
      style={{ perspective: "1150px" }}
    >
      {/* Dynamic Atmospheric Rim Halo */}
      <motion.div
        style={
          prefersReducedMotion
            ? undefined
            : { x: auraX, y: auraY, willChange: "transform" }
        }
        className={`absolute h-[600px] w-[600px] rounded-full blur-3xl transition-colors duration-500 ${
          isPointing
            ? "bg-[radial-gradient(circle,rgba(0,240,255,0.28),rgba(229,9,20,0.24),transparent_70%)]"
            : sceneState.mode === "season"
            ? "bg-[radial-gradient(circle,rgba(229,9,20,0.2),rgba(0,240,255,0.18),transparent_72%)]"
            : "bg-[radial-gradient(circle,rgba(0,240,255,0.16),rgba(229,9,20,0.14),transparent_74%)]"
        }`}
      />

      {/* 3D Spring-Driven Centered Character Stage */}
      <motion.div
        style={
          prefersReducedMotion
            ? undefined
            : {
                rotateX,
                rotateY,
                x: translateX,
                y: translateY,
                transformStyle: "preserve-3d",
                willChange: "transform",
              }
        }
        animate={{
          scale: prefersReducedMotion ? 1 : pose.scale,
          y: prefersReducedMotion ? 0 : pose.yOffset,
        }}
        transition={{ type: "spring", stiffness: 120, damping: 20 }}
        className="relative h-[86vh] max-h-[760px] w-full max-w-[560px] sm:max-w-[640px]"
      >
        <AnimatePresence mode="sync">
          <motion.div
            key={pose.key}
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, scale: 0.985 }
            }
            animate={{ opacity: 0.94, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 1.015 }
            }
            transition={{ duration: 0.36, ease: "easeOut" }}
            className="absolute inset-0 will-change-transform"
          >
            <Image
              src={pose.src}
              alt="Ranjith A — Interactive Studio Presenter"
              fill
              priority
              sizes="(max-width: 768px) 100vw, 640px"
              className="object-cover object-top"
            />
          </motion.div>
        </AnimatePresence>

        {/* Seamless 4-side edge melt into #070709 pitch-black theater */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,transparent_40%,#070709_90%)]" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070709] via-transparent to-[#070709]" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709] via-transparent to-[#070709]/45" />

        {/* Synchronized Interactive Pointing Hand / Holographic Pointer Beam */}
        {!prefersReducedMotion && (
          <motion.div
            style={{
              rotate: beamAngle,
              transformOrigin: "left center",
              willChange: "transform",
            }}
            animate={{
              opacity: isPointing ? 0.95 : reticlePos.active ? 0.45 : 0,
              scaleX: isPointing ? 1.25 : 0.75,
            }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none absolute left-[62%] top-[62%] flex items-center"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-[#00F0FF] shadow-[0_0_14px_#00F0FF]" />
            <span className="h-[2px] w-36 bg-gradient-to-r from-[#00F0FF] via-[#E50914] to-transparent" />
          </motion.div>
        )}

        {/* Dynamic HUD Tag when Show & Point Action is Active */}
        <AnimatePresence>
          {isPointing && (
            <motion.div
              key="showing-hud-tag"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              className="pointer-events-none absolute bottom-20 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#00F0FF]/55 bg-[#070709]/85 px-4 py-1.5 font-mono text-[11px] font-bold text-[#00F0FF] shadow-[0_0_24px_rgba(0,240,255,0.3)] backdrop-blur-md"
            >
              <span className="mr-2 inline-block h-2 w-2 animate-ping rounded-full bg-[#E50914]" />
              {pose.badge}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Synchronized Holographic Cursor Laser-Reticle Layer */}
      {!prefersReducedMotion && reticlePos.active && (
        <div
          style={{
            transform: `translate3d(${reticlePos.x - 14}px, ${reticlePos.y - 14}px, 0)`,
            willChange: "transform",
          }}
          className={`pointer-events-none fixed left-0 top-0 h-7 w-7 rounded-full border transition-colors duration-200 ${
            isPointing
              ? "border-[#E50914]/80 bg-[#00F0FF]/10 shadow-[0_0_18px_rgba(0,240,255,0.55)]"
              : "border-[#00F0FF]/45 shadow-[0_0_10px_rgba(0,240,255,0.25)]"
          }`}
        >
          <span className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#00F0FF]" />
        </div>
      )}
    </div>
  );
}
