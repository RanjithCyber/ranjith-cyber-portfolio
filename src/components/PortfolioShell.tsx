"use client";

import { ExternalLink, Filter, Search, ShieldCheck, Terminal } from "lucide-react";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  getPortfolioItemById,
  HERO_DATA,
  PortfolioItem,
  PROFILE_GATE_OPTIONS,
  SEASONS,
} from "@/data/portfolio";
import {
  getSavedProfileRole,
  getSavedViewerName,
  initSessionTelemetry,
  ProfileRole,
  trackResumeDownload,
  updateTelemetryProfileRole,
} from "@/utils/telemetry";
import { CaseStudyModal } from "./CaseStudyModal";
import {
  CenterInteractivePresenter,
  ExplorationTarget,
  PresenterSceneState,
  SeasonNumber,
} from "./CenterInteractivePresenter";
import { ContactDrawer } from "./ContactDrawer";
import { CyberCanvasBackdrop } from "./CyberCanvasBackdrop";
import { CyberLoaderOverlay } from "./CyberLoaderOverlay";
import { HeroBillboard } from "./HeroBillboard";
import { ProfileGateModal } from "./ProfileGateModal";
import { SeasonRow } from "./SeasonRow";
import { TopFiveCarousel } from "./TopFiveCarousel";
import { TopNav } from "./TopNav";

type DomainFilter = "all" | "offensive" | "defensive" | "engineering" | "career";

const subscribeHydration = () => () => {};
const PROFILE_EVENT = "rcc-profile-role-change";

