"use client";

import { StartRouteButton } from "@/components/map/StartRouteModal";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Compass,
  Film,
  Flag,
  Heart,
  MapPin,
  MessageCircle,
  Play,
  Plus,
  Send,
  Share2,
  Tv,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { cn, formatNumber, isVideoMediaUrl } from "@/lib/utils";

function ReelsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const startId = searchParams.get("start");

  const { t, pick } = useLanguage();
  const {
    reels,
    destinations,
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

  const [videoTab, setVideoTab] = useState<"all" | "shorts" | "long">("all");
  const containerRef = useRef<HTMLDivElement | null>(null);
  const userScrolledRef = useRef(false);
  const [activeCommentReelId, setActiveCommentReelId] = useState<string | null>(
    null
  );
  const [commentInput, setCommentInput] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [reportedId, setReportedId] = useState<string | null>(null);
  const [landscapeIds, setLandscapeIds] = useState<Record<string, boolean>>({});
  const [failedVideoIds, setFailedVideoIds] = useState<Record<string, boolean>>(
    {}
  );
  const [isMuted, setIsMuted] = useState(true);
  const [doubleTapReelId, setDoubleTapReelId] = useState<string | null>(null);
  const [activeLongVideoId, setActiveLongVideoId] = useState<string | null>(
    null
  );

  const hasPlayableVideo = (url?: string, id?: string) =>
    Boolean(url && isVideoMediaUrl(url) && !(id && failedVideoIds[id]));

  const orderedReels = useMemo(() => {
    const base = startId
      ? [
          ...reels.filter((r) => r.id === startId),
          ...reels.filter((r) => r.id !== startId),
        ]
      : reels;

    if (videoTab === "shorts") {
      return base.filter((r) => !landscapeIds[r.id]);
    }
    if (videoTab === "long") {
      const explicitLong = base.filter(
        (r) => landscapeIds[r.id] || isVideoMediaUrl(r.videoUrl)
      );
      return explicitLong.length > 0 ? explicitLong : base;
    }
    return base;
  }, [reels, startId, videoTab, landscapeIds]);

  const firstReelId = orderedReels[0]?.id;
  useEffect(() => {
    const el = containerRef.current;
    if (!el || videoTab === "long" || userScrolledRef.current) return;
    if (startId) {
      const target = el.querySelector<HTMLElement>(
        `[data-reel-id="${CSS.escape(startId)}"]`
      );
      if (target) {
        el.scrollTo({ top: target.offsetTop, behavior: "instant" as ScrollBehavior });
        return;
      }
    }
    el.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [firstReelId, startId, videoTab]);

  const triggerDoubleTapLike = (id: string) => {
    if (role === "guest") {
      router.push("/auth");
      return;
    }
    if (!likedReelIds.includes(id)) {
      toggleLikeReel(id);
    }
    setDoubleTapReelId(id);
    setTimeout(() => setDoubleTapReelId(null), 650);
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
    <div
      className={cn(
        "mx-auto px-3 py-3 sm:px-6",
        videoTab === "long"
          ? "max-w-6xl space-y-5 pb-24"
          : "relative flex h-[calc(100dvh-134px)] md:h-[calc(100vh-84px)] max-w-md flex-col items-center justify-center"
      )}
    >
      {/* Top Bar + Format Switcher */}
      <div className="mb-2.5 flex w-full flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="font-display text-lg font-extrabold">
            {t.reels.title}
          </h1>
          <p className="text-[11px] opacity-70">{t.reels.subtitle}</p>
        </div>
        <Link
          href="/create?mode=reel"
          className="inline-flex items-center gap-1 rounded-full bg-[#1f5c47] px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-[#2b755b] transition"
        >
          <Plus className="h-3.5 w-3.5" />
          {t.reels.uploadReel}
        </Link>
      </div>

      {/* Format Tabs: Barchasi | Reels (9:16) | Uzun videolar */}
      <div className="mb-2.5 flex w-full items-center gap-1.5 rounded-full border border-[var(--hava-border)] bg-[var(--hava-surface)] p-1 text-[11px] font-bold">
        {(
          [
            { id: "all", label: t.reels.filterAll, icon: Film },
            { id: "shorts", label: t.reels.filterShorts, icon: Play },
            { id: "long", label: t.reels.filterLong, icon: Tv },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = videoTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setVideoTab(tab.id)}
              className={cn(
                "flex-1 inline-flex items-center justify-center gap-1.5 rounded-full py-1.5 px-2.5 transition whitespace-nowrap",
                active
                  ? "bg-[#0b1622] text-white"
                  : "opacity-65 hover:opacity-100"
              )}
            >
              <Icon className="h-3 w-3" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* LONG VIDEOS (16:9 WIDESCREEN EDITORIAL GRID) */}
      {videoTab === "long" ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 w-full">
          {orderedReels.map((video) => {
            const isLiked = likedReelIds.includes(video.id);
            const isPlaying = activeLongVideoId === video.id;
            const matchingTour = tours.find(
              (tr) => tr.destinationSlug === video.destinationSlug
            );
            return (
              <article
                key={video.id}
                className="hava-card overflow-hidden rounded-2xl flex flex-col justify-between"
              >
                <div className="relative aspect-video bg-[#0b1622] overflow-hidden">
                  {hasPlayableVideo(video.videoUrl, video.id) && isPlaying ? (
                    <video
                      src={video.videoUrl}
                      poster={video.thumbnailUrl}
                      controls
                      autoPlay
                      playsInline
                      onError={() =>
                        setFailedVideoIds((prev) => ({
                          ...prev,
                          [video.id]: true,
                        }))
                      }
                      className="h-full w-full object-contain bg-black"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        hasPlayableVideo(video.videoUrl, video.id)
                          ? setActiveLongVideoId(video.id)
                          : router.push(`/reels?start=${video.id}`)
                      }
                      className="relative block h-full w-full group"
                    >
                      <img
                        src={video.thumbnailUrl}
                        alt={pick(video.destinationName)}
                        onError={(e) => {
                          e.currentTarget.src = "/images/amirsoy-winter.jpg";
                        }}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-[#071019]/35 flex items-center justify-center">
                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/95 text-[#0b1622] shadow-lg group-hover:scale-105 transition">
                          <Play className="h-5 w-5 fill-current ml-0.5" />
                        </span>
                      </div>
                      <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[#0b1622]/85 px-2.5 py-0.5 text-[10px] font-bold text-white">
                        16:9 • {pick(video.destinationName)}
                      </span>
                    </button>
                  )}
                </div>

                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <UserAvatar
                          avatar={video.authorAvatar}
                          name={video.authorName}
                          sizeClass="h-7 w-7"
                          textClass="text-[10px]"
                        />
                        <span className="text-xs font-bold truncate">
                          @{video.authorUsername}
                        </span>
                      </div>
                      <span className="text-[11px] opacity-60">
                        {video.createdAt}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm leading-snug line-clamp-2">
                      {pick(video.caption)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-[var(--hava-border)] pt-3 text-xs">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleLike(video.id)}
                        className="inline-flex items-center gap-1"
                      >
                        <Heart
                          className={cn(
                            "h-4 w-4",
                            isLiked && "fill-rose-500 text-rose-500"
                          )}
                        />
                        <span className="font-num font-semibold">
                          {formatNumber(video.likesCount)}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveCommentReelId(video.id)}
                        className="inline-flex items-center gap-1 opacity-75 hover:opacity-100"
                      >
                        <MessageCircle className="h-4 w-4" />
                        <span className="font-num font-semibold">
                          {video.commentsCount}
                        </span>
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/destinations/${video.destinationSlug}`}
                        className="text-[11px] font-bold text-[var(--hava-ice)] hover:underline"
                      >
                        {t.reels.openPlace}
                      </Link>
                      {matchingTour && (
                        <Link
                          href={`/tours?place=${encodeURIComponent(
                            video.destinationSlug
                          )}`}
                          className="rounded-full bg-[#1f5c47] px-2.5 py-1 text-[10px] font-bold text-white"
                        >
                          {Math.round(matchingTour.priceUzs / 1000)}K tur
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        /* VERTICAL 9:16 REELS PLAYER */
        <div
          ref={containerRef}
          onWheel={() => {
            userScrolledRef.current = true;
          }}
          onTouchStart={() => {
            userScrolledRef.current = true;
          }}
          style={{ overflowAnchor: "none" }}
          className="relative h-full w-full snap-y snap-mandatory overflow-y-scroll rounded-3xl border border-[var(--hava-border)] shadow-xl no-scrollbar"
        >
          {orderedReels.map((reel) => {
            const place = destinations.find(d => d.slug === reel.destinationSlug);
            const isLiked = likedReelIds.includes(reel.id);
            const isLandscape = Boolean(landscapeIds[reel.id]);
            const matchingTour = tours.find(
              (tr) => tr.destinationSlug === reel.destinationSlug
            );
            return (
              <div
                key={reel.id}
                data-reel-id={reel.id}
                onDoubleClick={() => triggerDoubleTapLike(reel.id)}
                className="relative h-full w-full snap-start overflow-hidden bg-[#0b1622] select-none"
              >
                {hasPlayableVideo(reel.videoUrl, reel.id) ? (
                  <>
                    {isLandscape && (
                      <video
                        src={reel.videoUrl}
                        poster={reel.thumbnailUrl}
                        autoPlay
                        loop
                        muted
                        playsInline
                        aria-hidden="true"
                        className="absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-2xl"
                      />
                    )}
                    <video
                      src={reel.videoUrl}
                      poster={reel.thumbnailUrl}
                      autoPlay
                      loop
                      muted={isMuted}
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
                      onError={() =>
                        setFailedVideoIds((prev) => ({
                          ...prev,
                          [reel.id]: true,
                        }))
                      }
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
                    onError={(e) => {
                      e.currentTarget.src = "/images/amirsoy-winter.jpg";
                    }}
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{
                      duration: 12,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="h-full w-full object-cover"
                  />
                )}

                <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#071019]/85 via-transparent to-[#071019]/25" />

                <AnimatePresence>
                  {doubleTapReelId === reel.id && (
                    <motion.div
                      initial={{ scale: 0.4, opacity: 0 }}
                      animate={{ scale: 1.2, opacity: 1 }}
                      exit={{ scale: 1.4, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
                    >
                      <Heart className="h-20 w-20 fill-rose-500 text-white drop-shadow-2xl" />
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Right Action Rail */}
                <div className="absolute right-3 bottom-16 z-20 flex flex-col items-center gap-3.5 text-white">
                  {hasPlayableVideo(reel.videoUrl, reel.id) && (
                    <button
                      type="button"
                      onClick={() => setIsMuted((m) => !m)}
                      aria-label={isMuted ? "Ovozni yoqish" : "Ovozni o‘chirish"}
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0b1622]/65 backdrop-blur-md hover:bg-[#0b1622]"
                    >
                      {isMuted ? (
                        <VolumeX className="h-4 w-4" />
                      ) : (
                        <Volume2 className="h-4 w-4 text-[#8ec9b2]" />
                      )}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleLike(reel.id)}
                    className="flex flex-col items-center gap-1"
                  >
                    <span
                      className={cn(
                        "flex h-11 w-11 items-center justify-center rounded-full backdrop-blur-md transition",
                        isLiked
                          ? "bg-rose-500 text-white scale-105"
                          : "bg-[#0b1622]/65 hover:bg-[#0b1622]"
                      )}
                    >
                      <Heart
                        className={cn("h-5 w-5", isLiked && "fill-current")}
                      />
                    </span>
                    <span className="font-num text-[11px] font-semibold">
                      {formatNumber(reel.likesCount)}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveCommentReelId(reel.id)}
                    className="flex flex-col items-center gap-1"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0b1622]/65 backdrop-blur-md hover:bg-[#0b1622]">
                      <MessageCircle className="h-5 w-5" />
                    </span>
                    <span className="font-num text-[11px] font-semibold">
                      {reel.commentsCount}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleShare(reel.id)}
                    className="flex flex-col items-center gap-1"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0b1622]/65 backdrop-blur-md">
                      {copiedId === reel.id ? (
                        <Check className="h-5 w-5 text-[#6fb399]" />
                      ) : (
                        <Share2 className="h-5 w-5" />
                      )}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      submitReport(
                        "reel",
                        reel.id,
                        pick(reel.caption),
                        "Inappropriate content"
                      );
                      setReportedId(reel.id);
                      setTimeout(() => setReportedId(null), 2000);
                    }}
                    title={t.reels.report}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0b1622]/65 backdrop-blur-md opacity-75 hover:opacity-100"
                  >
                    <Flag className="h-4 w-4" />
                  </button>
                </div>

                {/* Bottom Info */}
                <div className="absolute bottom-5 left-4 right-16 z-20 text-white space-y-2">
                  {reportedId === reel.id && (
                    <div className="inline-block rounded-full bg-[#1f5c47] px-3 py-1 text-[11px] font-bold text-white">
                      {t.reels.reported}
                    </div>
                  )}

                  <div className="flex items-center flex-wrap gap-2">
                    <UserAvatar
                      avatar={reel.authorAvatar}
                      name={reel.authorName}
                      sizeClass="h-8 w-8"
                    />
                    <div className="text-xs">
                      <div className="font-bold">@{reel.authorUsername}</div>
                      <div className="text-[10px] opacity-75">
                        {reel.createdAt}
                      </div>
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
                              pendingFollowingUsernames.includes(
                                reel.authorUsername
                              )
                              ? "border-white/30 bg-white/15 text-white"
                              : "border-white bg-white text-[#0b1622]"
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
                          href={`/chat?to=${encodeURIComponent(
                            reel.authorUsername
                          )}`}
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
                      <MapPin className="h-3 w-3 text-[#8ec9b2]" />
                      {pick(reel.destinationName)} • {t.reels.openPlace}
                    </Link>
                    {place && <StartRouteButton {...place.coordinates} placeName={pick(place.name)} address={pick(place.address)} label={t.map.start} className="inline-flex items-center gap-1 rounded-full bg-emerald-800 px-3 py-2 text-xs font-bold text-white" />}
                    {matchingTour && (
                      <Link
                        href={`/tours?place=${encodeURIComponent(
                          reel.destinationSlug
                        )}`}
                        className="inline-flex items-center gap-1 rounded-full bg-[#1f5c47] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#2b755b]"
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
      )}

      {/* Desktop Stepper (Vertical Mode) */}
      {videoTab !== "long" && (
        <div className="hidden md:flex flex-col gap-2 absolute -right-12 top-1/2 -translate-y-1/2">
          <button
            type="button"
            onClick={() => scrollByOne(-1)}
            aria-label={t.reels.prev}
            className="hava-card flex h-10 w-10 items-center justify-center rounded-full hover:border-[var(--hava-ice)]"
          >
            <ArrowUp className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByOne(1)}
            aria-label={t.reels.next}
            className="hava-card flex h-10 w-10 items-center justify-center rounded-full hover:border-[var(--hava-ice)]"
          >
            <ArrowDown className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Comments Drawer (Day & Night Theme Compatible) */}
      <AnimatePresence>
        {activeCommentReelId && (
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 32 }}
            className="hava-card fixed sm:absolute inset-x-3 bottom-20 sm:bottom-4 z-40 mx-auto max-w-md rounded-3xl p-4 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold">
                {t.reels.comments} ({activeComments.length})
              </h3>
              <button
                type="button"
                onClick={() => setActiveCommentReelId(null)}
                className="rounded-full p-1 hover:bg-[var(--hava-bg)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-40 overflow-y-auto space-y-2 text-xs">
              {activeComments.length === 0 ? (
                <p className="opacity-60">{t.destination.commentPlaceholder}</p>
              ) : (
                activeComments.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] p-2.5"
                  >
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
                className="flex-1 rounded-full border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3.5 py-2 text-xs outline-none focus:border-[var(--hava-ice)]"
              />
              <button
                type="submit"
                className="rounded-full bg-[#0b1622] px-3.5 py-2 text-white font-bold"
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
    <Suspense
      fallback={
        <div className="p-10 text-center text-sm">Videolar yuklanmoqda...</div>
      }
    >
      <ReelsContent />
    </Suspense>
  );
}
