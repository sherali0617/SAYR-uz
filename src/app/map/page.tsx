"use client";

import React, { Suspense, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  LocateFixed,
  MapPin,
  Mountain,
  Snowflake,
  Star,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";
import { REGIONS_LIST } from "@/data/mockData";
import { CategorySlug, Destination } from "@/types/hava";

const DynamicMap = dynamic(
  () => import("@/components/map/UzbekistanLeafletMap"),
  {
    ssr: false,
    loading: () => (
      <div className="hava-card h-[540px] w-full rounded-2xl flex items-center justify-center text-sm opacity-75">
        Xarita yuklanmoqda...
      </div>
    ),
  }
);

function MapContent() {
  const searchParams = useSearchParams();
  const { t, locale, pick } = useLanguage();
  const { destinations } = useAppState();

  const [region, setRegion] = useState(searchParams.get("region") || "all");
  const [category, setCategory] = useState<"all" | CategorySlug>(
    (searchParams.get("category") as "all" | CategorySlug) || "all"
  );
  const [selected, setSelected] = useState<Destination | null>(
    destinations[0] ?? null
  );
  const [userCoords, setUserCoords] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [locStatus, setLocStatus] = useState<string>("");

  const filtered = useMemo(() => {
    return destinations.filter((d) => {
      if (region !== "all" && d.regionKey !== region) return false;
      if (category !== "all" && d.category !== category) return false;
      return true;
    });
  }, [destinations, region, category]);

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setLocStatus(t.map.locationDenied);
      return;
    }
    setLocStatus(t.map.locating);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setLocStatus("");
      },
      () => {
        setLocStatus(t.map.locationDenied);
      }
    );
  };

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
            onChange={(e) => setRegion(e.target.value)}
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
              setCategory(e.target.value as "all" | CategorySlug)
            }
            className="hava-card rounded-full px-4 py-2 text-xs font-semibold outline-none"
          >
            <option value="all">{t.categories.all}</option>
            <option value="city">{t.categories.city}</option>
            <option value="mountain">{t.categories.mountain}</option>
            <option value="historical">{t.categories.historical}</option>
            <option value="lake">{t.categories.lake}</option>
            <option value="nature">{t.categories.nature}</option>
            <option value="resort">{t.categories.resort}</option>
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

      {/* Map + Selected Preview Card */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-8 relative">
          <DynamicMap
            destinations={filtered}
            selectedId={selected?.id ?? null}
            onSelect={(d) => setSelected(d)}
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
                <img
                  src={selected.coverImage}
                  alt={pick(selected.name)}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071019]/90 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 text-white">
                  <div className="text-[11px] text-[#8ec9b2] flex items-center gap-1 font-semibold">
                    <MapPin className="h-3 w-3" />
                    {pick(selected.region)}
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

                <div className="flex flex-wrap gap-2 text-xs font-num">
                  <span className="rounded-full bg-[var(--hava-ice-soft)] px-2.5 py-1 flex items-center gap-1 font-semibold text-[var(--hava-ice)]">
                    <Snowflake className="h-3 w-3" />
                    {selected.winterTempC}°C
                  </span>
                  <span className="rounded-full border border-[var(--hava-border)] px-2.5 py-1 flex items-center gap-1">
                    <Mountain className="h-3 w-3 text-[var(--hava-ice)]" />
                    {selected.altitudeMeters}m
                  </span>
                  <span className="rounded-full border border-[var(--hava-border)] px-2.5 py-1 flex items-center gap-1 font-bold">
                    <Star className="h-3 w-3 fill-[#8c6d3b] text-[#8c6d3b]" />
                    {selected.rating.toFixed(1)}
                  </span>
                </div>

                <Link
                  href={`/destinations/${selected.slug}`}
                  className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0b1622] px-4 py-2.5 text-xs font-bold text-white transition hover:opacity-90"
                >
                  {t.map.openDetails}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          )}

          {/* Quick List of Visible Pins */}
          <div className="hava-card rounded-2xl p-3 space-y-1.5 max-h-64 overflow-y-auto">
            {filtered.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setSelected(d)}
                className={`w-full flex items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition ${
                  selected?.id === d.id
                    ? "bg-[var(--hava-ice-soft)] text-[var(--hava-ice)] font-bold"
                    : "hover:bg-[var(--hava-bg)]"
                }`}
              >
                <span className="font-semibold truncate pr-2">
                  {pick(d.name)}
                </span>
                <span className="font-num font-bold shrink-0">
                  {d.winterTempC > 0 ? `+${d.winterTempC}` : d.winterTempC}°C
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
