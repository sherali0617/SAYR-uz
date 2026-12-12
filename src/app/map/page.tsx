"use client";

import React, { Suspense, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Clock,
  LocateFixed,
  MapPin,
  Mountain,
  Star,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState, useDestinationLookup } from "@/context/AppStateContext";
import { REGIONS_LIST } from "@/data/mockData";
import { computeDestinationRating } from "@/lib/search";
import { GeolocationService } from "@/services/location/GeolocationService";
import { LocationService } from "@/services/location/LocationService";
import { StartRouteButton } from "@/components/map/StartRouteModal";
import { CategorySlug, Destination } from "@/types/hava";

const DynamicMap = dynamic(
  () => import("@/components/map/UzbekistanLeafletMap"),
  {
    ssr: false,
    loading: () => (
      <div className="hava-card h-[540px] w-full rounded-2xl flex items-center justify-center text-sm opacity-75">
        <progress/>
      </div>
    ),
  }
);

function MapContent() {
  const searchParams = useSearchParams();
  const { t, locale, pick } = useLanguage();
  const { destinations, comments } = useAppState();

  const place = searchParams.get("place");
  const { destination, status } = useDestinationLookup(place);
  const region = searchParams.get("region") || "all";
  const category = (searchParams.get("category") || "all") as CategorySlug | "all";
  const [focusKey, refocus] = React.useReducer(n => n + 1, 0);
  const mapPanel = React.useRef<HTMLDivElement>(null);

  const updateQuery = (key: string, value: string) => {
    const url = new URL(window.location.href);
    if (key !== "place") url.searchParams.delete("place");
    if (value === "all" && key !== "place") url.searchParams.delete(key);
    else url.searchParams.set(key, value);
    window.history.replaceState(null, "", url);
  };
  const selectPlace = (d: Destination) => {
    if (d.slug === place) refocus();
    else updateQuery("place", d.slug);
  };
  const [userCoords, setUserCoords] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [locStatus, setLocStatus] = useState<string>("");
  const [geoWarning, setGeoWarning] = useState<string>("");

  const filtered = useMemo(() => {
    if (status !== "ready") return [];
    const available = destination && !destinations.includes(destination)
      ? [destination, ...destinations] : destinations;
    return available.filter((d) => {
      if (d === destination) return true;
      if (region !== "all") {
        if (region === "international" && !d.isInternational) return false;
        if (region !== "international" && d.regionKey !== region) return false;
      }
      if (category !== "all" && d.category !== category) return false;
      return true;
    });
  }, [destinations, region, category, destination, status]);

  const selected = place === null ? filtered[0] : destination;
  const valid = selected && LocationService.validateCoordinates(
    selected.coordinates.lat, selected.coordinates.lng
  ).valid;
  const notice = status !== "ready" ? t.map[status]
    : place !== null && !destination ? t.map.missing
    : !filtered.length ? t.explore.emptyTitle
    : !valid ? t.map.invalid : null;

  const requestLocation = async () => {
    setGeoWarning("");
    setLocStatus(t.map.locating);
    const res = await GeolocationService.getCurrentPosition({
      forceRefresh: true,
      locale,
    });
    if (!res.ok) {
      setLocStatus("");
      setGeoWarning(res.message);
      return;
    }
    setUserCoords({ lat: res.coords.lat, lng: res.coords.lng });
    setLocStatus("");
    if (res.lowAccuracyWarning) {
      setGeoWarning(
        t.map.accuracy
      );
    }
  };

  const selectedStats = selected
    ? computeDestinationRating(selected.id, comments, selected.slug)
    : { realRating: null, reviewsCount: 0 };

  const selectedDist =
    selected && valid && userCoords
      ? LocationService.calculateDistanceKm(userCoords, selected.coordinates)
      : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
      {/* Header & Filters */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
            {t.map.title}
          </h1>
          <p className="text-xs sm:text-sm opacity-70 mt-1">{t.map.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={region}
            onChange={(e) => updateQuery("region", e.target.value)}
            className="hava-card rounded-full px-4 py-2 text-xs font-semibold outline-none"
          >
            <option value="all">{t.explore.allRegions}</option>
            {REGIONS_LIST.map((r) => (
              <option key={r.key} value={r.key}>
                {r[locale]}
              </option>
            ))}
          </select>

          <select
            value={category}
            onChange={(e) =>
              updateQuery("category", e.target.value)
            }
            className="hava-card rounded-full px-4 py-2 text-xs font-semibold outline-none"
          >
            <option value="all">{t.categories.all}</option>
            <option value="nature">{t.categories.nature}</option>
            <option value="parks">{t.categories.parks}</option>
            <option value="hotels">{t.categories.hotels}</option>
            <option value="dining">{t.categories.dining}</option>
            <option value="entertainment">{t.categories.entertainment}</option>
            <option value="historical">{t.categories.historical}</option>
            <option value="local">{t.categories.local}</option>
            <option value="international">{t.categories.international}</option>
          </select>

          <button
            type="button"
            onClick={requestLocation}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#1f5c47] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2b755b] transition"
          >
            <LocateFixed className="h-3.5 w-3.5" />
            {locStatus || t.map.nearMe}
          </button>
        </div>
      </div>

      {notice && <p role="status" className="hava-card rounded-2xl p-4 text-sm">{notice}</p>}
      {geoWarning && (
        <div className="rounded-2xl border border-amber-500/35 bg-amber-500/10 px-4 py-2.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
          {geoWarning}
        </div>
      )}

      {/* Map + Selected Preview Card */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <div ref={mapPanel} className="lg:col-span-8 relative scroll-mt-20">
          <DynamicMap
            destinations={filtered}
            selectedId={selected?.id ?? null}
            onSelect={selectPlace}
            focusKey={place !== null ? focusKey : undefined}
            heightClass="h-[42dvh] min-h-64 lg:h-[540px]"
            userCoords={userCoords}
          />
          <div className="absolute bottom-4 left-4 z-20 rounded-full bg-[#0b1622]/90 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md border border-white/15">
            {filtered.length} {t.map.spotsShown}
          </div>
        </div>

        <div className="lg:col-span-4 space-y-4">
          {selected && (
            <div className="hava-card rounded-2xl overflow-hidden">
              <div className="relative h-48 bg-slate-900">
                <img loading="lazy"
                  src={selected.coverImage}
                  alt={pick(selected.name)}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071019]/90 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 text-white">
                  <div className="text-[11px] text-[#8ec9b2] flex items-center gap-1 font-semibold">
                    <MapPin className="h-3 w-3" />
                    {pick(selected.city)}, {pick(selected.country)}
                  </div>
                  <h2 className="font-display text-xl font-bold">
                    {pick(selected.name)}
                  </h2>
                </div>
              </div>

              <div className="p-4 space-y-3">
                <p className="text-xs sm:text-sm opacity-80 leading-relaxed">
                  {pick(selected.description)}
                </p>

                <div className="text-xs opacity-75 space-y-1">
                  <div>
                    <StartRouteButton {...selected.coordinates} placeName={pick(selected.name)} address={pick(selected.address)} label={pick(selected.address) || t.map.location} className="flex items-center gap-1 text-left text-xs font-semibold text-[var(--hava-ice)] hover:underline" />
                  </div>
                  {selected.openingHours && (
                    <div className="flex items-center gap-1">
                      <Clock className="h-3 w-3 text-[var(--hava-ice)]" />
                      <span>{pick(selected.openingHours)}</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 text-xs font-num">
                  <span className="rounded-full border border-[var(--hava-border)] px-2.5 py-1 flex items-center gap-1">
                    <Mountain className="h-3 w-3 text-[var(--hava-ice)]" />
                    {selected.altitudeMeters}m
                  </span>
                  <span className="rounded-full border border-[var(--hava-border)] px-2.5 py-1 flex items-center gap-1 font-bold">
                    <Star className="h-3 w-3 fill-[#8c6d3b] text-[#8c6d3b]" />
                    {selectedStats.realRating !== null
                      ? `${selectedStats.realRating.toFixed(1)} (${selectedStats.reviewsCount})`
                      : t.map.noReviews}
                  </span>
                  {selectedDist !== null && (
                    <span className="rounded-full bg-[var(--hava-ice-soft)] px-2.5 py-1 font-bold text-[var(--hava-ice)]">
                      {selectedDist.toFixed(1)} km
                    </span>
                  )}
                </div>

                <div className="space-y-2 pt-1">
                  <Link
                    href={`/destinations/${selected.slug}`}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0b1622] px-4 py-2.5 text-xs font-bold text-white transition hover:opacity-90"
                  >
                    {t.map.openDetails}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <StartRouteButton
                    lat={selected.coordinates.lat}
                    lng={selected.coordinates.lng}
                    placeName={pick(selected.name)}
                    address={pick(selected.address)}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Quick List of Visible Pins */}
          <div hidden={!filtered.length} className="hava-card rounded-2xl p-3 space-y-1.5 max-h-64 overflow-y-auto">
            {filtered.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => {
                  selectPlace(d);
                  mapPanel.current?.scrollIntoView({ block: "nearest" });
                }}
                className={`w-full flex items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition ${
                  selected?.id === d.id
                    ? "bg-[var(--hava-ice-soft)] text-[var(--hava-ice)] font-bold"
                    : "hover:bg-[var(--hava-bg)]"
                }`}
              >
                <span className="font-semibold truncate pr-2">
                  {pick(d.name)}
                </span>
                <span className="text-[11px] opacity-65 shrink-0">
                  {pick(d.city)}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MapPage() {
  return (
    <Suspense
      fallback={<div className="p-10 text-center text-sm">Loading...</div>}
    >
      <MapContent />
    </Suspense>
  );
}
