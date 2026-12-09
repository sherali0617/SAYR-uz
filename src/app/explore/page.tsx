"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Clock,
  Flame,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";
import { REGIONS_LIST } from "@/data/mockData";
import { DestinationCard } from "@/components/destinations/DestinationCard";
import { CategorySlug, Season } from "@/types/hava";

const TRENDING_CHIPS = ["Amirsoy", "Registon", "Zomin", "Chorvoq", "Xiva"];

export default function ExplorePage() {
  const { t, locale, pick } = useLanguage();
  const { destinations, recentSearches, addRecentSearch } = useAppState();

  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("all");
  const [category, setCategory] = useState<"all" | CategorySlug>("all");
  const [season, setSeason] = useState<"all" | Season>("all");
  const [sortBy, setSortBy] = useState<"popular" | "rating" | "coldest">("popular");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = destinations.filter((d) => {
      if (region !== "all" && d.regionKey !== region) return false;
      if (category !== "all" && d.category !== category) return false;
      if (season !== "all" && d.bestSeason !== season) return false;
      if (!q) return true;
      const haystack = [
        d.name.uz,
        d.name.ru,
        d.name.en,
        d.region.uz,
        d.region.ru,
        d.region.en,
        d.description[locale],
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });

    return [...list].sort((a, b) => {
      if (sortBy === "rating") return b.rating - a.rating;
      if (sortBy === "coldest") return a.winterTempC - b.winterTempC;
      return b.viewsCount - a.viewsCount;
    });
  }, [destinations, query, region, category, season, sortBy, locale]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) addRecentSearch(query);
  };

  const resetAll = () => {
    setQuery("");
    setRegion("all");
    setCategory("all");
    setSeason("all");
    setSortBy("popular");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold">
            {t.explore.title}
          </h1>
          <p className="text-sm opacity-75 mt-1">{t.explore.subtitle}</p>
        </div>

        <Link
          href={`/map?region=${region}&category=${category}`}
          className="inline-flex w-fit items-center gap-2 rounded-full bg-amber-400 px-5 py-2.5 text-xs font-bold text-slate-950 shadow-md transition hover:bg-amber-300"
        >
          <MapPin className="h-4 w-4" />
          {t.explore.viewOnMap}
        </Link>
      </div>

      {/* Search Bar & Filter Panel */}
      <div className="frost-glass rounded-3xl p-4 sm:p-6 space-y-5">
        <form onSubmit={handleSearchSubmit} className="relative">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-sky-300" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.explore.searchPlaceholder}
            className="w-full rounded-2xl border border-sky-200/15 bg-slate-950/35 py-3.5 pl-12 pr-4 text-sm outline-none transition focus:border-sky-300/60"
          />
        </form>

        {/* Trending & Recent Chips */}
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 font-semibold text-amber-400 mr-1">
              <Flame className="h-3.5 w-3.5" />
              {t.explore.trendingSearches}:
            </span>
            {TRENDING_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => {
                  setQuery(chip);
                  addRecentSearch(chip);
                }}
                className="rounded-full border border-sky-300/20 bg-sky-400/10 px-3 py-1 hover:bg-sky-400/25 transition"
              >
                {chip}
              </button>
            ))}
          </div>

          {recentSearches.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 font-semibold opacity-70 mr-1">
                <Clock className="h-3.5 w-3.5" />
                {t.explore.recentSearches}:
              </span>
              {recentSearches.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setQuery(item)}
                  className="rounded-full border border-white/10 px-2.5 py-1 opacity-75 hover:opacity-100"
                >
                  {item}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Select Filters */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 pt-2 border-t border-white/10">
          <label className="space-y-1 text-xs">
            <span className="opacity-70 flex items-center gap-1">
              <SlidersHorizontal className="h-3 w-3" />
              {t.explore.regionFilter}
            </span>
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-slate-900/70 text-white px-3 py-2 text-xs outline-none"
            >
              <option value="all">{t.explore.allRegions}</option>
              {REGIONS_LIST.map((r) => (
                <option key={r.key} value={r.key}>
                  {r[locale]}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-xs">
            <span className="opacity-70">{t.home.categoriesTitle}</span>
            <select
              value={category}
              onChange={(e) =>
                setCategory(e.target.value as "all" | CategorySlug)
              }
              className="w-full rounded-xl border border-white/15 bg-slate-900/70 text-white px-3 py-2 text-xs outline-none"
            >
              <option value="all">{t.categories.all}</option>
              <option value="mountain">{t.categories.mountain}</option>
              <option value="historical">{t.categories.historical}</option>
              <option value="lake">{t.categories.lake}</option>
              <option value="nature">{t.categories.nature}</option>
              <option value="resort">{t.categories.resort}</option>
            </select>
          </label>

          <label className="space-y-1 text-xs">
            <span className="opacity-70">{t.explore.seasonFilter}</span>
            <select
              value={season}
              onChange={(e) => setSeason(e.target.value as "all" | Season)}
              className="w-full rounded-xl border border-white/15 bg-slate-900/70 text-white px-3 py-2 text-xs outline-none"
            >
              <option value="all">{t.explore.allSeasons}</option>
              <option value="winter">{t.seasons.winter}</option>
              <option value="spring">{t.seasons.spring}</option>
              <option value="summer">{t.seasons.summer}</option>
              <option value="autumn">{t.seasons.autumn}</option>
            </select>
          </label>

          <label className="space-y-1 text-xs">
            <span className="opacity-70">{t.explore.sortLabel}</span>
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "popular" | "rating" | "coldest")
              }
              className="w-full rounded-xl border border-white/15 bg-slate-900/70 text-white px-3 py-2 text-xs outline-none"
            >
              <option value="popular">{t.explore.sortPopular}</option>
              <option value="rating">{t.explore.sortRating}</option>
              <option value="coldest">{t.explore.sortColdest}</option>
            </select>
          </label>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs sm:text-sm">
        <span className="font-semibold text-sky-300">
          {results.length} {t.explore.resultsCount}
        </span>
        {(query || region !== "all" || category !== "all" || season !== "all") && (
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1 opacity-75 hover:opacity-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t.explore.resetFilters}
          </button>
        )}
      </div>

      {/* Grid */}
      {results.length === 0 ? (
        <div className="frost-glass rounded-3xl p-12 text-center space-y-3">
          <h3 className="font-display text-xl font-bold">
            {t.explore.emptyTitle}
          </h3>
          <p className="text-sm opacity-75">{t.explore.emptyDesc}</p>
          <button
            type="button"
            onClick={resetAll}
            className="rounded-full bg-sky-300 px-5 py-2 text-xs font-bold text-slate-950"
          >
            {t.explore.resetFilters}
          </button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((dest, idx) => (
            <DestinationCard
              key={dest.id}
              destination={dest}
              delay={idx * 0.04}
            />
          ))}
        </div>
      )}
    </div>
  );
}
