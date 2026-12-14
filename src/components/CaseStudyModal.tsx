"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  ExternalLink,
  GitBranch,
  Shield,
  Star,
  X,
} from "lucide-react";
import React, { useEffect } from "react";
import { PortfolioItem } from "@/data/portfolio";

interface CaseStudyModalProps {
  item: PortfolioItem | null;
  onClose: () => void;
}

export function CaseStudyModal({ item, onClose }: CaseStudyModalProps) {
  useEffect(() => {
    if (!item) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [item, onClose]);

  const isOffensive = item?.domain === "offensive";
  const accentColor = isOffensive ? "#E50914" : "#00F0FF";

  const isMobileViewport =
    typeof window !== "undefined" && window.innerWidth < 768;

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          key="case-study-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          style={{ perspective: "1200px" }}
          className="fixed inset-0 z-50 flex h-[100dvh] items-end justify-center overflow-y-auto overscroll-contain bg-black/30 px-2 pb-2 pt-4 sm:items-center sm:bg-black/50 sm:p-6 md:backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-case-title"
        >
          <motion.div
            key={item.id}
            initial={
              isMobileViewport
                ? { opacity: 0, scale: 0.14, x: -16, y: -175, rotateX: 14, rotateY: -12 }
                : { opacity: 0, scale: 0.14, x: -56, y: 74, rotateX: 14, rotateY: -16 }
            }
            animate={{
              opacity: 1,
              scale: 1,
              x: 0,
              y: 0,
              rotateX: 0,
              rotateY: 0,
              transition: {
                delay: isMobileViewport ? 0.52 : 0.22,
                type: "spring",
                stiffness: 210,
                damping: 23,
                mass: 0.85,
              },
            }}
            exit={
              isMobileViewport
                ? {
                    opacity: 0,
                    scale: 0.14,
                    x: -16,
                    y: -165,
                    transition: { duration: 0.22, ease: "easeIn" },
                  }
                : {
                    opacity: 0,
                    scale: 0.16,
                    x: -56,
                    y: 74,
                    rotateX: 10,
                    rotateY: -12,
                    transition: { duration: 0.22, ease: "easeIn" },
                  }
            }
            onClick={(e) => e.stopPropagation()}
            className="relative mt-auto w-full max-w-4xl overflow-hidden rounded-2xl border border-[#E50914]/45 bg-[#0c0a12]/95 shadow-[0_30px_90px_rgba(0,0,0,0.88),0_0_45px_rgba(217,22,168,0.2),0_0_24px_rgba(229,9,20,0.22)] sm:my-auto md:bg-[#0c0a12]/88 md:backdrop-blur-xl will-change-transform"
          >
            {/* Smoked-glass tech corner brackets pinned to the outer non-scrolling modal frame */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-2 top-2 z-30 h-5 w-5 rounded-tl-lg border-l-2 border-t-2 border-[#D916A8]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-2 top-2 z-30 h-5 w-5 rounded-tr-lg border-r-2 border-t-2 border-[#E50914]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2 left-2 z-30 h-5 w-5 rounded-bl-lg border-b-2 border-l-2 border-[#D916A8]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2 right-2 z-30 h-5 w-5 rounded-br-lg border-b-2 border-r-2 border-[#E50914]"
            />

            <button
              type="button"
              onClick={onClose}
              aria-label="Close case study modal"
              className="absolute right-4 top-4 z-30 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#070709]/85 text-gray-300 transition-colors hover:border-white/40 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="max-h-[54dvh] overflow-y-auto overscroll-contain sm:max-h-[90vh]">
              {/* Cinematic Top Banner */}
              <div
                className="relative border-b border-white/10 p-6 sm:p-8"
                style={{
                  background: isOffensive
                    ? "linear-gradient(135deg, rgba(229,9,20,0.26) 0%, rgba(217,22,168,0.12) 42%, rgba(12,10,18,0.94) 75%)"
                    : "linear-gradient(135deg, rgba(217,22,168,0.2) 0%, rgba(0,240,255,0.14) 45%, rgba(12,10,18,0.94) 78%)",
                }}
              >
                <div className="pr-12">
                <div className="min-w-0 flex-1">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <span
                      className="rounded px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-white"
                      style={{
                        backgroundColor: accentColor,
                        color: isOffensive ? "#fff" : "#070709",
                      }}
                    >
                      {item.episodeCode} &bull; {item.badgeText}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded border border-[#F5C518]/45 bg-[#F5C518]/15 px-2.5 py-0.5 text-xs font-bold text-[#F5C518]">
                      <Star className="h-3.5 w-3.5 fill-[#F5C518]" />
                      {item.rating}/10
                    </span>
                    <span className="rounded border border-white/15 bg-white/5 px-2.5 py-0.5 text-xs font-semibold text-[#F5C518]">
                      {item.matchScore}
                    </span>
                    <span className="font-mono text-xs text-gray-300">
                      {item.timeframe}
                    </span>
                    {item.leaderboardRank && (
                      <span className="rounded-full border border-dashed border-[#F5C518]/50 bg-[#F5C518]/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#F5C518]">
                        {item.leaderboardRank}
                      </span>
                    )}
                  </div>

                  <h2
                    id="modal-case-title"
                    className="text-2xl font-black tracking-tight text-white sm:text-3xl"
                  >
                    {item.title}
                  </h2>
                  <p className="mt-1.5 text-sm font-medium text-gray-200 sm:text-base">
                    {item.subtitle}
                  </p>
                  {(item.roleLabel ||
                    (item.verificationBadges &&
                      item.verificationBadges.length > 0)) && (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {item.roleLabel && (
                        <span className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-[11px] font-semibold text-gray-200">
                          Role: {item.roleLabel}
                        </span>
                      )}
                      {item.verificationBadges?.map((vBadge) => (
                        <span
                          key={vBadge}
                          className="rounded-md border border-[#00F0FF]/45 bg-[#00F0FF]/12 px-2.5 py-1 text-[11px] font-bold text-[#00F0FF]"
                        >
                          {vBadge}
                        </span>
                      ))}
                    </div>
                  )}

                  {item.links && item.links.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-3">
                      {item.links.map((link) => (
                        <a
                          key={link.url}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-lg bg-[#E50914] px-4 py-2 text-xs font-bold text-white shadow-[0_0_20px_rgba(229,9,20,0.4)] transition-colors hover:bg-[#ff1b27]"
                        >
                          {link.label}
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-7 p-6 sm:p-8">
              {/* Synopsis */}
              <div>
                <h3 className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#00F0FF]">
                  <Shield className="h-4 w-4" />
                  Synopsis
                </h3>
                <p className="text-sm leading-relaxed text-gray-200 sm:text-[15px]">
                  {item.synopsis}
                </p>
              </div>

              {/* Attack / Architecture Flowchart */}
              <div>
                <h3 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#E50914]">
                  <GitBranch className="h-4 w-4" />
                  Attack / Architecture Flowchart
                </h3>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {item.flowchart.map((node, idx) => (
                    <div
                      key={node.step}
                      className="relative rounded-xl border border-white/10 bg-[#070709]/85 p-4"
                    >
                      <div className="mb-1.5 flex items-center justify-between">
                        <span
                          className={`font-mono text-[11px] font-black tracking-widest ${
                            isOffensive ? "text-[#ff6b73]" : "text-[#00F0FF]"
                          }`}
                        >
                          STAGE {node.step}
                        </span>
                        {idx < item.flowchart.length - 1 && (
                          <ArrowRight className="h-3.5 w-3.5 text-gray-500" />
                        )}
                      </div>
                      <h4 className="text-sm font-bold text-white">
                        {node.label}
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-gray-400">
                        {node.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tech Cast */}
              <div>
                <h3 className="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#F5C518]">
                  <Cpu className="h-4 w-4" />
                  Tech Cast &amp; Tooling
                </h3>
                <div className="flex flex-wrap gap-2">
                  {item.techCast.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-lg border border-white/15 bg-[#070709] px-3 py-1.5 font-mono text-xs font-medium text-gray-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Impact / Remediation */}
              <div>
                <h3 className="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#00F0FF]">
                  <CheckCircle2 className="h-4 w-4" />
                  Impact &amp; Remediation
                </h3>
                <ul className="space-y-2 rounded-xl border border-white/10 bg-[#070709]/70 p-4">
                  {item.impactOrRemediation.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-xs leading-relaxed text-gray-200 sm:text-sm"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[#00F0FF]" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
