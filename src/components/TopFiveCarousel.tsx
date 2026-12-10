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
      className={`relative z-20 mx-auto -mt-14 max-w-7xl scroll-mt-20 rounded-2xl px-4 pb-10 pt-6 transition-all duration-500 sm:px-6 lg:px-8 ${
        isPulsing
          ? "bg-[#E50914]/[0.08] ring-2 ring-[#E50914]/80 shadow-[0_0_45px_rgba(229,9,20,0.28)]"
          : isActiveSection
          ? "bg-white/[0.02] ring-1 ring-[#E50914]/35"
          : ""
      }`}
    >
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <div className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#E50914]">
            <Flame className="h-4 w-4" />
            Trending Now
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Top 5 Flagship Builds
          </h2>
        </div>

        <div className="hidden items-center gap-2 sm:flex">
          <button
            type="button"
            onClick={() => scrollByAmount(-1)}
            aria-label="Scroll Top 5 left"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#12131a] text-gray-200 transition-colors hover:border-[#E50914] hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount(1)}
            aria-label="Scroll Top 5 right"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#12131a] text-gray-200 transition-colors hover:border-[#E50914] hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        ref={scrollerRef}
        className="no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 pt-2"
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
              className="relative flex min-w-[300px] snap-start items-end pl-12 sm:min-w-[355px] sm:pl-16"
            >
              {/* Oversized Netflix-style outline number tucked behind 3D card */}
              <span
                aria-hidden="true"
                className="rank-outline pointer-events-none absolute -bottom-3 left-0 z-0 font-black leading-none tracking-tighter text-[138px] sm:text-[165px]"
              >
                {entry.rank}
              </span>

              <TiltCard3D
                accent={accent}
                onClick={() => onSelectItem(item)}
                ariaLabel={`Open Top ${entry.rank} Flagship Build: ${item.title}`}
                className="relative z-10 w-full p-5"
              >
                <div className="flex h-full min-h-[218px] flex-col justify-between gap-4">
                  <div>
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-black uppercase tracking-[0.16em] ${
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

                    <h3 className="text-lg font-extrabold leading-snug text-white group-hover:text-[#00F0FF] transition-colors">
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
