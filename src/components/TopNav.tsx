"use client";

import { Download, MessageSquarePlus, UserCheck } from "lucide-react";
import Image from "next/image";
import React from "react";
import { HERO_DATA } from "@/data/portfolio";
import { ProfileRole } from "@/utils/telemetry";

interface TopNavProps {
  activeRole?: ProfileRole;
  activeSection?: string;
  pulseSection?: string;
  onOpenProfileGate: () => void;
  onOpenContactDrawer: () => void;
  onDownloadResume: () => void;
  onNavigateSection: (sectionId: string) => void;
}

const NAV_LINKS = [
  { id: "top-5", label: "Top 5 Builds" },
  { id: "season-1", label: "Engineering" },
  { id: "season-2", label: "CTFs" },
  { id: "season-3", label: "Threat Intel" },
  { id: "season-4", label: "Internships" },
  { id: "season-5", label: "Certifications" },
  { id: "season-6", label: "Credentials" },
] as const;

export function TopNav({
  activeRole,
  activeSection,
  pulseSection,
  onOpenProfileGate,
  onOpenContactDrawer,
  onDownloadResume,
  onNavigateSection,
}: TopNavProps) {
  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: string
  ) => {
    e.preventDefault();
    onNavigateSection(sectionId);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#070709]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4 lg:gap-6">
          <a
            href="#top"
            onClick={(e) => handleNavClick(e, "top")}
            className="flex flex-shrink-0 items-center gap-2.5 rounded-md text-lg font-black tracking-wider text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF]/70"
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
            className="hidden items-center gap-0.5 text-[11px] font-medium text-gray-300 md:flex lg:gap-1 lg:text-xs"
          >
            {NAV_LINKS.map((item) => {
              const isActive = activeSection === item.id;
              const isPulsing = pulseSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => handleNavClick(e, item.id)}
                  data-presenter-hint={`Jump to ${item.label}`}
                  aria-current={isActive ? "location" : undefined}
                  className={`relative whitespace-nowrap rounded-lg px-2 py-1.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF]/70 lg:px-2.5 ${
                    isActive
                      ? `border border-[#E50914]/75 bg-[#E50914]/25 font-bold text-white shadow-[0_0_20px_rgba(229,9,20,0.45)] ${
                          isPulsing ? "scale-105 ring-2 ring-[#00F0FF]/70" : ""
                        }`
                      : "border border-transparent text-gray-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-2 -bottom-0.5 h-0.5 rounded-full bg-[#00F0FF] shadow-[0_0_8px_#00F0FF]"
                    />
                  )}
                </a>
              );
            })}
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
