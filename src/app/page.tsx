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
    setTimeout(() => setDoubleTapPostId(null), 700);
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
    <div className="mx-auto max-w-7xl px-3 pt-4 sm:px-6 space-y-8">
      {/* 1. EDITORIAL HERO BANNER (Classic Winter Minimalism) */}
      <section className="relative overflow-hidden rounded-[28px] bg-[#0c1b2a] text-white shadow-xl">
        <img
          src="/images/amirsoy-winter.jpg"
          alt="Winter Uzbekistan"
          className="absolute inset-0 h-full w-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07121e] via-[#07121e]/65 to-[#07121e]/25" />

        <div className="relative z-10 p-6 sm:p-10 lg:p-12 space-y-6">
          <h1 className="max-w-2xl text-3xl sm:text-5xl lg:text-[52px] font-bold leading-[1.08] tracking-tight">
            {locale === "uz" ? (
              <>
                <span className="font-editorial text-[#95cde9] font-normal">
                  Qishki
                </span>{" "}
                O‘zbekiston, to‘g‘ridan-to‘g‘ri{" "}
                <span className="font-editorial text-[#95cde9] font-normal">
                  manzilga
                </span>
              </>
            ) : locale === "ru" ? (
              <>
                <span className="font-editorial text-[#95cde9] font-normal">
                  Зимний
                </span>{" "}
                Узбекистан, прямо{" "}
                <span className="font-editorial text-[#95cde9] font-normal">
                  к мечте
                </span>
              </>
            ) : (
              <>
                <span className="font-editorial text-[#95cde9] font-normal">
                  Winter
                </span>{" "}
                Uzbekistan, straight{" "}
                <span className="font-editorial text-[#95cde9] font-normal">
                  to snow
                </span>
              </>
            )}
          </h1>

          {/* Primary White CTA + Dark Circle Arrow */}
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/explore"
              className="inline-flex items-center gap-3 rounded-full bg-white pl-5 pr-1.5 py-1.5 text-sm font-bold text-slate-950 shadow-lg hover:bg-slate-50 transition"
            >
              <span>{t.home.heroPrimaryCta}</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0c1b2a] text-white">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </Link>

            <Link
              href="/tours"
              className="inline-flex items-center gap-2 text-sm font-semibold text-white/90 hover:text-[#95cde9] transition"
            >
              <span className="border-b border-white/35 pb-0.5">
                {t.home.heroSecondaryCta}
              </span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15">
                <Plus className="h-3.5 w-3.5" />
              </span>
            </Link>
          </div>

          {/* 4-Stat Minimal Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-white/15 pt-5 text-xs">
            <div>
              <div className="font-num text-xl sm:text-2xl font-bold text-[#95cde9]">
                {destinations.length}
              </div>
              <div className="text-white/65">{t.explore.resultsCount}</div>
            </div>
            <div>
              <div className="font-num text-xl sm:text-2xl font-bold text-[#95cde9]">
                {reels.length}
              </div>
              <div className="text-white/65">{t.nav.reels}</div>
            </div>
            <div>
              <div className="font-num text-xl sm:text-2xl font-bold text-[#95cde9]">
                3
              </div>
              <div className="text-white/65">{t.nav.chat}</div>
            </div>
            <div>
              <div className="font-num text-xl sm:text-2xl font-bold text-[#dfb15b]">
                -6°C
              </div>
              <div className="text-white/65">Amirsoy</div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. INSTAGRAM STORIES RAIL */}
      <section className="hava-card rounded-[24px] p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-bold uppercase tracking-wider opacity-65">
            {t.home.storiesTitle}
          </h2>
          <Link
            href="/reels"
            className="text-xs font-bold text-sky-600 dark:text-sky-400 hover:underline flex items-center gap-1"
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
              <div className="rounded-full bg-gradient-to-tr from-amber-400 via-sky-400 to-cyan-300 p-[2.5px] transition-transform group-hover:scale-105">
                <div className="h-14 w-14 overflow-hidden rounded-full border-2 border-[var(--hava-surface)]">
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

      {/* 2.5. MINIMALIST HAVA AI CONCIERGE ("Qayerga borsam?") */}
      <HavaAiConcierge />

      {/* 2.8. TRAVEL-FIRST WINTER TOURS STRIP (Immediately visible on Mobile & Desktop) */}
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
              className="hava-card shrink-0 w-[260px] sm:w-[290px] overflow-hidden rounded-[22px] flex flex-col"
            >
              <div className="relative h-32 overflow-hidden bg-slate-900">
                <img
                  src={tour.coverImage}
                  alt={pick(tour.title)}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                {tour.isPromoted && (
                  <span className="absolute top-2.5 left-2.5 rounded-full bg-[#dfb15b] px-2.5 py-0.5 text-[10px] font-bold text-slate-950">
                    TOP
                  </span>
                )}
                <span className="font-num absolute bottom-2.5 left-3 text-xs font-bold text-white">
                  {tour.priceUzs.toLocaleString("ru-RU")} so‘m
                </span>
              </div>
              <div className="p-3.5 space-y-1">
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

      {/* 3. ASYMMETRIC SPLIT FEATURE CARDS (Classic Nordic Navy vs Soft Glacial Mist) */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="hava-navy-panel rounded-[26px] p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#95cde9]">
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
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-[#95cde9]">
              <Snowflake className="h-5 w-5" />
            </span>
          </div>

          <Link
            href={`/destinations/${dailyPick.slug}`}
            className="inline-flex w-fit items-center gap-2 rounded-full bg-[#6bb4da] px-5 py-2.5 text-xs font-bold text-[#07121e] hover:bg-[#95cde9] transition"
          >
            <span>{t.home.exploreBtn}</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="rounded-[26px] bg-[#e9f1f6] text-[#0c1b2a] p-6 sm:p-8 flex flex-col justify-between gap-6 border border-[#246a8f]/15">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#246a8f]">
                {t.explore.tashkentBadge}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold">
                {t.explore.title} & {t.nav.map}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 line-clamp-2">
                {t.explore.subtitle}
              </p>
            </div>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-[#246a8f] shadow-sm">
              <Compass className="h-5 w-5" />
            </span>
          </div>

          <Link
            href="/explore?category=city"
            className="inline-flex w-fit items-center gap-2 rounded-full bg-[#0c1b2a] px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-800 transition"
          >
            <span>{t.categories.city}</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* 4. INSTAGRAM TRAVEL FEED + RIGHT TELEMETRY */}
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
                    ? "bg-[#0c1b2a] text-white"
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
                    ? "bg-[#0c1b2a] text-white"
                    : "opacity-65 hover:opacity-100"
                )}
              >
                Obunalar ({followingUsernames.length})
              </button>
            </div>
          </div>

          {visibleFeedPosts.length === 0 ? (
            <div className="hava-card rounded-[24px] p-8 text-center space-y-3">
              <p className="text-sm opacity-75">
                Hali obunalar lentangiz bo‘sh — Sayohatchi va Tourchilarga obuna bo‘ling!
              </p>
              <Link
                href="/chat"
                className="inline-flex rounded-full bg-[#0c1b2a] px-5 py-2 text-xs font-bold text-white"
              >
                Do‘stlar topish
              </Link>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2">
              {visibleFeedPosts.map((post) => {
              const linkedDest = destinations.find(
                (d) => d.slug === post.destinationSlug
              );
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

              return (
                <article
                  key={post.id}
                  className="hava-card overflow-hidden rounded-[24px] flex flex-col"
                >
                  {/* Author Header + Follow & Direct Message */}
                  <div className="flex items-center justify-between gap-2 px-4 py-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0c1b2a] text-xs font-bold text-white">
                        {post.authorAvatar}
                      </span>
                      <div className="leading-tight min-w-0">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setActiveAuthorUsername(post.authorUsername)}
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
                                followingUsernames.includes(post.authorUsername) ||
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
                        {linkedDest && (
                          <Link
                            href={`/destinations/${linkedDest.slug}`}
                            className="text-[11px] text-[var(--hava-ice)] hover:underline flex items-center gap-0.5 truncate"
                          >
                            <MapPin className="h-3 w-3 shrink-0" />
                            <span className="truncate">{pick(linkedDest.name)}</span>
                          </Link>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {currentUser?.username !== post.authorUsername && (
                        <Link
                          href={`/chat?to=${encodeURIComponent(post.authorUsername)}`}
                          title="Xabar yozish"
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--hava-bg)] hover:bg-[var(--hava-ice-soft)] text-[var(--hava-ice)] transition"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                        </Link>
                      )}
                      {linkedDest && (
                        <span className="font-num rounded-full bg-[var(--hava-ice-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--hava-ice)]">
                          {linkedDest.winterTempC}°C
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Image (Double-tap to Like, single-tap open destination) */}
                  <div
                    onDoubleClick={() => triggerDoubleTapLike(post.id)}
                    className="relative aspect-[4/3] overflow-hidden bg-slate-900 select-none"
                  >
                    <Link
                      href={
                        linkedDest
                          ? `/destinations/${linkedDest.slug}`
                          : "/explore"
                      }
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
                          exit={{ scale: 1.4, opacity: 0 }}
                          transition={{ duration: 0.35 }}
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
                              {(post.commentsCount ?? 0) + postComments.length}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleShare(post.destinationSlug, post.id)
                            }
                          >
                            {copiedId === post.id ? (
                              <Check className="h-5 w-5 text-emerald-500" />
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
                                ? "fill-amber-400 text-amber-400"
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
                          href={`/tours?place=${encodeURIComponent(post.destinationSlug)}`}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--hava-ice-soft)] px-2.5 py-1 text-[11px] font-bold text-[var(--hava-ice)] hover:opacity-90 transition"
                        >
                          <Compass className="h-3 w-3 shrink-0" />
                          <span>
                            Tur: {linkedTour.priceUzs.toLocaleString("ru-RU")} so‘m →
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
                            className="rounded-full bg-[#0e1e2e] px-3 py-1.5 text-white"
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

        {/* Right Sticky Promoted Tours + Reels + Winter Temps Sidebar */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
          {/* Promoted Tour Ad Slot on Home */}
          {tours[0] && (
            <Link
              href="/tours"
              className="block hava-card rounded-[26px] p-4 space-y-3 ring-2 ring-amber-400/60"
            >
              <div className="flex items-center justify-between text-[11px] font-bold">
                <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-slate-950">
                  ⭐ {tours[0].promotedLabel || t.tours.promotedTag}
                </span>
                <span className="font-num text-sky-600 dark:text-sky-300">
                  {tours[0].priceUzs.toLocaleString("ru-RU")} so‘m
                </span>
              </div>
              <div className="relative h-36 overflow-hidden rounded-2xl">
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
                  {tours[0].departureDate} • {tours[0].seatsLeft} {t.tours.seatsLeft}
                </div>
              </div>
            </Link>
          )}

          <div className="hava-navy-panel rounded-[26px] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10px] font-bold uppercase tracking-widest text-sky-400">
                  DEKABR HARORATI
                </div>
                <h3 className="text-lg font-bold">Qishki manzillar</h3>
              </div>
              <Snowflake className="h-5 w-5 text-sky-400" />
            </div>

            <div className="space-y-2.5 text-xs">
              {destinations.slice(0, 6).map((d) => (
                <Link
                  key={d.id}
                  href={`/destinations/${d.slug}`}
                  className="flex items-center justify-between rounded-xl px-2 py-1.5 hover:bg-white/10 transition"
                >
                  <span className="truncate font-medium">{pick(d.name)}</span>
                  <div className="flex items-center gap-3 shrink-0 font-num">
                    <span className="text-white/60">{d.altitudeMeters}m</span>
                    <span className="font-bold text-sky-300">
                      {d.winterTempC > 0 ? `+${d.winterTempC}` : d.winterTempC}°C
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="hava-card rounded-[26px] p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="flex items-center gap-1.5">
                <Film className="h-4 w-4 text-sky-500" />
                {t.nav.reels}
              </span>
              <Link href="/reels" className="text-sky-600 dark:text-sky-400">
                {t.home.viewAll} →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {reels.slice(0, 2).map((r) => (
                <Link
                  key={r.id}
                  href={`/reels?start=${r.id}`}
                  className="relative aspect-[9/14] overflow-hidden rounded-2xl group"
                >
                  <img
                    src={r.thumbnailUrl}
                    alt=""
                    className="h-full w-full object-cover group-hover:scale-105 transition"
                  />
                  <div className="absolute inset-0 bg-slate-950/30 flex items-center justify-center">
                    <Play className="h-6 w-6 text-white fill-white" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </section>

      {/* FULLSCREEN STORY MODAL */}
      <AnimatePresence>
        {activeStory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-3 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              className="relative aspect-[9/16] w-full max-w-sm overflow-hidden rounded-[2rem] border border-sky-300/25 shadow-2xl"
            >
              <img
                src={activeStory.coverImage}
                alt={pick(activeStory.name)}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-slate-950/50" />

              <div className="absolute top-4 inset-x-4 flex items-center justify-between text-white">
                <span className="font-num rounded-full bg-sky-400 px-2.5 py-0.5 text-[11px] font-bold text-slate-950">
                  {activeStory.winterTempC}°C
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
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white py-3 text-xs font-bold text-slate-950"
                >
                  {t.home.viewPlace}
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* MINI AUTHOR PROFILE MODAL (Instagram Tap-@username) */}
      <AnimatePresence>
        {activeAuthorUsername && (() => {
          const authorFriend = friends.find(
            (f) => f.username.toLowerCase() === activeAuthorUsername.toLowerCase()
          );
          const authorPosts = posts.filter(
            (p) => p.authorUsername.toLowerCase() === activeAuthorUsername.toLowerCase()
          );
          const isFollowingAuthor = followingUsernames.includes(activeAuthorUsername);
          const isPendingAuthor = pendingFollowingUsernames.includes(
            activeAuthorUsername
          );
          const displayName =
            authorFriend?.fullName ||
            authorPosts[0]?.authorName ||
            `@${activeAuthorUsername}`;
          const avatarText =
            authorFriend?.avatar ||
            authorPosts[0]?.authorAvatar ||
            activeAuthorUsername.slice(0, 2).toUpperCase();

          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveAuthorUsername(null)}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="hava-card w-full max-w-sm rounded-[28px] p-6 space-y-5 shadow-2xl"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="relative">
                      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#0c1b2a] text-base font-bold text-white">
                        {avatarText}
                      </span>
                      {authorFriend?.isOnline && (
                        <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full bg-emerald-500 ring-2 ring-[var(--hava-surface)]" />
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
                      {authorFriend?.roleTag === "organizer" ? "Tourchi" : "Sayohatchi"}
                    </div>
                    <div className="opacity-65">Rol</div>
                  </div>
                </div>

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
                        : "bg-[#0c1b2a] text-white border-[#0c1b2a]"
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
                      router.push(`/chat?to=${encodeURIComponent(activeAuthorUsername)}`);
                    }}
                    className="rounded-full bg-[var(--hava-ice-soft)] text-[var(--hava-ice)] py-2.5 text-xs font-bold hover:opacity-90 transition"
                  >
                    Suhbatga chaqirish
                  </button>
                </div>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
}
