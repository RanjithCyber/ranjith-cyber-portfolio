"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Briefcase, ShieldCheck, Sparkles, Tv } from "lucide-react";
import React, { useState } from "react";
import { PROFILE_GATE_OPTIONS, ProfileOption } from "@/data/portfolio";
import { ProfileRole, saveViewerProfile } from "@/utils/telemetry";
import { TiltCard3D } from "./TiltCard3D";

interface ProfileGateModalProps {
  isOpen: boolean;
  onSelectProfile: (role: ProfileRole) => void;
}

function getProfileIcon(role: ProfileRole) {
  switch (role) {
    case "HR / Recruiter":
      return <Briefcase className="h-8 w-8 text-[#F5C518]" />;
    case "Security Lead / SOC Manager":
      return <ShieldCheck className="h-8 w-8 text-[#00F0FF]" />;
    case "Friend / Guest":
      return <Sparkles className="h-8 w-8 text-[#E50914]" />;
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
  onSelectProfile,
}: ProfileGateModalProps) {
  const [selectedRole, setSelectedRole] = useState<ProfileRole | null>(null);
  const [viewerName, setViewerName] = useState("");
  const [viewerCompany, setViewerCompany] = useState("");
  const [storageError, setStorageError] = useState("");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = viewerName.trim();
    if (!selectedRole || name.length < 2) return;

    if (!saveViewerProfile(selectedRole, name, viewerCompany.trim())) {
      setStorageError("Unable to save this check-in in the current browser session.");
      return;
    }

    setStorageError("");
    onSelectProfile(selectedRole);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="profile-gate"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.35 } }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#070709]/95 px-4 py-10 backdrop-blur-xl"
          role="dialog"
          aria-modal="true"
          aria-labelledby="profile-gate-title"
        >
          {/* Ambient radial theater backdrop */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(229,9,20,0.16),transparent_48%),radial-gradient(circle_at_80%_75%,rgba(0,240,255,0.12),transparent_45%)]"
          />

          <motion.div
            initial={{ y: 24, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -12, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.38, ease: "easeOut" }}
            className="relative z-10 w-full max-w-5xl"
          >
            <div className="mb-10 text-center">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#00F0FF]">
                <Tv className="h-3.5 w-3.5 text-[#E50914]" />
                Ranjith Cyber Cinema • Session Profile
              </div>
              <h1
                id="profile-gate-title"
                className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl"
              >
                Who&apos;s Reviewing Today?
              </h1>
              <p className="mx-auto mt-3 max-w-2xl text-sm text-gray-400 sm:text-base">
                Select your viewing lens to tailor the streaming order across
                Zero-Trust Engineering, Offensive CTFs, Internships, and
                Certifications.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {PROFILE_GATE_OPTIONS.map((profile) => (
                <TiltCard3D
                  key={profile.role}
                  accent={profile.accent}
                  onClick={() => setSelectedRole(profile.role)}
                  ariaLabel={`Select portfolio as ${profile.role}`}
                  className="p-6 text-left shadow-2xl"
                >
                  <div className="flex h-full flex-col justify-between gap-5">
                    <div>
                      <div className="mb-5 flex items-center justify-between">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-[#070709]/80 shadow-inner">
                          {getProfileIcon(profile.role)}
                        </div>
                        <span
                          className={`rounded-full border px-2.5 py-1 text-[10px] font-bold tracking-[0.18em] ${getAccentBadge(
                            profile.accent
                          )}`}
                        >
                          {profile.codename}
                        </span>
                      </div>

                      <h2 className="text-xl font-bold text-white transition-colors group-hover:text-white">
                        {profile.role}
                      </h2>
                      <p className="mt-1.5 text-sm font-medium text-gray-200">
                        {profile.subtitle}
                      </p>
                      <p className="mt-3 text-xs leading-relaxed text-gray-400">
                        {profile.focusSummary}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-white/10 pt-4 text-xs font-semibold">
                      <span className="text-gray-400">
                        Prioritizes {profile.prioritizedSeasons.length} Seasons
                      </span>
                      <span className="text-white transition-transform group-hover:translate-x-1">
                        Enter Stream →
                      </span>
                    </div>
                  </div>
                </TiltCard3D>
              ))}
            </div>

            {selectedRole && (
              <form
                onSubmit={handleSubmit}
                className="mx-auto mt-7 grid max-w-4xl gap-4 rounded-2xl border border-white/15 bg-[#0d0a14]/90 p-4 shadow-2xl backdrop-blur-xl sm:grid-cols-[1fr_1fr_auto] sm:items-end sm:p-5"
              >
                <div>
                  <label
                    htmlFor="viewer-name"
                    className="mb-1.5 block text-xs font-semibold text-gray-200"
                  >
                    Your Name <span className="text-gray-500">(required)</span>
                  </label>
                  <input
                    id="viewer-name"
                    name="viewerName"
                    type="text"
                    autoComplete="name"
                    autoFocus
                    required
                    minLength={2}
                    maxLength={80}
                    value={viewerName}
                    onChange={(event) => {
                      setViewerName(event.target.value);
                      setStorageError("");
                    }}
                    placeholder="Enter your full name (required)..."
                    className="w-full rounded-lg border border-white/15 bg-[#070709] px-3 py-2.5 text-sm text-white placeholder-gray-500 outline-none transition-colors focus:border-[#00F0FF]/70"
                  />
                </div>
                <div>
                  <label
                    htmlFor="viewer-company"
                    className="mb-1.5 block text-xs font-semibold text-gray-200"
                  >
                    Company / Team <span className="text-gray-500">(optional)</span>
                  </label>
                  <input
                    id="viewer-company"
                    name="viewerCompany"
                    type="text"
                    autoComplete="organization"
                    maxLength={80}
                    value={viewerCompany}
                    onChange={(event) => {
                      setViewerCompany(event.target.value);
                      setStorageError("");
                    }}
                    placeholder="Company / Team (optional)"
                    className="w-full rounded-lg border border-white/15 bg-[#070709] px-3 py-2.5 text-sm text-white placeholder-gray-500 outline-none transition-colors focus:border-[#00F0FF]/70"
                  />
                </div>
                <button
                  type="submit"
                  disabled={viewerName.trim().length < 2}
                  className="rounded-lg bg-[#E50914] px-4 py-2.5 text-sm font-bold text-white shadow-[0_0_18px_rgba(229,9,20,0.35)] transition-colors hover:bg-[#ff1622] disabled:cursor-not-allowed disabled:opacity-50 sm:min-w-48"
                >
                  Enter Portfolio →
                </button>
                {storageError && (
                  <p role="alert" className="text-xs text-[#ff7b82] sm:col-span-3">
                    {storageError}
                  </p>
                )}
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
