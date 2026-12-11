"use client";

import { Download, MessageSquarePlus, Shield, UserCheck } from "lucide-react";
import React from "react";
import { ProfileRole } from "@/utils/telemetry";

interface TopNavProps {
  activeRole?: ProfileRole;
  viewerName?: string;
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
  viewerName,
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

  const renderNavLinks = (isMobile: boolean) =>
    NAV_LINKS.map((item) => {
      const isActive = activeSection === item.id;
      const isPulsing = pulseSection === item.id;
      return (
        <a
          key={item.id}
          href={`#${item.id}`}
          onClick={(e) => handleNavClick(e, item.id)}
          data-presenter-hint={`Jump to ${item.label}`}
          aria-current={isActive ? "location" : undefined}
          className={`relative snap-start whitespace-nowrap rounded-lg transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF]/70 ${
            isMobile
              ? "shrink-0 px-2.5 py-1.5 text-[11px] font-medium"
              : "px-2 py-1.5 lg:px-2.5"
          } ${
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
    });

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#070709]/85 backdrop-blur-none lg:backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2 py-2 sm:gap-3 sm:py-3">
          <a
            href="#top"
            onClick={(e) => handleNavClick(e, "top")}
            className="flex flex-shrink-0 items-center gap-1.5 rounded-md text-[12px] font-black tracking-wider text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF]/70 sm:gap-2.5 sm:text-lg"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#E50914] shadow-[0_0_18px_rgba(229,9,20,0.5)] sm:h-8 sm:w-8">
              <Shield className="h-3.5 w-3.5 text-white sm:h-4 sm:w-4" />
            </span>
            <span className="whitespace-nowrap">
              RANJITH<span className="text-[#E50914]">.</span>
              <span className="text-[#00F0FF]">SEC</span>
            </span>
          </a>

          <nav
            aria-label="Primary Portfolio Sections"
            className="hidden items-center gap-0.5 text-[11px] font-medium text-gray-300 xl:flex lg:gap-1 lg:text-xs"
          >
            {renderNavLinks(false)}
          </nav>

          <div className="flex flex-shrink-0 items-center gap-1 sm:gap-3">
            <button
              type="button"
              onClick={onOpenProfileGate}
              className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#12131a] px-1.5 py-1.5 text-[9px] font-semibold text-gray-200 transition-colors hover:border-[#00F0FF]/50 hover:text-white sm:gap-1.5 sm:px-2.5 sm:text-xs"
              title={`Switch Viewer Profile${viewerName ? ` — ${viewerName}` : ""}`}
            >
              <UserCheck className="h-3 w-3 flex-shrink-0 text-[#00F0FF] sm:h-3.5 sm:w-3.5" />
              <span className="hidden sm:inline">
                {activeRole ?? "Select Viewer"}
              </span>
              <span className="sm:hidden">Profile</span>
              <span className="max-w-[36px] truncate text-[#00F0FF] sm:hidden">
                {viewerName ?? activeRole?.split(" ")[0] ?? "Guest"}
              </span>
            </button>

            <button
              type="button"
              onClick={onDownloadResume}
              aria-label="Download Resume PDF"
              className="inline-flex flex-shrink-0 items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-1.5 py-1.5 text-[9px] font-semibold text-white transition-colors hover:border-[#F5C518]/60 hover:bg-[#F5C518]/10 sm:gap-1.5 sm:px-3 sm:text-xs"
            >
              <Download className="h-3 w-3 flex-shrink-0 text-[#F5C518] sm:h-3.5 sm:w-3.5" />
              Resume
            </button>

            <button
              type="button"
              onClick={onOpenContactDrawer}
              className="inline-flex flex-shrink-0 items-center gap-1 rounded-lg bg-[#E50914] px-1.5 py-1.5 text-[9px] font-bold text-white shadow-[0_0_18px_rgba(229,9,20,0.45)] transition-all hover:bg-[#ff1622] sm:gap-1.5 sm:px-3 sm:text-xs"
            >
              <MessageSquarePlus className="h-3 w-3 flex-shrink-0 sm:h-3.5 sm:w-3.5" />
              <span className="hidden sm:inline">Direct Dispatch</span>
              <span className="sm:hidden">Dispatch</span>
            </button>
          </div>
        </div>

        <nav
          aria-label="Mobile Portfolio Sections"
          className="mobile-section-nav no-scrollbar -mx-3 flex snap-x snap-mandatory scroll-smooth items-center gap-0.5 overflow-x-auto border-t border-white/10 px-3 py-1.5 xl:hidden"
        >
          {renderNavLinks(true)}
        </nav>
      </div>
    </header>
  );
}
