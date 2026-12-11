"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  Briefcase,
  Building2,
  Compass,
  MapPin,
  MessageCircle,
  Users,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { cn } from "@/lib/utils";

interface OrganizerSummary {
  username: string;
  fullName: string;
  avatar: string;
  city: string;
  toursCount: number;
  seatsLeft: number;
  minPriceUzs: number | null;
}

export default function BusinessDirectoryPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const {
    role,
    currentUser,
    friends,
    tours,
    followingUsernames,
    pendingFollowingUsernames,
    toggleFollowUser,
  } = useAppState();

  const organizers = useMemo<OrganizerSummary[]>(() => {
    const map = new Map<string, OrganizerSummary>();

    for (const friend of friends) {
      if (friend.roleTag === "organizer") {
        map.set(friend.username.toLowerCase(), {
          username: friend.username,
          fullName: friend.fullName,
          avatar: friend.avatar,
          city: friend.city,
          toursCount: 0,
          seatsLeft: 0,
          minPriceUzs: null,
        });
      }
    }

    for (const tour of tours) {
      const key = tour.organizerUsername.toLowerCase();
      const existing = map.get(key);
      if (existing) {
        existing.toursCount += 1;
        existing.seatsLeft += tour.seatsLeft;
        existing.minPriceUzs =
          existing.minPriceUzs === null
            ? tour.priceUzs
            : Math.min(existing.minPriceUzs, tour.priceUzs);
      } else {
        map.set(key, {
          username: tour.organizerUsername,
          fullName: tour.organizerName,
          avatar: tour.organizerName.slice(0, 2).toUpperCase(),
          city: tour.departureCity || "O‘zbekiston",
          toursCount: 1,
          seatsLeft: tour.seatsLeft,
          minPriceUzs: tour.priceUzs,
        });
      }
    }

    return Array.from(map.values()).sort((a, b) => b.toursCount - a.toursCount);
  }, [friends, tours]);

  return (
    <div className="mx-auto max-w-6xl min-w-0 px-3 py-6 sm:px-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1f5c47] px-3 py-1 text-[11px] font-bold text-white">
            <Building2 className="h-3.5 w-3.5" />
            SAYR Biznes Hamkorlar
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Turoperatorlar va Gidlar
          </h1>
          <p className="text-xs sm:text-sm opacity-70 max-w-2xl">
            Tasdiqlangan sayohat tashkilotchilari, faol guruh turlari va bevosita
            aloqa sahifalari.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/tours"
            className="hava-card inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold"
          >
            <Compass className="h-4 w-4 text-[var(--hava-ice)]" />
            Barcha turlar
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0b1622] px-5 py-2.5 text-xs font-bold text-white hover:opacity-90 transition"
          >
            <Briefcase className="h-4 w-4 text-[#8ec9b2]" />
            {t.nav.dashboard}
          </Link>
        </div>
      </div>

      {/* Organizer Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {organizers.map((org) => {
          const isOwn =
            currentUser?.username.toLowerCase() === org.username.toLowerCase();
          const isFollowing = followingUsernames.includes(org.username);
          const isPending = pendingFollowingUsernames.includes(org.username);

          return (
            <article
              key={org.username}
              className="hava-card rounded-3xl p-5 flex flex-col justify-between gap-4 min-w-0"
            >
              <div className="space-y-3 min-w-0">
                <div className="flex items-start justify-between gap-3 min-w-0">
                  <Link
                    href={`/business/${encodeURIComponent(org.username)}`}
                    className="flex items-center gap-3 min-w-0 flex-1 group"
                  >
                    <div className="rounded-full border-2 border-[#6fb399] p-0.5 shrink-0">
                      <UserAvatar
                        avatar={org.avatar}
                        name={org.fullName}
                        sizeClass="h-12 w-12"
                        textClass="text-sm"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <h2 className="text-sm sm:text-base font-bold truncate group-hover:text-[var(--hava-ice)] transition">
                          {org.fullName}
                        </h2>
                        <BadgeCheck className="h-4 w-4 shrink-0 text-[#1f5c47]" />
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] opacity-70 truncate">
                        <span>@{org.username}</span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-0.5 truncate">
                          <MapPin className="h-3 w-3 shrink-0 text-[var(--hava-ice)]" />
                          {org.city}
                        </span>
                      </div>
                    </div>
                  </Link>

                  {!isOwn && (
                    <button
                      type="button"
                      onClick={() => {
                        if (role === "guest") {
                          router.push("/auth");
                          return;
                        }
                        toggleFollowUser(org.username);
                      }}
                      className={cn(
                        "shrink-0 rounded-full px-3 py-1 text-[11px] font-bold border transition",
                        isFollowing || isPending
                          ? "border-[var(--hava-border)] opacity-75"
                          : "bg-[#1f5c47] text-white border-[#1f5c47]"
                      )}
                    >
                      {isFollowing
                        ? "Obunadasiz"
                        : isPending
                        ? "So‘rov ✓"
                        : "+ Obuna"}
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2 rounded-2xl border border-[var(--hava-border)] bg-[var(--hava-bg)] p-3 text-center">
                  <div>
                    <div className="font-num text-sm font-extrabold">
                      {org.toursCount}
                    </div>
                    <div className="text-[10px] opacity-65">Faol turlar</div>
                  </div>
                  <div>
                    <div className="font-num text-sm font-extrabold text-[var(--hava-ice)] inline-flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {org.seatsLeft}
                    </div>
                    <div className="text-[10px] opacity-65">Bo‘sh joy</div>
                  </div>
                  <div>
                    <div className="font-num text-sm font-extrabold">
                      {org.minPriceUzs !== null
                        ? `${Math.round(org.minPriceUzs / 1000)}K+`
                        : "—"}
                    </div>
                    <div className="text-[10px] opacity-65">So‘m / dan</div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <Link
                  href={`/business/${encodeURIComponent(org.username)}`}
                  className="flex-1 inline-flex items-center justify-center rounded-full bg-[#0b1622] py-2 text-xs font-bold text-white hover:opacity-90 transition"
                >
                  Biznes sahifa
                </Link>
                <Link
                  href={`/chat?to=${encodeURIComponent(org.username)}`}
                  className="inline-flex items-center justify-center gap-1 rounded-full border border-[var(--hava-border)] px-3.5 py-2 text-xs font-semibold hover:bg-[var(--hava-bg)] transition"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[var(--hava-ice)]" />
                  Chat
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
