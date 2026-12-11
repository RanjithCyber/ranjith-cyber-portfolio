"use client";

import { motion } from "framer-motion";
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
import React, { useState } from "react";
import { HERO_DATA } from "@/data/portfolio";
import { ProfileRole } from "@/utils/telemetry";
import { ExplorationTarget } from "./CenterInteractivePresenter";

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
  const [isDossierOpen, setIsDossierOpen] = useState(false);

  return (
    <section
      id="top"
      className="relative min-h-0 overflow-hidden border-b border-white/10 bg-transparent lg:min-h-[620px]"
    >
      {/* Subtle bottom atmospheric blend */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden bg-gradient-to-t from-[#070709]/70 via-transparent to-[#070709]/25 lg:block"
      />

      <div className="mobile-studio-spacer relative h-[calc(46vh-4.5rem)] sm:h-[calc(46vh-5.5rem)] lg:hidden" />

      <div className="relative z-10 mx-auto grid min-h-0 w-full max-w-xl grid-cols-1 items-end gap-6 px-4 pb-8 pt-4 sm:px-6 lg:min-h-[620px] lg:max-w-[1460px] lg:grid-cols-12 lg:items-center lg:gap-6 lg:px-8 lg:py-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="w-full min-w-0 lg:col-span-4 lg:col-start-1"
        >
          <div className="mobile-glass-card rounded-2xl border border-white/10 bg-[#070709]/55 p-5 lg:hidden">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-white">
              {HERO_DATA.name.toUpperCase()}
              <span className="text-[#00F0FF]"> • CYBERSECURITY ARCHITECT</span>
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {["Zero-Trust DLP", "MDR/SOAR", "Offensive CTFs", "CEH v13"].map(
                (tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[10px] font-semibold text-gray-200"
                  >
                    {tag}
                  </span>
                )
              )}
            </div>
            <div className="mt-4 grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={onPlayFeatured}
                data-presenter-hint="Featured Build: DataFort Gateway v3.0"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-white px-4 py-3 text-sm font-extrabold text-[#070709] transition-colors hover:bg-gray-200"
              >
                <Play className="h-4 w-4 fill-current" />
                Play Featured Build
              </button>
              <button
                type="button"
                onClick={() => setIsDossierOpen((open) => !open)}
                aria-expanded={isDossierOpen}
                aria-controls="operator-dossier"
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-white/20 bg-slate-400/15 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-slate-400/25"
              >
                {isDossierOpen ? "− Hide Operator Dossier" : "+ Operator Dossier"}
              </button>
            </div>
          </div>

          <div className="mobile-glass-card hidden rounded-2xl border border-white/10 bg-[#070709]/55 p-5 backdrop-blur-none lg:block lg:backdrop-blur-md">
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
              className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-[#12131a]/80 px-4 py-3 text-sm font-bold text-white backdrop-blur-none transition-all hover:border-[#F5C518]/70 hover:bg-[#1a1c26] disabled:opacity-60 lg:backdrop-blur"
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
            <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-[#E50914]/45 bg-[#12131a]/80 px-3 py-2 text-xs backdrop-blur-none lg:backdrop-blur-md">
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
          </div>
        </motion.div>

        {/* Right-side Translucent Glass Operator Dossier Card (leaves center open for studio figure) */}
        <motion.div
          initial={{ opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.14, ease: "easeOut" }}
          className={`w-full min-w-0 lg:col-span-4 lg:col-start-9 ${
            isDossierOpen ? "block" : "hidden lg:block"
          }`}
        >
          <div id="operator-dossier" className="mobile-glass-card cyber-scanlines rounded-2xl border border-[#00F0FF]/25 bg-[#12131a]/65 p-5 shadow-[0_24px_60px_-20px_rgba(0,240,255,0.22)] backdrop-blur-none lg:backdrop-blur-md">
            <div className="mb-4 flex items-center gap-2 border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#00F0FF] shadow-[0_0_8px_#00F0FF]" />
                <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#00F0FF]">
                  OPERATOR DOSSIER
                </span>
              </div>
            </div>

            <section
              aria-label="Operator identity"
              className="mb-4 rounded-xl border border-white/10 bg-[#070709]/65 p-3.5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-[155px] flex-1">
                  <h3 className="text-sm font-bold text-white">
                    {HERO_DATA.name}
                  </h3>
                  <p className="mt-1 text-[11px] leading-relaxed text-gray-300">
                    B.Tech CSE (Cyber Security) — 8.05 CGPA (2026)
                  </p>
                </div>
                <div className="flex w-full flex-wrap justify-end gap-1.5 sm:w-auto">
                  <span className="inline-flex items-center gap-1 rounded border border-[#00F0FF]/35 bg-[#00F0FF]/10 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-[#00F0FF]">
                    <User className="h-3 w-3" />
                    {HERO_DATA.gender}
                  </span>
                  <span className="rounded border border-[#F5C518]/35 bg-[#F5C518]/10 px-2 py-1 font-mono text-[10px] font-bold text-[#F5C518]">
                    CEH v13 AI #488297
                  </span>
                </div>
              </div>
            </section>

            <div className="mb-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="flex min-w-0 items-start gap-2 rounded-xl border border-white/10 bg-[#070709]/55 p-3">
                <MapPin className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-[#E50914]" />
                <div className="min-w-0">
                  <p className="text-[9px] font-bold uppercase tracking-wider text-gray-500">
                    Location
                  </p>
                  <p className="mt-0.5 text-[11px] text-gray-200">
                    {HERO_DATA.location}
                  </p>
                </div>
              </div>
              <div className="flex min-w-0 items-start gap-2 rounded-xl border border-white/10 bg-[#070709]/55 p-3">
                <Mail className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-[#00F0FF]" />
                <div className="min-w-0">
                  <p className="text-[9px] font-bold uppercase tracking-wider text-gray-500">
                    Email
                  </p>
                  <a
                    href={`mailto:${HERO_DATA.email}`}
                    data-presenter-hint={`Email: ${HERO_DATA.email}`}
                    className="mt-0.5 block break-all text-[11px] text-gray-200 hover:text-white hover:underline"
                  >
                    {HERO_DATA.email}
                  </a>
                </div>
              </div>
              <div className="flex min-w-0 items-start gap-2 rounded-xl border border-white/10 bg-[#070709]/55 p-3">
                <Phone className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-[#F5C518]" />
                <div className="min-w-0">
                  <p className="text-[9px] font-bold uppercase tracking-wider text-gray-500">
                    Phone
                  </p>
                  <a
                    href={`tel:${HERO_DATA.phone.replace(/\s/g, "")}`}
                    className="mt-0.5 block text-[11px] text-gray-200 hover:text-white hover:underline"
                  >
                    {HERO_DATA.phone}
                  </a>
                </div>
              </div>
              <div className="flex min-w-0 items-start justify-between gap-2 rounded-xl border border-white/10 bg-[#070709]/55 p-3">
                <div className="flex min-w-0 items-start gap-2">
                  <Award className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-[#F5C518]" />
                  <div className="min-w-0">
                    <p className="text-[9px] font-bold uppercase tracking-wider text-gray-500">
                      Archive
                    </p>
                    <p className="mt-0.5 text-[11px] text-gray-200">
                      6 Seasons &bull; 35 Episodes
                    </p>
                  </div>
                </div>
                <a
                  href={HERO_DATA.githubProfile}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-presenter-hint="Open RanjithCyber GitHub Profile"
                  className="inline-flex flex-shrink-0 items-center gap-1 self-center text-[10px] font-semibold text-[#00F0FF] hover:underline"
                >
                  GitHub
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>

            <div>
              <h3 className="mb-2 font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-gray-500">
                Core Engineering &amp; Security Matrix
              </h3>
              <dl className="space-y-2 text-xs">
                <div className="flex items-center justify-between gap-3 rounded-lg border border-white/5 bg-[#070709]/60 px-3 py-2">
                  <dt className="min-w-0 text-gray-300">Flagship Architecture</dt>
                  <dd className="max-w-[60%] rounded border border-white/10 bg-white/5 px-2 py-1 text-right font-semibold text-white">
                    DataFort DLP v3.0
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 rounded-lg border border-white/5 bg-[#070709]/60 px-3 py-2">
                  <dt className="min-w-0 text-gray-300">Autonomous SOC</dt>
                  <dd className="max-w-[60%] rounded border border-[#00F0FF]/20 bg-[#00F0FF]/5 px-2 py-1 text-right font-semibold text-[#00F0FF]">
                    AegisStream MDR+SOAR
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 rounded-lg border border-white/5 bg-[#070709]/60 px-3 py-2">
                  <dt className="min-w-0 text-gray-300">Offensive Mastery</dt>
                  <dd className="max-w-[60%] rounded border border-[#E50914]/20 bg-[#E50914]/5 px-2 py-1 text-right font-semibold text-[#ff6b73]">
                    384 Dojo &bull; React2Shell
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 rounded-lg border border-white/5 bg-[#070709]/60 px-3 py-2">
                  <dt className="min-w-0 text-gray-300">Core Certs</dt>
                  <dd className="max-w-[60%] rounded border border-[#F5C518]/20 bg-[#F5C518]/5 px-2 py-1 text-right font-semibold text-[#F5C518]">
                    CEH v13, CySA+, Sec+, ISC2 CC
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
