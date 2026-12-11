"use client";

import { ChevronLeft, ChevronRight, Flame, Star } from "lucide-react";
import React, { useRef } from "react";
import {
  getPortfolioItemById,
  PortfolioItem,
  TOP_FIVE_FLAGSHIP,
} from "@/data/portfolio";
import { TiltCard3D } from "./TiltCard3D";

interface TopFiveCarouselProps {
  isActiveSection?: boolean;
  isPulsing?: boolean;
  onSelectItem: (item: PortfolioItem) => void;
}

export function TopFiveCarousel({
  isActiveSection = false,
  isPulsing = false,
  onSelectItem,
}: TopFiveCarouselProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  const scrollByAmount = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 380, behavior: "smooth" });
  };

  return (
    <section
      id="top-5"
      className={`mobile-glass-section w-full min-w-0 scroll-mt-28 rounded-2xl p-3 transition-all duration-500 xl:scroll-mt-20 sm:p-4 ${
        isPulsing
          ? "bg-gradient-to-br from-[#E50914]/15 via-[#070709]/40 to-transparent shadow-[0_0_55px_rgba(229,9,20,0.28)]"
          : isActiveSection
          ? "bg-gradient-to-br from-[#E50914]/[0.07] via-[#070709]/30 to-transparent"
          : "bg-transparent"
      }`}
    >
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#E50914]">
            <Flame className="h-4 w-4" />
            Trending Now
          </div>
          <h2 className="text-xl font-extrabold tracking-tight text-white sm:text-2xl">
            Top 5 Flagship Builds
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollByAmount(-1)}
            aria-label="Scroll Top 5 left"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#12131a]/85 text-gray-200 transition-colors hover:border-[#E50914] hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount(1)}
            aria-label="Scroll Top 5 right"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#12131a]/85 text-gray-200 transition-colors hover:border-[#E50914] hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollerRef}
        className="no-scrollbar carousel-fade-right -mx-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 pt-1 lg:mx-0 lg:gap-4 lg:px-0 lg:pr-10"
      >
        {TOP_FIVE_FLAGSHIP.map((entry) => {
          const item = getPortfolioItemById(entry.itemId);
          if (!item) return null;

          const accent =
            item.domain === "offensive"
              ? "crimson"
              : item.domain === "career"
              ? "gold"
              : "cyan";

          return (
            <div
              key={entry.rank}
              data-presenter-hint={`Top #${entry.rank}: ${item.title}`}
              className="relative flex min-w-[290px] max-w-[290px] flex-shrink-0 snap-start items-end pl-10 lg:min-w-[295px] lg:max-w-[310px] lg:pl-12"
            >
              {/* Oversized Netflix-style outline number tucked behind 3D card */}
              <span
                aria-hidden="true"
                className="rank-outline pointer-events-none absolute -bottom-2 left-0 z-0 font-black leading-none tracking-tighter text-[115px] sm:text-[132px]"
              >
                {entry.rank}
              </span>

              <TiltCard3D
                accent={accent}
                onClick={() => onSelectItem(item)}
                ariaLabel={`Open Top ${entry.rank} Flagship Build: ${item.title}`}
                className="mobile-glass-card relative z-10 aspect-[4/3] w-full min-w-0 p-4 lg:aspect-auto lg:p-5"
              >
                <div className="flex h-full w-full min-w-0 min-h-0 flex-col justify-between gap-2 overflow-hidden lg:min-h-[218px] lg:gap-4">
                  <div className="w-full min-w-0 overflow-hidden">
                    <div className="mb-2 flex items-center justify-between gap-2 lg:mb-3">
                      <span
                        className={`min-w-0 truncate rounded px-2 py-0.5 text-[10px] font-black uppercase tracking-[0.16em] ${
                          accent === "crimson"
                            ? "bg-[#E50914]/20 text-[#ff6b73] border border-[#E50914]/40"
                            : "bg-[#00F0FF]/15 text-[#00F0FF] border border-[#00F0FF]/35"
                        }`}
                      >
                        #{entry.rank} &bull; {entry.highlightTag}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#F5C518]">
                        <Star className="h-3.5 w-3.5 fill-[#F5C518]" />
                        {item.rating}
                      </span>
                    </div>

                    <h3 className="line-clamp-2 break-words text-lg font-extrabold leading-snug text-white transition-colors group-hover:text-[#00F0FF]">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-1 text-xs leading-relaxed text-gray-300 lg:line-clamp-2">
                      {item.subtitle}
                    </p>
                  </div>

                  <div>
                    <div className="mb-2 flex flex-nowrap gap-1.5 overflow-hidden lg:mb-3 lg:flex-wrap lg:overflow-visible">
                      {item.techCast.slice(0, 3).map((tech, index) => (
                        <span
                          key={tech}
                          className={`max-w-[48%] truncate rounded border border-white/10 bg-[#070709]/80 px-2 py-0.5 font-mono text-[10px] text-gray-300 lg:max-w-none lg:overflow-visible lg:whitespace-normal lg:text-clip ${
                            index === 2 ? "hidden lg:inline-flex" : ""
                          }`}
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between border-t border-white/10 pt-2.5 text-[11px] font-semibold">
                      <span className="text-[#F5C518]">{item.matchScore}</span>
                      <span className="text-gray-300 group-hover:text-white">
                        Inspect Architecture →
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
