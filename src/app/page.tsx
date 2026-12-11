"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  Bookmark,
  Check,
  Compass,
  Film,
  Heart,
  MapPin,
  MessageCircle,
  Play,
  Plus,
  Send,
  Share2,
  Snowflake,
  Sparkles,
  X,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";
import { HavaAiConcierge } from "@/components/ai/HavaAiConcierge";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { DestinationService } from "@/services/location/DestinationService";
import { Destination } from "@/types/hava";
import { cn, formatNumber } from "@/lib/utils";

export default function HomePage() {
  const router = useRouter();
  const { t, locale, pick } = useLanguage();
  const {
    role,
    currentUser,
    destinations,
    dailyPickId,
    posts,
    reels,
    tours,
    friends,
    comments,
    likedPostIds,
    savedDestinationIds,
    followingUsernames,
    pendingFollowingUsernames,
    toggleLikePost,
    toggleSaveDestination,
    toggleFollowUser,
    inviteFriendToChat,
    addComment,
  } = useAppState();

  const [activeStory, setActiveStory] = useState<Destination | null>(null);
  const [feedTab, setFeedTab] = useState<"foryou" | "following">("foryou");
  const [doubleTapPostId, setDoubleTapPostId] = useState<string | null>(null);
  const [activeAuthorUsername, setActiveAuthorUsername] = useState<string | null>(
    null
  );
  const [openCommentPostId, setOpenCommentPostId] = useState<string | null>(
    null
  );
  const [commentText, setCommentText] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const visibleFeedPosts =
    feedTab === "following"
      ? posts.filter((p) => followingUsernames.includes(p.authorUsername))
      : posts;

  const triggerDoubleTapLike = (postId: string) => {
    if (role === "guest") {
      router.push("/auth");
      return;
    }
    if (!likedPostIds.includes(postId)) {
      toggleLikePost(postId);
    }
    setDoubleTapPostId(postId);
    setTimeout(() => setDoubleTapPostId(null), 650);
  };

  useEffect(() => {
    if (!activeStory) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveStory(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeStory]);

  const dailyPick =
    destinations.find((d) => d.id === dailyPickId) ?? destinations[0];

  const handleLike = (postId: string) => {
    if (role === "guest") {
      router.push("/auth");
      return;
    }
    toggleLikePost(postId);
  };

  const handleSaveDest = (destId?: string) => {
    if (!destId) return;
    if (role === "guest") {
      router.push("/auth");
      return;
    }
    toggleSaveDestination(destId);
  };

  const handleShare = async (slug: string, id: string) => {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/destinations/${slug}`
      );
    } catch {
      // ignore
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleSendComment = (e: React.FormEvent, postId: string) => {
    e.preventDefault();
    if (role === "guest") {
      router.push("/auth");
      return;
    }
    if (addComment("post", postId, commentText)) {
      setCommentText("");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-3 pt-5 sm:px-6 space-y-8">
      {/* 1. EDITORIAL HERO BANNER */}
      <section className="relative overflow-hidden rounded-3xl bg-[#0b1622] text-white shadow-xl border border-white/10">
        <img
          src="/images/amirsoy-winter.jpg"
          alt="Uzbekistan Mountain Landscape"
          className="absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#071019] via-[#0b1622]/70 to-[#0b1622]/25" />

        <div className="relative z-10 p-6 sm:p-10 lg:p-12 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-wide text-[#8ec9b2] backdrop-blur-sm">
            <Compass className="h-3.5 w-3.5" />
            <span>SAYR • O‘zbekiston</span>
          </div>

          <h1 className="max-w-2xl text-3xl sm:text-5xl lg:text-[50px] font-extrabold leading-[1.08] tracking-tight">
            {locale === "uz" ? (
              <>
                O‘zbekiston manzillari,{" "}
                <span className="text-[#8ec9b2]">to‘g‘ridan-to‘g‘ri</span> kashf
                eting
              </>
            ) : locale === "ru" ? (
              <>
                Откройте Узбекистан,{" "}
                <span className="text-[#8ec9b2]">напрямую</span> к лучшим
                маршрутам
              </>
            ) : (
              <>
                Uzbekistan travel,{" "}
                <span className="text-[#8ec9b2]">curated</span> straight to the
                destination
              </>
            )}
          </h1>

          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/explore"
              className="inline-flex items-center gap-3 rounded-full bg-white pl-5 pr-1.5 py-1.5 text-sm font-bold text-[#0b1622] shadow-md hover:bg-[#f6f8f7] transition"
            >
              <span>{t.home.heroPrimaryCta}</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1f5c47] text-white">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </Link>

            <Link
              href="/tours"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-white/15 transition"
            >
              <span>{t.home.heroSecondaryCta}</span>
              <Plus className="h-3.5 w-3.5 text-[#8ec9b2]" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-white/15 pt-5 text-xs">
            <div>
              <div className="font-num text-xl sm:text-2xl font-bold text-white">
                {destinations.length}
              </div>
              <div className="text-white/65">{t.explore.resultsCount}</div>
            </div>
            <div>
              <div className="font-num text-xl sm:text-2xl font-bold text-[#8ec9b2]">
                {reels.length}
              </div>
              <div className="text-white/65">{t.nav.reels}</div>
            </div>
            <div>
              <div className="font-num text-xl sm:text-2xl font-bold text-white">
                {tours.length}
              </div>
              <div className="text-white/65">{t.nav.tours}</div>
            </div>
            <div>
              <div className="font-num text-xl sm:text-2xl font-bold text-[#8ec9b2]">
                8
              </div>
              <div className="text-white/65">{t.home.categoriesTitle}</div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. DESTINATION STORIES RAIL */}
      <section className="hava-card rounded-2xl p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-bold uppercase tracking-wider opacity-65">
            {t.home.storiesTitle}
          </h2>
          <Link
            href="/reels"
            className="text-xs font-semibold text-[var(--hava-ice)] hover:underline flex items-center gap-1"
          >
            <Film className="h-3.5 w-3.5" />
            {t.home.openReels}
          </Link>
        </div>

        <div className="flex items-center gap-4 overflow-x-auto no-scrollbar pb-1">
          {destinations.map((dest) => (
            <button
              key={dest.id}
              type="button"
              onClick={() => setActiveStory(dest)}
              className="flex shrink-0 flex-col items-center gap-1.5 group w-[72px]"
            >
              <div className="rounded-full border-2 border-[var(--hava-ice)] p-[2px] transition-transform group-hover:scale-105">
                <div className="h-14 w-14 overflow-hidden rounded-full bg-slate-900">
                  <img
                    src={dest.coverImage}
                    alt={pick(dest.name)}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              <span className="w-full truncate text-center text-[11px] font-medium opacity-85">
                {pick(dest.name).split(" ")[0]}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 3. SAYR AI CONCIERGE */}
      <HavaAiConcierge />

      {/* 4. CURATED TOURS STRIP */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-base sm:text-lg font-bold flex items-center gap-2">
            <Compass className="h-4 w-4 text-[var(--hava-ice)]" />
            {t.nav.tours}
          </h2>
          <Link
            href="/tours"
            className="text-xs font-semibold text-[var(--hava-ice)] hover:underline"
          >
            {t.home.viewAll} →
          </Link>
        </div>

        <div className="flex gap-3.5 overflow-x-auto no-scrollbar pb-1">
          {tours.slice(0, 5).map((tour) => (
            <Link
              key={tour.id}
              href="/tours"
              className="hava-card shrink-0 w-[264px] sm:w-[290px] overflow-hidden rounded-2xl flex flex-col"
            >
              <div className="relative h-36 overflow-hidden bg-slate-900">
                <img
                  src={tour.coverImage}
                  alt={pick(tour.title)}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071019]/85 via-transparent to-transparent" />
                {tour.isPromoted && (
                  <span className="absolute top-2.5 left-2.5 rounded-full bg-[#1f5c47] px-2.5 py-0.5 text-[10px] font-bold text-white">
                    TOP
                  </span>
                )}
                <span className="font-num absolute bottom-2.5 left-3 text-xs font-bold text-white">
                  {tour.priceUzs.toLocaleString("ru-RU")} so‘m
                </span>
              </div>
              <div className="p-3.5 space-y-1.5">
                <div className="text-xs sm:text-sm font-bold line-clamp-1">
                  {pick(tour.title)}
                </div>
                <div className="text-[11px] opacity-65 flex items-center justify-between">
                  <span>{tour.departureDate}</span>
                  <span className="font-num font-semibold text-[var(--hava-ice)]">
                    {tour.seatsLeft} {t.tours.seatsLeft}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. ASYMMETRIC FEATURE CARDS */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="hava-navy-panel rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6 border border-white/10">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#8ec9b2]">
                <Sparkles className="h-3 w-3" />
                {t.home.todayBadge}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold">
                {pick(dailyPick.name)}
              </h2>
              <p className="text-xs sm:text-sm text-white/75 line-clamp-2">
                {pick(dailyPick.description)}
              </p>
            </div>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-[#8ec9b2]">
              <Snowflake className="h-5 w-5" />
            </span>
          </div>

          <Link
            href={`/destinations/${dailyPick.slug}`}
            className="inline-flex w-fit items-center gap-2 rounded-full bg-[#1f5c47] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#2b755b] transition"
          >
            <span>{t.home.exploreBtn}</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="hava-card rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--hava-ice-soft)] px-3 py-1 text-[11px] font-bold text-[var(--hava-ice)]">
                {t.explore.tashkentBadge}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold">
                {t.explore.title} & {t.nav.map}
              </h2>
              <p className="text-xs sm:text-sm opacity-70 line-clamp-2">
                {t.explore.subtitle}
              </p>
            </div>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--hava-ice-soft)] text-[var(--hava-ice)]">
              <MapPin className="h-5 w-5" />
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/explore?category=parks"
              className="inline-flex items-center gap-2 rounded-full bg-[#0b1622] px-5 py-2.5 text-xs font-bold text-white hover:opacity-90 transition"
            >
              <span>{t.categories.parks}</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="/map"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--hava-border)] px-5 py-2.5 text-xs font-bold hover:bg-[var(--hava-bg)] transition"
            >
              <span>{t.nav.map}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 6. EDITORIAL DISCOVERY FEED + TELEMETRY SIDEBAR */}
      <section className="grid gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl sm:text-2xl font-bold">
              {t.home.feedTitle}
            </h2>
            <div className="inline-flex rounded-full border border-[var(--hava-border)] bg-[var(--hava-surface)] p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => setFeedTab("foryou")}
                className={cn(
                  "rounded-full px-3.5 py-1 transition",
                  feedTab === "foryou"
                    ? "bg-[#0b1622] text-white"
                    : "opacity-65 hover:opacity-100"
                )}
              >
                Siz uchun
              </button>
              <button
                type="button"
                onClick={() => setFeedTab("following")}
                className={cn(
                  "rounded-full px-3.5 py-1 transition",
                  feedTab === "following"
                    ? "bg-[#0b1622] text-white"
                    : "opacity-65 hover:opacity-100"
                )}
              >
                Obunalar ({followingUsernames.length})
              </button>
            </div>
          </div>

          {visibleFeedPosts.length === 0 ? (
            <div className="hava-card rounded-2xl p-8 text-center space-y-3">
              <p className="text-sm opacity-75">
                Hali obunalar lentangiz bo‘sh — Sayohatchi va Tourchilarga obuna
                bo‘ling!
              </p>
              <Link
                href="/chat"
                className="inline-flex rounded-full bg-[#0b1622] px-5 py-2 text-xs font-bold text-white"
              >
                Do‘stlar topish
              </Link>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2">
              {visibleFeedPosts.map((post) => {
                const resolvedLocation = DestinationService.resolvePostLocation(
                  post,
                  destinations,
                  locale
                );
                const linkedDest = resolvedLocation?.destination;
                const locationHref =
                  post.locationSource === "map_pick" || !linkedDest
                    ? resolvedLocation
                      ? `/location?post=${encodeURIComponent(post.id)}`
                      : "/explore"
                    : `/destinations/${linkedDest.slug}`;
                const linkedTour = tours.find(
                  (tr) => tr.destinationSlug === post.destinationSlug
                );
                const isLiked = likedPostIds.includes(post.id);
                const isSaved = linkedDest
                  ? savedDestinationIds.includes(linkedDest.id)
                  : false;
                const postComments = comments.filter(
                  (c) => c.targetType === "post" && c.targetId === post.id
                );
                const displayCommentsCount = Math.max(
                  post.commentsCount ?? 0,
                  postComments.length
                );

                return (
                  <article
                    key={post.id}
                    className="hava-card overflow-hidden rounded-2xl flex flex-col"
                  >
                    {/* Author Header */}
                    <div className="flex items-center justify-between gap-2 px-4 py-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <UserAvatar
                          avatar={post.authorAvatar}
                          name={post.authorName}
                          sizeClass="h-8 w-8"
                        />
                        <div className="leading-tight min-w-0">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                setActiveAuthorUsername(post.authorUsername)
                              }
                              className="text-xs font-bold truncate hover:underline text-left"
                            >
                              @{post.authorUsername}
                            </button>
                            {currentUser?.username !== post.authorUsername && (
                              <button
                                type="button"
                                onClick={() => {
                                  if (role === "guest") {
                                    router.push("/auth");
                                    return;
                                  }
                                  toggleFollowUser(post.authorUsername);
                                }}
                                className={cn(
                                  "rounded-full px-2 py-0.5 text-[10px] font-bold transition",
                                  followingUsernames.includes(
                                    post.authorUsername
                                  ) ||
                                    pendingFollowingUsernames.includes(
                                      post.authorUsername
                                    )
                                    ? "bg-[var(--hava-bg)] opacity-75"
                                    : "bg-[var(--hava-ice-soft)] text-[var(--hava-ice)]"
                                )}
                              >
                                {followingUsernames.includes(post.authorUsername)
                                  ? "Obuna ✓"
                                  : pendingFollowingUsernames.includes(
                                      post.authorUsername
                                    )
                                  ? "So‘rov ✓"
                                  : "+ Obuna"}
                              </button>
                            )}
                          </div>
                          {resolvedLocation && (
                            <Link
                              href={locationHref}
                              className="text-[11px] text-[var(--hava-ice)] hover:underline flex items-center gap-0.5 truncate"
                            >
                              <MapPin className="h-3 w-3 shrink-0" />
                              <span className="truncate">
                                {resolvedLocation.title}
                              </span>
                            </Link>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {currentUser?.username !== post.authorUsername && (
                          <Link
                            href={`/chat?to=${encodeURIComponent(
                              post.authorUsername
                            )}`}
                            title="Xabar yozish"
                            className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--hava-bg)] hover:bg-[var(--hava-ice-soft)] text-[var(--hava-ice)] transition"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                          </Link>
                        )}
                        {linkedDest && (
                          <span className="font-num rounded-full bg-[var(--hava-ice-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--hava-ice)]">
                            {pick(linkedDest.city)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Photo */}
                    <div
                      onDoubleClick={() => triggerDoubleTapLike(post.id)}
                      className="relative aspect-[4/3] overflow-hidden bg-slate-900 select-none"
                    >
                      <Link
                        href={locationHref}
                        className="block h-full w-full"
                      >
                        <img
                          src={post.imageUrl}
                          alt={pick(post.caption)}
                          className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                        />
                      </Link>
                      <AnimatePresence>
                        {doubleTapPostId === post.id && (
                          <motion.div
                            initial={{ scale: 0.4, opacity: 0 }}
                            animate={{ scale: 1.15, opacity: 1 }}
                            exit={{ scale: 1.35, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="pointer-events-none absolute inset-0 flex items-center justify-center"
                          >
                            <Heart className="h-16 w-16 fill-rose-500 text-white drop-shadow-2xl" />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Actions & Caption */}
                    <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3.5">
                            <button
                              type="button"
                              onClick={() => handleLike(post.id)}
                            >
                              <Heart
                                className={cn(
                                  "h-5 w-5",
                                  isLiked
                                    ? "fill-rose-500 text-rose-500"
                                    : "opacity-75 hover:opacity-100"
                                )}
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setOpenCommentPostId(
                                  openCommentPostId === post.id ? null : post.id
                                )
                              }
                              className="inline-flex items-center gap-1 opacity-75 hover:opacity-100"
                            >
                              <MessageCircle className="h-5 w-5" />
                              <span className="font-num text-xs font-semibold">
                                {displayCommentsCount}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleShare(post.destinationSlug, post.id)
                              }
                            >
                              {copiedId === post.id ? (
                                <Check className="h-5 w-5 text-[var(--hava-ice)]" />
                              ) : (
                                <Share2 className="h-5 w-5 opacity-75 hover:opacity-100" />
                              )}
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleSaveDest(linkedDest?.id)}
                          >
                            <Bookmark
                              className={cn(
                                "h-5 w-5",
                                isSaved
                                  ? "fill-[var(--hava-ice)] text-[var(--hava-ice)]"
                                  : "opacity-75"
                              )}
                            />
                          </button>
                        </div>

                        <div className="font-num text-xs font-bold">
                          {formatNumber(post.likesCount)} {t.home.likeLabel}
                        </div>

                        <p className="text-xs leading-relaxed opacity-85">
                          <span className="font-bold mr-1.5">
                            @{post.authorUsername}
                          </span>
                          {pick(post.caption)}
                        </p>

                        {linkedTour && (
                          <Link
                            href={`/tours?place=${encodeURIComponent(
                              post.destinationSlug
                            )}`}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--hava-ice-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--hava-ice)] hover:opacity-90 transition"
                          >
                            <Compass className="h-3 w-3 shrink-0" />
                            <span>
                              Tur: {linkedTour.priceUzs.toLocaleString("ru-RU")}{" "}
                              so‘m →
                            </span>
                          </Link>
                        )}
                      </div>

                      {openCommentPostId === post.id && (
                        <div className="pt-2 border-t border-[var(--hava-border)] space-y-2">
                          {postComments.map((c) => (
                            <div key={c.id} className="text-xs">
                              <span className="font-bold mr-1">
                                @{c.authorUsername}
                              </span>
                              <span className="opacity-80">{c.body}</span>
                            </div>
                          ))}
                          <form
                            onSubmit={(e) => handleSendComment(e, post.id)}
                            className="flex gap-1.5"
                          >
                            <input
                              type="text"
                              value={commentText}
                              onChange={(e) => setCommentText(e.target.value)}
                              placeholder={t.destination.commentPlaceholder}
                              className="flex-1 rounded-full border border-[var(--hava-border)] bg-transparent px-3 py-1.5 text-xs outline-none"
                            />
                            <button
                              type="submit"
                              className="rounded-full bg-[#0b1622] px-3 py-1.5 text-white"
                            >
                              <Send className="h-3 w-3" />
                            </button>
                          </form>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Sticky Sidebar */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
          {tours[0] && (
            <Link
              href="/tours"
              className="block hava-card rounded-2xl p-4 space-y-3 border-[var(--hava-ice)]/35"
            >
              <div className="flex items-center justify-between text-[11px] font-bold">
                <span className="rounded-full bg-[#1f5c47] px-2.5 py-0.5 text-white">
                  {tours[0].promotedLabel || t.tours.promotedTag}
                </span>
                <span className="font-num text-[var(--hava-ice)]">
                  {tours[0].priceUzs.toLocaleString("ru-RU")} so‘m
                </span>
              </div>
              <div className="relative h-36 overflow-hidden rounded-xl bg-slate-900">
                <img
                  src={tours[0].coverImage}
                  alt={pick(tours[0].title)}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="space-y-1">
                <div className="text-sm font-bold leading-snug">
                  {pick(tours[0].title)}
                </div>
                <div className="text-xs opacity-70">
                  {tours[0].departureDate} • {tours[0].seatsLeft}{" "}
                  {t.tours.seatsLeft}
                </div>
              </div>
            </Link>
          )}

          <div className="hava-navy-panel rounded-2xl p-5 space-y-4 border border-white/10">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-[#8ec9b2]">
                  TASDIQLANGAN MANZILLAR
                </div>
                <h3 className="text-lg font-bold">Asosiy yo‘nalishlar</h3>
              </div>
              <MapPin className="h-5 w-5 text-[#8ec9b2]" />
            </div>

            <div className="space-y-1.5 text-xs">
              {destinations.slice(0, 6).map((d) => (
                <Link
                  key={d.id}
                  href={`/destinations/${d.slug}`}
                  className="flex items-center justify-between rounded-xl px-2.5 py-2 hover:bg-white/10 transition"
                >
                  <span className="truncate font-medium">{pick(d.name)}</span>
                  <div className="flex items-center gap-3 shrink-0 font-num">
                    <span className="text-white/55">{pick(d.city)}</span>
                    <span className="font-bold text-[#8ec9b2]">
                      {d.altitudeMeters}m
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="hava-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="flex items-center gap-1.5">
                <Film className="h-4 w-4 text-[var(--hava-ice)]" />
                {t.nav.reels}
              </span>
              <Link href="/reels" className="text-[var(--hava-ice)]">
                {t.home.viewAll} →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {reels.slice(0, 2).map((r) => (
                <Link
                  key={r.id}
                  href={`/reels?start=${r.id}`}
                  className="relative aspect-[9/14] overflow-hidden rounded-xl group bg-slate-900"
                >
                  <img
                    src={r.thumbnailUrl}
                    alt=""
                    className="h-full w-full object-cover group-hover:scale-105 transition"
                  />
                  <div className="absolute inset-0 bg-[#071019]/30 flex items-center justify-center">
                    <Play className="h-6 w-6 text-white fill-white" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </section>

      {/* STORY MODAL */}
      <AnimatePresence>
        {activeStory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveStory(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative aspect-[9/16] w-full max-w-sm overflow-hidden rounded-3xl border border-white/15 shadow-2xl"
            >
              <img
                src={activeStory.coverImage}
                alt={pick(activeStory.name)}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#071019]/90 via-transparent to-[#071019]/50" />

              <div className="absolute top-4 inset-x-4 flex items-center justify-between text-white">
                <span className="rounded-full bg-[#1f5c47] px-2.5 py-0.5 text-[11px] font-bold text-white">
                  {pick(activeStory.city)}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveStory(null)}
                  className="rounded-full bg-black/50 p-1.5"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="absolute bottom-5 inset-x-5 text-white space-y-3">
                <h3 className="text-2xl font-extrabold">
                  {pick(activeStory.name)}
                </h3>
                <p className="text-xs opacity-85 line-clamp-3">
                  {pick(activeStory.description)}
                </p>
                <Link
                  href={`/destinations/${activeStory.slug}`}
                  onClick={() => setActiveStory(null)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white py-3 text-xs font-bold text-[#0b1622]"
                >
                  {t.home.viewPlace}
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* AUTHOR PROFILE MODAL */}
      <AnimatePresence>
        {activeAuthorUsername &&
          (() => {
            const authorFriend = friends.find(
              (f) =>
                f.username.toLowerCase() === activeAuthorUsername.toLowerCase()
            );
            const authorPosts = posts.filter(
              (p) =>
                p.authorUsername.toLowerCase() ===
                activeAuthorUsername.toLowerCase()
            );
            const isFollowingAuthor =
              followingUsernames.includes(activeAuthorUsername);
            const isPendingAuthor =
              pendingFollowingUsernames.includes(activeAuthorUsername);
            const displayName =
              authorFriend?.fullName ||
              authorPosts[0]?.authorName ||
              `@${activeAuthorUsername}`;
            const avatarVal =
              authorFriend?.avatar ||
              authorPosts[0]?.authorAvatar ||
              activeAuthorUsername.slice(0, 2).toUpperCase();
            const isOrg = authorFriend?.roleTag === "organizer";

            return (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setActiveAuthorUsername(null)}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
              >
                <motion.div
                  initial={{ scale: 0.96, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.96, opacity: 0 }}
                  onClick={(e) => e.stopPropagation()}
                  className="hava-card w-full max-w-sm rounded-3xl p-6 space-y-5 shadow-2xl"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <div className="relative">
                        <UserAvatar
                          avatar={avatarVal}
                          name={displayName}
                          sizeClass="h-14 w-14"
                          textClass="text-base"
                        />
                        {authorFriend?.isOnline && (
                          <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full bg-[#4ea885] ring-2 ring-[var(--hava-surface)]" />
                        )}
                      </div>
                      <div>
                        <h3 className="text-base font-bold">{displayName}</h3>
                        <div className="text-xs opacity-65">
                          @{activeAuthorUsername}
                          {authorFriend?.city ? ` • ${authorFriend.city}` : ""}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveAuthorUsername(null)}
                      className="rounded-full p-1 opacity-60 hover:opacity-100"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2 rounded-2xl bg-[var(--hava-bg)] p-3 text-center text-xs">
                    <div>
                      <div className="font-num font-bold text-base">
                        {authorPosts.length}
                      </div>
                      <div className="opacity-65">Postlar</div>
                    </div>
                    <div>
                      <div className="font-num font-bold text-base">
                        {authorFriend?.isOnline ? "Onlayn" : "Faol"}
                      </div>
                      <div className="opacity-65">Holat</div>
                    </div>
                    <div>
                      <div className="font-num font-bold text-base">
                        {isOrg ? "Biznes" : "Sayohatchi"}
                      </div>
                      <div className="opacity-65">Rol</div>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          if (role === "guest") {
                            router.push("/auth");
                            return;
                          }
                          toggleFollowUser(activeAuthorUsername);
                        }}
                        className={cn(
                          "rounded-full py-2.5 text-xs font-bold border transition",
                          isFollowingAuthor || isPendingAuthor
                            ? "border-[var(--hava-border)] bg-[var(--hava-bg)]"
                            : "bg-[#0b1622] text-white border-[#0b1622]"
                        )}
                      >
                        {isFollowingAuthor
                          ? "Obunadasiz ✓"
                          : isPendingAuthor
                          ? "So‘rov yuborildi"
                          : "+ Obuna bo‘lish"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (role === "guest") {
                            router.push("/auth");
                            return;
                          }
                          inviteFriendToChat(activeAuthorUsername);
                          setActiveAuthorUsername(null);
                          router.push(
                            `/chat?to=${encodeURIComponent(activeAuthorUsername)}`
                          );
                        }}
                        className="rounded-full bg-[var(--hava-ice-soft)] text-[var(--hava-ice)] py-2.5 text-xs font-bold hover:opacity-90 transition"
                      >
                        Suhbatga chaqirish
                      </button>
                    </div>
                    {isOrg && (
                      <Link
                        href={`/business/${encodeURIComponent(
                          activeAuthorUsername
                        )}`}
                        onClick={() => setActiveAuthorUsername(null)}
                        className="block w-full rounded-full border border-[var(--hava-border)] py-2 text-center text-xs font-bold hover:bg-[var(--hava-bg)] transition"
                      >
                        Biznes profilni ochish →
                      </Link>
                    )}
                  </div>
                </motion.div>
              </motion.div>
            );
          })()}
      </AnimatePresence>
    </div>
  );
}
