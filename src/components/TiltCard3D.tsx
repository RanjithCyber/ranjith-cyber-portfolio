"use client";

import React, { useRef, useState } from "react";

interface TiltCard3DProps {
  children: React.ReactNode;
  accent?: "crimson" | "cyan" | "gold";
  className?: string;
  onClick?: () => void;
  ariaLabel?: string;
}

export function TiltCard3D({
  children,
  accent = "cyan",
  className = "",
  onClick,
  ariaLabel,
}: TiltCard3DProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const updateTilt = (clientX: number, clientY: number) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (clientX - rect.left) / Math.max(rect.width, 1);
    const py = (clientY - rect.top) / Math.max(rect.height, 1);

    const ry = (px - 0.5) * 14; // rotateY
    const rx = (0.5 - py) * 14; // rotateX

    setTilt({
      rx,
      ry,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") {
      const rect = e.currentTarget.getBoundingClientRect();
      const px = (e.clientX - rect.left) / Math.max(rect.width, 1);
      const py = (e.clientY - rect.top) / Math.max(rect.height, 1);
      const rotateY = (px - 0.5) * 14;
      const rotateX = (0.5 - py) * 14;
      e.currentTarget.style.transform = `perspective(950px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.025, 1.025, 1.025)`;
      return;
    }
    updateTilt(e.clientX, e.clientY);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") updateTilt(e.clientX, e.clientY);
  };

  const resetTilt = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  const sheenColor =
    accent === "crimson"
      ? "rgba(229, 9, 20, 0.24)"
      : accent === "gold"
      ? "rgba(245, 197, 24, 0.2)"
      : "rgba(217, 22, 168, 0.22)";

  const borderHover =
    accent === "crimson"
      ? "hover:border-[#E50914]/75 hover:shadow-[0_18px_45px_-14px_rgba(229,9,20,0.5)]"
      : accent === "gold"
      ? "hover:border-[#F5C518]/70 hover:shadow-[0_18px_45px_-14px_rgba(245,197,24,0.35)]"
      : "hover:border-[#D916A8]/70 hover:shadow-[0_18px_45px_-14px_rgba(217,22,168,0.42)]";

  return (
    <div
      ref={cardRef}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={ariaLabel}
      onClick={onClick}
      onKeyDown={(e) => {
        if (onClick && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onClick();
        }
      }}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={resetTilt}
      onPointerCancel={resetTilt}
      onPointerLeave={resetTilt}
      style={{
        transform: tilt.active
          ? `perspective(950px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) scale3d(1.025, 1.025, 1.025)`
          : "perspective(950px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)",
        transition: tilt.active
          ? "transform 110ms ease-out"
          : "transform 320ms cubic-bezier(0.22, 1, 0.36, 1)",
        transformStyle: "preserve-3d",
      }}
      className={`group relative transform-gpu overflow-hidden rounded-xl border border-white/15 bg-[#0d0a14]/65 backdrop-blur-none lg:backdrop-blur-md ${borderHover} ${
        onClick ? "cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#00F0FF]/80" : ""
      } ${className}`}
    >
      {/* Dynamic cursor light sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: tilt.active ? 1 : 0,
          background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, ${sheenColor}, transparent 62%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
