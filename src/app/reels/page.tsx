"use client";

import React, { Suspense, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Compass,
  Flag,
  Heart,
  MapPin,
  MessageCircle,
  Plus,
  Send,
  Share2,
  X,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";
import { cn, formatNumber } from "@/lib/utils";

function ReelsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const startId = searchParams.get("start");

  const { t, pick } = useLanguage();
  const {
    reels,
    tours,
    likedReelIds,
    followingUsernames,
    pendingFollowingUsernames,
    currentUser,
    toggleLikeReel,
    toggleFollowUser,
    comments,
    addComment,
    submitReport,
    role,
  } = useAppState();

  const orderedReels = startId
    ? [
        ...reels.filter((r) => r.id === startId),
        ...reels.filter((r) => r.id !== startId),
      ]
    : reels;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeCommentReelId, setActiveCommentReelId] = useState<string | null>(
    null
  );
  const [commentInput, setCommentInput] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [reportedId, setReportedId] = useState<string | null>(null);
  const [landscapeIds, setLandscapeIds] = useState<Record<string, boolean>>({});
  const [doubleTapReelId, setDoubleTapReelId] = useState<string | null>(null);

  const triggerDoubleTapLike = (id: string) => {
    if (role === "guest") {
      router.push("/auth");
      return;
    }
    if (!likedReelIds.includes(id)) {
      toggleLikeReel(id);
    }
    setDoubleTapReelId(id);
    setTimeout(() => setDoubleTapReelId(null), 700);
  };

  const scrollByOne = (dir: 1 | -1) => {
    if (!containerRef.current) return;
    containerRef.current.scrollBy({
      top: dir * containerRef.current.clientHeight,
      behavior: "smooth",
    });
  };

  const handleLike = (id: string) => {
    if (role === "guest") {
      router.push("/auth");
      return;
    }
    toggleLikeReel(id);
  };

  const handleCommentSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCommentReelId) return;
    if (role === "guest") {
      router.push("/auth");
      return;
    }
    if (addComment("reel", activeCommentReelId, commentInput)) {
      setCommentInput("");
    }
  };

  const handleShare = async (id: string) => {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/reels?start=${id}`
      );
    } catch {
      // ignore
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const activeComments = comments.filter(
    (c) => c.targetType === "reel" && c.targetId === activeCommentReelId
  );

  return (
    <div className="relative mx-auto flex h-[calc(100dvh-154px)] md:h-[calc(100vh-90px)] max-w-md flex-col items-center justify-center px-2 py-1.5">
      {/* Top Floating Bar */}
      <div className="mb-2 flex w-full items-center justify-between px-2">
        <div>
          <h1 className="font-display text-lg font-extrabold">
            {t.reels.title}
          </h1>
          <p className="text-[11px] opacity-70">{t.reels.subtitle}</p>
        </div>
        <Link
          href="/create?mode=reel"
          className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-3.5 py-1.5 text-xs font-bold text-slate-950 shadow"
        >
          <Plus className="h-3.5 w-3.5" />
          {t.reels.uploadReel}
        </Link>
      </div>

      {/* Vertical 9:16 Snap Feed — adapts cleanly for both vertical Reels & wide landscape scenery */}
      <div
        ref={containerRef}
        className="relative h-full w-full snap-y snap-mandatory overflow-y-scroll rounded-[2rem] border border-sky-200/15 shadow-2xl no-scrollbar"
      >
        {orderedReels.map((reel) => {
          const isLiked = likedReelIds.includes(reel.id);
          const isLandscape = Boolean(landscapeIds[reel.id]);
          const matchingTour = tours.find(
            (tr) => tr.destinationSlug === reel.destinationSlug
          );
          return (
            <div
              key={reel.id}
              onDoubleClick={() => triggerDoubleTapLike(reel.id)}
              className="relative h-full w-full snap-start overflow-hidden bg-slate-950 select-none"
            >
              {reel.videoUrl ? (
                <>
                  {isLandscape && (
                    <video
                      src={reel.videoUrl}
                      autoPlay
                      loop
                      muted
                      playsInline
                      aria-hidden="true"
                      className="absolute inset-0 h-full w-full scale-110 object-cover opacity-40 blur-2xl"
                    />
                  )}
                  <video
                    src={reel.videoUrl}
                    autoPlay
                    loop
                    muted
                    playsInline
                    onLoadedMetadata={(e) => {
                      const v = e.currentTarget;
                      if (v.videoWidth > v.videoHeight) {
                        setLandscapeIds((prev) => ({
                          ...prev,
                          [reel.id]: true,
                        }));
                      }
                    }}
                    className={cn(
                      "relative z-10 h-full w-full",
                      isLandscape ? "object-contain" : "object-cover"
                    )}
                  />
                </>
              ) : (
                <motion.img
                  src={reel.thumbnailUrl}
                  alt={pick(reel.destinationName)}
                  animate={{ scale: [1, 1.06, 1] }}
                  transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                  className="h-full w-full object-cover"
                />
              )}

              <div
                className={`pointer-events-none absolute inset-0 z-10 bg-gradient-to-t ${reel.accentGradient}`}
              />

              <AnimatePresence>
                {doubleTapReelId === reel.id && (
                  <motion.div
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1.2, opacity: 1 }}
                    exit={{ scale: 1.45, opacity: 0 }}
                    transition={{ duration: 0.35 }}
                    className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
                  >
                    <Heart className="h-20 w-20 fill-rose-500 text-white drop-shadow-2xl" />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Right Action Rail */}
              <div className="absolute right-3 bottom-20 z-20 flex flex-col items-center gap-4 text-white">
                <button
                  type="button"
                  onClick={() => handleLike(reel.id)}
                  className="flex flex-col items-center gap-1"
                >
                  <span
                    className={cn(
                      "flex h-11 w-11 items-center justify-center rounded-full backdrop-blur-md transition",
                      isLiked
                        ? "bg-rose-500 text-white scale-110"
                        : "bg-slate-950/55 hover:bg-slate-900"
                    )}
                  >
                    <Heart
                      className={cn("h-5 w-5", isLiked && "fill-current")}
                    />
                  </span>
                  <span className="text-[11px] font-semibold">
                    {formatNumber(reel.likesCount)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveCommentReelId(reel.id)}
                  className="flex flex-col items-center gap-1"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-950/55 backdrop-blur-md hover:bg-slate-900">
                    <MessageCircle className="h-5 w-5" />
                  </span>
                  <span className="text-[11px] font-semibold">
                    {reel.commentsCount}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleShare(reel.id)}
                  className="flex flex-col items-center gap-1"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-950/55 backdrop-blur-md">
                    {copiedId === reel.id ? (
                      <Check className="h-5 w-5 text-emerald-400" />
                    ) : (
                      <Share2 className="h-5 w-5" />
                    )}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    submitReport("reel", reel.id, pick(reel.caption), "Inappropriate content");
                    setReportedId(reel.id);
                    setTimeout(() => setReportedId(null), 2000);
                  }}
                  title={t.reels.report}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-950/55 backdrop-blur-md opacity-75 hover:opacity-100"
                >
                  <Flag className="h-4 w-4" />
                </button>
              </div>

              {/* Bottom Info */}
              <div className="absolute bottom-5 left-4 right-16 z-20 text-white space-y-2">
                {reportedId === reel.id && (
                  <div className="inline-block rounded-full bg-amber-400 px-3 py-1 text-[11px] font-bold text-slate-950">
                    {t.reels.reported}
                  </div>
                )}

                <div className="flex items-center flex-wrap gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-amber-400 text-xs font-bold text-slate-950">
                    {reel.authorAvatar}
                  </span>
                  <div className="text-xs">
                    <div className="font-bold">@{reel.authorUsername}</div>
                    <div className="text-[10px] opacity-75">{reel.createdAt}</div>
                  </div>
                  {currentUser?.username !== reel.authorUsername && (
                    <div className="flex items-center gap-1.5 ml-1">
                      <button
                        type="button"
                        onClick={() => {
                          if (role === "guest") {
                            router.push("/auth");
                            return;
                          }
                          toggleFollowUser(reel.authorUsername);
                        }}
                        className={cn(
                          "rounded-full px-2.5 py-1 text-[10px] font-bold border transition",
                          followingUsernames.includes(reel.authorUsername) ||
                            pendingFollowingUsernames.includes(reel.authorUsername)
                            ? "border-white/30 bg-white/15 text-white"
                            : "border-white bg-white text-slate-950"
                        )}
                      >
                        {followingUsernames.includes(reel.authorUsername)
                          ? "Obunadasiz"
                          : pendingFollowingUsernames.includes(
                              reel.authorUsername
                            )
                          ? "So‘rov ✓"
                          : "+ Obuna"}
                      </button>
                      <Link
                        href={`/chat?to=${encodeURIComponent(reel.authorUsername)}`}
                        aria-label="Xabar yozish"
                        className="flex h-6 w-6 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white hover:bg-white/25"
                      >
                        <MessageCircle className="h-3 w-3" />
                      </Link>
                    </div>
                  )}
                </div>

                <p className="text-xs sm:text-sm leading-snug">
                  {pick(reel.caption)}
                </p>

                <div className="flex flex-wrap items-center gap-1.5">
                  <Link
                    href={`/destinations/${reel.destinationSlug}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold backdrop-blur-md border border-white/20 hover:bg-white/25"
                  >
                    <MapPin className="h-3 w-3 text-amber-300" />
                    {pick(reel.destinationName)} • {t.reels.openPlace}
                  </Link>
                  {matchingTour && (
                    <Link
                      href={`/tours?place=${encodeURIComponent(reel.destinationSlug)}`}
                      className="inline-flex items-center gap-1 rounded-full bg-[#dfb15b] px-2.5 py-1 text-[11px] font-bold text-slate-950 hover:opacity-90"
                    >
                      <Compass className="h-3 w-3" />
                      {Math.round(matchingTour.priceUzs / 1000)}K tur
                    </Link>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Up/Down Stepper */}
      <div className="hidden md:flex flex-col gap-2 absolute -right-12 top-1/2 -translate-y-1/2">
        <button
          type="button"
          onClick={() => scrollByOne(-1)}
          aria-label={t.reels.prev}
          className="frost-glass flex h-10 w-10 items-center justify-center rounded-full hover:border-sky-300/50"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => scrollByOne(1)}
          aria-label={t.reels.next}
          className="frost-glass flex h-10 w-10 items-center justify-center rounded-full hover:border-sky-300/50"
        >
          <ArrowDown className="h-4 w-4" />
        </button>
      </div>

      {/* Comments Drawer */}
      <AnimatePresence>
        {activeCommentReelId && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            className="frost-glass absolute inset-x-3 bottom-4 z-30 rounded-3xl p-4 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold">
                {t.reels.comments} ({activeComments.length})
              </h3>
              <button
                type="button"
                onClick={() => setActiveCommentReelId(null)}
                className="rounded-full p-1 hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-40 overflow-y-auto space-y-2 text-xs">
              {activeComments.length === 0 ? (
                <p className="opacity-60">{t.destination.commentPlaceholder}</p>
              ) : (
                activeComments.map((c) => (
                  <div key={c.id} className="rounded-xl bg-white/5 p-2.5">
                    <span className="font-bold mr-2">@{c.authorUsername}</span>
                    <span className="opacity-85">{c.body}</span>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleCommentSend} className="flex gap-2">
              <input
                type="text"
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder={
                  role === "guest"
                    ? t.reels.loginPrompt
                    : t.destination.commentPlaceholder
                }
                className="flex-1 rounded-full border border-white/15 bg-slate-950/50 px-3.5 py-2 text-xs outline-none"
              />
              <button
                type="submit"
                className="rounded-full bg-amber-400 px-3.5 py-2 text-slate-950 font-bold"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ReelsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm">Loading Reels...</div>}>
      <ReelsContent />
    </Suspense>
  );
}
