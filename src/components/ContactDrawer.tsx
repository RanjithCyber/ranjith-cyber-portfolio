"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Lock, Send, X } from "lucide-react";
import React, { useState } from "react";
import { submitContactDispatch } from "@/utils/telemetry";

interface ContactDrawerProps {
  isOpen: boolean;
  defaultName?: string;
  onClose: () => void;
}

export function ContactDrawer({
  isOpen,
  defaultName = "",
  onClose,
}: ContactDrawerProps) {
  const [name, setName] = useState(defaultName);
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const effectiveName = name || defaultName;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);

    if (!effectiveName.trim() || !message.trim()) {
      setStatusMsg({
        type: "error",
        text: "Please enter your name and dispatch message.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitContactDispatch({
        name: effectiveName.trim(),
        company: company.trim(),
        role: role.trim(),
        message: message.trim(),
      });

      if (!result.ok) {
        setStatusMsg({
          type: "error",
          text: result.error || "Unable to deliver dispatch.",
        });
        return;
      }

      setStatusMsg({
        type: "success",
        text: "Dispatch delivered! Your active session alert has been updated in-place.",
      });
      setMessage("");
    } catch {
      setStatusMsg({
        type: "error",
        text: "Network error while sending dispatch.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="contact-drawer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dispatch-drawer-title"
        >
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-l border-white/15 bg-[#12131a] p-6 shadow-2xl"
          >
            <div>
              <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <div className="mb-1 flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#00F0FF]">
                    <Lock className="h-3.5 w-3.5" />
                    Direct Dispatch / Session Check-In
                  </div>
                  <h2
                    id="dispatch-drawer-title"
                    className="text-xl font-extrabold text-white"
                  >
                    Connect With Ranjith A
                  </h2>
                  <p className="mt-1 text-xs text-gray-400">
                    Drop your name, organization, or interview note. Updates your
                    session telemetry cleanly in-place with zero duplicate alerts.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close dispatch drawer"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#070709] text-gray-300 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="dispatch-name"
                    className="mb-1.5 block text-xs font-semibold text-gray-200"
                  >
                    Your Name <span className="text-[#E50914]">*</span>
                  </label>
                  <input
                    id="dispatch-name"
                    type="text"
                    maxLength={80}
                    required
                    value={effectiveName}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Priya Nair"
                    className="w-full rounded-lg border border-white/15 bg-[#070709] px-3.5 py-2.5 text-sm text-white placeholder-gray-500 focus:border-[#00F0FF] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="dispatch-company"
                    className="mb-1.5 block text-xs font-semibold text-gray-200"
                  >
                    Company / Organization
                  </label>
                  <input
                    id="dispatch-company"
                    type="text"
                    maxLength={80}
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g., CrowdStrike / TCS / Security Team"
                    className="w-full rounded-lg border border-white/15 bg-[#070709] px-3.5 py-2.5 text-sm text-white placeholder-gray-500 focus:border-[#00F0FF] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="dispatch-role"
                    className="mb-1.5 block text-xs font-semibold text-gray-200"
                  >
                    Role / Opportunity
                  </label>
                  <input
                    id="dispatch-role"
                    type="text"
                    maxLength={80}
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="e.g., SOC Analyst L1 / Security Engineer"
                    className="w-full rounded-lg border border-white/15 bg-[#070709] px-3.5 py-2.5 text-sm text-white placeholder-gray-500 focus:border-[#00F0FF] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="dispatch-message"
                    className="mb-1.5 block text-xs font-semibold text-gray-200"
                  >
                    Message <span className="text-[#E50914]">*</span>
                  </label>
                  <textarea
                    id="dispatch-message"
                    rows={4}
                    maxLength={800}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share interview availability, role details, or feedback..."
                    className="w-full resize-none rounded-lg border border-white/15 bg-[#070709] px-3.5 py-2.5 text-sm text-white placeholder-gray-500 focus:border-[#00F0FF] focus:outline-none"
                  />
                  <div className="mt-1 text-right font-mono text-[10px] text-gray-500">
                    {message.length}/800
                  </div>
                </div>

                {statusMsg && (
                  <div
                    role="status"
                    className={`flex items-start gap-2 rounded-lg border p-3 text-xs ${
                      statusMsg.type === "success"
                        ? "border-[#00F0FF]/40 bg-[#00F0FF]/10 text-[#00F0FF]"
                        : "border-[#E50914]/50 bg-[#E50914]/15 text-[#ff868d]"
                    }`}
                  >
                    {statusMsg.type === "success" && (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0" />
                    )}
                    <span>{statusMsg.text}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#E50914] px-4 py-3 text-sm font-bold text-white shadow-[0_0_24px_rgba(229,9,20,0.45)] transition-colors hover:bg-[#ff1622] disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  {submitting ? "Transmitting..." : "Send Direct Dispatch"}
                </button>
              </form>
            </div>

            <div className="mt-8 border-t border-white/10 pt-4 text-[11px] text-gray-400">
              Protected by same-origin validation, bounded JSON parsing, HTML
              entity escaping, and per-IP sliding-window rate limiting.
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
