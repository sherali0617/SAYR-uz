"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bookmark,
  Check,
  CheckCircle2,
  Compass,
  FolderPlus,
  Lightbulb,
  MapPin,
  Mountain,
  Play,
  Send,
  Share2,
  Snowflake,
  Star,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { cn } from "@/lib/utils";

const MiniMap = dynamic(
  () => import("@/components/map/UzbekistanLeafletMap"),
  { ssr: false }
);

export default function DestinationDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const { t, pick } = useLanguage();
  const {
    destinations,
    reels,
    tours,
    comments,
    savedDestinationIds,
    visitedDestinationIds,
    toggleSaveDestination,
    toggleVisitedDestination,
    collections,
    toggleDestinationInCollection,
    addComment,
    role,
  } = useAppState();

  const destination = destinations.find((d) => d.slug === slug);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [showCollections, setShowCollections] = useState(false);

  if (!destination) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold">404</h1>
        <Link
          href="/explore"
          className="inline-block rounded-full bg-[#0b1622] px-5 py-2 text-xs font-bold text-white"
        >
          {t.destination.back}
        </Link>
      </div>
    );
  }

  const isSaved = savedDestinationIds.includes(destination.id);
  const isVisited = visitedDestinationIds.includes(destination.id);
  const relatedReels = reels.filter(
    (r) => r.destinationSlug === destination.slug
  );
  const relatedTours = tours.filter(
    (tr) => tr.destinationSlug === destination.slug
  );
  const placeComments = comments.filter(
    (c) => c.targetType === "destination" && c.targetId === destination.id
  );
  const gallery =
    destination.gallery.length > 0
      ? destination.gallery
      : [destination.coverImage];

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
    }
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (role === "guest") {
      router.push("/auth");
      return;
    }
    if (addComment("destination", destination.id, commentText)) {
      setCommentText("");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 space-y-8">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="hava-card inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold hover:border-[var(--hava-ice)]/45"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.destination.back}
        </button>

        <div className="flex items-center gap-2 relative">
          <button
            type="button"
            onClick={() => {
              if (role === "guest") router.push("/auth");
              else toggleSaveDestination(destination.id);
            }}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition border",
              isSaved
                ? "bg-[#1f5c47] text-white border-[#1f5c47]"
                : "hava-card hover:border-[var(--hava-ice)]/45"
            )}
          >
            <Bookmark className={cn("h-4 w-4", isSaved && "fill-current")} />
            {isSaved ? t.destination.saved : t.destination.save}
          </button>

          <button
            type="button"
            onClick={() => {
              if (role === "guest") router.push("/auth");
              else toggleVisitedDestination(destination.id);
            }}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition border",
              isVisited
                ? "bg-[var(--hava-ice-soft)] text-[var(--hava-ice)] border-[var(--hava-ice)]/40"
                : "hava-card hover:border-[var(--hava-ice)]/45"
            )}
          >
            <CheckCircle2 className="h-4 w-4" />
            {isVisited
              ? t.destination.visitedMark
              : t.destination.visitedUnmark}
          </button>

          {role !== "guest" && (
            <button
              type="button"
              onClick={() => setShowCollections((s) => !s)}
              className="hava-card inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold"
            >
              <FolderPlus className="h-4 w-4 text-[var(--hava-ice)]" />
            </button>
          )}

          <button
            type="button"
            onClick={handleShare}
            className="hava-card inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
          >
            {copied ? (
              <Check className="h-4 w-4 text-[var(--hava-ice)]" />
            ) : (
              <Share2 className="h-4 w-4 text-[var(--hava-ice)]" />
            )}
            {copied ? t.destination.copied : t.destination.share}
          </button>

          {showCollections && (
            <div className="hava-card absolute right-0 top-12 z-30 w-60 rounded-2xl p-3 space-y-2 shadow-2xl">
              <p className="text-xs font-bold text-[var(--hava-ice)]">
                {t.destination.addToCollection}
              </p>
              {collections.map((col) => {
                const active = col.destinationIds.includes(destination.id);
                return (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() =>
                      toggleDestinationInCollection(col.id, destination.id)
                    }
                    className="w-full flex items-center justify-between rounded-xl px-2.5 py-1.5 text-xs hover:bg-[var(--hava-bg)]"
                  >
                    <span>{col.title}</span>
                    {active && (
                      <Check className="h-3.5 w-3.5 text-[var(--hava-ice)]" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Editorial Gallery */}
      <div className="space-y-3">
        <div className="relative h-[340px] sm:h-[480px] overflow-hidden rounded-3xl border border-[var(--hava-border)] bg-slate-900 shadow-lg">
          <img
            src={gallery[activePhotoIdx]}
            alt={pick(destination.name)}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#071019]/90 via-[#071019]/20 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 text-white space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#8ec9b2]">
              <span className="inline-flex items-center gap-1 font-semibold">
                <MapPin className="h-3.5 w-3.5" />
                {pick(destination.region)}
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1 font-semibold text-white">
                <Star className="h-3.5 w-3.5 fill-[#c2a061] text-[#c2a061]" />
                {destination.rating.toFixed(1)}
              </span>
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight">
              {pick(destination.name)}
            </h1>
          </div>
        </div>

        {gallery.length > 1 && (
          <div className="flex gap-3 overflow-x-auto pb-1">
            {gallery.map((img, i) => (
              <button
                key={`${img}-${i}`}
                type="button"
                onClick={() => setActivePhotoIdx(i)}
                className={cn(
                  "h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition",
                  i === activePhotoIdx
                    ? "border-[var(--hava-ice)] scale-105"
                    : "border-transparent opacity-60 hover:opacity-100"
                )}
              >
                <img src={img} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Info Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-5">
          {/* Telemetry */}
          <div className="grid grid-cols-3 gap-3">
            <div className="hava-card rounded-2xl p-4 text-center">
              <Snowflake className="h-5 w-5 text-[var(--hava-ice)] mx-auto mb-1" />
              <div className="text-[11px] opacity-65">
                {t.destination.winterTemp}
              </div>
              <div className="font-num text-lg font-bold">
                {destination.winterTempC}°C
              </div>
            </div>
            <div className="hava-card rounded-2xl p-4 text-center">
              <Mountain className="h-5 w-5 text-[var(--hava-ice)] mx-auto mb-1" />
              <div className="text-[11px] opacity-65">
                {t.destination.altitude}
              </div>
              <div className="font-num text-lg font-bold">
                {destination.altitudeMeters}m
              </div>
            </div>
            <div className="hava-card rounded-2xl p-4 text-center">
              <Compass className="h-5 w-5 text-[var(--hava-ice)] mx-auto mb-1" />
              <div className="text-[11px] opacity-65">
                {t.destination.bestSeason}
              </div>
              <div className="font-display text-lg font-bold">
                {t.seasons[destination.bestSeason]}
              </div>
            </div>
          </div>

          <div className="hava-card rounded-2xl p-6 space-y-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--hava-ice)]">
              {t.destination.descriptionTitle}
            </h2>
            <p className="text-sm sm:text-base leading-relaxed opacity-90">
              {pick(destination.description)}
            </p>
          </div>

          <div className="hava-card rounded-2xl p-6 space-y-2">
            <h2 className="font-display text-lg font-bold flex items-center gap-2 text-[var(--hava-ice)]">
              <MapPin className="h-4 w-4" />
              {t.destination.directions}
            </h2>
            <p className="text-sm opacity-80 leading-relaxed">
              {pick(destination.directions)}
            </p>
          </div>

          <div className="hava-card rounded-2xl p-6 space-y-2">
            <h2 className="font-display text-lg font-bold flex items-center gap-2 text-[var(--hava-ice)]">
              <Lightbulb className="h-4 w-4" />
              {t.destination.tips}
            </h2>
            <p className="text-sm opacity-80 leading-relaxed">
              {pick(destination.travelTips)}
            </p>
          </div>

          {relatedTours.length > 0 && (
            <div className="hava-card rounded-2xl p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold flex items-center gap-2">
                  <Compass className="h-4 w-4 text-[var(--hava-ice)]" />
                  {t.nav.tours}
                </h2>
                <Link
                  href={`/tours?place=${encodeURIComponent(destination.slug)}`}
                  className="text-xs font-bold text-[var(--hava-ice)] hover:underline"
                >
                  {t.home.viewAll} →
                </Link>
              </div>
              <div className="space-y-2.5">
                {relatedTours.map((tr) => (
                  <Link
                    key={tr.id}
                    href={`/tours?place=${encodeURIComponent(
                      destination.slug
                    )}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] p-3 hover:border-[var(--hava-ice)]/50 transition"
                  >
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold truncate">
                        {pick(tr.title)}
                      </div>
                      <div className="text-[11px] opacity-65">
                        {tr.departureDate} • {tr.seatsLeft} {t.tours.seatsLeft}
                      </div>
                    </div>
                    <span className="font-num shrink-0 rounded-full bg-[#0b1622] px-3 py-1 text-xs font-bold text-white">
                      {tr.priceUzs.toLocaleString("ru-RU")} so‘m
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Mini Map & Videos */}
        <div className="lg:col-span-5 space-y-5">
          <div className="hava-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[var(--hava-ice)]">
                {t.destination.coordinates}
              </span>
              <span className="font-mono opacity-75">
                {destination.coordinates.lat.toFixed(4)},{" "}
                {destination.coordinates.lng.toFixed(4)}
              </span>
            </div>
            <MiniMap
              destinations={[destination]}
              selectedId={destination.id}
              onSelect={() => {}}
              heightClass="h-64"
            />
          </div>

          {relatedReels.length > 0 && (
            <div className="hava-card rounded-2xl p-5 space-y-3">
              <h3 className="font-display text-base font-bold">
                {t.destination.relatedReels}
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {relatedReels.map((r) => (
                  <Link
                    key={r.id}
                    href={`/reels?start=${r.id}`}
                    className="relative aspect-[9/16] overflow-hidden rounded-xl group bg-slate-900"
                  >
                    <img
                      src={r.thumbnailUrl}
                      alt=""
                      className="h-full w-full object-cover group-hover:scale-105 transition"
                    />
                    <div className="absolute inset-0 bg-[#071019]/35 flex items-center justify-center">
                      <Play className="h-7 w-7 text-white fill-white" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Community Comments */}
      <section className="hava-card rounded-2xl p-6 space-y-5">
        <h2 className="font-display text-xl font-bold">
          {t.destination.commentsTitle} ({placeComments.length})
        </h2>

        <form onSubmit={handleCommentSubmit} className="flex gap-2">
          <input
            type="text"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder={
              role === "guest"
                ? t.destination.loginToComment
                : t.destination.commentPlaceholder
            }
            className="flex-1 rounded-full border border-[var(--hava-border)] bg-[var(--hava-bg)] px-4 py-2.5 text-sm outline-none focus:border-[var(--hava-ice)]"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0b1622] px-5 py-2.5 text-xs font-bold text-white hover:opacity-90 transition"
          >
            <Send className="h-3.5 w-3.5" />
            {t.destination.sendComment}
          </button>
        </form>

        <div className="space-y-3">
          {placeComments.map((c) => (
            <div
              key={c.id}
              className="flex items-start gap-3 rounded-2xl border border-[var(--hava-border)] bg-[var(--hava-bg)] p-3.5"
            >
              <UserAvatar
                avatar={c.authorAvatar}
                name={c.authorName}
                sizeClass="h-8 w-8"
              />
              <div className="space-y-1 text-xs sm:text-sm">
                <div className="flex items-center gap-2">
                  <span className="font-bold">{c.authorName}</span>
                  <span className="opacity-55 text-xs">
                    @{c.authorUsername}
                  </span>
                  <span className="opacity-45 text-xs">• {c.createdAt}</span>
                </div>
                <p className="opacity-85">{c.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
