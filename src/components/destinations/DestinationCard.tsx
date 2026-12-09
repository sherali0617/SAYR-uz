"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bookmark, MapPin, Mountain, Snowflake, Star } from "lucide-react";
import { Destination } from "@/types/hava";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";
import { FrostCard } from "@/components/animations/FrostCard";
import { cn } from "@/lib/utils";

export function DestinationCard({
  destination,
  delay = 0,
  featured = false,
}: {
  destination: Destination;
  delay?: number;
  featured?: boolean;
}) {
  const router = useRouter();
  const { pick, t } = useLanguage();
  const { savedDestinationIds, toggleSaveDestination, role } = useAppState();
  const isSaved = savedDestinationIds.includes(destination.id);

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
    <FrostCard delay={delay} className="group flex flex-col overflow-hidden">
      <Link
        href={`/destinations/${destination.slug}`}
        className="flex flex-1 flex-col"
      >
        <div
          className={cn(
            "relative overflow-hidden",
            featured ? "h-72 sm:h-80" : "h-56"
          )}
        >
          <img
            src={destination.coverImage}
            alt={pick(destination.name)}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />

          {/* Top Badges */}
          <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-950/65 px-2.5 py-1 text-[11px] font-medium text-sky-200 backdrop-blur-md border border-sky-300/20">
              <Snowflake className="h-3 w-3 text-sky-300" />
              {destination.winterTempC}°C
            </span>

            <button
              type="button"
              onClick={handleSave}
              aria-label={t.destination.save}
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition",
                isSaved
                  ? "bg-amber-400 text-slate-950 shadow-md shadow-amber-500/30"
                  : "bg-slate-950/60 text-white hover:bg-slate-900"
              )}
            >
              <Bookmark
                className={cn("h-4 w-4", isSaved && "fill-current")}
              />
            </button>
          </div>

          {/* Bottom Info Overlay */}
          <div className="absolute bottom-3 inset-x-4 text-white">
            <div className="flex items-center gap-1.5 text-xs text-sky-200/90 mb-1">
              <MapPin className="h-3.5 w-3.5 text-amber-400" />
              <span>{pick(destination.region)}</span>
              <span className="opacity-50">•</span>
              <Mountain className="h-3.5 w-3.5 text-sky-300" />
              <span>{destination.altitudeMeters}m</span>
            </div>
            <h3 className="font-display text-lg sm:text-xl font-bold leading-snug">
              {pick(destination.name)}
            </h3>
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-between p-4 gap-3">
          <p className="text-xs sm:text-sm opacity-75 line-clamp-2 leading-relaxed">
            {pick(destination.description)}
          </p>

          <div className="flex items-center justify-between pt-1 text-xs">
            <span className="inline-flex items-center gap-1 rounded-full bg-sky-400/10 px-2.5 py-1 font-medium text-sky-300 border border-sky-400/20">
              {t.categories[destination.category]}
            </span>

            <span className="inline-flex items-center gap-1 font-semibold text-amber-400">
              <Star className="h-3.5 w-3.5 fill-amber-400" />
              {destination.rating.toFixed(1)}
            </span>
          </div>
        </div>
      </Link>
    </FrostCard>
  );
}
