"use client";

import { StartRouteButton } from "@/components/map/StartRouteModal";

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
  ArrowRight, Flame, SlidersHorizontal, Maximize2, Trees, Hotel, Utensils, Landmark, Globe,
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
      <div className="hava-card h-[29dvh] rounded-2xl flex items-center justify-center text-sm opacity-65">
        <progress/>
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

const categoryIcons = {
  all: Compass, nature: Mountain, parks: Trees, hotels: Hotel,
  dining: Utensils, entertainment: Users, historical: Landmark,
  local: MapPin, international: Globe,
};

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
    catalogStatus,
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

  const [viewMode, setViewMode] = useState<"grid" | "map">(searchParams.get("view") === "list" ? "grid" : "map");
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

  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  useEffect(() => {
    if (!activeModalDest) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.querySelector("dialog[open]")) setActiveModalDest(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeModalDest]);

  const requestNearby = () => {
    if (!navigator.geolocation) {
      setMaxDistanceKm(null);
      setSortBy("relevance");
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
        setMaxDistanceKm(null);
        setSortBy("relevance");
        setLocStatus(t.map.locationDenied);
      }
    );
  };

  const searchResults = useMemo(() => {
    if (catalogStatus !== "ready") return [];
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
    catalogStatus,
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
      minRating > 0 || sortBy !== "relevance"
  );

  const resetAllFilters = () => {
    setLocStatus("");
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

  const filters = React.useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (searchParams.get("filters") === "1") filters.current?.showModal();
  }, [searchParams]);
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    if (!expanded) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !activeModalDest) setExpanded(false);
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", close);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", close);
    };
  }, [expanded, activeModalDest]);
  const copy = t.explore;
  const browsing = viewMode === "map" && !hasActiveFilters;
  const popular = [...searchResults].sort((a, b) =>
    b.reviewsCount - a.reviewsCount ||
    Number(Boolean(b.destination.isTashkentTop)) - Number(Boolean(a.destination.isTashkentTop))
  ).slice(0, Math.min(6, Math.ceil(searchResults.length / 2)));
  const interests = new Set(destinations.filter(d =>
    savedDestinationIds.includes(d.id) || visitedDestinationIds.includes(d.id)
  ).map(d => d.category));
  const picks = searchResults.filter(r => !popular.includes(r)).sort((a,b) =>
    Number(interests.has(b.destination.category)) - Number(interests.has(a.destination.category))
  ).slice(0, 3);

  const card = ({ destination: dest, realRating, distanceKm }: typeof searchResults[number], large = false) => (
    <article key={dest.id} className={cn("relative overflow-hidden rounded-2xl shadow-sm bg-[var(--hava-surface)]", large && "text-white")}>
      <button type="button" onClick={() => setActiveModalDest(dest)} className="block w-full text-left group">
        <div className={cn("relative overflow-hidden bg-slate-800", large ? "h-40 sm:h-64" : "aspect-[5/4] rounded-2xl")}>
          <img loading="lazy" src={dest.coverImage} alt="" className="size-full object-cover transition-transform duration-300 group-hover:scale-105" />
          {large && <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/35 to-transparent" />}
          {!large && realRating !== null && (
            <span className="absolute bottom-2 left-2 flex items-center gap-1 rounded-full bg-black/60 px-2 py-1 text-xs text-white">
              <Star size={13} className="fill-yellow-400 text-yellow-400" />{realRating.toFixed(1)}
            </span>
          )}
        </div>
        <div className={large ? "absolute inset-x-0 bottom-0 p-5" : "p-2"}>
          <span className={cn("block font-bold", large ? "text-2xl max-w-[80%]" : "line-clamp-2 min-h-8 text-[13px] leading-4 sm:text-base")}>{pick(dest.name)}</span>
          <span className="mt-1 flex items-center gap-1 text-xs opacity-80">
            <MapPin size={14} className="shrink-0" /><span className="truncate">{pick(dest.city)}</span>
            {distanceKm !== null && <span className="shrink-0">· {distanceKm.toFixed(1)} km</span>}
          </span>
          {large && <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-900">{t.home.exploreBtn}<ArrowUpRight size={16}/></span>}
        </div>
      </button>
      <button aria-label={t.destination.save} aria-pressed={savedDestinationIds.includes(dest.id)}
        onClick={() => role === "guest" ? router.push("/auth") : toggleSaveDestination(dest.id)}
        className="absolute right-1 top-1 grid size-11 place-items-center rounded-full text-white drop-shadow-md">
        <Heart className={savedDestinationIds.includes(dest.id) ? "fill-rose-500" : ""} />
      </button>
      {!browsing && <StartRouteButton {...dest.coordinates} placeName={pick(dest.name)} address={pick(dest.address)} label={copy.viewOnMap} className="flex w-full items-center justify-center gap-1 py-3 text-xs font-bold text-[var(--hava-ice)]" />}
    </article>
  );

  const sectionTitle = (title: string, Icon: typeof Compass) => (
    <div className="flex items-center justify-between gap-2">
      <h2 className="flex items-center gap-2 font-bold sm:text-xl"><Icon size={21} className="text-[var(--hava-ice)]" />{title}</h2>
      <button onClick={() => { setViewMode("grid"); window.scrollTo(0, 0); }} className="flex items-center gap-1 py-2 text-xs font-bold text-[var(--hava-ice)]">{t.categories.all}<ArrowRight size={15}/></button>
    </div>
  );

  return (
    <div className="relative">
      <div className="relative mx-auto max-w-5xl space-y-3 px-4 pb-5 md:pt-5 sm:px-6">
        <h1 className="sr-only">{copy.title}</h1>
        <form className="flex gap-2" onSubmit={e => { e.preventDefault(); if (query.trim()) addRecentSearch(query); }}>
          <label className="flex h-12 min-w-0 flex-1 items-center gap-3 rounded-full bg-[var(--hava-glass)] px-4 shadow-sm backdrop-blur focus-within:ring-2 focus-within:ring-[var(--hava-ice)]">
            <Search className="shrink-0 opacity-60" size={21}/>
            <input type="search" value={query} onChange={e => setQuery(e.target.value)} aria-label={copy.title} placeholder={copy.searchPlaceholder} className="w-full min-w-0 bg-transparent outline-none placeholder:text-[var(--hava-muted)]" />
          </label>
          <button type="button" aria-label={copy.filters} onClick={() => filters.current?.showModal()} className="grid size-12 place-items-center rounded-full bg-[var(--hava-surface)] shadow-sm"><SlidersHorizontal size={22}/></button>
        </form>
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {FILTER_TABS.map(cat => {
            const Icon = categoryIcons[cat];
            return <button key={cat} aria-pressed={category === cat} onClick={() => setCategory(cat)}
              className={cn("flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold shadow-sm", category === cat ? "bg-[#12643e] text-white" : "bg-[var(--hava-glass)]")}>
              <Icon size={16}/>{t.categories[cat]}
            </button>;
          })}
        </div>

        <dialog ref={filters} aria-label={copy.filters} className="m-auto mb-0 max-h-[85dvh] w-full max-w-lg rounded-t-3xl bg-[var(--hava-surface)] p-5 text-[var(--hava-text)] backdrop:bg-black/50 sm:mb-auto sm:rounded-3xl">
          <form method="dialog" className="space-y-5">
            <div className="flex items-center justify-between"><h2 className="text-lg font-bold">{copy.filters}</h2><button aria-label={copy.filters}><X/></button></div>
            <div className="grid grid-cols-2 gap-4 [&_select]:min-h-11 [&_span]:text-xs">
            <label className="col-span-2 block text-xs">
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
            <label className="block text-xs">
              <span className="block text-[10px] font-semibold opacity-60 mb-1">
                {copy.price}
              </span>
              <select
                value={priceTier}
                onChange={(e) =>
                  setPriceTier(e.target.value as "all" | PriceTier)
                }
                className="w-full rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3 py-2 text-xs outline-none"
              >
                <option value="all">{copy.prices}</option>
                <option value="free">{copy.free}</option>
                <option value="budget">{copy.budget}</option>
                <option value="mid">{copy.mid}</option>
                <option value="premium">Premium</option>
              </select>
            </label>

            <label className="block text-xs">
              <span className="block text-[10px] font-semibold opacity-60 mb-1">
                {copy.distance}
              </span>
              <select
                value={maxDistanceKm === null ? "all" : String(maxDistanceKm)}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === "all") {
                    setMaxDistanceKm(null);
                  } else {
                    setMaxDistanceKm(Number(val));
                    if (!userCoords) requestNearby();
                  }
                }}
                className="w-full rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3 py-2 text-xs outline-none"
              >
                <option value="all">{copy.distances}</option>
                <option value="15">≤ 15 km</option>
                <option value="50">≤ 50 km</option>
                <option value="150">≤ 150 km</option>
                <option value="500">≤ 500 km</option>
              </select>
            </label>

            <label className="block text-xs">
              <span className="block text-[10px] font-semibold opacity-60 mb-1">
                {copy.rating}
              </span>
              <select
                value={String(minRating)}
                onChange={(e) => setMinRating(Number(e.target.value))}
                className="w-full rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3 py-2 text-xs outline-none"
              >
                <option value="0">{copy.ratings}</option>
                <option value="3">3.0+ ★</option>
                <option value="4">4.0+ ★</option>
                <option value="4.5">4.5+ ★</option>
              </select>
            </label>

            <label className="block text-xs">
              <span className="block text-[10px] font-semibold opacity-60 mb-1">
                {t.explore.sortLabel}
              </span>
              <select
                value={sortBy}
                onChange={(e) =>
                  { if (e.target.value === "nearest" && !userCoords) requestNearby(); setSortBy(
                    e.target.value as
                      | "relevance"
                      | "nearest"
                      | "rating"
                      | "price_asc"
                  ); }
                }
                className="w-full rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3 py-2 text-xs outline-none"
              >
                <option value="relevance">{copy.relevance}</option>
                <option value="nearest">{copy.nearest}</option>
                <option value="rating">{copy.sortRating}</option>
                <option value="price_asc">{copy.cheapest}</option>
              </select>
            </label>
            </div>
            {locStatus && <p role="status">{locStatus}</p>}
            <div className="flex items-center justify-between gap-2 text-sm font-semibold">
              <button type="button" onClick={resetAllFilters}>{copy.resetFilters}</button>
              <button className="rounded-full bg-[#12643e] px-4 py-3 text-white">{copy.apply} ({searchResults.length})</button>
            </div>
          </form>
        </dialog>

        <div className={cn("relative isolate", expanded && "fixed! inset-0 z-[100] m-0 bg-[var(--hava-bg)]")}>
          <div className={cn("flex items-center gap-2", viewMode === "map" && "absolute left-14 right-3 top-3 z-20")}>
            <div className="flex rounded-full bg-[var(--hava-surface)] p-1 shadow-md">
              {(["map","grid"] as const).map(mode => (
                <button key={mode} aria-pressed={viewMode === mode} onClick={() => { setViewMode(mode); setExpanded(false); }}
                  className={cn("flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold", viewMode === mode && "bg-[#12643e] text-white")}>
                  {mode === "map" ? <><MapIcon size={16}/>{t.nav.map}</> : <><List size={16}/>{copy.list}</>}
                </button>
              ))}
            </div>
            {viewMode === "map" && <button aria-label={copy.expand} aria-pressed={expanded} onClick={() => setExpanded(!expanded)} className="ml-auto grid size-10 place-items-center rounded-full bg-[var(--hava-surface)] shadow-md">{expanded ? <X size={18}/> : <Maximize2 size={18}/>}</button>}
          </div>
          {viewMode === "map" && (
            <UzbekistanMap destinations={resultDestinations} selectedId={activeModalDest?.id ?? null}
              onSelect={setActiveModalDest} userCoords={userCoords} fitResults={hasActiveFilters && sortBy !== "nearest"}
              heightClass={expanded ? "h-dvh" : "h-[clamp(195px,25dvh,340px)]"} />
          )}
          <button onClick={requestNearby} aria-label={t.map.nearMe} title={t.map.nearMe}
            className={cn("absolute z-20 grid size-11 place-items-center rounded-full bg-[var(--hava-surface)] shadow-md", viewMode === "map" ? "bottom-5 left-3" : "right-0 top-0")}>
            <LocateFixed size={21}/>
          </button>
          {locStatus && <p role="status" className="absolute bottom-16 left-2 z-20 rounded-xl bg-[var(--hava-surface)] p-2 text-sm">{locStatus}</p>}
        </div>

        {catalogStatus !== "ready" ? <p role="status" className="hava-card rounded-2xl p-4">{t.map[catalogStatus]}</p> : browsing && popular.length > 0 ? (
          <>
            <section className="space-y-2">
              {sectionTitle(copy.popular, Flame)}
              <div className="grid grid-flow-col auto-cols-[32%] gap-2 overflow-x-auto pb-2 no-scrollbar sm:auto-cols-[29%] lg:auto-cols-[22%]">
                {popular.map(r => card(r))}
              </div>
            </section>
            {picks.length > 0 && <section className="space-y-2">
              {sectionTitle(copy.picks, Compass)}
              <div className="grid gap-3 sm:grid-cols-2">
                {picks.map(r => <div key={r.destination.id} className="first:col-span-full">{card(r,true)}</div>)}
              </div>
            </section>}
          </>
        ) : (
          <>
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
          {searchResults.length === 0 ? (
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
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {searchResults.map(r => card(r))}
            </div>
          )}
          </>
        )}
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

        <HavaAiConcierge />
      </div>

      {/* Quick Preview Modal */}
      <AnimatePresence>
        {activeModalDest && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveModalDest(null)}
            className="fixed inset-0 z-[110] flex items-end sm:items-center justify-center bg-black/70 p-0 sm:p-4 backdrop-blur-sm"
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
                <img loading="lazy"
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

                <button aria-label={t.destination.share} onClick={e => handleShareDest(activeModalDest.slug,e)}>
                  {copiedSlug === activeModalDest.slug ? t.destination.copied : <Share2 size={17}/>}
                </button>
                <Link
                  href={`/destinations/${activeModalDest.slug}`}
                  className="ml-auto inline-flex items-center gap-1 rounded-full bg-[#0b1622] px-4 py-2 text-xs font-bold text-white"
                >
                  {t.home.exploreBtn}
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <StartRouteButton {...activeModalDest.coordinates} placeName={pick(activeModalDest.name)} address={pick(activeModalDest.address)} label={t.map.start} className="flex w-full items-center justify-center gap-2 rounded-full bg-[#12643e] py-3 text-sm font-bold text-white" />
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                <div className="rounded-2xl border border-[var(--hava-border)] p-3">
                  <div className="opacity-60 text-[10px]">Manzil</div>
                  <div className="font-semibold line-clamp-2">
                    <StartRouteButton {...activeModalDest.coordinates} placeName={pick(activeModalDest.name)} address={pick(activeModalDest.address)} label={pick(activeModalDest.address) || t.map.location} className="flex w-full items-center gap-1 text-left text-[var(--hava-ice)]"/>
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
                        <img loading="lazy"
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
