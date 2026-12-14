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
      ? "bg-gradient-to-br from-[#E50914]/15 via-[#070709]/40 to-transparent shadow-[0_0_55px_rgba(229,9,20,0.28)]"
      : season.accent === "gold"
      ? "bg-gradient-to-br from-[#F5C518]/12 via-[#070709]/40 to-transparent shadow-[0_0_55px_rgba(245,197,24,0.22)]"
      : "bg-gradient-to-br from-[#D916A8]/14 via-[#070709]/40 to-transparent shadow-[0_0_55px_rgba(217,22,168,0.25)]";

  const activeRingClass =
    season.accent === "crimson"
      ? "bg-gradient-to-br from-[#E50914]/[0.07] via-[#070709]/30 to-transparent"
      : season.accent === "gold"
      ? "bg-gradient-to-br from-[#F5C518]/[0.06] via-[#070709]/30 to-transparent"
      : "bg-gradient-to-br from-[#00F0FF]/[0.06] via-[#070709]/30 to-transparent";

  return (
    <section
      id={`season-${season.seasonNumber}`}
      className={`season-lazy-section w-full scroll-mt-28 rounded-2xl p-3 transition-all duration-500 sm:p-4 md:scroll-mt-20 ${
        isPulsing
          ? pulseRingClass
          : isActiveSection
          ? activeRingClass
          : "bg-transparent"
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
        className="no-scrollbar carousel-fade-right flex gap-4 overflow-x-auto overscroll-x-contain pb-2 pr-4 pt-1 touch-pan-x touch-pan-y sm:snap-x sm:snap-proximity sm:pr-10"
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
              className="min-w-[275px] max-w-[300px] flex-shrink-0 snap-start sm:min-w-[295px] sm:max-w-[315px]"
            >
              <TiltCard3D
                accent={cardAccent}
                onClick={() => onSelectItem(item)}
                ariaLabel={`Open ${item.episodeCode}: ${item.title}`}
                className="h-full p-4 sm:p-5"
              >
                <div className="flex h-full min-h-[248px] flex-col justify-between gap-2.5">
                  <div>
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span
                        className={`rounded border px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${badgeCls}`}
                      >
                        {item.episodeCode} &bull; {item.badgeText}
                      </span>
                      <div className="flex flex-shrink-0 items-center gap-1.5">
                        {item.leaderboardRank && (
                          <span
                            title="Update final leaderboard rank in src/data/portfolio.ts once published"
                            className="rounded-full border border-dashed border-[#F5C518]/45 bg-[#F5C518]/10 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-[#F5C518]"
                          >
                            {item.leaderboardRank}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#F5C518]">
                          <Star className="h-3 w-3 fill-[#F5C518]" />
                          {item.rating}
                        </span>
                      </div>
                    </div>

                    <h3 className="line-clamp-2 text-[15px] font-bold leading-snug text-white transition-colors group-hover:text-white">
                      {item.title}
                    </h3>
                    {item.verificationBadges &&
                    item.verificationBadges.length > 0 ? (
                      <>
                        {item.roleLabel && (
                          <p className="mt-0.5 truncate font-mono text-[10px] font-semibold text-[#00F0FF]">
                            {item.roleLabel}
                          </p>
                        )}
                        <div className="mt-1 flex flex-wrap gap-1">
                          {item.verificationBadges.map((vBadge) => (
                            <span
                              key={vBadge}
                              className="inline-flex items-center rounded border border-[#00F0FF]/45 bg-[#00F0FF]/12 px-1.5 py-0.5 text-[9px] font-bold text-[#00F0FF]"
                            >
                              {vBadge}
                            </span>
                          ))}
                        </div>
                      </>
                    ) : (
                      <p className="mt-1 line-clamp-2 text-xs font-medium leading-snug text-gray-200">
                        {item.subtitle}
                      </p>
                    )}
                    <p className="mt-1.5 line-clamp-3 text-[11px] leading-relaxed text-gray-400">
                      {item.synopsis}
                    </p>
                  </div>

                  <div>
                    <div className="mb-2 flex flex-wrap items-center gap-1">
                      {item.techCast.slice(0, 3).map((tech) => (
                        <span
                          key={tech}
                          className="rounded border border-white/10 bg-[#070709]/80 px-1.5 py-0.5 font-mono text-[9.5px] text-gray-300"
                        >
                          {tech}
                        </span>
                      ))}
                      {item.techCast.length > 3 && (
                        <span
                          title={item.techCast.slice(3).join(", ")}
                          className="rounded border border-[#00F0FF]/25 bg-[#00F0FF]/10 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-[#00F0FF]"
                        >
                          +{item.techCast.length - 3}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between border-t border-white/10 pt-2 text-[11px]">
                      <span className="whitespace-nowrap font-semibold text-[#F5C518]">
                        {item.matchScore}
                      </span>
                      <span className="truncate pl-2 font-mono text-gray-400 group-hover:text-white">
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
