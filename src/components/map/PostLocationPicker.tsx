"use client";

import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import {
  CheckCircle2,
  LocateFixed,
  MapPin,
  Search,
  ShieldCheck,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";
import { DestinationService } from "@/services/location/DestinationService";
import { GeolocationService } from "@/services/location/GeolocationService";
import { PostLocationData } from "@/services/location/types";
import { Destination } from "@/types/hava";
import { cn } from "@/lib/utils";

const DynamicPickMap = dynamic(
  () => import("@/components/map/UzbekistanLeafletMap"),
  {
    ssr: false,
    loading: () => (
      <div className="hava-card h-64 w-full rounded-2xl flex items-center justify-center text-xs opacity-70">
        Xarita yuklanmoqda...
      </div>
    ),
  }
);

interface PostLocationPickerProps {
  value: PostLocationData;
  onChange: (next: PostLocationData) => void;
}

export function PostLocationPicker({
  value,
  onChange,
}: PostLocationPickerProps) {
  const { locale, pick } = useLanguage();
  const { destinations, comments } = useAppState();

  const [searchQuery, setSearchQuery] = useState("");
  const [userCoords, setUserCoords] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [gpsStatus, setGpsStatus] = useState("");

  const matches = useMemo(() => {
    const res = DestinationService.searchCatalog(
      destinations,
      comments,
      searchQuery,
      locale,
      userCoords
    );
    return res.slice(0, 6);
  }, [destinations, comments, searchQuery, locale, userCoords]);

  const selectedCatalog = destinations.find(
    (d) => d.slug === value.destinationSlug && value.locationSource === "catalog"
  );

  const selectCatalogDestination = (dest: Destination) => {
    onChange({
      destinationSlug: dest.slug,
      latitude: dest.coordinates.lat,
      longitude: dest.coordinates.lng,
      placeName: pick(dest.name),
      address: pick(dest.address),
      locationSource: "catalog",
      locationVerified: true,
    });
  };

  const handleMapPick = (coords: { lat: number; lng: number }) => {
    onChange({
      destinationSlug:
        value.locationSource === "catalog" ? "custom-pin" : value.destinationSlug,
      latitude: coords.lat,
      longitude: coords.lng,
      placeName:
        value.locationSource === "catalog"
          ? "Xaritadan tanlangan nuqta"
          : value.placeName || "Xaritadan tanlangan nuqta",
      address:
        value.locationSource === "catalog"
          ? `${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`
          : value.address,
      locationSource: "map_pick",
      locationVerified: false,
    });
  };

  const centerOnMyGps = async () => {
    setGpsStatus("Aniqlanmoqda...");
    const res = await GeolocationService.getCurrentPosition({
      forceRefresh: true,
      locale,
    });
    if (!res.ok) {
      setGpsStatus(res.message);
      return;
    }
    setUserCoords({ lat: res.coords.lat, lng: res.coords.lng });
    setGpsStatus(
      res.lowAccuracyWarning
        ? "Xarita yaqin hududga markazlandi (GPS aniqligi pastroq)."
        : "Xarita sizning yaqin hududingizga markazlandi."
    );
  };

  return (
    <div className="space-y-3 rounded-2xl border border-[var(--hava-border)] bg-[var(--hava-bg)] p-3.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold flex items-center gap-1.5">
          <MapPin className="h-4 w-4 text-[var(--hava-ice)]" />
          Joylashuvni biriktirish (Qidiruv yoki Xarita)
        </span>
        <button
          type="button"
          onClick={centerOnMyGps}
          className="inline-flex items-center gap-1 rounded-full bg-[#1f5c47] px-3 py-1 text-[11px] font-bold text-white hover:bg-[#2b755b] transition"
        >
          <LocateFixed className="h-3 w-3" />
          Yaqinimga markazlash
        </button>
      </div>

      {gpsStatus && (
        <p className="text-[11px] font-medium text-[var(--hava-ice)]">
          {gpsStatus}
        </p>
      )}

      {/* Search existing destinations */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 opacity-50" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Manzil qidirish (masalan: Amirsoy, Registon, Chorsu)..."
          className="w-full rounded-full border border-[var(--hava-border)] bg-[var(--hava-surface)] py-2 pl-9 pr-3 text-xs outline-none focus:border-[var(--hava-ice)]"
        />
      </div>

      {/* Quick Destination Pills */}
      <div className="flex flex-wrap gap-1.5">
        {matches.map((dest) => {
          const active =
            value.locationSource === "catalog" &&
            value.destinationSlug === dest.slug;
          return (
            <button
              key={dest.id}
              type="button"
              onClick={() => selectCatalogDestination(dest)}
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold border transition",
                active
                  ? "bg-[#0b1622] text-white border-[#0b1622]"
                  : "border-[var(--hava-border)] bg-[var(--hava-surface)] hover:border-[var(--hava-ice)]"
              )}
            >
              <MapPin className="h-3 w-3 text-[var(--hava-ice)]" />
              {pick(dest.name)}
            </button>
          );
        })}
      </div>

      {/* Interactive Pin-Drop Map */}
      <DynamicPickMap
        destinations={destinations}
        selectedId={selectedCatalog?.id ?? null}
        onSelect={selectCatalogDestination}
        userCoords={userCoords}
        pickMode={true}
        pickedCoords={{ lat: value.latitude, lng: value.longitude }}
        onPickCoords={handleMapPick}
        initialCenter={{ lat: value.latitude, lng: value.longitude }}
        initialZoom={11}
        heightClass="h-56 sm:h-64"
      />
      <p className="text-[11px] opacity-65">
        Xaritada istalgan nuqtani bosing yoki yuqoridan tayyor manzilni tanlang.
      </p>

      {/* Place Name & Address Override */}
      <div className="grid gap-2.5 sm:grid-cols-2">
        <label className="block space-y-1 text-[11px]">
          <span className="opacity-70">Joy nomi</span>
          <input
            type="text"
            required
            value={value.placeName}
            onChange={(e) =>
              onChange({
                ...value,
                placeName: e.target.value,
                locationSource:
                  value.locationSource === "catalog" ? "search" : value.locationSource,
                locationVerified: false,
              })
            }
            placeholder="Masalan: Amirsoy cho‘qqisi"
            className="w-full rounded-xl border border-[var(--hava-border)] bg-[var(--hava-surface)] px-3 py-2 text-xs outline-none"
          />
        </label>
        <label className="block space-y-1 text-[11px]">
          <span className="opacity-70">Manzil (ixtiyoriy)</span>
          <input
            type="text"
            value={value.address || ""}
            onChange={(e) =>
              onChange({
                ...value,
                address: e.target.value,
              })
            }
            placeholder="Tuman, ko‘cha yoki mo‘ljal"
            className="w-full rounded-xl border border-[var(--hava-border)] bg-[var(--hava-surface)] px-3 py-2 text-xs outline-none"
          />
        </label>
      </div>

      {/* Selected Location Preview */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--hava-ice)]/30 bg-[var(--hava-ice-soft)] px-3 py-2 text-xs">
        <div className="min-w-0 flex items-center gap-2">
          {value.locationVerified ? (
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#1f5c47]" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--hava-ice)]" />
          )}
          <div className="min-w-0">
            <div className="font-bold truncate">{value.placeName}</div>
            <div className="text-[10px] opacity-75 truncate">
              {value.address || "Manzil kiritilmagan"} •{" "}
              {value.locationVerified ? "Tasdiqlangan manzil" : "Xarita nuqtasi"}
            </div>
          </div>
        </div>
        <span className="font-mono text-[10px] font-bold opacity-80 shrink-0">
          {value.latitude.toFixed(4)}, {value.longitude.toFixed(4)}
        </span>
      </div>
    </div>
  );
}
