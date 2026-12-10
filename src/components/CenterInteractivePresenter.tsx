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

function normalizeAngleDiff(target: number, current: number): number {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

export function CenterInteractivePresenter({
  activeExploration,
  onClearExploration,
}: CenterInteractivePresenterProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const leftAnchorRef = useRef<HTMLDivElement | null>(null);
  const rightAnchorRef = useRef<HTMLDivElement | null>(null);

  const isHandActive = activeExploration !== null;

  const [bodyTransform, setBodyTransform] = useState({
    rx: 0,
    ry: 0,
    tx: 0,
    ty: 0,
    bgX: 0,
    bgY: 0,
    lightX: 50,
    lightY: 35,
  });
  const [handState, setHandState] = useState({
    side: "right" as "left" | "right",
    angleDeg: -15,
    beamLength: 52,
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
    currentLightY: 35,
    targetLightY: 35,
    currentAngle: -0.25,
    targetAngle: -0.25,
    currentBeam: 48,
    targetBeam: 48,
    side: "right" as "left" | "right",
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

      // Normalized cursor offset relative to Ranjith's centered figure (-1 to +1)
      const nx = Math.max(-1, Math.min(1, (e.clientX - centerX) / (vw * 0.45)));
      const ny = Math.max(-1, Math.min(1, (e.clientY - centerY) / (vh * 0.45)));

      // 3D body reaction: torso & head subtly lean, shift, and turn toward cursor
      animRef.current.targetRy = nx * 16;
      animRef.current.targetRx = -ny * 12;
      animRef.current.targetTx = nx * 9;
      animRef.current.targetTy = ny * 6;
      animRef.current.targetLightX = 50 + nx * 35;
      animRef.current.targetLightY = 38 + ny * 28;

      // Hand angle & side (used only when activeExploration is set)
      const side: "left" | "right" = e.clientX < centerX ? "left" : "right";
      animRef.current.side = side;

      const anchorEl =
        side === "left" ? leftAnchorRef.current : rightAnchorRef.current;
      const anchorRect = anchorEl?.getBoundingClientRect();
      const ox = anchorRect
        ? anchorRect.left + anchorRect.width * 0.5
        : centerX;
      const oy = anchorRect
        ? anchorRect.top + anchorRect.height * 0.5
        : centerY;

      const dx = e.clientX - ox;
      const dy = e.clientY - oy;
      const dist = Math.hypot(dx, dy);

      animRef.current.targetAngle = Math.atan2(dy, dx);
      animRef.current.targetBeam = Math.min(110, Math.max(38, dist * 0.16));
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
        s.currentRx += (s.targetRx - s.currentRx) * 0.11;
        s.currentRy += (s.targetRy - s.currentRy) * 0.11;
        s.currentTx += (s.targetTx - s.currentTx) * 0.11;
        s.currentTy += (s.targetTy - s.currentTy) * 0.11;
        s.currentLightX += (s.targetLightX - s.currentLightX) * 0.12;
        s.currentLightY += (s.targetLightY - s.currentLightY) * 0.12;
        s.currentAngle += normalizeAngleDiff(s.targetAngle, s.currentAngle) * 0.18;
        s.currentBeam += (s.targetBeam - s.currentBeam) * 0.14;
      }

      setBodyTransform({
        rx: s.currentRx,
        ry: s.currentRy,
        tx: s.currentTx,
        ty: s.currentTy,
        bgX: -s.currentTx * 1.4,
        bgY: -s.currentTy * 1.2,
        lightX: s.currentLightX,
        lightY: s.currentLightY,
      });

      setHandState({
        side: s.side,
        angleDeg: (s.currentAngle * 180) / Math.PI,
        beamLength: s.currentBeam,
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

  return (
    <div
      ref={stageRef}
      className="relative mx-auto flex w-full max-w-[270px] flex-col items-center"
    >
      {/* Half-size mode indicator */}
      <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-[#00F0FF]/40 bg-[#070709]/90 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#00F0FF]">
        <Sparkles className="h-3 w-3 text-[#F5C518]" />
        {isHandActive ? "Presenting Selection" : "3D Body Tracking • Half-Size"}
      </div>

      {/* 3D Depth Stage */}
      <div
        className="relative h-[280px] w-[224px]"
        style={{ perspective: "920px" }}
      >
        {/* Back 3D holographic aura moving inversely for true depth */}
        <div
          aria-hidden="true"
          style={{
            transform: `translate3d(${bodyTransform.bgX.toFixed(1)}px, ${bodyTransform.bgY.toFixed(1)}px, -25px)`,
          }}
          className={`pointer-events-none absolute -inset-3 rounded-3xl blur-xl transition-colors duration-500 ${
            isHandActive
              ? "bg-[radial-gradient(circle,rgba(229,9,20,0.34),rgba(0,240,255,0.2),transparent_70%)]"
              : "bg-[radial-gradient(circle,rgba(0,240,255,0.22),rgba(229,9,20,0.14),transparent_72%)]"
          }`}
        />

        {/* Subject 3D Body Layer — physically tilts, leans & reflects rim light toward cursor */}
        <div
          style={{
            transform: `rotateX(${bodyTransform.rx.toFixed(2)}deg) rotateY(${bodyTransform.ry.toFixed(2)}deg) translate3d(${bodyTransform.tx.toFixed(1)}px, ${bodyTransform.ty.toFixed(1)}px, 0px)`,
            transformStyle: "preserve-3d",
            transition: "box-shadow 300ms ease",
          }}
          className={`relative h-full w-full overflow-visible rounded-2xl border bg-[#0c0d13] p-1 ${
            isHandActive
              ? "border-[#E50914]/70 shadow-[0_20px_55px_-12px_rgba(229,9,20,0.45),0_0_25px_rgba(0,240,255,0.2)]"
              : "border-[#00F0FF]/40 shadow-[0_20px_50px_-14px_rgba(0,240,255,0.28)]"
          }`}
        >
          <div className="relative h-full w-full overflow-hidden rounded-xl bg-[#070709]">
            <Image
              src={HERO_DATA.photoUrl}
              alt="Ranjith A — 3D Interactive Portfolio Presenter"
              width={450}
              height={560}
              priority
              className="h-full w-full scale-[1.04] object-cover object-top"
            />

            {/* Soft edge vignette blending portrait into dark theater */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_46%,rgba(7,7,9,0.78)_100%)]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709] via-transparent to-[#070709]/35"
            />

            {/* Dynamic cursor-aligned studio rim light */}
            <div
              aria-hidden="true"
              style={{
                background: `radial-gradient(circle at ${bodyTransform.lightX.toFixed(0)}% ${bodyTransform.lightY.toFixed(0)}%, rgba(0,240,255,0.22), transparent 55%)`,
              }}
              className="pointer-events-none absolute inset-0 mix-blend-screen"
            />

            {/* Foreground floating HUD badge (extra Z-depth) */}
            <div
              style={{ transform: "translateZ(20px)" }}
              className="absolute left-2.5 top-2.5 flex items-center gap-1.5 rounded-md border border-white/15 bg-[#070709]/85 px-2 py-0.5 backdrop-blur-sm"
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isHandActive
                    ? "animate-ping bg-[#E50914]"
                    : "animate-pulse bg-[#00F0FF]"
                }`}
              />
              <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-white">
                {HERO_DATA.gender} &bull; {isHandActive ? "GUIDE ON" : "3D TRACK"}
              </span>
            </div>
          </div>

          {/* Left Cuff Anchor — Only mounts/shows when user clicked a Season or Content item AND cursor is left */}
          <div
            ref={leftAnchorRef}
            aria-hidden="true"
            className={`pointer-events-none absolute left-1 top-[64%] z-30 h-6 w-6 transition-all duration-300 ${
              isHandActive && handState.side === "left"
                ? "scale-100 opacity-100"
                : "scale-50 opacity-0"
            }`}
          >
            <div
              style={{
                transform: `translate(10px, -14px) rotate(${handState.angleDeg.toFixed(1)}deg)`,
                transformOrigin: "8px 14px",
              }}
              className="relative h-7 w-28"
            >
              <PointingHandSvg flipped />
              <div
                style={{ width: `${handState.beamLength.toFixed(0)}px` }}
                className="absolute left-[62px] top-[13px] h-[2px] origin-left rounded-full bg-gradient-to-r from-[#00F0FF] via-[#E50914]/75 to-transparent"
              />
            </div>
          </div>

          {/* Right Cuff Anchor — Only mounts/shows when user clicked a Season or Content item AND cursor is right */}
          <div
            ref={rightAnchorRef}
            aria-hidden="true"
            className={`pointer-events-none absolute right-1 top-[64%] z-30 h-6 w-6 transition-all duration-300 ${
              isHandActive && handState.side === "right"
                ? "scale-100 opacity-100"
                : "scale-50 opacity-0"
            }`}
          >
            <div
              style={{
                transform: `translate(8px, -14px) rotate(${handState.angleDeg.toFixed(1)}deg)`,
                transformOrigin: "8px 14px",
              }}
              className="relative h-7 w-28"
            >
              <PointingHandSvg />
              <div
                style={{ width: `${handState.beamLength.toFixed(0)}px` }}
                className="absolute left-[62px] top-[13px] h-[2px] origin-left rounded-full bg-gradient-to-r from-[#00F0FF] via-[#E50914]/75 to-transparent"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Live Status Bar */}
      <div className="mt-3 w-full rounded-xl border border-white/15 bg-[#12131a]/95 px-3 py-2 text-center shadow-lg backdrop-blur-sm">
        {isHandActive && activeExploration ? (
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1 text-left">
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#E50914]">
                <Compass className="h-3 w-3 text-[#00F0FF]" />
                {activeExploration.kind === "season"
                  ? "Exploring Season"
                  : "Reading Case Study"}
              </div>
              <p className="mt-0.5 truncate text-xs font-bold text-white">
                {activeExploration.label}
              </p>
              <p className="truncate text-[10px] text-gray-400">
                {activeExploration.detail}
              </p>
            </div>
            {onClearExploration && (
              <button
                type="button"
                onClick={onClearExploration}
                aria-label="Exit active presenter guide"
                className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border border-white/15 bg-[#070709] text-gray-300 hover:border-[#E50914] hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.15em] text-[#00F0FF]">
              <Eye className="h-3 w-3 text-[#F5C518]" />
              3D Body Reaction Active
            </div>
            <p className="mt-0.5 text-[11px] font-medium text-gray-300">
              Click any Season or Episode to activate pointer guide
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function PointingHandSvg({ flipped = false }: { flipped?: boolean }) {
  return (
    <svg
      width="68"
      height="28"
      viewBox="0 0 68 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={flipped ? { transform: "scaleY(-1)" } : undefined}
      className="drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)]"
    >
      {/* Black blazer sleeve cuff + crisp white shirt cuff */}
      <rect
        x="0"
        y="7"
        width="17"
        height="14"
        rx="4"
        fill="#13151d"
        stroke="#00F0FF"
        strokeOpacity="0.7"
        strokeWidth="1.2"
      />
      <rect x="15" y="8.5" width="4.5" height="11" rx="1.2" fill="#f3f4f6" />

      {/* Natural pointing hand */}
      <path
        d="M20 9.5C24 8.2 30 8.5 34.5 9.6L53 9.6C55.2 9.6 56.8 11 56.8 12.7C56.8 14.4 55.2 15.8 53 15.8L38 15.8C39 17.5 38.2 19.6 36.2 20.4C34.5 21 31.6 21.1 28.8 20.8C24.8 20.4 22 19.6 20 18.7V9.5Z"
        fill="#e0a680"
        stroke="#11131a"
        strokeWidth="1.2"
      />

      {/* Holographic fingertip pointer */}
      <circle cx="57" cy="12.7" r="2.8" fill="#00F0FF" fillOpacity="0.95" />
      <circle
        cx="57"
        cy="12.7"
        r="5.5"
        stroke="#E50914"
        strokeOpacity="0.85"
        strokeWidth="1.2"
      />
    </svg>
  );
}
