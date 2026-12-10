"use client";

import { ChevronLeft, ChevronRight, Sparkles, Star } from "lucide-react";
import React, { useRef } from "react";
import { PortfolioItem, SeasonCollection } from "@/data/portfolio";
import { TiltCard3D } from "./TiltCard3D";

interface SeasonRowProps {
  season: SeasonCollection;
  isPrioritized?: boolean;
  isActiveSection?: boolean;
  isPulsing?: boolean;
  onSelectItem: (item: PortfolioItem) => void;
}

export function SeasonRow({
  season,
  isPrioritized = false,
  isActiveSection = false,
  isPulsing = false,
  onSelectItem,
}: SeasonRowProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  const scrollByAmount = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 360, behavior: "smooth" });
  };

  const seasonHeadingColor =
    season.accent === "crimson"
      ? "text-[#ff6b73]"
      : season.accent === "gold"
      ? "text-[#F5C518]"
      : "text-[#00F0FF]";

  const pulseRingClass =
    season.accent === "crimson"
      ? "bg-[#E50914]/[0.1] ring-2 ring-[#E50914]/85 shadow-[0_0_45px_rgba(229,9,20,0.3)]"
      : season.accent === "gold"
      ? "bg-[#F5C518]/[0.08] ring-2 ring-[#F5C518]/80 shadow-[0_0_45px_rgba(245,197,24,0.24)]"
      : "bg-[#00F0FF]/[0.08] ring-2 ring-[#00F0FF]/80 shadow-[0_0_45px_rgba(0,240,255,0.24)]";

  const activeRingClass =
    season.accent === "crimson"
      ? "bg-[#E50914]/[0.04] ring-1 ring-[#E50914]/45"
      : season.accent === "gold"
      ? "bg-[#F5C518]/[0.03] ring-1 ring-[#F5C518]/40"
      : "bg-[#00F0FF]/[0.03] ring-1 ring-[#00F0FF]/40";

  return (
    <section
      id={`season-${season.seasonNumber}`}
      className={`w-full scroll-mt-20 rounded-2xl p-3 transition-all duration-500 sm:p-4 ${
        isPulsing
          ? pulseRingClass
          : isActiveSection
          ? activeRingClass
          : "bg-[#070709]/35"
      }`}
    >
      <div className="mb-3 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <span
              className={`font-mono text-[11px] font-bold uppercase tracking-[0.2em] ${seasonHeadingColor}`}
            >
              Season 0{season.seasonNumber} &bull; {season.items.length} Episodes
            </span>
            {isPrioritized && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#F5C518]/45 bg-[#F5C518]/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F5C518]">
                <Sparkles className="h-3 w-3" />
                Recommended
              </span>
            )}
          </div>
          <h2 className="text-lg font-extrabold tracking-tight text-white sm:text-xl">
            {season.title}
          </h2>
          <p className="mt-1 line-clamp-2 text-xs text-gray-400">
            {season.tagline}
          </p>
        </div>

        <div className="flex flex-shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => scrollByAmount(-1)}
            aria-label={`Scroll ${season.title} left`}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#12131a]/85 text-gray-200 transition-colors hover:border-[#00F0FF] hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount(1)}
            aria-label={`Scroll ${season.title} right`}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#12131a]/85 text-gray-200 transition-colors hover:border-[#00F0FF] hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollerRef}
        className="no-scrollbar flex snap-x snap-mandatory gap-3.5 overflow-x-auto pb-2 pt-1"
      >
        {season.items.map((item) => {
          const cardAccent =
            item.domain === "offensive"
              ? "crimson"
              : item.domain === "career"
              ? "gold"
              : "cyan";

          const badgeCls =
            cardAccent === "crimson"
              ? "border-[#E50914]/40 bg-[#E50914]/15 text-[#ff6b73]"
              : cardAccent === "gold"
              ? "border-[#F5C518]/40 bg-[#F5C518]/10 text-[#F5C518]"
              : "border-[#00F0FF]/35 bg-[#00F0FF]/10 text-[#00F0FF]";

          return (
            <div
              key={item.id}
              data-presenter-hint={`${item.episodeCode}: ${item.title}`}
              className="min-w-[265px] max-w-[295px] flex-shrink-0 snap-start sm:min-w-[285px] sm:max-w-[305px]"
            >
              <TiltCard3D
                accent={cardAccent}
                onClick={() => onSelectItem(item)}
                ariaLabel={`Open ${item.episodeCode}: ${item.title}`}
                className="h-full p-5"
              >
                <div className="flex h-full min-h-[228px] flex-col justify-between gap-3.5">
                  <div>
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span
                        className={`rounded border px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${badgeCls}`}
                      >
                        {item.episodeCode} &bull; {item.badgeText}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#F5C518]">
                        <Star className="h-3 w-3 fill-[#F5C518]" />
                        {item.rating}
                      </span>
                    </div>

                    <h3 className="text-base font-bold leading-snug text-white transition-colors group-hover:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-gray-300">
                      {item.subtitle}
                    </p>
                  </div>

                  <div>
                    <div className="mb-3 flex flex-wrap gap-1.5">
                      {item.techCast.slice(0, 3).map((tech) => (
                        <span
                          key={tech}
                          className="rounded border border-white/10 bg-[#070709]/80 px-2 py-0.5 font-mono text-[10px] text-gray-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between border-t border-white/10 pt-2.5 text-[11px]">
                      <span className="font-semibold text-[#F5C518]">
                        {item.matchScore}
                      </span>
                      <span className="font-mono text-gray-400 group-hover:text-white">
                        {item.timeframe} &bull; Play →
                      </span>
                    </div>
                  </div>
                </div>
              </TiltCard3D>
            </div>
          );
        })}
      </div>
    </section>
  );
}
