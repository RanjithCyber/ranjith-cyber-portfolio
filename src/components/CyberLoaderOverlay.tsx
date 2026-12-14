"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Shield, Terminal } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";

interface CyberLoaderOverlayProps {
  onComplete: () => void;
}

const TOTAL_FRAMES = 30;

export function CyberLoaderOverlay({ onComplete }: CyberLoaderOverlayProps) {
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(0);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    let cancelled = false;
    let loadedFrames = 0;

    const navWithMem = navigator as Navigator & { deviceMemory?: number };
    const isLowSpec =
      window.innerWidth < 768 ||
      (typeof navWithMem?.deviceMemory === "number" &&
        navWithMem.deviceMemory <= 4) ||
      (typeof navigator.hardwareConcurrency === "number" &&
        navigator.hardwareConcurrency <= 4);

    // Preload keyframes in parallel (16 sparse keyframes on mobile/low-RAM, full 30 on desktop)
    const indicesToPreload: number[] = [];
    for (let i = 1; i <= TOTAL_FRAMES; i += 1) {
      if (!isLowSpec || i % 2 === 1 || i === 16 || i === TOTAL_FRAMES) {
        indicesToPreload.push(i);
      }
    }
    const targetFrameCount = indicesToPreload.length;

    for (const i of indicesToPreload) {
      const num = String(i).padStart(3, "0");
      const img = new window.Image();
      img.onload = img.onerror = () => {
        loadedFrames += 1;
      };
      img.src = `/frames/presenter/ezgif-frame-${num}.jpg`;
    }

    const startTime = performance.now();
    const minDurationMs = 1150;
    const maxWaitMs = 2400;
    let rafId = 0;
    let finishingStartedAt: number | null = null;
    let startFinishProgress = 0;
    let currentProgress = 0;
    let holdTimer: number | null = null;

    const tick = (now: number) => {
      if (cancelled) return;
      const elapsed = now - startTime;
      const timeRatio = Math.min(1, elapsed / minDurationMs);
      const frameRatio = Math.min(1, loadedFrames / targetFrameCount);

      if (finishingStartedAt === null) {
        const liveTarget = Math.min(
          97,
          Math.round((timeRatio * 0.65 + frameRatio * 0.35) * 97)
        );
        if (liveTarget > currentProgress) {
          currentProgress = liveTarget;
          setProgress(currentProgress);
        }

        const framesReady = timeRatio >= 1 && frameRatio >= 0.85;
        const timedOut = elapsed >= maxWaitMs;
        if (framesReady || timedOut) {
          finishingStartedAt = now;
          startFinishProgress = currentProgress;
        }
      } else {
        // Smoothly drive remaining progress -> 100%, then hold visibly at 100% before closing
        const finishT = Math.min(1, (now - finishingStartedAt) / 260);
        const eased = 1 - Math.pow(1 - finishT, 2);
        const nextProgress = Math.min(
          100,
          Math.round(startFinishProgress + (100 - startFinishProgress) * eased)
        );
        if (nextProgress > currentProgress) {
          currentProgress = nextProgress;
          setProgress(currentProgress);
        }

        if (finishT >= 1) {
          setProgress(100);
          holdTimer = window.setTimeout(() => {
            if (!cancelled) {
              setVisible(false);
              onCompleteRef.current();
            }
          }, 420);
          return;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      if (holdTimer !== null) {
        window.clearTimeout(holdTimer);
      }
    };
  }, []);

  const statusText =
    progress < 35
      ? "Initializing Zero-Trust Session..."
      : progress < 75
      ? "Streaming 3D Studio & Case Studies..."
      : progress < 100
      ? "Calibrating Interactive Controls..."
      : "100% • Ready";

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="cyber-boot-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.42, ease: "easeOut" }}
          aria-live="polite"
          aria-label="Loading Ranjith Cyber Cinema"
          className="fixed inset-0 z-[60] flex h-[100dvh] touch-none overscroll-none flex-col items-center justify-center bg-[#070709] px-6"
        >
          {/* Magenta-left & Crimson-right ambient glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_25%_45%,rgba(217,22,168,0.22),transparent_48%),radial-gradient(circle_at_75%_50%,rgba(229,9,20,0.22),transparent_48%)]"
          />

          <div className="relative z-10 flex w-full max-w-sm flex-col items-center text-center">
            {/* Pulsing Crimson-Magenta Shield Core */}
            <div className="relative mb-6 flex h-20 w-20 items-center justify-center">
              <div className="absolute inset-0 animate-ping rounded-2xl border border-[#D916A8]/45 opacity-40" />
              <div className="absolute -inset-2 rounded-3xl border border-[#E50914]/35 blur-sm" />
              <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-white/15 bg-[#12131a] shadow-[0_0_32px_rgba(229,9,20,0.45)]">
                <Shield className="h-8 w-8 text-[#E50914]" />
              </div>
            </div>

            <div className="mb-1 text-xl font-black tracking-[0.22em] text-white">
              RANJITH<span className="text-[#E50914]">.</span>
              <span className="text-[#00F0FF]">SEC</span>
            </div>

            <div className="mb-5 flex items-center gap-1.5 font-mono text-[11px] text-gray-400">
              <Terminal className="h-3.5 w-3.5 text-[#00F0FF]" />
              <span>{statusText}</span>
            </div>

            {/* 0% -> 100% Progress Readout */}
            <div className="mb-2 flex w-full items-baseline justify-between font-mono">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D916A8]">
                Loading Cinema Stream
              </span>
              <span className="text-2xl font-black tabular-nums text-white">
                {progress}
                <span className="text-sm text-[#00F0FF]">%</span>
              </span>
            </div>

            {/* Glowing Progress Track */}
            <div className="h-2 w-full overflow-hidden rounded-full border border-white/10 bg-[#12131a]">
              <div
                style={{ width: `${progress}%` }}
                className="h-full rounded-full bg-gradient-to-r from-[#D916A8] via-[#E50914] to-[#00F0FF] shadow-[0_0_16px_rgba(229,9,20,0.7)] transition-[width] duration-75 ease-out"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
