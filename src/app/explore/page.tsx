"use client";

import React, { Suspense, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  Bookmark,
  CheckCircle2,
  Film,
  MapPin,
  Mountain,
  Play,
  RotateCcw,
  Search,
  Snowflake,
  Star,
  X,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";
import { CategorySlug, Destination } from "@/types/hava";
import { cn } from "@/lib/utils";

const MiniMap = dynamic(
  () => import("@/components/map/UzbekistanLeafletMap"),
  { ssr: false }
);

const FILTER_TABS: ("all" | CategorySlug)[] = [
  "all",
  "city",
  "mountain",
  "historical",
  "lake",
  "nature",
  "resort",
];

function ExploreContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCategory =
    (searchParams.get("category") as "all" | CategorySlug) || "all";

  const { t, locale, pick } = useLanguage();
  const {
    role,
    destinations,
    reels,
    savedDestinationIds,
    visitedDestinationIds,
    toggleSaveDestination,
    toggleVisitedDestination,
    recentSearches,
    addRecentSearch,
  } = useAppState();

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"all" | CategorySlug>(
    initialCategory
  );
  const [activeModalDest, setActiveModalDest] = useState<Destination | null>(
    null
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return destinations.filter((d) => {
      if (category !== "all" && d.category !== category) return false;
      if (!q) return true;
      return [
        d.name.uz,
        d.name.ru,
        d.name.en,
        d.region.uz,
        d.region.ru,
        d.region.en,
        d.description[locale],
      ]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [destinations, query, category, locale]);

  const modalReels = activeModalDest
    ? reels.filter((r) => r.destinationSlug === activeModalDest.slug)
    : [];

  return (
    <div className="mx-auto max-w-5xl px-3 py-4 sm:px-6 sm:py-6 space-y-5">
      {/* Sticky Pro Search Bar */}
      <div className="frost-glass rounded-3xl p-3.5 sm:p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold">
              {t.explore.title}
            </h1>
            <p className="text-[11px] sm:text-xs opacity-70">
              {t.explore.subtitle}
            </p>
          </div>
          <Link
            href="/map"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-amber-400 px-3.5 py-2 text-xs font-bold text-slate-950"
          >
            <MapPin className="h-3.5 w-3.5" />
            {t.explore.viewOnMap}
          </Link>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (query.trim()) addRecentSearch(query);
          }}
          className="relative"
        >
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sky-300" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.explore.searchPlaceholder}
            className="w-full rounded-2xl border border-white/15 bg-slate-950/45 py-3 pl-10 pr-9 text-sm outline-none focus:border-sky-300/60"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </form>

        {/* Quick Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {FILTER_TABS.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition",
                  active
                    ? "bg-sky-300 text-slate-950"
                    : "bg-white/5 opacity-75 hover:opacity-100"
                )}
              >
                {t.categories[cat]}
              </button>
            );
          })}
        </div>

        {/* Recent / Quick Tashkent chips */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="opacity-55 mr-1">{t.explore.recentSearches}:</span>
          {recentSearches.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setQuery(item)}
              className="rounded-full border border-white/10 px-2.5 py-0.5 opacity-80 hover:border-sky-300/40"
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between px-1 text-xs">
        <span className="font-semibold text-sky-300">
          {results.length} {t.explore.resultsCount}
        </span>
        {(query || category !== "all") && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("all");
            }}
            className="inline-flex items-center gap-1 opacity-70 hover:opacity-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t.explore.resetFilters}
          </button>
        )}
      </div>

      {/* INSTAGRAM EXPLORE PHOTO GRID (Tap photo -> Description + Videos + Map Modal!) */}
      {results.length === 0 ? (
        <div className="frost-glass rounded-3xl p-10 text-center space-y-3">
          <p className="font-bold">{t.explore.emptyTitle}</p>
          <p className="text-xs opacity-70">{t.explore.emptyDesc}</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4">
          {results.map((dest) => (
            <button
              key={dest.id}
              type="button"
              onClick={() => setActiveModalDest(dest)}
              className="group relative aspect-[4/5] overflow-hidden rounded-2xl sm:rounded-3xl border border-sky-200/15 text-left shadow-lg"
            >
              <img
                src={dest.coverImage}
                alt={pick(dest.name)}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />

              {/* Top badges */}
              <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between gap-1">
                {dest.isTashkentTop ? (
                  <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold text-slate-950">
                    {t.explore.tashkentBadge}
                  </span>
                ) : (
                  <span />
                )}
                <span className="inline-flex items-center gap-0.5 rounded-full bg-slate-950/65 px-2 py-0.5 text-[10px] font-semibold text-sky-200 backdrop-blur-md">
                  <Snowflake className="h-2.5 w-2.5 text-sky-300" />
                  {dest.winterTempC}°C
                </span>
              </div>

              {/* Bottom caption */}
              <div className="absolute bottom-2.5 inset-x-3 text-white space-y-0.5">
                <div className="text-[10px] text-sky-200/90 flex items-center gap-1">
                  <MapPin className="h-2.5 w-2.5 text-amber-400" />
                  {pick(dest.region)}
                </div>
                <h3 className="font-display text-xs sm:text-sm font-bold leading-tight">
                  {pick(dest.name)}
                </h3>
                <div className="text-[10px] opacity-70 hidden sm:block">
                  {t.explore.tapForDetails}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* RICH DESTINATION POPUP: TA'RIF + VIDEOLAR + XARITA */}
      <AnimatePresence>
        {activeModalDest && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveModalDest(null)}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 p-0 sm:p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 60, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="frost-glass relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-[2rem] sm:rounded-[2rem] p-4 sm:p-6 space-y-5 bg-[#0b1120]/95"
            >
              {/* Header Image */}
              <div className="relative h-56 sm:h-64 overflow-hidden rounded-2xl">
                <img
                  src={activeModalDest.coverImage}
                  alt={pick(activeModalDest.name)}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-transparent" />
                <button
                  type="button"
                  onClick={() => setActiveModalDest(null)}
                  className="absolute top-3 right-3 rounded-full bg-black/60 p-2 text-white"
                >
                  <X className="h-4 w-4" />
                </button>
                <div className="absolute bottom-3 left-4 right-4 text-white">
                  <div className="text-xs text-amber-300 flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {pick(activeModalDest.region)}
                  </div>
                  <h2 className="font-display text-2xl font-extrabold">
                    {pick(activeModalDest.name)}
                  </h2>
                </div>
              </div>

              {/* Action Buttons: Save, Visited, Full Page */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (role === "guest") router.push("/auth");
                    else toggleSaveDestination(activeModalDest.id);
                  }}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold",
                    savedDestinationIds.includes(activeModalDest.id)
                      ? "bg-amber-400 text-slate-950"
                      : "frost-glass"
                  )}
                >
                  <Bookmark className="h-3.5 w-3.5" />
                  {savedDestinationIds.includes(activeModalDest.id)
                    ? t.destination.saved
                    : t.destination.save}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (role === "guest") router.push("/auth");
                    else toggleVisitedDestination(activeModalDest.id);
                  }}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold",
                    visitedDestinationIds.includes(activeModalDest.id)
                      ? "bg-emerald-400 text-slate-950"
                      : "frost-glass"
                  )}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {visitedDestinationIds.includes(activeModalDest.id)
                    ? t.destination.visitedMark
                    : t.destination.visitedUnmark}
                </button>

                <Link
                  href={`/destinations/${activeModalDest.slug}`}
                  className="ml-auto inline-flex items-center gap-1 rounded-full bg-sky-300 px-4 py-2 text-xs font-bold text-slate-950"
                >
                  {t.home.exploreBtn}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {/* Telemetry Chips */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-2xl bg-white/5 p-2.5">
                  <Snowflake className="h-4 w-4 text-sky-300 mx-auto mb-0.5" />
                  <span className="font-bold">{activeModalDest.winterTempC}°C</span>
                </div>
                <div className="rounded-2xl bg-white/5 p-2.5">
                  <Mountain className="h-4 w-4 text-sky-300 mx-auto mb-0.5" />
                  <span className="font-bold">{activeModalDest.altitudeMeters}m</span>
                </div>
                <div className="rounded-2xl bg-white/5 p-2.5">
                  <Star className="h-4 w-4 text-amber-400 fill-amber-400 mx-auto mb-0.5" />
                  <span className="font-bold">{activeModalDest.rating.toFixed(1)}</span>
                </div>
              </div>

              {/* Description (Ta'rif) */}
              <div className="space-y-1.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-sky-300">
                  {t.destination.descriptionTitle}
                </h3>
                <p className="text-xs sm:text-sm opacity-90 leading-relaxed">
                  {pick(activeModalDest.description)}
                </p>
                <p className="text-xs opacity-70">
                  <strong>{t.destination.directions}:</strong>{" "}
                  {pick(activeModalDest.directions)}
                </p>
              </div>

              {/* Videos (Reels) for this place */}
              {modalReels.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                    <Film className="h-3.5 w-3.5" />
                    {t.destination.relatedReels}
                  </h3>
                  <div className="flex gap-3 overflow-x-auto pb-1">
                    {modalReels.map((r) => (
                      <Link
                        key={r.id}
                        href={`/reels?start=${r.id}`}
                        className="relative aspect-[9/16] w-28 shrink-0 overflow-hidden rounded-2xl border border-white/15 group"
                      >
                        <img
                          src={r.thumbnailUrl}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-slate-950/35 flex items-center justify-center">
                          <Play className="h-6 w-6 text-white fill-white" />
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Embedded Interactive Map */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" />
                  {t.destination.coordinates}
                </h3>
                <MiniMap
                  destinations={[activeModalDest]}
                  selectedId={activeModalDest.id}
                  onSelect={() => {}}
                  heightClass="h-52"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm">Loading...</div>}>
      <ExploreContent />
    </Suspense>
  );
}
