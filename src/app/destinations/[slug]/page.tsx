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
          className="inline-block rounded-full bg-sky-300 px-5 py-2 text-xs font-bold text-slate-950"
        >
          {t.destination.back}
        </Link>
      </div>
    );
  }

  const isSaved = savedDestinationIds.includes(destination.id);
  const isVisited = visitedDestinationIds.includes(destination.id);
  const relatedReels = reels.filter((r) => r.destinationSlug === destination.slug);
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
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 space-y-10">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="frost-glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold hover:border-sky-300/40"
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
              "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition",
              isSaved
                ? "bg-amber-400 text-slate-950"
                : "frost-glass hover:border-sky-300/40"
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
              "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition",
              isVisited
                ? "bg-emerald-400 text-slate-950"
                : "frost-glass hover:border-emerald-300/40"
            )}
          >
            <CheckCircle2 className="h-4 w-4" />
            {isVisited ? t.destination.visitedMark : t.destination.visitedUnmark}
          </button>

          {role !== "guest" && (
            <button
              type="button"
              onClick={() => setShowCollections((s) => !s)}
              className="frost-glass inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold"
            >
              <FolderPlus className="h-4 w-4 text-sky-300" />
            </button>
          )}

          <button
            type="button"
            onClick={handleShare}
            className="frost-glass inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
          >
            {copied ? (
              <Check className="h-4 w-4 text-emerald-400" />
            ) : (
              <Share2 className="h-4 w-4 text-sky-300" />
            )}
            {copied ? t.destination.copied : t.destination.share}
          </button>

          {showCollections && (
            <div className="frost-glass absolute right-0 top-12 z-30 w-60 rounded-2xl p-3 space-y-2 shadow-2xl">
              <p className="text-xs font-bold text-sky-300">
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
                    className="w-full flex items-center justify-between rounded-xl px-2.5 py-1.5 text-xs hover:bg-white/10"
                  >
                    <span>{col.title}</span>
                    {active && <Check className="h-3.5 w-3.5 text-amber-400" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Cinematic Gallery */}
      <div className="space-y-3">
        <div className="relative h-[340px] sm:h-[480px] overflow-hidden rounded-[2rem] border border-sky-200/15 shadow-2xl">
          <img
            src={gallery[activePhotoIdx]}
            alt={pick(destination.name)}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 text-white space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-sky-200">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-amber-400" />
                {pick(destination.region)}
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                <Star className="h-3.5 w-3.5 fill-amber-400" />
                {destination.rating.toFixed(1)}
              </span>
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold">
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
                    ? "border-amber-400 scale-105"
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
        <div className="lg:col-span-7 space-y-6">
          {/* Quick Telemetry */}
          <div className="grid grid-cols-3 gap-3">
            <div className="frost-glass rounded-2xl p-4 text-center">
              <Snowflake className="h-5 w-5 text-sky-300 mx-auto mb-1" />
              <div className="text-[11px] opacity-70">{t.destination.winterTemp}</div>
              <div className="font-display text-lg font-bold">
                {destination.winterTempC}°C
              </div>
            </div>
            <div className="frost-glass rounded-2xl p-4 text-center">
              <Mountain className="h-5 w-5 text-sky-300 mx-auto mb-1" />
              <div className="text-[11px] opacity-70">{t.destination.altitude}</div>
              <div className="font-display text-lg font-bold">
                {destination.altitudeMeters}m
              </div>
            </div>
            <div className="frost-glass rounded-2xl p-4 text-center">
              <Compass className="h-5 w-5 text-amber-400 mx-auto mb-1" />
              <div className="text-[11px] opacity-70">{t.destination.bestSeason}</div>
              <div className="font-display text-lg font-bold">
                {t.seasons[destination.bestSeason]}
              </div>
            </div>
          </div>

          <div className="frost-glass rounded-3xl p-6 space-y-3">
            <p className="text-sm sm:text-base leading-relaxed opacity-90">
              {pick(destination.description)}
            </p>
          </div>

          <div className="frost-glass rounded-3xl p-6 space-y-2">
            <h2 className="font-display text-lg font-bold flex items-center gap-2 text-sky-300">
              <MapPin className="h-4 w-4 text-amber-400" />
              {t.destination.directions}
            </h2>
            <p className="text-sm opacity-80 leading-relaxed">
              {pick(destination.directions)}
            </p>
          </div>

          <div className="frost-glass rounded-3xl p-6 space-y-2">
            <h2 className="font-display text-lg font-bold flex items-center gap-2 text-amber-300">
              <Lightbulb className="h-4 w-4" />
              {t.destination.tips}
            </h2>
            <p className="text-sm opacity-80 leading-relaxed">
              {pick(destination.travelTips)}
            </p>
          </div>
        </div>

        {/* Right: Mini Map & Coordinates */}
        <div className="lg:col-span-5 space-y-5">
          <div className="frost-glass rounded-3xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-sky-300">
                {t.destination.coordinates}
              </span>
              <span className="font-mono opacity-80">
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
            <div className="frost-glass rounded-3xl p-5 space-y-3">
              <h3 className="font-display text-base font-bold">
                {t.destination.relatedReels}
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {relatedReels.map((r) => (
                  <Link
                    key={r.id}
                    href={`/reels?start=${r.id}`}
                    className="relative aspect-[9/16] overflow-hidden rounded-2xl group"
                  >
                    <img
                      src={r.thumbnailUrl}
                      alt=""
                      className="h-full w-full object-cover group-hover:scale-105 transition"
                    />
                    <div className="absolute inset-0 bg-slate-950/35 flex items-center justify-center">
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
      <section className="frost-glass rounded-3xl p-6 space-y-5">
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
            className="flex-1 rounded-full border border-white/15 bg-slate-950/40 px-4 py-2.5 text-sm outline-none focus:border-sky-300/60"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-300"
          >
            <Send className="h-3.5 w-3.5" />
            {t.destination.sendComment}
          </button>
        </form>

        <div className="space-y-3">
          {placeComments.map((c) => (
            <div
              key={c.id}
              className="flex items-start gap-3 rounded-2xl bg-white/5 p-3.5"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky-400/20 text-xs font-bold text-sky-300">
                {c.authorAvatar}
              </span>
              <div className="space-y-1 text-xs sm:text-sm">
                <div className="flex items-center gap-2">
                  <span className="font-bold">{c.authorName}</span>
                  <span className="opacity-55 text-xs">@{c.authorUsername}</span>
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
