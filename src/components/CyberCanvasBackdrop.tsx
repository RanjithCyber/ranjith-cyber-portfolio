"use client";

import React, { useEffect, useRef, useSyncExternalStore } from "react";
import { getIsCompactDevice } from "@/utils/device";

const STATIC_BACKDROP_QUERY =
  "(max-width: 1023px), (prefers-reduced-motion: reduce)";

function subscribeToStaticBackdrop(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const mediaQuery = window.matchMedia(STATIC_BACKDROP_QUERY);
  mediaQuery.addEventListener("change", callback);
  return () => mediaQuery.removeEventListener("change", callback);
}

function getIsStaticBackdrop() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia(STATIC_BACKDROP_QUERY).matches
  );
}

interface Particle3D {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  hue: "crimson" | "cyan" | "gold";
  size: number;
}

export function CyberCanvasBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const useStaticGlow = useSyncExternalStore(
    subscribeToStaticBackdrop,
    getIsStaticBackdrop,
    () => true
  );

  useEffect(() => {
    if (useStaticGlow) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isCompactDevice = getIsCompactDevice();

    let width = (canvas.width = canvas.offsetWidth || window.innerWidth);
    let height = (canvas.height = canvas.offsetHeight || 680);

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };

    const particleCount = isCompactDevice ? 12 : width < 768 ? 42 : 78;
    const particles: Particle3D[] = Array.from({ length: particleCount }, (_, i) => {
      const hue = i % 7 === 0 ? "gold" : i % 2 === 0 ? "cyan" : "crimson";
      return {
        x: (Math.random() - 0.5) * width * 1.4,
        y: (Math.random() - 0.5) * height * 1.3,
        z: Math.random() * 800 + 120,
        vx: (Math.random() - 0.5) * 0.32,
        vy: (Math.random() - 0.5) * 0.25,
        vz: -(Math.random() * 0.65 + 0.25),
        hue,
        size: Math.random() * 1.8 + 1,
      };
    });

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth || window.innerWidth;
      height = canvas.height = canvas.offsetHeight || 680;
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
      pointer.targetX = nx;
      pointer.targetY = ny;
    };

    let animationFrameId = 0;
    let lastFrameTime = 0;

    const drawGrid = (offsetX: number, offsetY: number) => {
      const horizonY = height * 0.58 + offsetY * 18;
      const centerX = width * 0.5 + offsetX * 36;

      ctx.save();
      ctx.strokeStyle = "rgba(0, 240, 255, 0.085)";
      ctx.lineWidth = 1;

      // Perspective radiating lines
      const rays = 16;
      for (let i = -rays; i <= rays; i += 1) {
        ctx.beginPath();
        ctx.moveTo(centerX + i * 24, horizonY);
        ctx.lineTo(centerX + i * 195, height + 60);
        ctx.stroke();
      }

      // Perspective horizontal depth rings
      for (let row = 0; row < 10; row += 1) {
        const t = Math.pow(row / 9, 1.85);
        const y = horizonY + t * (height - horizonY + 20);
        ctx.strokeStyle =
          row % 3 === 0
            ? "rgba(229, 9, 20, 0.09)"
            : "rgba(0, 240, 255, 0.075)";
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.restore();
    };

    const render = (now = performance.now()) => {
      if (isCompactDevice && now - lastFrameTime < 1000 / 18) {
        animationFrameId = window.requestAnimationFrame(render);
        return;
      }
      lastFrameTime = now;
      pointer.x += (pointer.targetX - pointer.x) * 0.06;
      pointer.y += (pointer.targetY - pointer.y) * 0.06;

      ctx.clearRect(0, 0, width, height);

      // Compact screens use the requested crimson-left, cyan-right studio light.
      const leftGlow = isCompactDevice
        ? "rgba(229, 9, 20, 0.17)"
        : "rgba(217, 22, 168, 0.16)";
      const rightGlow = isCompactDevice
        ? "rgba(0, 240, 255, 0.17)"
        : "rgba(229, 9, 20, 0.17)";
      const magentaGlow = ctx.createRadialGradient(
        width * (0.18 + pointer.x * 0.04),
        height * (0.35 + pointer.y * 0.04),
        20,
        width * 0.2,
        height * 0.38,
        width * 0.55
      );
      magentaGlow.addColorStop(0, leftGlow);
      magentaGlow.addColorStop(1, "rgba(7, 7, 9, 0)");
      ctx.fillStyle = magentaGlow;
      ctx.fillRect(0, 0, width, height);

      const crimsonGlow = ctx.createRadialGradient(
        width * (0.82 - pointer.x * 0.04),
        height * (0.38 - pointer.y * 0.04),
        20,
        width * 0.82,
        height * 0.38,
        width * 0.52
      );
      crimsonGlow.addColorStop(0, rightGlow);
      crimsonGlow.addColorStop(1, "rgba(7, 7, 9, 0)");
      ctx.fillStyle = crimsonGlow;
      ctx.fillRect(0, 0, width, height);

      drawGrid(pointer.x, pointer.y);

      const focal = 460;
      const projected: Array<{ sx: number; sy: number; alpha: number; hue: string }> =
        [];

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.z += p.vz;

        if (p.z < 60) {
          p.z = 900;
          p.x = (Math.random() - 0.5) * width * 1.4;
          p.y = (Math.random() - 0.5) * height * 1.3;
        }

        const scale = focal / p.z;
        const sx = width * 0.5 + (p.x - pointer.x * 90) * scale;
        const sy = height * 0.45 + (p.y - pointer.y * 65) * scale;

        if (sx < -40 || sx > width + 40 || sy < -40 || sy > height + 40) {
          continue;
        }

        const alpha = Math.min(0.85, Math.max(0.12, 1 - p.z / 920));
        const rgb =
          p.hue === "crimson"
            ? "229, 9, 20"
            : p.hue === "gold"
            ? "245, 197, 24"
            : "0, 240, 255";

        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(0.8, p.size * scale * 1.35), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
        ctx.fill();

        projected.push({ sx, sy, alpha, hue: rgb });
      }

      // Connect nearby 3D nodes for cyber-mesh feel
      for (let i = 0; i < projected.length; i += 1) {
        const a = projected[i];
        for (let j = i + 1; j < projected.length; j += 1) {
          const b = projected[j];
          const dx = a.sx - b.sx;
          const dy = a.sy - b.sy;
          const distSq = dx * dx + dy * dy;
          if (distSq < 11500) {
            const lineAlpha = (1 - distSq / 11500) * 0.16;
            ctx.strokeStyle = `rgba(0, 240, 255, ${lineAlpha.toFixed(3)})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.stroke();
          }
        }
      }

      animationFrameId = window.requestAnimationFrame(render);
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    window.addEventListener("pointerdown", handlePointerMove, {
      passive: true,
    });
    render();

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerMove);
    };
  }, [useStaticGlow]);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="cyber-backdrop-canvas pointer-events-none absolute inset-0 h-full w-full opacity-95"
      />
      <div
        aria-hidden="true"
        className="cyber-mobile-static-glow pointer-events-none"
      />
    </>
  );
}
