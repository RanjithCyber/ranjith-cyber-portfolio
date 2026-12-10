"use client";

import { Crosshair, Sparkles } from "lucide-react";
import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";
import { HERO_DATA } from "@/data/portfolio";

function normalizeAngleDiff(target: number, current: number): number {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

export function CenterInteractivePresenter() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const handOriginRef = useRef<HTMLDivElement | null>(null);

  const [pointingLabel, setPointingLabel] = useState<string>(
    "Move cursor — I'll point to what you're viewing"
  );
  const [handAngleDeg, setHandAngleDeg] = useState<number>(-28);
  const [beamLength, setBeamLength] = useState<number>(48);
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({
    rx: 0,
    ry: 0,
  });
  const [isPointerActive, setIsPointerActive] = useState(false);

  const animRef = useRef({
    currentAngle: -0.48,
    targetAngle: -0.48,
    currentRx: 0,
    targetRx: 0,
    currentRy: 0,
    targetRy: 0,
    currentBeam: 44,
    targetBeam: 44,
  });

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const handleMouseMove = (e: MouseEvent) => {
      setIsPointerActive(true);
      const originEl = handOriginRef.current || stageRef.current;
      if (!originEl) return;

      const rect = originEl.getBoundingClientRect();
      const ox = rect.left + rect.width * 0.5;
      const oy = rect.top + rect.height * 0.5;

      const dx = e.clientX - ox;
      const dy = e.clientY - oy;
      const dist = Math.hypot(dx, dy);

      // Angle in radians from hand pivot toward the cursor
      const angle = Math.atan2(dy, dx);
      animRef.current.targetAngle = angle;

      // Subtle portrait tilt following cursor across viewport
      const vw = Math.max(window.innerWidth, 1);
      const vh = Math.max(window.innerHeight, 1);
      const nx = (e.clientX / vw - 0.5) * 2;
      const ny = (e.clientY / vh - 0.5) * 2;
      animRef.current.targetRy = nx * 9;
      animRef.current.targetRx = -ny * 7;

      // Holographic pointer reach scales gently with cursor distance
      animRef.current.targetBeam = Math.min(115, Math.max(36, dist * 0.16));
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      const hinted = target.closest<HTMLElement>("[data-presenter-hint]");
      if (hinted) {
        const hint = hinted.getAttribute("data-presenter-hint");
        if (hint) {
          setPointingLabel(hint);
          return;
        }
      }

      const interactive = target.closest<HTMLElement>("a, button, [role='button']");
      if (interactive) {
        const aria = interactive.getAttribute("aria-label");
        const text = (aria || interactive.textContent || "")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 52);
        if (text) {
          setPointingLabel(text);
          return;
        }
      }
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mouseover", handleMouseOver, { passive: true });

    let rafId = 0;
    const tick = () => {
      const s = animRef.current;
      if (prefersReducedMotion) {
        s.currentAngle = s.targetAngle;
        s.currentRx = 0;
        s.currentRy = 0;
        s.currentBeam = 44;
      } else {
        s.currentAngle += normalizeAngleDiff(s.targetAngle, s.currentAngle) * 0.16;
        s.currentRx += (s.targetRx - s.currentRx) * 0.12;
        s.currentRy += (s.targetRy - s.currentRy) * 0.12;
        s.currentBeam += (s.targetBeam - s.currentBeam) * 0.14;
      }

      setHandAngleDeg((s.currentAngle * 180) / Math.PI);
      setTilt({ rx: s.currentRx, ry: s.currentRy });
      setBeamLength(s.currentBeam);

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseover", handleMouseOver);
    };
  }, []);

  return (
    <div
      ref={stageRef}
      className="relative mx-auto flex w-full max-w-[260px] flex-col items-center"
    >
      {/* Half-size mode indicator */}
      <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-[#00F0FF]/40 bg-[#070709]/85 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#00F0FF]">
        <Sparkles className="h-3 w-3 text-[#F5C518]" />
        Interactive Guide &bull; Half-Size
      </div>

      {/* Centered 3D Half-Size Portrait Container */}
      <div
        style={{
          transform: `perspective(850px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
          transition: "transform 90ms ease-out",
        }}
        className="relative h-[265px] w-[215px] overflow-visible rounded-2xl border border-[#00F0FF]/45 bg-[#12131a] p-1.5 shadow-[0_0_42px_rgba(0,240,255,0.22),0_0_24px_rgba(229,9,20,0.18)]"
      >
        <div className="relative h-full w-full overflow-hidden rounded-xl bg-[#070709]">
          <Image
            src={HERO_DATA.photoUrl}
            alt="Ranjith A — Interactive Cybersecurity Guide"
            width={430}
            height={530}
            priority
            className="h-full w-full object-cover object-top"
          />

          {/* Subtle cinematic vignette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709]/80 via-transparent to-transparent"
          />

          {/* Top-left live HUD status */}
          <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5 rounded-md border border-white/15 bg-[#070709]/80 px-2 py-0.5 backdrop-blur-sm">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#00F0FF]" />
            <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-white">
              {HERO_DATA.gender} &bull; LIVE GUIDE
            </span>
          </div>
        </div>

        {/* Cursor-Following Articulated Blazer Cuff & Pointing Hand */}
        <div
          ref={handOriginRef}
          aria-hidden="true"
          className="pointer-events-none absolute bottom-6 right-3 z-30 h-8 w-8"
        >
          {/* Wrist pivot anchor */}
          <div className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#00F0FF]/70 bg-[#12131a] shadow-[0_0_12px_rgba(0,240,255,0.7)]" />

          {/* Rotating forearm / pointing hand */}
          <div
            style={{
              transform: `translate(-10px, -16px) rotate(${handAngleDeg.toFixed(1)}deg)`,
              transformOrigin: "10px 16px",
            }}
            className="relative h-8 w-36"
          >
            {/* Stylized Blazer Sleeve Cuff + Pointing Hand SVG (points right at 0deg) */}
            <svg
              width="76"
              height="32"
              viewBox="0 0 76 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="drop-shadow-[0_4px_10px_rgba(0,0,0,0.85)]"
            >
              {/* Blazer sleeve & white shirt cuff */}
              <rect
                x="0"
                y="9"
                width="20"
                height="14"
                rx="4"
                fill="#14161f"
                stroke="#00F0FF"
                strokeOpacity="0.65"
                strokeWidth="1.2"
              />
              <rect x="18" y="10" width="5" height="12" rx="1.5" fill="#f3f4f6" />

              {/* Pointing hand silhouette */}
              <path
                d="M23 11.5C27 10.2 33 10.5 38 11.5L58 11.5C60.2 11.5 62 12.9 62 14.8C62 16.7 60.2 18 58 18L42 18C43.2 19.6 42.5 22 40.3 22.8C38.6 23.4 35.5 23.5 32.5 23.2C28 22.8 25 22 23 21V11.5Z"
                fill="#e2a882"
                stroke="#11131a"
                strokeWidth="1.2"
              />
              {/* Fingertip HUD cyber beacon */}
              <circle cx="62" cy="14.8" r="3" fill="#00F0FF" fillOpacity="0.9" />
              <circle
                cx="62"
                cy="14.8"
                r="6"
                stroke="#E50914"
                strokeOpacity="0.85"
                strokeWidth="1.2"
              />
            </svg>

            {/* Holographic targeting beam extending slightly toward cursor */}
            {isPointerActive && (
              <div
                style={{ width: `${beamLength.toFixed(0)}px` }}
                className="absolute left-[64px] top-[14px] h-[2px] origin-left rounded-full bg-gradient-to-r from-[#00F0FF] via-[#E50914]/70 to-transparent opacity-80"
              />
            )}
          </div>
        </div>
      </div>

      {/* Live Context Caption ("Showing what the viewer wants to see") */}
      <div className="mt-3 w-full rounded-xl border border-white/15 bg-[#12131a]/95 px-3 py-2 text-center shadow-lg backdrop-blur-sm">
        <div className="flex items-center justify-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#F5C518]">
          <Crosshair className="h-3 w-3 text-[#E50914]" />
          Pointing To
        </div>
        <p className="mt-0.5 truncate text-xs font-semibold text-white">
          {pointingLabel}
        </p>
      </div>
    </div>
  );
}
