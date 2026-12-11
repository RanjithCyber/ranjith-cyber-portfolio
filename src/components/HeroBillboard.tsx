"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  Award,
  Compass,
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
  X,
} from "lucide-react";
import React from "react";
import { HERO_DATA } from "@/data/portfolio";
import { ProfileRole } from "@/utils/telemetry";
import { ExplorationTarget, PresenterSceneState } from "./CenterInteractivePresenter";

interface HeroBillboardProps {
  activeRole?: ProfileRole;
  presenterSceneState: PresenterSceneState;
  resumeDownloading: boolean;
  activeExploration: ExplorationTarget | null;
  onClearExploration: () => void;
  onPlayFeatured: () => void;
  onDownloadResume: () => void;
  onOpenContactDrawer: () => void;
}

export function HeroBillboard({
  activeRole,
  presenterSceneState,
  resumeDownloading,
  activeExploration,
  onClearExploration,
  onPlayFeatured,
  onDownloadResume,
  onOpenContactDrawer,
}: HeroBillboardProps) {
  const mobilePresenterImage =
    presenterSceneState.mode === "pointing"
      ? "/images/pose-hand-point.png"
      : presenterSceneState.mode === "season"
      ? `/images/pose-season-${presenterSceneState.seasonNumber}.png`
      : presenterSceneState.mode === "standing"
      ? "/images/pose-standing-walk.png"
      : "/images/pose-seated-idle.png";

  const mobilePresenterLabel =
    presenterSceneState.mode === "pointing"
      ? `PRESENTING: ${presenterSceneState.title}`
      : presenterSceneState.mode === "season"
      ? `MODE: ${presenterSceneState.seasonTitle}`
      : presenterSceneState.mode === "standing"
      ? "MODE: ACTIVE"
      : "MODE: STUDIO IDLE";

  return (
    <section
      id="top"
      className="relative min-h-[560px] overflow-hidden border-b border-white/10 bg-transparent lg:min-h-[620px]"
    >
      {/* Subtle bottom atmospheric blend */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070709]/70 via-transparent to-[#070709]/25"
      />

      <div className="mobile-presenter-stage relative -mx-4 h-[min(68svh,30rem)] min-h-[360px] max-h-[480px] overflow-hidden bg-[#070709] lg:-mx-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_25%,rgba(217,22,168,0.2),transparent_58%),radial-gradient(ellipse_at_80%_50%,rgba(229,9,20,0.18),transparent_55%)]"
        />
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={mobilePresenterImage}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            className="absolute inset-0"
          >
            <Image
              src={mobilePresenterImage}
              alt=""
              fill
              sizes="(max-width: 1023px) 100vw, 1px"
              quality={75}
              loading="eager"
              fetchPriority="high"
              className="object-contain object-center"
            />
          </motion.div>
        </AnimatePresence>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#070709] to-transparent"
        />
        <div
          aria-live="polite"
          className="absolute bottom-3 left-1/2 max-w-[90%] -translate-x-1/2 truncate rounded-full border border-[#00F0FF]/30 bg-[#070709]/80 px-3 py-1 font-mono text-[10px] font-bold tracking-wider text-[#00F0FF] backdrop-blur"
        >
          {mobilePresenterLabel}
        </div>
      </div>

      <div className="relative z-10 mx-auto grid min-h-[560px] max-w-[1460px] grid-cols-1 items-end gap-6 px-4 pb-10 pt-4 sm:px-6 lg:min-h-[620px] lg:grid-cols-12 lg:items-center lg:gap-6 lg:px-8 lg:py-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="rounded-2xl border border-white/10 bg-[#070709]/55 p-5 backdrop-blur-md lg:col-span-4 lg:col-start-1"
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

          <p className="mt-3 text-sm leading-relaxed text-gray-200">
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
          <div className="mt-6 flex flex-wrap items-center gap-3">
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
              className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-[#12131a]/80 px-4 py-3 text-sm font-bold text-white backdrop-blur transition-all hover:border-[#F5C518]/70 hover:bg-[#1a1c26] disabled:opacity-60"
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

          {activeExploration && (
            <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-[#E50914]/45 bg-[#12131a]/80 px-3 py-2 text-xs backdrop-blur-md">
              <div className="flex min-w-0 items-center gap-2">
                <Compass className="h-3.5 w-3.5 flex-shrink-0 text-[#00F0FF]" />
                <span className="truncate font-semibold text-white">
                  Presenting: {activeExploration.label}
                </span>
              </div>
              <button
                type="button"
                onClick={onClearExploration}
                aria-label="Clear active presentation"
                className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border border-white/15 text-gray-300 hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}
        </motion.div>

        {/* Right-side Translucent Glass Operator Dossier Card (leaves center open for studio figure) */}
        <motion.div
          initial={{ opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.14, ease: "easeOut" }}
          className="lg:col-span-4 lg:col-start-9"
        >
          <div className="cyber-scanlines rounded-2xl border border-[#00F0FF]/25 bg-[#12131a]/65 p-5 shadow-[0_24px_60px_-20px_rgba(0,240,255,0.22)] backdrop-blur-md">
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
            <div className="mb-4 space-y-1.5 rounded-xl border border-white/10 bg-[#070709]/65 p-3.5 text-[11px]">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">{HERO_DATA.name}</span>
                <span className="inline-flex items-center gap-1 rounded border border-[#00F0FF]/35 bg-[#00F0FF]/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#00F0FF]">
                  <User className="h-2.5 w-2.5" />
                  {HERO_DATA.gender}
                </span>
              </div>
              <div className="flex items-center gap-1.5 text-gray-200">
                <MapPin className="h-3 w-3 flex-shrink-0 text-[#E50914]" />
                <span className="truncate">{HERO_DATA.location}</span>
              </div>
              <div className="flex items-center gap-1.5 text-gray-200">
                <Mail className="h-3 w-3 flex-shrink-0 text-[#00F0FF]" />
                <a
                  href={`mailto:${HERO_DATA.email}`}
                  data-presenter-hint={`Email: ${HERO_DATA.email}`}
                  className="truncate hover:text-white hover:underline"
                >
                  {HERO_DATA.email}
                </a>
              </div>
              <div className="flex items-center gap-1.5 text-gray-200">
                <Phone className="h-3 w-3 flex-shrink-0 text-[#F5C518]" />
                <span>{HERO_DATA.phone}</span>
              </div>
            </div>

            <dl className="space-y-2 text-xs">
              <div className="flex items-center justify-between rounded-lg border border-white/5 bg-[#070709]/60 px-3 py-2">
                <dt className="text-gray-300">Flagship Architecture</dt>
                <dd className="font-semibold text-white">DataFort DLP v3.0</dd>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-white/5 bg-[#070709]/60 px-3 py-2">
                <dt className="text-gray-300">Autonomous SOC</dt>
                <dd className="font-semibold text-[#00F0FF]">
                  AegisStream MDR+SOAR
                </dd>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-white/5 bg-[#070709]/60 px-3 py-2">
                <dt className="text-gray-300">Offensive Mastery</dt>
                <dd className="font-semibold text-[#ff6b73]">
                  384 Dojo &bull; React2Shell
                </dd>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-white/5 bg-[#070709]/60 px-3 py-2">
                <dt className="text-gray-300">Core Certs</dt>
                <dd className="font-semibold text-[#F5C518]">
                  CEH v13, CySA+, Sec+, ISC2 CC
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
              <div className="flex items-center gap-1.5 text-[11px] text-gray-300">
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
