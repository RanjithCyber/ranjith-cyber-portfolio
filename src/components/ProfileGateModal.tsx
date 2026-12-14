"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Briefcase, ShieldCheck, Sparkles, Tv, UserCheck } from "lucide-react";
import React, { useRef, useState } from "react";
import { PROFILE_GATE_OPTIONS, ProfileOption } from "@/data/portfolio";
import { ProfileRole } from "@/utils/telemetry";
import { TiltCard3D } from "./TiltCard3D";

interface ProfileGateModalProps {
  isOpen: boolean;
  initialName?: string;
  onSelectProfile: (role: ProfileRole, viewerName: string) => void;
}

function getProfileIcon(role: ProfileRole) {
  switch (role) {
    case "HR / Recruiter":
      return <Briefcase className="h-5 w-5 text-[#F5C518] sm:h-8 sm:w-8" />;
    case "Security Lead / SOC Manager":
      return <ShieldCheck className="h-5 w-5 text-[#00F0FF] sm:h-8 sm:w-8" />;
    case "Friend / Guest":
      return <Sparkles className="h-5 w-5 text-[#E50914] sm:h-8 sm:w-8" />;
  }
}

function getAccentBadge(accent: ProfileOption["accent"]) {
  if (accent === "gold") {
    return "border-[#F5C518]/40 bg-[#F5C518]/10 text-[#F5C518]";
  }
  if (accent === "cyan") {
    return "border-[#00F0FF]/40 bg-[#00F0FF]/10 text-[#00F0FF]";
  }
  return "border-[#E50914]/40 bg-[#E50914]/15 text-[#ff5a63]";
}

export function ProfileGateModal({
  isOpen,
  initialName = "",
  onSelectProfile,
}: ProfileGateModalProps) {
  const [nameInput, setNameInput] = useState(initialName);
  const [nameError, setNameError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleCardSelect = (role: ProfileRole) => {
    const cleaned = nameInput.replace(/\s+/g, " ").trim();
    if (cleaned.length < 2) {
      setNameError("Please enter your name (at least 2 characters) to unlock the portfolio.");
      inputRef.current?.focus();
      return;
    }
    setNameError(null);
    onSelectProfile(role, cleaned.slice(0, 60));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="profile-gate"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.35 } }}
          className="fixed inset-0 z-50 flex h-[100dvh] items-start justify-center overflow-y-auto overscroll-contain bg-[#070709] px-4 py-5 sm:items-center sm:py-10"
          role="dialog"
          aria-modal="true"
          aria-labelledby="profile-gate-title"
        >
          {/* Ambient radial theater backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(217,22,168,0.18),transparent_48%),radial-gradient(circle_at_80%_75%,rgba(229,9,20,0.16),transparent_45%)]"
          />

          <motion.div
            initial={{ y: 24, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -12, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.38, ease: "easeOut" }}
            className="relative z-10 my-auto w-full max-w-5xl"
          >
            <div className="mb-4 text-center sm:mb-8">
              <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#00F0FF] sm:mb-3 sm:px-4 sm:py-1.5 sm:text-[11px]">
                <Tv className="h-3.5 w-3.5 text-[#E50914]" />
                Ranjith Cyber Cinema &bull; Entry Gate
              </div>
              <h1
                id="profile-gate-title"
                className="text-xl font-extrabold tracking-tight text-white sm:text-5xl"
              >
                Who&apos;s Reviewing Today?
              </h1>
              <p className="mx-auto mt-1.5 max-w-2xl text-xs text-gray-400 sm:mt-2.5 sm:text-base">
                Enter your name and choose your viewing lens to unlock Ranjith
                A&apos;s interactive cybersecurity portfolio.
              </p>

              {/* Mandatory Viewer Name Entry */}
              <div className="mx-auto mt-3.5 max-w-md text-left sm:mt-5">
                <label
                  htmlFor="viewer-gate-name"
                  className="mb-1 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-gray-200 sm:mb-1.5 sm:text-xs"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <UserCheck className="h-3.5 w-3.5 text-[#00F0FF]" />
                    Enter Your Name <span className="text-[#E50914]">*</span>
                  </span>
                  <span className="font-mono text-[10px] font-normal text-gray-400">
                    Required before entry
                  </span>
                </label>
                <input
                  ref={inputRef}
                  id="viewer-gate-name"
                  type="text"
                  maxLength={60}
                  required
                  autoFocus
                  value={nameInput}
                  onChange={(e) => {
                    setNameInput(e.target.value);
                    if (nameError && e.target.value.trim().length >= 2) {
                      setNameError(null);
                    }
                  }}
                  placeholder="e.g., Priya Nair / Alex"
                  className={`w-full rounded-xl border bg-[#12131a]/90 px-3.5 py-2.5 text-sm font-medium text-white placeholder-gray-500 shadow-inner transition-colors focus:outline-none sm:px-4 sm:py-3 ${
                    nameError
                      ? "border-[#E50914] ring-2 ring-[#E50914]/45"
                      : "border-white/20 focus:border-[#00F0FF] focus:ring-2 focus:ring-[#00F0FF]/30"
                  }`}
                />
                {nameError && (
                  <p
                    role="alert"
                    className="mt-1 text-xs font-semibold text-[#ff6b73] sm:mt-1.5"
                  >
                    {nameError}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:gap-6 md:grid-cols-3">
              {PROFILE_GATE_OPTIONS.map((profile) => (
                <TiltCard3D
                  key={profile.role}
                  accent={profile.accent}
                  onClick={() => handleCardSelect(profile.role)}
                  ariaLabel={`Enter portfolio as ${profile.role}`}
                  className="p-3.5 text-left shadow-2xl sm:p-6"
                >
                  <div className="flex h-full flex-col justify-between gap-2.5 sm:gap-4">
                    <div>
                      <div className="mb-2 flex items-center justify-between sm:mb-4">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#070709]/80 shadow-inner sm:h-14 sm:w-14 sm:rounded-2xl">
                          {getProfileIcon(profile.role)}
                        </div>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[9px] font-bold tracking-[0.16em] sm:px-2.5 sm:py-1 sm:text-[10px] sm:tracking-[0.18em] ${getAccentBadge(
                            profile.accent
                          )}`}
                        >
                          {profile.codename}
                        </span>
                      </div>

                      <h2 className="text-base font-bold text-white transition-colors group-hover:text-white sm:text-xl">
                        {profile.role}
                      </h2>
                      <p className="mt-0.5 text-[11px] font-medium text-gray-200 sm:mt-1 sm:text-sm">
                        {profile.subtitle}
                      </p>
                      <p className="mt-2 hidden text-xs leading-relaxed text-gray-400 sm:block">
                        {profile.focusSummary}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-white/10 pt-2 text-[11px] font-semibold sm:pt-3.5 sm:text-xs">
                      <span className="text-gray-400">
                        All 6 Seasons Ready
                      </span>
                      <span className="text-white transition-transform group-hover:translate-x-1">
                        Enter Stream →
                      </span>
                    </div>
                  </div>
                </TiltCard3D>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
