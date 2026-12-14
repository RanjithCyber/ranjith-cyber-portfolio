"use client";

import React, { useEffect, useRef } from "react";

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

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isFinePointer =
      typeof window !== "undefined" &&
      window.matchMedia("(pointer: fine)").matches;
    const navWithMem = navigator as Navigator & { deviceMemory?: number };
    const isLowSpecMobile =
      window.innerWidth < 768 ||
      (typeof navWithMem?.deviceMemory === "number" &&
        navWithMem.deviceMemory <= 4) ||
      (typeof navigator !== "undefined" &&
        typeof navigator.hardwareConcurrency === "number" &&
        navigator.hardwareConcurrency <= 4);

    let width = (canvas.width = canvas.offsetWidth || window.innerWidth);
    let height = (canvas.height = canvas.offsetHeight || 680);

    // Offscreen static backdrop layer (radial glows + perspective grid) regenerated only on resize
    const staticCanvas = document.createElement("canvas");
    const staticCtx = staticCanvas.getContext("2d");

    const buildStaticBackdrop = () => {
      if (!staticCtx) return;
      staticCanvas.width = width;
      staticCanvas.height = height;
      staticCtx.clearRect(0, 0, width, height);

      const magentaGlow = staticCtx.createRadialGradient(
        width * 0.2,
        height * 0.38,
        20,
        width * 0.2,
        height * 0.38,
        width * 0.55
      );
      magentaGlow.addColorStop(0, "rgba(217, 22, 168, 0.16)");
      magentaGlow.addColorStop(1, "rgba(7, 7, 9, 0)");
      staticCtx.fillStyle = magentaGlow;
      staticCtx.fillRect(0, 0, width, height);

      const crimsonGlow = staticCtx.createRadialGradient(
        width * 0.82,
        height * 0.38,
        20,
        width * 0.82,
        height * 0.38,
        width * 0.52
      );
      crimsonGlow.addColorStop(0, "rgba(229, 9, 20, 0.17)");
      crimsonGlow.addColorStop(1, "rgba(7, 7, 9, 0)");
      staticCtx.fillStyle = crimsonGlow;
      staticCtx.fillRect(0, 0, width, height);

      const horizonY = height * 0.58;
      const centerX = width * 0.5;
      staticCtx.strokeStyle = "rgba(0, 240, 255, 0.085)";
      staticCtx.lineWidth = 1;

      const rays = width < 768 ? 10 : 16;
      for (let i = -rays; i <= rays; i += 1) {
        staticCtx.beginPath();
        staticCtx.moveTo(centerX + i * 24, horizonY);
        staticCtx.lineTo(centerX + i * 195, height + 60);
        staticCtx.stroke();
      }

      for (let row = 0; row < 10; row += 1) {
        const t = Math.pow(row / 9, 1.85);
        const y = horizonY + t * (height - horizonY + 20);
        staticCtx.strokeStyle =
          row % 3 === 0
            ? "rgba(229, 9, 20, 0.09)"
            : "rgba(0, 240, 255, 0.075)";
        staticCtx.beginPath();
        staticCtx.moveTo(0, y);
        staticCtx.lineTo(width, y);
        staticCtx.stroke();
      }
    };

    buildStaticBackdrop();

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };

    const particleCount = isLowSpecMobile ? 16 : width < 768 ? 22 : 60;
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
      const nextW = canvas.offsetWidth || window.innerWidth;
      const nextH = canvas.offsetHeight || 680;
      // Ignore small height shifts caused by mobile URL bar hide/show during scroll
      if (nextW === width && Math.abs(nextH - height) < 140) return;
      width = canvas.width = nextW;
      height = canvas.height = nextH;
      buildStaticBackdrop();
    };

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
      pointer.targetX = nx;
      pointer.targetY = ny;
    };

    window.addEventListener("resize", handleResize);
    if (isFinePointer) {
      window.addEventListener("mousemove", handleMouseMove, { passive: true });
    }

    let animationFrameId = 0;
    let lastDrawTime = 0;
    const minFrameMs = isLowSpecMobile ? 34 : 16; // ~28fps on mobile/low-RAM, 60fps on desktop
    const drawMeshLines = !isLowSpecMobile && width >= 768;

    const render = (now: number) => {
      if (document.hidden) {
        animationFrameId = window.requestAnimationFrame(render);
        return;
      }
      if (lastDrawTime !== 0 && now - lastDrawTime < minFrameMs) {
        animationFrameId = window.requestAnimationFrame(render);
        return;
      }
      lastDrawTime = now;

      pointer.x += (pointer.targetX - pointer.x) * 0.06;
      pointer.y += (pointer.targetY - pointer.y) * 0.06;

      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(staticCanvas, 0, 0);

      const focal = 460;
      const projected: Array<{ sx: number; sy: number; alpha: number; hue: string }> =
        [];

      for (const p of particles) {
        if (!prefersReducedMotion) {
          p.x += p.vx;
          p.y += p.vy;
          p.z += p.vz;

          if (p.z < 60) {
            p.z = 900;
            p.x = (Math.random() - 0.5) * width * 1.4;
            p.y = (Math.random() - 0.5) * height * 1.3;
          }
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

        if (drawMeshLines) {
          projected.push({ sx, sy, alpha, hue: rgb });
        }
      }

      if (drawMeshLines) {
        // Connect nearby 3D nodes for cyber-mesh feel on desktop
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
      }

      if (!prefersReducedMotion) {
        animationFrameId = window.requestAnimationFrame(render);
      }
    };

    animationFrameId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      if (isFinePointer) {
        window.removeEventListener("mousemove", handleMouseMove);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-95"
    />
  );
}
