"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, MapPin, Mountain, Snowflake, Star } from "lucide-react";
import { Destination } from "@/types/hava";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";
import { cn } from "@/lib/utils";

export function DestinationCard({ destination }: { destination: Destination }) {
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
    <article className="hava-card rounded-[24px] p-3.5 flex flex-col justify-between gap-3">
      <Link href={`/destinations/${destination.slug}`} className="space-y-3">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[18px]">
          <img
            src={destination.coverImage}
            alt={pick(destination.name)}
            className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
          />
          <button
            type="button"
            onClick={handleSave}
            aria-label={t.destination.save}
            className="absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-slate-900 shadow"
          >
            <Heart
              className={cn(
                "h-4 w-4",
                isSaved && "fill-rose-500 text-rose-500"
              )}
            />
          </button>
          <span className="font-num absolute bottom-2.5 right-2.5 rounded-full bg-slate-950/75 px-2.5 py-1 text-[11px] font-semibold text-white">
            <Snowflake className="inline h-3 w-3 mr-1 text-sky-300" />
            {destination.winterTempC}°C
          </span>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="rounded-full border border-[var(--hava-border)] px-2.5 py-0.5 font-semibold">
              {t.categories[destination.category]}
            </span>
            <span className="font-num flex items-center gap-1 font-bold text-amber-500">
              <Star className="h-3.5 w-3.5 fill-amber-400" />
              {destination.rating.toFixed(1)}
            </span>
          </div>

          <h3 className="text-base font-bold">{pick(destination.name)}</h3>
          <div className="flex items-center gap-2 text-xs opacity-70">
            <MapPin className="h-3.5 w-3.5" />
            <span>{pick(destination.region)}</span>
            <span>•</span>
            <Mountain className="h-3.5 w-3.5" />
            <span className="font-num">{destination.altitudeMeters}m</span>
          </div>
        </div>
      </Link>
    </article>
  );
}
