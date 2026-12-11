"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  BadgeCheck,
  Bookmark,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  Film,
  Heart,
  List,
  LocateFixed,
  Map as MapIcon,
  MapPin,
  MessageCircle,
  Mountain,
  Phone,
  Play,
  RotateCcw,
  Search,
  Share2,
  Sparkles,
  Star,
  Users,
  X,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";
import { HavaAiConcierge } from "@/components/ai/HavaAiConcierge";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { REGIONS_LIST } from "@/data/mockData";
import { rankFriendsForUser } from "@/lib/algorithm";
import { GeoCoords, searchDestinations } from "@/lib/search";
import { CategorySlug, Destination, PriceTier } from "@/types/hava";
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
  "nature",
  "parks",
  "hotels",
  "dining",
  "entertainment",
  "historical",
  "local",
  "international",
];

const QUICK_NL_PROMPTS = [
  "Bepul parklar",
  "Tog‘ va ko‘l",
  "Oila bilan dam olish",
  "Toshkent osh",
  "Samarqand tarixi",
  "Xalqaro",
];

function ExploreContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawCat = searchParams.get("category") || "all";
  const initialCategory: "all" | CategorySlug = FILTER_TABS.includes(
    rawCat as "all" | CategorySlug
  )
    ? (rawCat as "all" | CategorySlug)
    : "all";

  const { t, locale, pick } = useLanguage();
  const {
    role,
    currentUser,
    destinations,
    reels,
    tours,
    bookedTourIds,
    comments,
    friends,
    followingUsernames,
    pendingFollowingUsernames,
    savedDestinationIds,
    visitedDestinationIds,
    toggleSaveDestination,
    toggleVisitedDestination,
    toggleFollowUser,
    bookTour,
    addRecentSearch,
  } = useAppState();

  const [viewMode, setViewMode] = useState<"grid" | "map">("grid");
  const [tourSort, setTourSort] = useState<"top" | "price_asc" | "seats">("top");
  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [region, setRegion] = useState(searchParams.get("region") || "all");
  const [category, setCategory] = useState<"all" | CategorySlug>(
    initialCategory
  );
  const [priceTier, setPriceTier] = useState<"all" | PriceTier>("all");
  const [maxDistanceKm, setMaxDistanceKm] = useState<number | null>(null);
  const [minRating, setMinRating] = useState<number>(0);
  const [sortBy, setSortBy] = useState<
    "relevance" | "nearest" | "rating" | "price_asc"
  >("relevance");
  const [userCoords, setUserCoords] = useState<GeoCoords | null>(null);
  const [locStatus, setLocStatus] = useState("");
  const [activeModalDest, setActiveModalDest] = useState<Destination | null>(
    null
  );
  const [selectedMapDest, setSelectedMapDest] = useState<Destination | null>(
    destinations[0] ?? null
  );
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  useEffect(() => {
    if (!activeModalDest) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveModalDest(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeModalDest]);

  const requestNearby = () => {
    if (!navigator.geolocation) {
      setLocStatus(t.map.locationDenied);
      return;
    }
    setLocStatus(t.map.locating);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setUserCoords(coords);
        setSortBy("nearest");
        setLocStatus("");
      },
      () => {
        setLocStatus(t.map.locationDenied);
      }
    );
  };

  const searchResults = useMemo(() => {
    return searchDestinations(destinations, comments, {
      query,
      category,
      region,
      priceTier,
      maxDistanceKm,
      minRating,
      sortBy,
      userCoords,
      locale,
    });
  }, [
    destinations,
    comments,
    query,
    category,
    region,
    priceTier,
    maxDistanceKm,
    minRating,
    sortBy,
    userCoords,
    locale,
  ]);

  const resultDestinations = useMemo(
    () => searchResults.map((r) => r.destination),
    [searchResults]
  );

  const matchingTours = useMemo(() => {
    const rawQ = query.trim().toLowerCase();
    const stemmedQ =
      rawQ.length > 5 ? rawQ.replace(/(dagi|ning|dan|ga|ka|da|ni)$/, "") : rawQ;
    const matchedSlugs = new Set(resultDestinations.map((d) => d.slug));
    const activeSearchOrFilter =
      Boolean(rawQ) || category !== "all" || region !== "all";

    if (!activeSearchOrFilter) return [];

    const filtered = tours.filter((tour) => {
      if (tour.status === "closed") return false;
      if (matchedSlugs.has(tour.destinationSlug)) return true;
      if (!rawQ) return false;
      const haystack = `${tour.title.uz} ${tour.title.ru} ${tour.title.en} ${tour.description.uz} ${tour.organizerName} ${tour.organizerUsername} ${tour.departureCity} ${tour.includes.uz}`.toLowerCase();
      return (
        haystack.includes(rawQ) ||
        (stemmedQ.length >= 3 && haystack.includes(stemmedQ))
      );
    });

    return [...filtered].sort((a, b) => {
      if (tourSort === "price_asc") return a.priceUzs - b.priceUzs;
      if (tourSort === "seats") return b.seatsLeft - a.seatsLeft;
      return Number(b.isPromoted) - Number(a.isPromoted) || a.priceUzs - b.priceUzs;
    });
  }, [tours, resultDestinations, query, category, region, tourSort]);

  const matchingPeople = useMemo(() => {
    if (!query.trim()) return [];
    const ranked = rankFriendsForUser(friends, {
      query,
      followingUsernames,
      homeCity: currentUser?.homeCity,
    });
    const seen = new Set(ranked.map((p) => p.username.toLowerCase()));
    const tourOrganizers = matchingTours
      .filter((tr) => !seen.has(tr.organizerUsername.toLowerCase()))
      .map((tr) => {
        seen.add(tr.organizerUsername.toLowerCase());
        return {
          id: `tour-org-${tr.organizerUsername}`,
          username: tr.organizerUsername,
          fullName: tr.organizerName,
          avatar: tr.organizerName.slice(0, 2).toUpperCase(),
          city: tr.departureCity || "O‘zbekiston",
          roleTag: "organizer" as const,
          isOnline: true,
          lastSeen: "Hamkor tur",
          roomId: `dm-${tr.organizerUsername}`,
        };
      });
    return [...tourOrganizers, ...ranked].slice(0, 6);
  }, [friends, query, followingUsernames, currentUser?.homeCity, matchingTours]);

  const modalReels = activeModalDest
    ? reels.filter((r) => r.destinationSlug === activeModalDest.slug)
    : [];

  const hasActiveFilters = Boolean(
    query ||
      region !== "all" ||
      category !== "all" ||
      priceTier !== "all" ||
      maxDistanceKm !== null ||
      minRating > 0
  );

  const resetAllFilters = () => {
    setQuery("");
    setRegion("all");
    setCategory("all");
    setPriceTier("all");
    setMaxDistanceKm(null);
    setMinRating(0);
    setSortBy("relevance");
  };

  const handleShareDest = async (slug: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/destinations/${slug}`
      );
      setCopiedSlug(slug);
      setTimeout(() => setCopiedSlug(null), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-3 py-6 sm:px-6 space-y-5">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#0b1622] px-3 py-1 text-[11px] font-bold text-[#8ec9b2]">
            {t.nav.explore} • {destinations.length} {t.explore.resultsCount}
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            {locale === "uz" ? (
              <>
                Manzillar va{" "}
                <span className="text-[var(--hava-ice)]">dam olish</span>{" "}
                maskanlari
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

      {/* Natural Language Quick Intents */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {QUICK_NL_PROMPTS.map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => setQuery(chip)}
            className="shrink-0 rounded-full border border-[var(--hava-border)] bg-[var(--hava-surface)] px-3 py-1.5 text-[11px] font-semibold hover:border-[var(--hava-ice)] transition"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Category Chips (All 8 Categories) */}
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
                  : "hava-card opacity-85 hover:opacity-100"
              )}
            >
              {t.categories[cat]}
            </button>
          );
        })}
      </div>

      {/* Search + Structured Filters + List/Map Switcher */}
      <div className="grid gap-4 lg:grid-cols-12 items-stretch">
        <div className="hava-card lg:col-span-9 min-w-0 rounded-2xl p-4 space-y-3">
          <div className="grid gap-3 sm:grid-cols-12 items-end">
            {/* Search Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (query.trim()) addRecentSearch(query);
              }}
              className="sm:col-span-6 relative"
            >
              <label className="block text-[11px] font-semibold opacity-60 mb-1">
                Nomi, shahar yoki ehtiyoj bo‘yicha qidirish
              </label>
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 opacity-50" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Masalan: bepul park, Samarqand, osh, mehmonxona..."
                  className="w-full rounded-full border border-[var(--hava-border)] bg-[var(--hava-bg)] py-2.5 pl-10 pr-8 text-xs sm:text-sm outline-none focus:border-[var(--hava-ice)]"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 opacity-55"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </form>

            {/* City / Region Filter */}
            <label className="sm:col-span-3 block text-xs">
              <span className="block text-[11px] font-semibold opacity-60 mb-1">
                {t.explore.regionFilter}
              </span>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full rounded-full border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3.5 py-2.5 text-xs outline-none"
              >
                <option value="all">{t.explore.allRegions}</option>
                {REGIONS_LIST.map((r) => (
                  <option key={r.key} value={r.key}>
                    {r[locale]}
                  </option>
                ))}
              </select>
            </label>

            {/* Nearby Geolocation Trigger */}
            <div className="sm:col-span-3">
              <button
                type="button"
                onClick={requestNearby}
                className={cn(
                  "w-full inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-2.5 text-xs font-bold border transition",
                  userCoords
                    ? "bg-[#1f5c47] text-white border-[#1f5c47]"
                    : "border-[var(--hava-border)] bg-[var(--hava-bg)] hover:border-[var(--hava-ice)]"
                )}
              >
                <LocateFixed className="h-3.5 w-3.5" />
                <span>
                  {locStatus ||
                    (userCoords ? "Yaqindagilar ✓" : t.map.nearMe)}
                </span>
              </button>
            </div>
          </div>

          {/* Secondary Filter Row: Price, Distance, Rating, Sort */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1 border-t border-[var(--hava-border)]">
            <label className="block text-xs">
              <span className="block text-[10px] font-semibold opacity-60 mb-1">
                Narx toifasi
              </span>
              <select
                value={priceTier}
                onChange={(e) =>
                  setPriceTier(e.target.value as "all" | PriceTier)
                }
                className="w-full rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3 py-2 text-xs outline-none"
              >
                <option value="all">Barcha narxlar</option>
                <option value="free">Bepul</option>
                <option value="budget">Byudjet</option>
                <option value="mid">O‘rta</option>
                <option value="premium">Premium</option>
              </select>
            </label>

            <label className="block text-xs">
              <span className="block text-[10px] font-semibold opacity-60 mb-1">
                Masofa
              </span>
              <select
                value={maxDistanceKm === null ? "all" : String(maxDistanceKm)}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "all") {
                    setMaxDistanceKm(null);
                  } else {
                    if (!userCoords) requestNearby();
                    setMaxDistanceKm(Number(val));
                  }
                }}
                className="w-full rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3 py-2 text-xs outline-none"
              >
                <option value="all">Istalgan masofa</option>
                <option value="15">15 km gacha</option>
                <option value="50">50 km gacha</option>
                <option value="150">150 km gacha</option>
                <option value="500">500 km gacha</option>
              </select>
            </label>

            <label className="block text-xs">
              <span className="block text-[10px] font-semibold opacity-60 mb-1">
                Minimal baho
              </span>
              <select
                value={String(minRating)}
                onChange={(e) => setMinRating(Number(e.target.value))}
                className="w-full rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3 py-2 text-xs outline-none"
              >
                <option value="0">Barcha baholar</option>
                <option value="3">3.0+ yulduz</option>
                <option value="4">4.0+ yulduz</option>
                <option value="4.5">4.5+ yulduz</option>
              </select>
            </label>

            <label className="block text-xs">
              <span className="block text-[10px] font-semibold opacity-60 mb-1">
                {t.explore.sortLabel}
              </span>
              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(
                    e.target.value as
                      | "relevance"
                      | "nearest"
                      | "rating"
                      | "price_asc"
                  )
                }
                className="w-full rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3 py-2 text-xs outline-none"
              >
                <option value="relevance">Moslik bo‘yicha</option>
                <option value="nearest">Eng yaqin</option>
                <option value="rating">Yuqori baho</option>
                <option value="price_asc">Avval bepul / arzon</option>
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

      {/* Matching People */}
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
                <UserAvatar
                  avatar={person.avatar}
                  name={person.fullName}
                  sizeClass="h-9 w-9"
                  textClass="text-[11px]"
                />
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

      {/* Instant Partner Tours & Real-Time Comparison (when searching destination or filtering) */}
      {matchingTours.length > 0 && (
        <section className="hava-card rounded-3xl p-4 sm:p-5 space-y-4 border border-[var(--hava-ice)]/30">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#1f5c47] px-2.5 py-0.5 text-[10px] font-bold text-white">
                  <Compass className="h-3 w-3" />
                  Hamkor Turlar
                </span>
                <h2 className="text-sm sm:text-base font-extrabold truncate">
                  {query.trim()
                    ? `"${query.trim()}" bo‘yicha turlar (${matchingTours.length})`
                    : `Mos guruh turlari (${matchingTours.length})`}
                </h2>
              </div>
              <p className="text-[11px] opacity-70">
                Narx, jo‘nash vaqti va bo‘sh o‘rinlarni real vaqtda solishtiring — qo‘ng‘iroq qiling yoki profiliga kiring.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "top", label: "TOP hamkorlar" },
                  { id: "price_asc", label: "Eng arzon ↑" },
                  { id: "seats", label: "Ko‘p joy" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTourSort(opt.id)}
                  className={cn(
                    "rounded-full px-3 py-1 text-[11px] font-bold border transition",
                    tourSort === opt.id
                      ? "bg-[#0b1622] text-white border-[#0b1622]"
                      : "border-[var(--hava-border)] bg-[var(--hava-bg)] opacity-80 hover:opacity-100"
                  )}
                >
                  {opt.label}
                </button>
              ))}
              <Link
                href="/tours"
                className="rounded-full px-3 py-1 text-[11px] font-bold text-[var(--hava-ice)] hover:underline"
              >
                Barcha turlar →
              </Link>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {matchingTours.map((tour) => {
              const isBooked = bookedTourIds.includes(tour.id);
              const telHref = tour.organizerPhone
                ? `tel:${tour.organizerPhone.replace(/[^\d+]/g, "")}`
                : "";
              return (
                <article
                  key={tour.id}
                  className={cn(
                    "rounded-2xl border bg-[var(--hava-bg)] p-3.5 flex flex-col justify-between gap-3 min-w-0",
                    tour.isPromoted
                      ? "border-[var(--hava-ice)]/50"
                      : "border-[var(--hava-border)]"
                  )}
                >
                  <div className="space-y-2.5 min-w-0">
                    {/* Organizer Header -> Direct Link to Business Profile */}
                    <div className="flex items-center justify-between gap-2 min-w-0">
                      <Link
                        href={`/business/${encodeURIComponent(
                          tour.organizerUsername
                        )}?place=${encodeURIComponent(tour.destinationSlug)}`}
                        className="flex items-center gap-2 min-w-0 group"
                      >
                        <UserAvatar
                          avatar={tour.organizerName.slice(0, 2).toUpperCase()}
                          name={tour.organizerName}
                          sizeClass="h-8 w-8"
                          textClass="text-[10px]"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1 min-w-0">
                            <span className="text-xs font-bold truncate group-hover:text-[var(--hava-ice)] transition">
                              {tour.organizerName}
                            </span>
                            <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#1f5c47]" />
                          </div>
                          <div className="text-[10px] opacity-65 truncate">
                            @{tour.organizerUsername} • {tour.departureCity}
                          </div>
                        </div>
                      </Link>
                      {tour.isPromoted && (
                        <span className="shrink-0 inline-flex items-center gap-0.5 rounded-full bg-[#1f5c47] px-2 py-0.5 text-[9px] font-bold text-white">
                          <Sparkles className="h-2.5 w-2.5" />
                          TOP
                        </span>
                      )}
                    </div>

                    {/* Title & Price */}
                    <div className="space-y-1">
                      <h3 className="text-xs sm:text-sm font-extrabold leading-snug line-clamp-2">
                        {pick(tour.title)}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        <span className="font-num rounded-full bg-[#0b1622] px-2.5 py-0.5 font-bold text-white">
                          {tour.priceUzs.toLocaleString("ru-RU")} so‘m
                        </span>
                        <span className="inline-flex items-center gap-1 opacity-75">
                          <Calendar className="h-3 w-3 text-[var(--hava-ice)]" />
                          {tour.departureDate}
                        </span>
                        <span className="font-num inline-flex items-center gap-1 font-semibold text-[var(--hava-ice)]">
                          <Users className="h-3 w-3" />
                          {tour.seatsLeft}/{tour.seatsTotal} joy
                        </span>
                      </div>
                    </div>

                    <p className="text-[11px] opacity-70 line-clamp-2">
                      ✓ {pick(tour.includes)}
                    </p>
                  </div>

                  {/* Direct Actions: Profile, Call Phone, Chat, Book */}
                  <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--hava-border)] pt-2.5">
                    <Link
                      href={`/business/${encodeURIComponent(
                        tour.organizerUsername
                      )}?place=${encodeURIComponent(tour.destinationSlug)}`}
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--hava-border)] bg-[var(--hava-surface)] px-3 py-1.5 text-[11px] font-bold hover:border-[var(--hava-ice)] transition"
                    >
                      Profil
                    </Link>

                    {telHref && (
                      <a
                        href={telHref}
                        className="inline-flex items-center gap-1 rounded-full bg-[var(--hava-ice-soft)] px-3 py-1.5 text-[11px] font-bold text-[var(--hava-ice)] hover:opacity-85 transition"
                        title={tour.organizerPhone}
                      >
                        <Phone className="h-3 w-3" />
                        {tour.organizerPhone}
                      </a>
                    )}

                    <Link
                      href={`/chat?to=${encodeURIComponent(
                        tour.organizerUsername
                      )}`}
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--hava-border)] bg-[var(--hava-surface)]"
                      title="Chatda yozish"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        if (role === "guest") {
                          router.push("/auth");
                          return;
                        }
                        bookTour(tour.id);
                      }}
                      className={cn(
                        "ml-auto rounded-full px-3 py-1.5 text-[11px] font-bold transition",
                        isBooked
                          ? "bg-[#1f5c47] text-white"
                          : "bg-[#0b1622] text-white hover:opacity-90"
                      )}
                    >
                      {isBooked ? "Band ✓" : "Band qilish"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs px-1">
        <span className="font-semibold opacity-70">
          {searchResults.length} {t.explore.resultsCount}
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetAllFilters}
            className="inline-flex items-center gap-1 font-semibold text-[var(--hava-ice)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t.explore.resetFilters}
          </button>
        )}
      </div>

      {/* Main Results Grid + AI Concierge */}
      <div className="grid gap-5 lg:grid-cols-12 items-start">
        <div className="lg:col-span-9 min-w-0 space-y-5">
          {viewMode === "map" ? (
            <UzbekistanMap
              destinations={resultDestinations}
              selectedId={selectedMapDest?.id ?? null}
              onSelect={(d) => {
                setSelectedMapDest(d);
                setActiveModalDest(d);
              }}
              userCoords={userCoords}
              heightClass="h-[520px]"
            />
          ) : searchResults.length === 0 ? (
            <div className="hava-card rounded-3xl p-12 text-center space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--hava-ice-soft)] text-[var(--hava-ice)]">
                <Search className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <p className="text-base font-bold">{t.explore.emptyTitle}</p>
                <p className="text-xs opacity-65 max-w-md mx-auto">
                  {t.explore.emptyDesc}
                </p>
              </div>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0b1622] px-5 py-2.5 text-xs font-bold text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {t.explore.resetFilters}
                </button>
              )}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {searchResults.map(
                ({ destination: dest, distanceKm, realRating, reviewsCount }) => {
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

                        {dest.verifiedPrice?.isFree && (
                          <span className="absolute top-2.5 left-2.5 rounded-full bg-[#1f5c47] px-2.5 py-0.5 text-[10px] font-bold text-white shadow-sm">
                            Bepul
                          </span>
                        )}

                        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={(e) => handleShareDest(dest.slug, e)}
                            aria-label={t.destination.share}
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#0b1622] shadow-sm transition hover:scale-105"
                          >
                            <Share2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (role === "guest") router.push("/auth");
                              else toggleSaveDestination(dest.id);
                            }}
                            aria-label={t.destination.save}
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#0b1622] shadow-sm transition hover:scale-105"
                          >
                            <Heart
                              className={cn(
                                "h-4 w-4",
                                isSaved && "fill-rose-500 text-rose-500"
                              )}
                            />
                          </button>
                        </div>

                        {distanceKm !== null && (
                          <span className="font-num absolute bottom-2.5 right-2.5 rounded-full bg-[#0b1622]/85 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                            {distanceKm < 1
                              ? `${Math.round(distanceKm * 1000)} m`
                              : `${distanceKm.toFixed(1)} km`}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px]">
                        <span className="rounded-full bg-[var(--hava-ice-soft)] px-2.5 py-0.5 font-semibold text-[var(--hava-ice)]">
                          {t.categories[dest.category]}
                        </span>
                        <span className="font-num flex items-center gap-1 font-semibold opacity-80">
                          <Star
                            className={cn(
                              "h-3.5 w-3.5",
                              realRating !== null
                                ? "fill-[#8c6d3b] text-[#8c6d3b]"
                                : "opacity-40"
                            )}
                          />
                          {realRating !== null
                            ? `${realRating.toFixed(1)} (${reviewsCount})`
                            : "Sharh yo‘q"}
                        </span>
                      </div>

                      <div className="space-y-1">
                        <h3
                          onClick={() => setActiveModalDest(dest)}
                          className="text-base font-bold leading-snug cursor-pointer hover:text-[var(--hava-ice)] transition"
                        >
                          {pick(dest.name)}
                        </h3>
                        <div className="flex items-center gap-1 text-xs opacity-65">
                          <MapPin className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">
                            {pick(dest.city)}, {pick(dest.country)}
                          </span>
                        </div>
                        {dest.openingHours && (
                          <div className="flex items-center gap-1 text-[11px] opacity-60">
                            <Clock className="h-3 w-3 shrink-0" />
                            <span className="truncate">
                              {pick(dest.openingHours)}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2 border-t border-[var(--hava-border)] pt-3">
                        <Link
                          href={`/destinations/${dest.slug}`}
                          className="rounded-full bg-[#0b1622] px-4 py-1.5 text-xs font-bold text-white hover:opacity-90 transition"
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

                      {copiedSlug === dest.slug && (
                        <div className="text-[11px] font-semibold text-[var(--hava-ice)]">
                          ✓ {t.destination.copied}
                        </div>
                      )}
                    </article>
                  );
                }
              )}
            </div>
          )}

          <HavaAiConcierge />
        </div>

        {/* Right Quick Regions / Destinations Index */}
        <aside className="lg:col-span-3 hava-navy-panel rounded-2xl p-5 space-y-4 lg:sticky lg:top-20 border border-white/10">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-[#8ec9b2]">
              TASDIQLANGAN BAZA
            </div>
            <h3 className="text-lg font-bold">Manzillar katalogi</h3>
          </div>

          <div className="divide-y divide-white/10 text-xs max-h-[60vh] overflow-y-auto no-scrollbar">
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
                <span className="text-[10px] text-white/60 shrink-0">
                  {pick(d.city)}
                </span>
              </button>
            ))}
          </div>
        </aside>
      </div>

      {/* Quick Preview Modal */}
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
                    {pick(activeModalDest.city)}, {pick(activeModalDest.country)}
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

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                <div className="rounded-2xl border border-[var(--hava-border)] p-3">
                  <div className="opacity-60 text-[10px]">Manzil</div>
                  <div className="font-semibold line-clamp-2">
                    {pick(activeModalDest.address)}
                  </div>
                </div>
                <div className="rounded-2xl border border-[var(--hava-border)] p-3">
                  <div className="opacity-60 text-[10px]">Ish vaqti</div>
                  <div className="font-semibold">
                    {activeModalDest.openingHours
                      ? pick(activeModalDest.openingHours)
                      : "Tasdiqlanmagan"}
                  </div>
                </div>
                <div className="rounded-2xl border border-[var(--hava-border)] p-3">
                  <div className="opacity-60 text-[10px] flex items-center gap-1">
                    <Mountain className="h-3 w-3 text-[var(--hava-ice)]" />
                    Balandlik
                  </div>
                  <div className="font-num font-bold">
                    {activeModalDest.altitudeMeters}m
                  </div>
                </div>
              </div>

              <p className="text-xs sm:text-sm opacity-90 leading-relaxed">
                {pick(activeModalDest.description)}
              </p>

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

              <UzbekistanMap
                destinations={[activeModalDest]}
                selectedId={activeModalDest.id}
                onSelect={() => {}}
                heightClass="h-48"
              />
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
