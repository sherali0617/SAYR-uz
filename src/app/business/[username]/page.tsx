"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Briefcase,
  Calendar,
  CheckCircle2,
  Compass,
  Film,
  MapPin,
  MessageCircle,
  Phone,
  Users,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { cn } from "@/lib/utils";

function BusinessProfileContent() {
  const { username } = useParams<{ username: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();
  const focusPlace = searchParams.get("place") || "";
  const { t, pick } = useLanguage();
  const {
    role,
    currentUser,
    destinations,
    friends,
    tours,
    posts,
    reels,
    bookedTourIds,
    followingUsernames,
    pendingFollowingUsernames,
    toggleFollowUser,
    bookTour,
  } = useAppState();

  const cleanHandle = decodeURIComponent(username || "").replace(/^@/, "");
  const lowerHandle = cleanHandle.toLowerCase();

  const rawOrgTours = tours.filter(
    (tr) => tr.organizerUsername.toLowerCase() === lowerHandle
  );
  const orgTours = focusPlace
    ? [
        ...rawOrgTours.filter((tr) => tr.destinationSlug === focusPlace),
        ...rawOrgTours.filter((tr) => tr.destinationSlug !== focusPlace),
      ]
    : rawOrgTours;
  const focusDest = focusPlace
    ? destinations.find((d) => d.slug === focusPlace)
    : undefined;
  const orgPosts = posts.filter(
    (p) => p.authorUsername.toLowerCase() === lowerHandle
  );
  const orgReels = reels.filter(
    (r) => r.authorUsername.toLowerCase() === lowerHandle
  );
  const friendMatch = friends.find(
    (f) => f.username.toLowerCase() === lowerHandle
  );
  const isOwnBusiness =
    currentUser?.username.toLowerCase() === lowerHandle;

  const displayName =
    (isOwnBusiness ? currentUser?.fullName : undefined) ||
    orgTours[0]?.organizerName ||
    friendMatch?.fullName ||
    `@${cleanHandle}`;

  const city =
    (isOwnBusiness ? currentUser?.homeCity : undefined) ||
    friendMatch?.city ||
    orgTours[0]?.departureCity ||
    "O‘zbekiston";

  const avatar =
    (isOwnBusiness ? currentUser?.avatarUrl : undefined) ||
    friendMatch?.avatar ||
    orgPosts[0]?.authorAvatar ||
    cleanHandle.slice(0, 2).toUpperCase();

  const phone = orgTours[0]?.organizerPhone || "";
  const totalSeatsLeft = orgTours.reduce((acc, tr) => acc + tr.seatsLeft, 0);

  const isFollowing = followingUsernames.includes(cleanHandle);
  const isPending = pendingFollowingUsernames.includes(cleanHandle);

  return (
    <div className="mx-auto max-w-6xl px-3 py-6 sm:px-6 space-y-8">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="hava-card inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.destination.back}
        </button>

        {isOwnBusiness && (
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#1f5c47] px-4 py-2 text-xs font-bold text-white"
          >
            <Briefcase className="h-3.5 w-3.5" />
            {t.nav.dashboard}
          </Link>
        )}
      </div>

      {/* Business Hero Card */}
      <section className="hava-navy-panel rounded-3xl p-6 sm:p-8 border border-white/10 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="rounded-full border-2 border-[#6fb399] p-0.5 shrink-0">
              <UserAvatar
                avatar={avatar}
                name={displayName}
                sizeClass="h-16 w-16 sm:h-20 sm:w-20"
                textClass="text-xl sm:text-2xl"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold">
                  {displayName}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#1f5c47] px-2.5 py-0.5 text-[11px] font-bold text-white">
                  <BadgeCheck className="h-3.5 w-3.5" />
                  Tasdiqlangan biznes
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-white/75">
                <span>@{cleanHandle}</span>
                <span>•</span>
                <span className="inline-flex items-center gap-1 text-[#8ec9b2] font-semibold">
                  <MapPin className="h-3.5 w-3.5" />
                  {city}
                </span>
              </div>
              <p className="text-xs text-white/70 max-w-xl">
                O‘zbekiston bo‘ylab tashkillashtirilgan guruh sayohatlari, gid
                xizmatlari va marshrutlar.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!isOwnBusiness && (
              <button
                type="button"
                onClick={() => {
                  if (role === "guest") {
                    router.push("/auth");
                    return;
                  }
                  toggleFollowUser(cleanHandle);
                }}
                className={cn(
                  "rounded-full px-5 py-2.5 text-xs font-bold transition border",
                  isFollowing || isPending
                    ? "border-white/25 bg-white/10 text-white"
                    : "bg-white text-[#0b1622] border-white"
                )}
              >
                {isFollowing
                  ? "Obunadasiz ✓"
                  : isPending
                  ? "So‘rov yuborildi"
                  : "+ Obuna bo‘lish"}
              </button>
            )}

            <Link
              href={`/chat?to=${encodeURIComponent(cleanHandle)}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1f5c47] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#2b755b] transition"
            >
              <MessageCircle className="h-4 w-4" />
              Xabar yozish
            </Link>

            {phone && (
              <a
                href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/15 transition"
              >
                <Phone className="h-3.5 w-3.5 text-[#8ec9b2]" />
                {phone}
              </a>
            )}
          </div>
        </div>

        {/* Business Metrics */}
        <div className="grid grid-cols-3 gap-4 border-t border-white/15 pt-5 text-center sm:text-left">
          <div>
            <div className="font-num text-xl sm:text-2xl font-extrabold text-white">
              {orgTours.length}
            </div>
            <div className="text-[11px] text-white/65">Faol turlar</div>
          </div>
          <div>
            <div className="font-num text-xl sm:text-2xl font-extrabold text-[#8ec9b2]">
              {totalSeatsLeft}
            </div>
            <div className="text-[11px] text-white/65">Bo‘sh o‘rinlar</div>
          </div>
          <div>
            <div className="font-num text-xl sm:text-2xl font-extrabold text-white">
              {orgPosts.length + orgReels.length}
            </div>
            <div className="text-[11px] text-white/65">Foto & Video</div>
          </div>
        </div>
      </section>

      {/* Active Tours */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Compass className="h-5 w-5 text-[var(--hava-ice)]" />
            {focusDest
              ? `${pick(focusDest.name)} va boshqa turlar (${orgTours.length})`
              : `Tashkilotchi turlari (${orgTours.length})`}
          </h2>
          <Link
            href="/tours"
            className="text-xs font-semibold text-[var(--hava-ice)] hover:underline"
          >
            Barcha turlar →
          </Link>
        </div>

        {orgTours.length === 0 ? (
          <div className="hava-card rounded-2xl p-8 text-center text-xs opacity-70">
            Hozircha bu tashkilotchi tomonidan faol tur joylanmagan.
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {orgTours.map((tour) => {
              const isBooked = bookedTourIds.includes(tour.id);
              const isFocusMatch = focusPlace && tour.destinationSlug === focusPlace;
              return (
                <article
                  key={tour.id}
                  className={cn(
                    "hava-card rounded-2xl p-4 flex flex-col justify-between gap-4",
                    isFocusMatch && "border-[#1f5c47] ring-1 ring-[#1f5c47]/40"
                  )}
                >
                  <div className="space-y-3">
                    <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-slate-900">
                      <img
                        src={tour.coverImage}
                        alt={pick(tour.title)}
                        className="h-full w-full object-cover"
                      />
                      {isFocusMatch && (
                        <span className="absolute top-2.5 left-2.5 rounded-full bg-[#1f5c47] px-2.5 py-0.5 text-[10px] font-bold text-white">
                          So‘rovingizga mos ✓
                        </span>
                      )}
                      <span className="font-num absolute bottom-2.5 right-2.5 rounded-full bg-[#0b1622]/85 px-3 py-1 text-xs font-bold text-white">
                        {tour.priceUzs.toLocaleString("ru-RU")} so‘m
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-[11px]">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--hava-ice-soft)] px-2.5 py-0.5 font-semibold text-[var(--hava-ice)]">
                        <Calendar className="h-3 w-3" />
                        {tour.departureDate}
                      </span>
                      <span className="font-num inline-flex items-center gap-1 rounded-full border border-[var(--hava-border)] px-2.5 py-0.5 font-semibold">
                        <Users className="h-3 w-3 text-[var(--hava-ice)]" />
                        {tour.seatsLeft}/{tour.seatsTotal}
                      </span>
                    </div>

                    <h3 className="text-base font-bold leading-snug">
                      {pick(tour.title)}
                    </h3>
                    <p className="text-xs opacity-75 line-clamp-2">
                      {pick(tour.description)}
                    </p>
                  </div>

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
                      "w-full inline-flex items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-bold transition",
                      isBooked
                        ? "bg-[#1f5c47] text-white"
                        : "bg-[#0b1622] text-white hover:opacity-90"
                    )}
                  >
                    {isBooked && <CheckCircle2 className="h-4 w-4" />}
                    {isBooked ? t.tours.booked : t.tours.bookSeat}
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Media Gallery */}
      {(orgPosts.length > 0 || orgReels.length > 0) && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Film className="h-5 w-5 text-[var(--hava-ice)]" />
            Foto va Videolar ({orgPosts.length + orgReels.length})
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {orgPosts.map((p) => (
              <Link
                key={p.id}
                href={`/destinations/${p.destinationSlug}`}
                className="hava-card overflow-hidden rounded-2xl group"
              >
                <div className="aspect-square overflow-hidden bg-slate-900">
                  <img
                    src={p.imageUrl}
                    alt={pick(p.caption)}
                    className="h-full w-full object-cover group-hover:scale-105 transition"
                  />
                </div>
                <div className="p-2.5 text-[11px] line-clamp-2 opacity-80">
                  {pick(p.caption)}
                </div>
              </Link>
            ))}
            {orgReels.map((r) => (
              <Link
                key={r.id}
                href={`/reels?start=${r.id}`}
                className="relative aspect-square overflow-hidden rounded-2xl border border-[var(--hava-border)] group"
              >
                <img
                  src={r.thumbnailUrl}
                  alt={pick(r.destinationName)}
                  className="h-full w-full object-cover group-hover:scale-105 transition"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071019]/80 to-transparent" />
                <div className="absolute bottom-2.5 inset-x-2.5 text-white text-xs font-bold">
                  {pick(r.destinationName)}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function BusinessProfilePage() {
  return (
    <Suspense
      fallback={<div className="p-10 text-center text-sm">Yuklanmoqda...</div>}
    >
      <BusinessProfileContent />
    </Suspense>
  );
}
