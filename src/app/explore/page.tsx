"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  Bookmark,
  CheckCircle2,
  Film,
  Heart,
  List,
  Map as MapIcon,
  MapPin,
  MessageCircle,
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
import { HavaAiConcierge } from "@/components/ai/HavaAiConcierge";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { REGIONS_LIST } from "@/data/mockData";
import { rankFriendsForUser } from "@/lib/algorithm";
import { CategorySlug, Destination } from "@/types/hava";
import { cn } from "@/lib/utils";

const UzbekistanMap = dynamic(
  () => import("@/components/map/UzbekistanLeafletMap"),
  {
    ssr: false,
    loading: () => (
      <div className="hava-card h-[520px] rounded-2xl flex items-center justify-center text-sm opacity-65">
        Xarita yuklanmoqda...
      </div>
    ),
  }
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
    currentUser,
    destinations,
    reels,
    friends,
    followingUsernames,
    pendingFollowingUsernames,
    savedDestinationIds,
    visitedDestinationIds,
    toggleSaveDestination,
    toggleVisitedDestination,
    toggleFollowUser,
    addRecentSearch,
  } = useAppState();

  const [viewMode, setViewMode] = useState<"grid" | "map">("grid");
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("all");
  const [category, setCategory] = useState<"all" | CategorySlug>(
    initialCategory
  );
  const [sortBy, setSortBy] = useState<"popular" | "rating" | "coldest">(
    "popular"
  );
  const [activeModalDest, setActiveModalDest] = useState<Destination | null>(
    null
  );
  const [selectedMapDest, setSelectedMapDest] = useState<Destination | null>(
    destinations[0] ?? null
  );

  useEffect(() => {
    if (!activeModalDest) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveModalDest(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeModalDest]);

  const matchingPeople = useMemo(() => {
    if (!query.trim()) return [];
    return rankFriendsForUser(friends, {
      query,
      followingUsernames,
      homeCity: currentUser?.homeCity,
    }).slice(0, 4);
  }, [friends, query, followingUsernames, currentUser?.homeCity]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = destinations.filter((d) => {
      if (region !== "all" && d.regionKey !== region) return false;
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

    return [...list].sort((a, b) => {
      if (sortBy === "rating") return b.rating - a.rating;
      if (sortBy === "coldest") return a.winterTempC - b.winterTempC;
      return b.viewsCount - a.viewsCount;
    });
  }, [destinations, query, region, category, sortBy, locale]);

  const modalReels = activeModalDest
    ? reels.filter((r) => r.destinationSlug === activeModalDest.slug)
    : [];

  return (
    <div className="mx-auto max-w-7xl px-3 py-6 sm:px-6 space-y-6">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#0b1622] px-3 py-1 text-[11px] font-bold text-white">
            {t.nav.explore}
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            {locale === "uz" ? (
              <>
                O‘zbekiston{" "}
                <span className="text-[var(--hava-ice)]">sayohat</span>{" "}
                manzillari
              </>
            ) : (
              t.explore.title
            )}
          </h1>
        </div>
        <p className="text-xs sm:text-sm opacity-70 max-w-md">
          {t.explore.subtitle}
        </p>
      </div>

      {/* SAYR AI Concierge */}
      <HavaAiConcierge />

      {/* Category Chips */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {FILTER_TABS.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                "shrink-0 rounded-full px-4 py-2 text-xs font-bold transition border",
                active
                  ? "bg-[#0b1622] text-white border-[#0b1622]"
                  : "hava-card opacity-80 hover:opacity-100"
              )}
            >
              {t.categories[cat]}
            </button>
          );
        })}
      </div>

      {/* Filter Bar + List/Map Switcher */}
      <div className="grid gap-4 lg:grid-cols-12 items-stretch">
        <div className="hava-card lg:col-span-9 rounded-2xl p-4 space-y-3">
          <div className="grid gap-3 sm:grid-cols-12 items-end">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (query.trim()) addRecentSearch(query);
              }}
              className="sm:col-span-5 relative"
            >
              <label className="block text-[11px] font-semibold opacity-60 mb-1">
                {t.nav.explore}
              </label>
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 opacity-50" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.explore.searchPlaceholder}
                  className="w-full rounded-full border border-[var(--hava-border)] bg-[var(--hava-bg)] py-2.5 pl-10 pr-8 text-xs sm:text-sm outline-none focus:border-[var(--hava-ice)]"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 opacity-55"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </form>

            <label className="sm:col-span-4 block text-xs">
              <span className="block text-[11px] font-semibold opacity-60 mb-1">
                {t.explore.regionFilter}
              </span>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full rounded-full border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3.5 py-2.5 text-xs sm:text-sm outline-none"
              >
                <option value="all">{t.explore.allRegions}</option>
                {REGIONS_LIST.map((r) => (
                  <option key={r.key} value={r.key}>
                    {r[locale]}
                  </option>
                ))}
              </select>
            </label>

            <label className="sm:col-span-3 block text-xs">
              <span className="block text-[11px] font-semibold opacity-60 mb-1">
                {t.explore.sortLabel}
              </span>
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value as "popular" | "rating" | "coldest")
                }
                className="w-full rounded-full border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3.5 py-2.5 text-xs sm:text-sm outline-none"
              >
                <option value="popular">{t.explore.sortPopular}</option>
                <option value="rating">{t.explore.sortRating}</option>
                <option value="coldest">{t.explore.sortColdest}</option>
              </select>
            </label>
          </div>
        </div>

        {/* List / Map Switcher */}
        <div className="hava-card lg:col-span-3 rounded-2xl p-1.5 grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={cn(
              "flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs sm:text-sm font-bold transition",
              viewMode === "grid"
                ? "bg-[#0b1622] text-white shadow-sm"
                : "opacity-70 hover:opacity-100"
            )}
          >
            <List className="h-4 w-4" />
            <span>Ro‘yxat</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("map")}
            className={cn(
              "flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs sm:text-sm font-bold transition",
              viewMode === "map"
                ? "bg-[#0b1622] text-white shadow-sm"
                : "opacity-70 hover:opacity-100"
            )}
          >
            <MapIcon className="h-4 w-4" />
            <span>{t.nav.map}</span>
          </button>
        </div>
      </div>

      {/* Matching People & Businesses */}
      {matchingPeople.length > 0 && (
        <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
          {matchingPeople.map((person) => {
            const isFollowing = followingUsernames.includes(person.username);
            const isPending = pendingFollowingUsernames.includes(
              person.username
            );
            return (
              <div
                key={person.id}
                className="hava-card shrink-0 flex items-center gap-2.5 rounded-2xl px-3 py-2"
              >
                <div className="relative shrink-0">
                  <UserAvatar
                    avatar={person.avatar}
                    name={person.fullName}
                    sizeClass="h-9 w-9"
                    textClass="text-[11px]"
                  />
                  {person.isOnline && (
                    <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-[#4ea885] ring-2 ring-[var(--hava-surface)]" />
                  )}
                </div>
                <div className="min-w-0">
                  {person.roleTag === "organizer" ? (
                    <Link
                      href={`/business/${encodeURIComponent(person.username)}`}
                      className="text-xs font-bold truncate max-w-[120px] block hover:underline"
                    >
                      {person.fullName}
                    </Link>
                  ) : (
                    <div className="text-xs font-bold truncate max-w-[120px]">
                      {person.fullName}
                    </div>
                  )}
                  <div className="text-[10px] opacity-65 truncate">
                    @{person.username}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (role === "guest") {
                      router.push("/auth");
                      return;
                    }
                    toggleFollowUser(person.username);
                  }}
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[10px] font-bold border transition",
                    isFollowing || isPending
                      ? "border-[var(--hava-border)] opacity-75"
                      : "bg-[#0b1622] text-white border-[#0b1622]"
                  )}
                >
                  {isFollowing
                    ? "Obuna ✓"
                    : isPending
                    ? "So‘rov ✓"
                    : "+ Obuna"}
                </button>
                <Link
                  href={`/chat?to=${encodeURIComponent(person.username)}`}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--hava-ice-soft)] text-[var(--hava-ice)]"
                  title="Yozish"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      )}

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs px-1">
        <span className="font-semibold opacity-70">
          {results.length} {t.explore.resultsCount}
        </span>
        {(query || region !== "all" || category !== "all") && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setRegion("all");
              setCategory("all");
            }}
            className="inline-flex items-center gap-1 font-semibold text-[var(--hava-ice)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t.explore.resetFilters}
          </button>
        )}
      </div>

      {/* MAIN GRID + TELEMETRY SIDEBAR */}
      <div className="grid gap-5 lg:grid-cols-12 items-start">
        <div className="lg:col-span-9">
          {viewMode === "map" ? (
            <div className="space-y-4">
              <UzbekistanMap
                destinations={results}
                selectedId={selectedMapDest?.id ?? null}
                onSelect={(d) => {
                  setSelectedMapDest(d);
                  setActiveModalDest(d);
                }}
                heightClass="h-[520px]"
              />
            </div>
          ) : results.length === 0 ? (
            <div className="hava-card rounded-2xl p-12 text-center space-y-2">
              <p className="font-bold">{t.explore.emptyTitle}</p>
              <p className="text-xs opacity-65">{t.explore.emptyDesc}</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((dest) => {
                const isSaved = savedDestinationIds.includes(dest.id);
                const isVisited = visitedDestinationIds.includes(dest.id);

                return (
                  <article
                    key={dest.id}
                    className="hava-card rounded-2xl p-3.5 flex flex-col justify-between gap-3.5"
                  >
                    <div
                      onClick={() => setActiveModalDest(dest)}
                      className="relative aspect-[4/3] overflow-hidden rounded-xl cursor-pointer group bg-slate-900"
                    >
                      <img
                        src={dest.coverImage}
                        alt={pick(dest.name)}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />

                      {dest.isTashkentTop && (
                        <span className="absolute top-2.5 left-2.5 max-w-[140px] truncate rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-bold text-[#0b1622] shadow-sm">
                          {t.explore.tashkentBadge}
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (role === "guest") router.push("/auth");
                          else toggleSaveDestination(dest.id);
                        }}
                        aria-label={t.destination.save}
                        className="absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#0b1622] shadow-sm transition hover:scale-105"
                      >
                        <Heart
                          className={cn(
                            "h-4 w-4",
                            isSaved && "fill-rose-500 text-rose-500"
                          )}
                        />
                      </button>

                      <span className="font-num absolute bottom-2.5 right-2.5 rounded-full bg-[#0b1622]/85 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                        {dest.winterTempC > 0
                          ? `+${dest.winterTempC}`
                          : dest.winterTempC}
                        °C
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="rounded-full border border-[var(--hava-border)] px-2.5 py-0.5 font-semibold">
                        {t.categories[dest.category]}
                      </span>
                      <span className="rounded-full bg-[var(--hava-ice-soft)] px-2.5 py-0.5 font-semibold text-[var(--hava-ice)]">
                        {t.seasons[dest.bestSeason]}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <h3
                        onClick={() => setActiveModalDest(dest)}
                        className="text-base font-bold leading-snug cursor-pointer hover:text-[var(--hava-ice)] transition"
                      >
                        {pick(dest.name)}
                      </h3>
                      <div className="flex items-baseline gap-2">
                        <span className="font-num text-lg font-extrabold">
                          {dest.altitudeMeters}m
                        </span>
                        <span className="text-xs opacity-70 flex items-center gap-1">
                          <Star className="h-3.5 w-3.5 fill-[#8c6d3b] text-[#8c6d3b]" />
                          {dest.rating.toFixed(1)}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-xs opacity-65">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{pick(dest.region)}</span>
                      </div>
                    </div>

                    <div className="space-y-2 border-t border-[var(--hava-border)] pt-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveModalDest(dest)}
                          className="flex-1 rounded-full bg-[var(--hava-ice-soft)] py-2 px-3 text-xs font-bold text-[var(--hava-ice)] hover:opacity-90 transition truncate"
                        >
                          Ta’rif & Video
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedMapDest(dest);
                            setViewMode("map");
                          }}
                          title={t.nav.map}
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--hava-border)] hover:bg-[var(--hava-bg)]"
                        >
                          <MapPin className="h-4 w-4" />
                        </button>
                        <Link
                          href="/chat"
                          title={t.nav.chat}
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--hava-border)] hover:bg-[var(--hava-bg)]"
                        >
                          <MessageCircle className="h-4 w-4" />
                        </Link>
                      </div>

                      <div className="flex items-center gap-2">
                        <Link
                          href={`/destinations/${dest.slug}`}
                          className="rounded-full border border-[var(--hava-border)] px-3.5 py-1.5 text-xs font-semibold hover:bg-[var(--hava-bg)]"
                        >
                          {t.home.exploreBtn}
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            if (role === "guest") router.push("/auth");
                            else toggleVisitedDestination(dest.id);
                          }}
                          className={cn(
                            "rounded-full px-3 py-1.5 text-xs font-semibold transition",
                            isVisited
                              ? "bg-[var(--hava-ice-soft)] text-[var(--hava-ice)]"
                              : "opacity-65 hover:opacity-100"
                          )}
                        >
                          {isVisited ? t.destination.visitedMark : "+ Borganman"}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* TELEMETRY SIDEBAR */}
        <aside className="lg:col-span-3 hava-navy-panel rounded-2xl p-5 space-y-4 lg:sticky lg:top-20 border border-white/10">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-[#8ec9b2]">
              DEKABR HARORATI
            </div>
            <h3 className="text-lg font-bold">Toshkent va Manzillar</h3>
          </div>

          <div className="divide-y divide-white/10 text-xs">
            {destinations.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setActiveModalDest(d)}
                className="w-full flex items-center justify-between py-2.5 text-left hover:text-[#8ec9b2] transition"
              >
                <span className="truncate pr-2 font-medium">
                  {pick(d.name)}
                </span>
                <span className="font-num shrink-0 font-bold text-[#8ec9b2]">
                  {d.winterTempC > 0 ? `+${d.winterTempC}` : d.winterTempC}°C
                </span>
              </button>
            ))}
          </div>
        </aside>
      </div>

      {/* DESTINATION DETAIL MODAL */}
      <AnimatePresence>
        {activeModalDest && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveModalDest(null)}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 p-0 sm:p-4 backdrop-blur-sm"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              initial={{ y: 36, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 36, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="hava-card relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl sm:rounded-3xl p-4 sm:p-6 space-y-5"
            >
              <div className="relative h-56 overflow-hidden rounded-2xl bg-slate-900">
                <img
                  src={activeModalDest.coverImage}
                  alt={pick(activeModalDest.name)}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071019]/90 via-transparent to-transparent" />
                <button
                  type="button"
                  onClick={() => setActiveModalDest(null)}
                  className="absolute top-3 right-3 rounded-full bg-black/60 p-2 text-white"
                >
                  <X className="h-4 w-4" />
                </button>
                <div className="absolute bottom-3 left-4 right-4 text-white">
                  <div className="text-xs text-[#8ec9b2] flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {pick(activeModalDest.region)}
                  </div>
                  <h2 className="text-2xl font-bold">
                    {pick(activeModalDest.name)}
                  </h2>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (role === "guest") router.push("/auth");
                    else toggleSaveDestination(activeModalDest.id);
                  }}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold border border-[var(--hava-border)]",
                    savedDestinationIds.includes(activeModalDest.id)
                      ? "bg-[#1f5c47] text-white border-[#1f5c47]"
                      : ""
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
                    "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold border border-[var(--hava-border)]",
                    visitedDestinationIds.includes(activeModalDest.id)
                      ? "bg-[var(--hava-ice-soft)] text-[var(--hava-ice)] border-[var(--hava-ice)]/40"
                      : ""
                  )}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {visitedDestinationIds.includes(activeModalDest.id)
                    ? t.destination.visitedMark
                    : t.destination.visitedUnmark}
                </button>

                <Link
                  href={`/destinations/${activeModalDest.slug}`}
                  className="ml-auto inline-flex items-center gap-1 rounded-full bg-[#0b1622] px-4 py-2 text-xs font-bold text-white"
                >
                  {t.home.exploreBtn}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-xs font-num">
                <div className="rounded-2xl border border-[var(--hava-border)] p-2.5">
                  <Snowflake className="h-4 w-4 text-[var(--hava-ice)] mx-auto mb-0.5" />
                  <span className="font-bold">
                    {activeModalDest.winterTempC}°C
                  </span>
                </div>
                <div className="rounded-2xl border border-[var(--hava-border)] p-2.5">
                  <Mountain className="h-4 w-4 text-[var(--hava-ice)] mx-auto mb-0.5" />
                  <span className="font-bold">
                    {activeModalDest.altitudeMeters}m
                  </span>
                </div>
                <div className="rounded-2xl border border-[var(--hava-border)] p-2.5">
                  <Star className="h-4 w-4 text-[#8c6d3b] fill-[#8c6d3b] mx-auto mb-0.5" />
                  <span className="font-bold">
                    {activeModalDest.rating.toFixed(1)}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--hava-ice)]">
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

              {modalReels.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--hava-ice)] flex items-center gap-1.5">
                    <Film className="h-3.5 w-3.5" />
                    {t.destination.relatedReels}
                  </h3>
                  <div className="flex gap-3 overflow-x-auto pb-1">
                    {modalReels.map((r) => (
                      <Link
                        key={r.id}
                        href={`/reels?start=${r.id}`}
                        className="relative aspect-[9/16] w-28 shrink-0 overflow-hidden rounded-2xl border border-[var(--hava-border)] group"
                      >
                        <img
                          src={r.thumbnailUrl}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-[#071019]/35 flex items-center justify-center">
                          <Play className="h-6 w-6 text-white fill-white" />
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--hava-ice)] flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" />
                  {t.destination.coordinates}
                </h3>
                <UzbekistanMap
                  destinations={[activeModalDest]}
                  selectedId={activeModalDest.id}
                  onSelect={() => {}}
                  heightClass="h-48"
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
    <Suspense
      fallback={<div className="p-10 text-center text-sm">Loading...</div>}
    >
      <ExploreContent />
    </Suspense>
  );
}
