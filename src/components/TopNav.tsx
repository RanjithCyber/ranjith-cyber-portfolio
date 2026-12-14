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

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#070709]/96 md:bg-[#070709]/90 md:backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-2.5 sm:gap-3 sm:px-6 sm:py-3 lg:px-8">
        <div className="flex items-center gap-4 lg:gap-6">
          <a
            href="#top"
            onClick={(e) => handleNavClick(e, "top")}
            className="flex flex-shrink-0 items-center gap-2 rounded-md text-base font-black tracking-wider text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF]/70 sm:gap-2.5 sm:text-lg"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#E50914] shadow-[0_0_18px_rgba(229,9,20,0.5)]">
              <Shield className="h-4 w-4 text-white" />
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

        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={onOpenProfileGate}
            className="inline-flex max-w-[140px] items-center gap-1.5 rounded-lg border border-white/15 bg-[#12131a] px-2.5 py-1.5 text-xs font-semibold text-gray-200 transition-colors hover:border-[#00F0FF]/50 hover:text-white sm:max-w-[210px]"
            title="Switch Viewer Name & Profile"
          >
            <UserCheck className="h-3.5 w-3.5 flex-shrink-0 text-[#00F0FF]" />
            <span className="truncate">
              {viewerName
                ? viewerName
                : activeRole ?? "Enter Name"}
            </span>
          </button>

          <button
            type="button"
            onClick={onDownloadResume}
            aria-label="Download Resume PDF"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:border-[#F5C518]/60 hover:bg-[#F5C518]/10 sm:px-3"
          >
            <Download className="h-3.5 w-3.5 text-[#F5C518]" />
            <span className="hidden sm:inline">Resume</span>
          </button>

          <button
            type="button"
            onClick={onOpenContactDrawer}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#E50914] px-2.5 py-1.5 text-xs font-bold text-white shadow-[0_0_18px_rgba(229,9,20,0.45)] transition-all hover:bg-[#ff1622] sm:px-3"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Direct Dispatch</span>
            <span className="sm:hidden">Dispatch</span>
          </button>
        </div>
      </div>

      {/* Mobile Swipeable Section Quick-Jump Bar */}
      <nav
        aria-label="Mobile Portfolio Sections"
        className="no-scrollbar flex items-center gap-1.5 overflow-x-auto border-t border-white/10 px-4 py-2 md:hidden"
      >
        {NAV_LINKS.map((item) => {
          const isActive = activeSection === item.id;
          const isPulsing = pulseSection === item.id;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => handleNavClick(e, item.id)}
              aria-current={isActive ? "location" : undefined}
              className={`relative flex-shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all ${
                isActive
                  ? `border border-[#E50914]/75 bg-[#E50914]/25 text-white shadow-[0_0_14px_rgba(229,9,20,0.4)] ${
                      isPulsing ? "scale-105" : ""
                    }`
                  : "border border-white/10 bg-[#12131a]/80 text-gray-300"
              }`}
            >
              {item.label}
            </a>
          );
        })}
      </nav>
    </header>
  );
}
