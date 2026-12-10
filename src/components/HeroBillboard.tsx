"use client";

import { motion } from "framer-motion";
import {
  Award,
  Download,
  ExternalLink,
  Lock,
  Mail,
  MapPin,
  Phone,
  Play,
  ShieldAlert,
  Terminal,
  User,
} from "lucide-react";
import React from "react";
import { HERO_DATA } from "@/data/portfolio";
import { ProfileRole } from "@/utils/telemetry";
import {
  CenterInteractivePresenter,
  ExplorationTarget,
} from "./CenterInteractivePresenter";
import { CyberCanvasBackdrop } from "./CyberCanvasBackdrop";

interface HeroBillboardProps {
  activeRole?: ProfileRole;
  resumeDownloading: boolean;
  activeExploration: ExplorationTarget | null;
  onClearExploration: () => void;
  onPlayFeatured: () => void;
  onDownloadResume: () => void;
  onOpenContactDrawer: () => void;
}

export function HeroBillboard({
  activeRole,
  resumeDownloading,
  activeExploration,
  onClearExploration,
  onPlayFeatured,
  onDownloadResume,
  onOpenContactDrawer,
}: HeroBillboardProps) {
  return (
    <section
      id="top"
      className="relative overflow-hidden border-b border-white/10 bg-[#070709]"
    >
      <CyberCanvasBackdrop />

      {/* Bottom fade into theater pitch-black */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709] via-[#070709]/40 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070709]/95 via-[#070709]/65 to-transparent"
      />

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:px-8 lg:py-20">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="lg:col-span-5"
        >
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded bg-[#E50914] px-2.5 py-0.5 text-[11px] font-black uppercase tracking-[0.2em] text-white shadow-[0_0_20px_rgba(229,9,20,0.5)]">
              <ShieldAlert className="h-3.5 w-3.5" />
              Original Cyber Series
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00F0FF]/35 bg-[#00F0FF]/10 px-3 py-0.5 text-[11px] font-semibold text-[#00F0FF]">
              <Lock className="h-3 w-3" />
              CSP Nonce &bull; Zero-Trust
            </span>
            {activeRole && (
              <span className="rounded-full border border-[#F5C518]/40 bg-[#F5C518]/10 px-3 py-0.5 text-[11px] font-semibold text-[#F5C518]">
                Lens: {activeRole}
              </span>
            )}
          </div>

          <h1 className="text-4xl font-black tracking-tight text-white sm:text-5xl xl:text-6xl">
            {HERO_DATA.name}
          </h1>

          <p className="mt-3 text-base font-semibold text-[#00F0FF] sm:text-lg">
            {HERO_DATA.headline}
          </p>

          <p className="mt-3 text-sm leading-relaxed text-gray-300">
            {HERO_DATA.subheadline}
          </p>

          {/* Metadata / IMDb Gold & Status Badges */}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {HERO_DATA.badges.map((badge) => {
              const cls =
                badge.tone === "gold"
                  ? "border-[#F5C518]/45 bg-[#F5C518]/15 text-[#F5C518]"
                  : badge.tone === "crimson"
                  ? "border-[#E50914]/50 bg-[#E50914]/15 text-[#ff6b73]"
                  : "border-[#00F0FF]/35 bg-[#00F0FF]/10 text-[#00F0FF]";
              return (
                <span
                  key={badge.label}
                  className={`rounded-md border px-2.5 py-1 text-[11px] font-bold tracking-wide ${cls}`}
                >
                  {badge.label}
                </span>
              );
            })}
          </div>

          {/* Primary & Secondary CTAs */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onPlayFeatured}
              data-presenter-hint="Featured Case Study: DataFort Gateway v3.0"
              className="inline-flex items-center gap-2 rounded-lg bg-[#E50914] px-5 py-3 text-sm font-extrabold text-white shadow-[0_0_28px_rgba(229,9,20,0.55)] transition-all hover:scale-[1.02] hover:bg-[#ff1622] active:scale-[0.99]"
            >
              <Play className="h-4 w-4 fill-white" />
              Play Featured Case Study
            </button>

            <button
              type="button"
              onClick={onDownloadResume}
              disabled={resumeDownloading}
              data-presenter-hint="Download Ranjith A Resume PDF"
              className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-[#12131a]/90 px-4 py-3 text-sm font-bold text-white backdrop-blur transition-all hover:border-[#F5C518]/70 hover:bg-[#1a1c26] disabled:opacity-60"
            >
              <Download className="h-4 w-4 text-[#F5C518]" />
              {resumeDownloading ? "Downloading..." : "Download Resume"}
            </button>

            <button
              type="button"
              onClick={onOpenContactDrawer}
              data-presenter-hint="Direct Dispatch / Session Check-In"
              className="inline-flex items-center gap-2 rounded-lg border border-[#00F0FF]/35 bg-[#00F0FF]/10 px-4 py-3 text-sm font-semibold text-[#00F0FF] transition-all hover:bg-[#00F0FF]/20"
            >
              <Terminal className="h-4 w-4" />
              Check-In / Dispatch
            </button>
          </div>
        </motion.div>

        {/* CENTER: Interactive Half-Size Presenter & Cursor-Following Hand */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.08, ease: "easeOut" }}
          className="flex justify-center lg:col-span-3"
        >
          <CenterInteractivePresenter
            activeExploration={activeExploration}
            onClearExploration={onClearExploration}
          />
        </motion.div>

        {/* Right-side Cinematic HUD Dossier Card */}
        <motion.div
          initial={{ opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.14, ease: "easeOut" }}
          className="lg:col-span-4"
        >
          <div className="cyber-scanlines rounded-2xl border border-[#00F0FF]/25 bg-[#12131a]/90 p-5 shadow-[0_24px_60px_-20px_rgba(0,240,255,0.22)] backdrop-blur-md">
            <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#00F0FF] shadow-[0_0_8px_#00F0FF]" />
                <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#00F0FF]">
                  OPERATOR DOSSIER
                </span>
              </div>
              <span className="font-mono text-[11px] text-[#F5C518]">
                CEH v13 AI #488297
              </span>
            </div>

            {/* Identity & Contact Summary */}
            <div className="mb-4 space-y-1.5 rounded-xl border border-white/10 bg-[#070709]/80 p-3.5 text-[11px]">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">{HERO_DATA.name}</span>
                <span className="inline-flex items-center gap-1 rounded border border-[#00F0FF]/35 bg-[#00F0FF]/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#00F0FF]">
                  <User className="h-2.5 w-2.5" />
                  {HERO_DATA.gender}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-gray-300">
                <MapPin className="h-3 w-3 flex-shrink-0 text-[#E50914]" />
                <span className="truncate">{HERO_DATA.location}</span>
              </div>
              <div className="flex items-center gap-1.5 text-gray-300">
                <Mail className="h-3 w-3 flex-shrink-0 text-[#00F0FF]" />
                <a
                  href={`mailto:${HERO_DATA.email}`}
                  data-presenter-hint={`Email: ${HERO_DATA.email}`}
                  className="truncate hover:text-white hover:underline"
                >
                  {HERO_DATA.email}
                </a>
              </div>
              <div className="flex items-center gap-1.5 text-gray-300">
                <Phone className="h-3 w-3 flex-shrink-0 text-[#F5C518]" />
                <span>{HERO_DATA.phone}</span>
              </div>
            </div>

            <dl className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between rounded-lg border border-white/5 bg-[#070709]/70 px-3 py-2">
                <dt className="text-gray-400">Flagship Architecture</dt>
                <dd className="font-semibold text-white">DataFort DLP v3.0</dd>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-white/5 bg-[#070709]/70 px-3 py-2">
                <dt className="text-gray-400">Autonomous SOC</dt>
                <dd className="font-semibold text-[#00F0FF]">
                  AegisStream MDR+SOAR
                </dd>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-white/5 bg-[#070709]/70 px-3 py-2">
                <dt className="text-gray-400">Offensive Mastery</dt>
                <dd className="font-semibold text-[#ff6b73]">
                  384 Dojo &bull; React2Shell
                </dd>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-white/5 bg-[#070709]/70 px-3 py-2">
                <dt className="text-gray-400">Core Certs</dt>
                <dd className="font-semibold text-[#F5C518]">
                  CEH v13, CySA+, Sec+, ISC2 CC
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
              <div className="flex items-center gap-1.5 text-[11px] text-gray-400">
                <Award className="h-3.5 w-3.5 text-[#F5C518]" />
                6 Seasons &bull; 35 Episodes
              </div>
              <a
                href={HERO_DATA.githubProfile}
                target="_blank"
                rel="noopener noreferrer"
                data-presenter-hint="Open RanjithCyber GitHub Profile"
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#00F0FF] hover:underline"
              >
                GitHub
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
