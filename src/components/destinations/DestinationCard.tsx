"use client";

import { StartRouteButton } from "@/components/map/StartRouteModal";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, MapPin, Mountain, Star } from "lucide-react";
import { Destination } from "@/types/hava";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";
import { computeDestinationRating } from "@/lib/search";
import { cn } from "@/lib/utils";

export function DestinationCard({ destination }: { destination: Destination }) {
  const router = useRouter();
  const { pick, t } = useLanguage();
  const { savedDestinationIds, toggleSaveDestination, role, comments } =
    useAppState();
  const isSaved = savedDestinationIds.includes(destination.id);
  const { realRating, reviewsCount } = computeDestinationRating(
    destination.id,
    comments
  );

  const handleSave = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (role === "guest") {
      router.push("/auth");
      return;
    }
    toggleSaveDestination(destination.id);
  };

  return (
    <article className="hava-card rounded-2xl p-3 flex flex-col justify-between gap-3">
      <Link href={`/destinations/${destination.slug}`} className="space-y-3">
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-slate-900">
          <img loading="lazy"
            src={destination.coverImage}
            alt={pick(destination.name)}
            className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
          />
          <button
            type="button"
            onClick={handleSave}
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
          {destination.verifiedPrice?.isFree && (
            <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[#1f5c47] px-2.5 py-0.5 text-[10px] font-bold text-white">
              Bepul
            </span>
          )}
        </div>

        <div className="space-y-1 px-0.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="rounded-full bg-[var(--hava-ice-soft)] px-2.5 py-0.5 font-semibold text-[var(--hava-ice)]">
              {t.categories[destination.category]}
            </span>
            <span className="font-num flex items-center gap-1 font-bold opacity-85">
              <Star
                className={cn(
                  "h-3 w-3",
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

          <h3 className="text-base font-bold leading-snug">
            {pick(destination.name)}
          </h3>
          <div className="flex items-center gap-2 text-xs opacity-65">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              {pick(destination.city)}, {pick(destination.country)}
            </span>
            <span>•</span>
            <Mountain className="h-3.5 w-3.5 shrink-0" />
            <span className="font-num">{destination.altitudeMeters}m</span>
          </div>
        </div>
      </Link>
      <StartRouteButton {...destination.coordinates} placeName={pick(destination.name)} address={pick(destination.address)} label={t.explore.viewOnMap} className="flex w-full items-center justify-center gap-2 rounded-full bg-[#12643e] py-3 text-sm font-bold text-white" />
    </article>
  );
}
