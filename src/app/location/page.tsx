"use client";

import React, { Suspense, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  LocateFixed,
  ShieldCheck,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";
import { DestinationService } from "@/services/location/DestinationService";
import { GeolocationService } from "@/services/location/GeolocationService";
import { LocationService } from "@/services/location/LocationService";
import { StartRouteButton } from "@/components/map/StartRouteModal";
import { Destination } from "@/types/hava";

const DetailMap = dynamic(
  () => import("@/components/map/UzbekistanLeafletMap"),
  {
    ssr: false,
    loading: () => (
      <div className="hava-card h-72 w-full rounded-2xl flex items-center justify-center text-xs opacity-70">
        Xarita yuklanmoqda...
      </div>
    ),
  }
);

function LocationDetailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const postId = searchParams.get("post");
  const rawLat = searchParams.get("lat");
  const rawLng = searchParams.get("lng");
  const rawName = searchParams.get("name");
  const rawAddr = searchParams.get("address");

  const { t, locale, pick } = useLanguage();
  const { posts, destinations } = useAppState();

  const [userCoords, setUserCoords] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [geoStatus, setGeoStatus] = useState("");

  const post = postId ? posts.find((p) => p.id === postId) : undefined;

  const resolved = useMemo(() => {
    if (post) {
      return DestinationService.resolvePostLocation(post, destinations, locale);
    }
    if (rawLat !== null && rawLng !== null) {
      const check = LocationService.validateCoordinates(rawLat, rawLng);
      if (check.valid) {
        return {
          title:
            LocationService.sanitizeLocationText(rawName || "", 120) ||
            "Tanlangan manzil",
          address:
            LocationService.sanitizeLocationText(rawAddr || "", 200) ||
            `${check.lat.toFixed(4)}, ${check.lng.toFixed(4)}`,
          lat: check.lat,
          lng: check.lng,
          source: "map_pick" as const,
          verified: false,
        };
      }
    }
    return null;
  }, [post, destinations, locale, rawLat, rawLng, rawName, rawAddr]);

  const requestDistance = async () => {
    setGeoStatus("GPS aniqlanmoqda...");
    const res = await GeolocationService.getCurrentPosition({
      forceRefresh: true,
      locale,
    });
    if (!res.ok) {
      setGeoStatus(res.message);
      return;
    }
    setUserCoords({ lat: res.coords.lat, lng: res.coords.lng });
    setGeoStatus(
      res.lowAccuracyWarning ? t.map.accuracy : ""
    );
  };

  if (!resolved || !LocationService.validateCoordinates(resolved.lat, resolved.lng).valid) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center space-y-4">
        <div className="hava-card rounded-3xl p-8 space-y-3">
          <h1 className="text-xl font-bold">Joylashuv topilmadi</h1>
          <p className="text-xs opacity-70">
            Ushbu manzil koordinatalari yaroqsiz yoki o‘chirilgan.
          </p>
          <Link
            href="/map"
            className="inline-flex rounded-full bg-[#0b1622] px-5 py-2 text-xs font-bold text-white"
          >
            Xaritaga qaytish
          </Link>
        </div>
      </div>
    );
  }

  const distanceKm = userCoords
    ? LocationService.calculateDistanceKm(userCoords, {
        lat: resolved.lat,
        lng: resolved.lng,
      })
    : null;

  const pinDestination: Destination = resolved.destination ?? {
    id: `pin-${resolved.lat}-${resolved.lng}`,
    slug: "custom-pin",
    name: { uz: resolved.title, ru: resolved.title, en: resolved.title },
    city: { uz: "O‘zbekiston", ru: "Узбекистан", en: "Uzbekistan" },
    region: { uz: "Xarita nuqtasi", ru: "Точка на карте", en: "Map Pin" },
    country: { uz: "O‘zbekiston", ru: "Узбекистан", en: "Uzbekistan" },
    regionKey: "tashkent",
    category: "local",
    description: {
      uz: resolved.address,
      ru: resolved.address,
      en: resolved.address,
    },
    address: {
      uz: resolved.address,
      ru: resolved.address,
      en: resolved.address,
    },
    directions: { uz: "", ru: "", en: "" },
    bestSeason: "spring",
    travelTips: { uz: "", ru: "", en: "" },
    priceTier: "unverified",
    tags: [],
    coordinates: { lat: resolved.lat, lng: resolved.lng },
    altitudeMeters: 500,
    coverImage: post?.imageUrl || "/images/tashkent-city-winter.jpg",
    gallery: [post?.imageUrl || "/images/tashkent-city-winter.jpg"],
    rating: null,
    reviewsCount: 0,
    viewsCount: 0,
    lastUpdated: "2026-12-11",
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="hava-card inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold"
        >
          <ArrowLeft className="h-4 w-4" />
          Orqaga
        </button>

        {resolved.destination && (
          <Link
            href={`/destinations/${resolved.destination.slug}`}
            className="rounded-full border border-[var(--hava-border)] px-4 py-2 text-xs font-bold hover:border-[var(--hava-ice)]"
          >
            To‘liq manzil sahifasi →
          </Link>
        )}
      </div>

      <div className="hava-card rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#1f5c47] px-3 py-0.5 text-[11px] font-bold text-white">
                <ShieldCheck className="h-3.5 w-3.5" />
                {resolved.verified ? "Tasdiqlangan manzil" : "Post joylashuvi"}
              </span>
              <span className="font-mono text-xs opacity-70">
                {resolved.lat.toFixed(5)}, {resolved.lng.toFixed(5)}
              </span>
              {distanceKm !== null && (
                <span className="font-num rounded-full bg-[var(--hava-ice-soft)] px-3 py-0.5 text-xs font-bold text-[var(--hava-ice)]">
                  Sizdan {LocationService.formatDistance(distanceKm, locale)}
                </span>
              )}
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
              {resolved.title}
            </h1>
            <StartRouteButton lat={resolved.lat} lng={resolved.lng} placeName={resolved.title} address={resolved.address} label={resolved.address || t.map.location} className="flex items-center gap-1 text-left text-xs font-semibold text-[var(--hava-ice)] hover:underline" />
          </div>

          <div className="flex flex-col sm:items-end gap-2 shrink-0">
            <button
              type="button"
              onClick={requestDistance}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[var(--hava-border)] bg-[var(--hava-bg)] px-4 py-2 text-xs font-bold hover:border-[var(--hava-ice)]"
            >
              <LocateFixed className="h-3.5 w-3.5 text-[var(--hava-ice)]" />
              {distanceKm !== null ? "Masofani yangilash" : "Mendan masofa"}
            </button>
            {geoStatus && (
              <span className="text-[11px] opacity-75">{geoStatus}</span>
            )}
          </div>
        </div>

        <DetailMap
          destinations={[pinDestination]}
          selectedId={pinDestination.id}
          onSelect={() => {}}
          userCoords={userCoords}
          initialCenter={{ lat: resolved.lat, lng: resolved.lng }}
          initialZoom={13}
          heightClass="h-72 sm:h-80"
        />

        <StartRouteButton
          lat={resolved.lat}
          lng={resolved.lng}
          placeName={resolved.title}
          address={resolved.address}
        />
      </div>

      {post && (
        <div className="hava-card rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4 items-center">
          <img
            src={post.imageUrl}
            alt={pick(post.caption)}
            className="h-28 w-full sm:w-40 rounded-2xl object-cover shrink-0"
          />
          <div className="min-w-0 space-y-1 flex-1">
            <div className="text-xs font-bold text-[var(--hava-ice)]">
              @{post.authorUsername} tomonidan ulashilgan
            </div>
            <p className="text-xs sm:text-sm opacity-85 line-clamp-3">
              {pick(post.caption)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function LocationPage() {
  return (
    <Suspense
      fallback={<div className="p-10 text-center text-sm">Yuklanmoqda...</div>}
    >
      <LocationDetailContent />
    </Suspense>
  );
}
