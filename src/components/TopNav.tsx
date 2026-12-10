"use client";

import { Download, MessageSquarePlus, UserCheck } from "lucide-react";
import Image from "next/image";
import React from "react";
import { HERO_DATA } from "@/data/portfolio";
import { ProfileRole } from "@/utils/telemetry";

interface TopNavProps {
  activeRole?: ProfileRole;
  onOpenProfileGate: () => void;
  onOpenContactDrawer: () => void;
  onDownloadResume: () => void;
}

export function TopNav({
  activeRole,
  onOpenProfileGate,
  onOpenContactDrawer,
  onDownloadResume,
}: TopNavProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#070709]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <a
            href="#top"
            className="flex items-center gap-2.5 text-lg font-black tracking-wider text-white"
          >
            <span className="relative h-8 w-8 overflow-hidden rounded-md border border-[#E50914] shadow-[0_0_18px_rgba(229,9,20,0.5)]">
              <Image
                src={HERO_DATA.photoUrl}
                alt="Ranjith A"
                width={64}
                height={64}
                className="h-full w-full object-cover object-top"
              />
            </span>
            <span>
              RANJITH<span className="text-[#E50914]">.</span>
              <span className="text-[#00F0FF]">SEC</span>
            </span>
          </a>

          <nav
            aria-label="Primary Portfolio Sections"
            className="hidden items-center gap-5 text-xs font-medium text-gray-300 md:flex"
          >
            <a href="#top-5" className="transition-colors hover:text-white">
              Top 5 Builds
            </a>
            <a href="#season-1" className="transition-colors hover:text-white">
              Engineering
            </a>
            <a href="#season-2" className="transition-colors hover:text-white">
              CTFs
            </a>
            <a href="#season-3" className="transition-colors hover:text-white">
              Threat Intel
            </a>
            <a href="#season-4" className="transition-colors hover:text-white">
              Internships
            </a>
            <a href="#season-5" className="transition-colors hover:text-white">
              Certifications
            </a>
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onOpenProfileGate}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#12131a] px-2.5 py-1.5 text-xs font-semibold text-gray-200 transition-colors hover:border-[#00F0FF]/50 hover:text-white"
            title="Switch Viewer Profile"
          >
            <UserCheck className="h-3.5 w-3.5 text-[#00F0FF]" />
            <span className="hidden sm:inline">
              {activeRole ?? "Select Viewer"}
            </span>
            <span className="sm:hidden">Profile</span>
          </button>

          <button
            type="button"
            onClick={onDownloadResume}
            className="hidden items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:border-[#F5C518]/60 hover:bg-[#F5C518]/10 sm:inline-flex"
          >
            <Download className="h-3.5 w-3.5 text-[#F5C518]" />
            Resume
          </button>

          <button
            type="button"
            onClick={onOpenContactDrawer}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#E50914] px-3 py-1.5 text-xs font-bold text-white shadow-[0_0_18px_rgba(229,9,20,0.45)] transition-all hover:bg-[#ff1622]"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" />
            <span>Direct Dispatch</span>
          </button>
        </div>
      </div>
    </header>
  );
}
