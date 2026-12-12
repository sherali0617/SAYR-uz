"use client";

import { StartRouteButton } from "@/components/map/StartRouteModal";

import { PostGallery } from "@/components/PostGallery";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bookmark,
  Check,
  Compass,
  Film,
  Heart,
  MapPin,
  MessageCircle,
  Play,
  Send,
  Share2,
  Search, SlidersHorizontal, ArrowRight, Star,
  X,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";
import { HavaAiConcierge } from "@/components/ai/HavaAiConcierge";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { DestinationService } from "@/services/location/DestinationService";
import { computeDestinationRating } from "@/lib/search";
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
      if (e.key === "Escape" && !document.querySelector("dialog[open]")) setActiveStory(null);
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

  const [slide, setSlide] = useState(0);
  const banners = dailyPick ? [dailyPick, ...destinations.filter(d => d.id !== dailyPick.id)].slice(0, 5) : [];
  const featured = banners[slide] ?? dailyPick;
  const popular = destinations.map(dest => ({
    dest, ...computeDestinationRating(dest.id, comments, dest.slug),
  })).sort((a,b) => b.reviewsCount - a.reviewsCount ||
    Number(!!b.dest.isTashkentTop) - Number(!!a.dest.isTashkentTop)).slice(0, 8);

  return (
    <div className="mx-auto max-w-5xl px-4 pt-5 sm:px-6 space-y-5">
      <h1 className="sr-only">Sayr.uz</h1>
      <form action="/explore" className="flex gap-2">
        <label className="sayr-search">
          <Search size={21} />
          <input name="q" type="search" aria-label={t.explore.title} placeholder={t.explore.searchPlaceholder} />
        </label>
        <Link href="/explore?filters=1" aria-label={t.explore.filters} className="sayr-filter"><SlidersHorizontal size={22}/></Link>
      </form>

      {featured && (
        <section className="relative overflow-hidden rounded-[26px] text-white shadow-lg bg-slate-900">
          <img src={featured.coverImage} alt="" className="absolute inset-0 size-full object-cover"/>
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent"/>
          <div className="relative flex flex-col items-start justify-between min-h-[clamp(225px,32vh,420px)] p-5 sm:p-8">
            <div className="flex w-full items-center justify-between">
              <StartRouteButton {...featured.coordinates} placeName={pick(featured.name)} address={pick(featured.address)} label={pick(featured.city)} className="inline-flex items-center gap-1 rounded-full bg-black/35 px-3 py-2 text-xs backdrop-blur-sm" />
              <button aria-label={t.destination.save} aria-pressed={savedDestinationIds.includes(featured.id)} onClick={() => handleSaveDest(featured.id)} className="grid size-10 place-items-center rounded-full bg-black/25">
                <Bookmark className={savedDestinationIds.includes(featured.id) ? "fill-white" : ""} size={21}/>
              </button>
            </div>
            <div className="mt-6 w-full">
              <h2 className="max-w-lg text-2xl sm:text-4xl font-extrabold leading-tight">{pick(featured.name)}</h2>
              <p className="mt-1 truncate max-w-md text-sm">{pick(featured.description)}</p>
              <div className="mt-4 flex items-center justify-between">
                <Link className="flex items-center gap-2 rounded-full bg-white px-4 py-2.5 font-bold text-slate-950 text-sm" href={`/destinations/${featured.slug}`}>{t.home.exploreBtn}<ArrowRight size={16}/></Link>
                <div className="flex">
                  {banners.map((d,i) => (
                    <button key={d.id} aria-label={pick(d.name)} aria-pressed={featured.id === d.id} className="grid h-10 w-6 place-items-center" onClick={() => setSlide(i)}>
                      <span className={cn("rounded-full h-2", featured.id === d.id ? "bg-white w-5" : "bg-white/60 w-2")}/>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-extrabold">{t.explore.popular}</h2>
          <Link href="/explore?view=list" className="flex items-center gap-1 text-xs font-bold">{t.categories.all}<ArrowRight size={16}/></Link>
        </div>
        <div className="grid grid-flow-col auto-cols-[32%] gap-2 overflow-x-auto no-scrollbar sm:auto-cols-[22%]">
          {popular.map(({dest,realRating}) => (
            <article key={dest.id} className="relative overflow-hidden rounded-2xl bg-[var(--hava-glass)]">
              <button onClick={() => setActiveStory(dest)} className="block w-full text-left">
                <div className="relative aspect-[1.15]">
                  <img loading="lazy" className="size-full rounded-2xl object-cover" src={dest.coverImage} alt=""/>
                  {realRating !== null && <span className="absolute bottom-1 left-1 flex items-center gap-1 rounded-full bg-black/55 px-2 text-xs text-white"><Star className="fill-yellow-400 text-yellow-400" size={12}/>{realRating.toFixed(1)}</span>}
                </div>
                <strong className="line-clamp-2 min-h-10 px-2 pt-2 text-[13px] leading-4">{pick(dest.name)}</strong>
                <span className="flex items-center gap-1 px-2 pb-3 text-xs"><MapPin size={12}/><span className="truncate">{pick(dest.city)}</span></span>
              </button>
              <button className="absolute top-0 right-0 grid size-10 place-items-center text-white drop-shadow-md" aria-label={t.destination.save} aria-pressed={savedDestinationIds.includes(dest.id)} onClick={() => handleSaveDest(dest.id)}>
                <Heart size={20} className={savedDestinationIds.includes(dest.id) ? "fill-rose-500" : ""}/>
              </button>
            </article>
          ))}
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
                            <StartRouteButton lat={resolvedLocation.lat} lng={resolvedLocation.lng}
                              placeName={resolvedLocation.title} address={resolvedLocation.address}
                              label={resolvedLocation.title}
                              className="flex min-w-0 items-center gap-1 text-[11px] text-[var(--hava-ice)] hover:underline" />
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
                      <PostGallery cover={post.imageUrl} extras={post.galleryUrls} alt={pick(post.caption)} href={locationHref} />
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
                <StartRouteButton {...activeStory.coordinates} placeName={pick(activeStory.name)} address={pick(activeStory.address)} label={t.map.start} className="flex items-center gap-2 rounded-full bg-emerald-800 px-4 py-2 text-sm font-bold text-white" />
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