function subscribeProfileRole(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(PROFILE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(PROFILE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function PortfolioShell() {
  const isHydrated = useSyncExternalStore(
    subscribeHydration,
    () => true,
    () => false
  );
  const storedRole = useSyncExternalStore(
    subscribeProfileRole,
    getSavedProfileRole,
    () => undefined
  );
  const storedViewerName = useSyncExternalStore(
    subscribeProfileRole,
    getSavedViewerName,
    () => undefined
  );
  const [selectedRoleOverride, setSelectedRoleOverride] = useState<
    ProfileRole | undefined
  >(undefined);
  const [viewerNameOverride, setViewerNameOverride] = useState<
    string | undefined
  >(undefined);
  const [gateForcedOpen, setGateForcedOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<PortfolioItem | null>(null);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [resumeDownloading, setResumeDownloading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [domainFilter, setDomainFilter] = useState<DomainFilter>("all");
  const [activeSection, setActiveSection] = useState<string | undefined>(
    undefined
  );
  const [pulseSection, setPulseSection] = useState<string | undefined>(
    undefined
  );
  const [activeExploration, setActiveExploration] =
    useState<ExplorationTarget | null>(null);
  const [hasEngaged, setHasEngaged] = useState(false);
  const [bootComplete, setBootComplete] = useState(false);
  const [observedSeason, setObservedSeason] = useState<SeasonNumber | null>(
    null
  );
  const pulseTimerRef = useRef<number | null>(null);
  const scrollLockUntilRef = useRef<number>(0);

  const activeRole = selectedRoleOverride ?? storedRole;
  const activeViewerName = viewerNameOverride ?? storedViewerName;
  const hasUnlockedGate =
    isHydrated && bootComplete && Boolean(activeRole && activeViewerName);
  const showProfileGate =
    isHydrated &&
    bootComplete &&
    (!activeRole || !activeViewerName || gateForcedOpen);

  useEffect(() => {
    void initSessionTelemetry();
    return () => {
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current);
      }
    };
  }, []);

  // Lock background page scroll on mobile & desktop whenever loader, name gate, modal, or drawer is open
  const isOverlayOpen =
    !bootComplete || showProfileGate || Boolean(selectedItem) || isContactOpen;

  useEffect(() => {
    if (typeof document === "undefined") return;
    if (!isOverlayOpen) return;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [isOverlayOpen]);

  // Stand up & walk forward when scrolling past Hero, and track active Season 1..6 for character poses
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleScrollEngagement = () => {
      if (!bootComplete || showProfileGate) return;
      if (window.scrollY > 110) {
        setHasEngaged(true);
      }
      const season1El = document.getElementById("season-1");
      if (season1El) {
        const top = season1El.getBoundingClientRect().top;
        if (top > window.innerHeight * 0.72) {
          setObservedSeason(null);
        }
      }
    };

    window.addEventListener("scroll", handleScrollEngagement, { passive: true });

    const seasonElements = [1, 2, 3, 4, 5, 6]
      .map((num) => ({
        num: num as SeasonNumber,
        el: document.getElementById(`season-${num}`),
      }))
      .filter((entry): entry is { num: SeasonNumber; el: HTMLElement } =>
        Boolean(entry.el)
      );

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          const parsed = Number.parseInt(
            visible[0].target.id.replace("season-", ""),
            10
          );
          if (parsed >= 1 && parsed <= 6) {
            setHasEngaged(true);
            setObservedSeason(parsed as SeasonNumber);
          }
        }
      },
      {
        rootMargin: "-22% 0px -35% 0px",
        threshold: [0.15, 0.4, 0.7],
      }
    );

    for (const { el } of seasonElements) {
      observer.observe(el);
    }

    return () => {
      window.removeEventListener("scroll", handleScrollEngagement);
      observer.disconnect();
    };
  }, [domainFilter, searchQuery, bootComplete, showProfileGate]);

  useEffect(() => {
    if (!activeSection || typeof window === "undefined") return;

    const handleScroll = () => {
      if (Date.now() < scrollLockUntilRef.current) return;
      const el = document.getElementById(activeSection);
      if (!el) {
        setActiveSection(undefined);
        return;
      }
      const rect = el.getBoundingClientRect();
      const viewportHeight = window.innerHeight || 800;
      // Clear previous click highlight once the user scrolls away from that clicked section
      if (rect.bottom < 120 || rect.top > viewportHeight * 0.72) {
        setActiveSection(undefined);
        setActiveExploration((prev) => (prev?.kind === "season" ? null : prev));
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [activeSection]);

  const handleSelectProfile = useCallback(
    (role: ProfileRole, viewerName: string) => {
      setSelectedRoleOverride(role);
      setViewerNameOverride(viewerName);
      setGateForcedOpen(false);
      setHasEngaged(true);
      void updateTelemetryProfileRole(role, viewerName).then(() => {
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event(PROFILE_EVENT));
        }
      });
    },
    []
  );

  const handleDownloadResume = () => {
    setResumeDownloading(true);
    setHasEngaged(true);
    void trackResumeDownload();

    const link = document.createElement("a");
    link.href = HERO_DATA.resumePath;
    link.download = "Ranjith_A_Cybersecurity_Resume.pdf";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    window.setTimeout(() => {
      setResumeDownloading(false);
    }, 800);
  };

  const handleSelectItem = useCallback((item: PortfolioItem) => {
    setSelectedItem(item);
    setHasEngaged(true);
    setActiveExploration({
      label: item.title,
      detail: `${item.episodeCode} • ${item.badgeText}`,
      kind: "episode",
    });
  }, []);

  const handleCloseModal = useCallback(() => {
    setSelectedItem(null);
    setActiveExploration((prev) => (prev?.kind === "episode" ? null : prev));
  }, []);

  const handlePlayFeatured = () => {
    const featured = getPortfolioItemById(HERO_DATA.featuredItemId);
    if (featured) {
      handleSelectItem(featured);
    }
  };

  const prioritizedSeasonSet = useMemo(() => {
    const opt = PROFILE_GATE_OPTIONS.find((p) => p.role === activeRole);
    return opt?.prioritizedSeasons ?? [1, 2, 3, 4, 5, 6];
  }, [activeRole]);

  const orderedAndFilteredSeasons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return [...SEASONS]
      .sort((a, b) => a.seasonNumber - b.seasonNumber)
      .map((season) => {
        const items = season.items.filter((item) => {
          const matchesDomain =
            domainFilter === "all" || item.domain === domainFilter;
          if (!matchesDomain) return false;
          if (!q) return true;
          const haystack = [
            item.title,
            item.subtitle,
            item.synopsis,
            item.badgeText,
            item.timeframe,
            ...item.techCast,
          ]
            .join(" ")
            .toLowerCase();
          return haystack.includes(q);
        });
        return { ...season, items };
      })
      .filter((s) => s.items.length > 0);
  }, [searchQuery, domainFilter]);

  const handleNavigateSection = useCallback((sectionId: string) => {
    setDomainFilter("all");
    setSearchQuery("");
    scrollLockUntilRef.current = Date.now() + 900;
    setActiveSection(sectionId === "top" ? undefined : sectionId);
    setPulseSection(sectionId === "top" ? undefined : sectionId);

    if (sectionId !== "top") {
      setHasEngaged(true);
    }

    if (sectionId === "top") {
      setActiveExploration(null);
      setObservedSeason(null);
    } else if (sectionId === "top-5") {
      setObservedSeason(null);
      setActiveExploration({
        label: "Top 5 Flagship Builds",
        detail: "Featured Security Engineering & CTF Highlights",
        kind: "season",
      });
    } else {
      const seasonNum = Number.parseInt(sectionId.replace("season-", ""), 10);
      const matchedSeason = SEASONS.find((s) => s.seasonNumber === seasonNum);
      if (matchedSeason) {
        if (seasonNum >= 1 && seasonNum <= 6) {
          setObservedSeason(seasonNum as SeasonNumber);
        }
        setActiveExploration({
          label: matchedSeason.title,
          detail: `${matchedSeason.items.length} Episodes`,
          kind: "season",
        });
      }
    }

    if (pulseTimerRef.current !== null) {
      window.clearTimeout(pulseTimerRef.current);
    }
    if (sectionId !== "top") {
      pulseTimerRef.current = window.setTimeout(() => {
        setPulseSection(undefined);
      }, 1200);
    }

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        const target = document.getElementById(sectionId);
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
          if (window.location.hash !== `#${sectionId}`) {
            window.history.replaceState(null, "", `#${sectionId}`);
          }
        }
      });
    });
  }, []);

  const topTwoPriority = useMemo(() => {
    if (!activeRole || activeRole === "Friend / Guest") return new Set<number>();
    return new Set(prioritizedSeasonSet.slice(0, 2));
  }, [activeRole, prioritizedSeasonSet]);

  const presenterSceneState = useMemo<PresenterSceneState>(() => {
    if (selectedItem) {
      return {
        mode: "pointing",
        title: selectedItem.title,
        subtitle: selectedItem.episodeCode,
      };
    }
    if (observedSeason) {
      const seasonObj = SEASONS.find((s) => s.seasonNumber === observedSeason);
      return {
        mode: "season",
        seasonNumber: observedSeason,
        seasonTitle: seasonObj?.title ?? `Season ${observedSeason}`,
      };
    }
    if (hasEngaged) {
      return { mode: "standing" };
    }
    return { mode: "seated" };
  }, [selectedItem, observedSeason, hasEngaged]);

  const handleBootComplete = useCallback(() => {
    setBootComplete(true);
  }, []);

  return (
    <div className="relative min-h-screen bg-[#070709] text-[#f5f7fa]">
      <CyberLoaderOverlay onComplete={handleBootComplete} />

      <ProfileGateModal
        isOpen={showProfileGate}
        initialName={activeViewerName}
        onSelectProfile={handleSelectProfile}
      />

      {/* Strict 3-stage sequence: render the centerpiece + main portfolio ONLY after Loader & HR/SOC/Friend Gate complete */}
      {hasUnlockedGate && (
        <>
          {/* Fixed 3D Particle Grid + Centered Studio Presenter Behind Entire Page */}
          <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
            <CyberCanvasBackdrop />
            <CenterInteractivePresenter sceneState={presenterSceneState} />
          </div>

          <div className="relative z-10">
            <TopNav
          activeRole={activeRole}
          viewerName={activeViewerName}
          activeSection={activeSection}
          pulseSection={pulseSection}
          onOpenProfileGate={() => {
            setHasEngaged(true);
            setGateForcedOpen(true);
          }}
          onOpenContactDrawer={() => {
            setHasEngaged(true);
            setIsContactOpen(true);
          }}
          onDownloadResume={handleDownloadResume}
          onNavigateSection={handleNavigateSection}
        />

        <main
          className={
            selectedItem
              ? "pointer-events-none opacity-0 transition-opacity duration-150 md:pointer-events-auto md:opacity-100"
              : "opacity-100 transition-opacity duration-150"
          }
        >
          <HeroBillboard
            activeRole={activeRole}
            viewerName={activeViewerName}
            resumeDownloading={resumeDownloading}
            activeExploration={activeExploration}
            onClearExploration={() => setActiveExploration(null)}
            onPlayFeatured={handlePlayFeatured}
            onDownloadResume={handleDownloadResume}
            onOpenContactDrawer={() => {
              setHasEngaged(true);
              setIsContactOpen(true);
            }}
          />

          {/* Flanked Workspace: All content sits cleanly in Left (cols 1-4) & Right (cols 9-12), keeping Center (cols 5-8) 100% open for viewing the studio animation */}
          <div className="mx-auto max-w-[1460px] px-4 py-8 sm:px-6 lg:px-8">
            {/* Row 1: Top 5 Flagship Builds (Left) & Stream Filter + Direct Dispatch (Right) */}
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
              <div className="lg:col-span-4 lg:col-start-1">
                <TopFiveCarousel
                  isActiveSection={activeSection === "top-5"}
                  isPulsing={pulseSection === "top-5"}
                  onSelectItem={handleSelectItem}
                />
              </div>

              <div className="space-y-5 lg:col-span-4 lg:col-start-9">
                {/* Stream Filter & Search Bar */}
                <section
                  aria-label="Filter Seasons and Episodes"
                  className="rounded-2xl border border-white/15 bg-[#0d0a14]/92 p-4 md:bg-[#0d0a14]/65 md:backdrop-blur-md"
                >
                  <div className="mb-3 flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-gray-300">
                    <Filter className="h-3.5 w-3.5 text-[#00F0FF]" />
                    Stream Filter &amp; Search
                  </div>

                  <div className="relative mb-3 w-full">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search CVE, Kafka, CEH, pwn..."
                      aria-label="Search portfolio episodes"
                      className="w-full rounded-lg border border-white/15 bg-[#070709]/80 py-2 pl-9 pr-3 text-xs text-white placeholder-gray-500 focus:border-[#00F0FF] focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        { id: "all", label: "All 6 Seasons" },
                        { id: "defensive", label: "Defensive / SOC" },
                        { id: "offensive", label: "Offensive / CTFs" },
                        { id: "engineering", label: "Engineering" },
                        { id: "career", label: "Internships & GRC" },
                      ] as Array<{ id: DomainFilter; label: string }>
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => {
                          setHasEngaged(true);
                          setDomainFilter(tab.id);
                          if (tab.id === "all") {
                            setActiveExploration(null);
                          } else {
                            setActiveExploration({
                              label: tab.label,
                              detail: "Filtered Stream View",
                              kind: "season",
                            });
                          }
                        }}
                        className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-all ${
                          domainFilter === tab.id
                            ? "bg-[#E50914] text-white shadow-[0_0_16px_rgba(229,9,20,0.45)]"
                            : "border border-white/10 bg-[#070709]/80 text-gray-300 hover:border-white/25 hover:text-white"
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </section>

                {/* Direct Dispatch CTA Card */}
                <section
                  id="dispatch"
                  className="rounded-2xl border border-[#00F0FF]/25 bg-gradient-to-br from-[#100d17]/94 to-[#1a0d12]/94 p-5 md:from-[#100d17]/75 md:to-[#1a0d12]/75 md:backdrop-blur-md"
                >
                  <div className="mb-1.5 inline-flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#00F0FF]">
                    <Terminal className="h-3.5 w-3.5" />
                    Recruiter &amp; Lead Check-In
                  </div>
                  <h2 className="text-lg font-black text-white">
                    Ready to Discuss SOC, CTI, or Security Engineering?
                  </h2>
                  <p className="mt-1.5 text-xs text-gray-300">
                    Drop your name, organization, and message to update your
                    session alert in-place.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setHasEngaged(true);
                      setIsContactOpen(true);
                    }}
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#E50914] px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_0_22px_rgba(229,9,20,0.45)] transition-transform hover:scale-[1.01] hover:bg-[#ff1622]"
                  >
                    Open Direct Dispatch
                  </button>
                </section>
              </div>
            </div>

            {/* Seasons 1–6 Flanked Left (1, 3, 5) & Right (2, 4, 6), leaving Center (cols 5-8) clear */}
            <div className="mt-10 grid grid-cols-1 gap-y-8 lg:grid-cols-12 lg:gap-x-6">
              {orderedAndFilteredSeasons.length > 0 ? (
                orderedAndFilteredSeasons.map((season, idx) => {
                  const flankCol =
                    idx % 2 === 0
                      ? "lg:col-span-4 lg:col-start-1"
                      : "lg:col-span-4 lg:col-start-9";
                  return (
                    <div key={season.seasonNumber} className={flankCol}>
                      <SeasonRow
                        season={season}
                        isPrioritized={topTwoPriority.has(season.seasonNumber)}
                        isActiveSection={
                          activeSection === `season-${season.seasonNumber}`
                        }
                        isPulsing={
                          pulseSection === `season-${season.seasonNumber}`
                        }
                        onSelectItem={handleSelectItem}
                      />
                    </div>
                  );
                })
              ) : (
                <div className="rounded-2xl border border-white/10 bg-[#12131a]/80 p-8 text-center backdrop-blur-md lg:col-span-4 lg:col-start-1">
                  <p className="text-sm font-semibold text-white">
                    No episodes matched &ldquo;{searchQuery}&rdquo; in this
                    filter.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setDomainFilter("all");
                    }}
                    className="mt-4 rounded-lg bg-[#E50914] px-4 py-2 text-xs font-bold text-white"
                  >
                    Reset Stream Filters
                  </button>
                </div>
              )}
            </div>
          </div>
        </main>

      <footer
        id="security-policy"
        className="border-t border-white/10 bg-[#070709]/95 py-8 text-xs text-gray-400 md:bg-[#070709]/75 md:backdrop-blur-sm"
      >
        <div className="mx-auto flex max-w-[1460px] flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#00F0FF]" />
            <span>
              {HERO_DATA.name} ({HERO_DATA.gender}) &bull; {HERO_DATA.email} &bull;{" "}
              {HERO_DATA.phone}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href={HERO_DATA.githubProfile}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-gray-300 hover:text-white"
            >
              GitHub
              <ExternalLink className="h-3 w-3" />
            </a>
            <a
              href="/.well-known/security.txt"
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-300 hover:text-[#00F0FF]"
            >
              security.txt (RFC 9116)
            </a>
          </div>
        </div>
      </footer>

      <CaseStudyModal
        item={selectedItem}
        onClose={handleCloseModal}
      />

            <ContactDrawer
              isOpen={isContactOpen}
              defaultName={activeViewerName}
              onClose={() => setIsContactOpen(false)}
            />
          </div>
        </>
      )}
    </div>
  );
}
