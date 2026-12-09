"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bookmark,
  Check,
  Film,
  Heart,
  MapPin,
  MessageCircle,
  Play,
  Send,
  Share2,
  Snowflake,
  Sparkles,
  X,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";
import { Destination } from "@/types/hava";
import { cn, formatNumber } from "@/lib/utils";

export default function HomePage() {
  const router = useRouter();
  const { t, pick } = useLanguage();
  const {
    role,
    destinations,
    dailyPickId,
    posts,
    reels,
    comments,
    likedPostIds,
    savedDestinationIds,
    toggleLikePost,
    toggleSaveDestination,
    addComment,
  } = useAppState();

  const [activeStory, setActiveStory] = useState<Destination | null>(null);
  const [openCommentPostId, setOpenCommentPostId] = useState<string | null>(
    null
  );
  const [commentText, setCommentText] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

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
    <div className="mx-auto max-w-6xl px-3 py-4 sm:px-6 sm:py-6">
      <div className="grid gap-8 xl:grid-cols-12 items-start">
        {/* CENTER INSTAGRAM FEED COLUMN */}
        <div className="xl:col-span-8 mx-auto w-full max-w-xl space-y-5">
          {/* 1. STORIES RAIL (Instagram-style Winter Rings) */}
          <div className="frost-glass rounded-3xl p-3.5">
            <div className="flex items-center gap-3.5 overflow-x-auto no-scrollbar pb-1">
              {destinations.map((dest, idx) => (
                <button
                  key={dest.id}
                  type="button"
                  onClick={() => setActiveStory(dest)}
                  className="flex shrink-0 flex-col items-center gap-1.5 group w-[72px]"
                >
                  <div
                    className={cn(
                      "rounded-full p-[2.5px] transition-transform group-hover:scale-105",
                      idx === 0
                        ? "bg-gradient-to-tr from-amber-400 via-rose-400 to-sky-300"
                        : "bg-gradient-to-tr from-sky-400 to-amber-300"
                    )}
                  >
                    <div className="h-14 w-14 overflow-hidden rounded-full border-2 border-slate-950">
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
          </div>

          {/* 2. QUICK ACTION PILLS (Reels, Map, Tashkent) */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            <Link
              href="/reels"
              className="frost-glass inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-amber-300 hover:border-amber-400/50"
            >
              <Film className="h-3.5 w-3.5" />
              {t.home.openReels} ({reels.length})
            </Link>
            <Link
              href="/map"
              className="frost-glass inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-sky-300 hover:border-sky-300/50"
            >
              <MapPin className="h-3.5 w-3.5" />
              {t.home.openMap}
            </Link>
            <Link
              href="/explore?category=city"
              className="frost-glass inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold hover:border-white/30"
            >
              🏙️ {t.categories.city}
            </Link>
            <Link
              href={`/destinations/${dailyPick.slug}`}
              className="frost-glass inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold hover:border-white/30"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              {t.home.todayBadge}
            </Link>
          </div>

          {/* 3. INSTAGRAM-STYLE FEED POSTS */}
          <div className="space-y-6">
            {posts.map((post) => {
              const linkedDest = destinations.find(
                (d) => d.slug === post.destinationSlug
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
                  className="frost-glass overflow-hidden rounded-[1.75rem] shadow-xl"
                >
                  {/* Post Header */}
                  <div className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-amber-300 text-xs font-extrabold text-slate-950">
                        {post.authorAvatar}
                      </span>
                      <div className="leading-tight">
                        <div className="text-xs sm:text-sm font-bold">
                          @{post.authorUsername}
                        </div>
                        {linkedDest && (
                          <Link
                            href={`/destinations/${linkedDest.slug}`}
                            className="inline-flex items-center gap-1 text-[11px] text-sky-300 hover:underline"
                          >
                            <MapPin className="h-3 w-3 text-amber-400" />
                            {pick(linkedDest.name)}
                          </Link>
                        )}
                      </div>
                    </div>

                    {linkedDest && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium">
                        <Snowflake className="h-3 w-3 text-sky-300" />
                        {linkedDest.winterTempC}°C
                      </span>
                    )}
                  </div>

                  {/* Post Media */}
                  <Link
                    href={
                      linkedDest
                        ? `/destinations/${linkedDest.slug}`
                        : "/explore"
                    }
                    className="block relative aspect-[4/4] sm:aspect-[5/4] overflow-hidden bg-slate-950"
                  >
                    <img
                      src={post.imageUrl}
                      alt={pick(post.caption)}
                      className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                    />
                  </Link>

                  {/* Action Bar */}
                  <div className="px-4 pt-3 pb-4 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <button
                          type="button"
                          onClick={() => handleLike(post.id)}
                          className="transition active:scale-125"
                        >
                          <Heart
                            className={cn(
                              "h-6 w-6",
                              isLiked
                                ? "fill-rose-500 text-rose-500"
                                : "hover:opacity-75"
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
                          className="hover:opacity-75"
                        >
                          <MessageCircle className="h-6 w-6" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleShare(post.destinationSlug, post.id)
                          }
                          className="hover:opacity-75"
                        >
                          {copiedId === post.id ? (
                            <Check className="h-5 w-5 text-emerald-400" />
                          ) : (
                            <Share2 className="h-5 w-5" />
                          )}
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSaveDest(linkedDest?.id)}
                      >
                        <Bookmark
                          className={cn(
                            "h-6 w-6",
                            isSaved
                              ? "fill-amber-400 text-amber-400"
                              : "hover:opacity-75"
                          )}
                        />
                      </button>
                    </div>

                    <div className="text-xs font-bold">
                      {formatNumber(post.likesCount)} {t.home.likeLabel}
                    </div>

                    <p className="text-xs sm:text-sm leading-relaxed">
                      <span className="font-bold mr-2">
                        @{post.authorUsername}
                      </span>
                      <span className="opacity-90">{pick(post.caption)}</span>
                    </p>

                    <div className="flex items-center justify-between text-[11px] opacity-60">
                      <span>{post.createdAt}</span>
                      {linkedDest && (
                        <Link
                          href={`/destinations/${linkedDest.slug}`}
                          className="text-sky-300 font-semibold hover:underline"
                        >
                          {t.home.viewPlace} →
                        </Link>
                      )}
                    </div>

                    {openCommentPostId === post.id && (
                      <div className="pt-2 border-t border-white/10 space-y-2.5">
                        {postComments.map((c) => (
                          <div key={c.id} className="text-xs">
                            <span className="font-bold mr-1.5">
                              @{c.authorUsername}
                            </span>
                            <span className="opacity-85">{c.body}</span>
                          </div>
                        ))}
                        <form
                          onSubmit={(e) => handleSendComment(e, post.id)}
                          className="flex gap-2"
                        >
                          <input
                            type="text"
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            placeholder={
                              role === "guest"
                                ? t.destination.loginToComment
                                : t.destination.commentPlaceholder
                            }
                            className="flex-1 rounded-full border border-white/15 bg-slate-950/40 px-3.5 py-1.5 text-xs outline-none"
                          />
                          <button
                            type="submit"
                            className="rounded-full bg-amber-400 px-3 py-1.5 text-slate-950"
                          >
                            <Send className="h-3.5 w-3.5" />
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* DESKTOP RIGHT SIDEBAR (Today's Pick + Fresh Reels) */}
        <aside className="hidden xl:block xl:col-span-4 sticky top-6 space-y-5">
          {/* Today's Top Pick */}
          <div className="frost-glass rounded-3xl overflow-hidden p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold text-amber-300">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-4 w-4" />
                {t.home.todayBadge}
              </span>
              <span>{dailyPick.winterTempC}°C</span>
            </div>
            <Link
              href={`/destinations/${dailyPick.slug}`}
              className="block relative h-44 overflow-hidden rounded-2xl group"
            >
              <img
                src={dailyPick.coverImage}
                alt={pick(dailyPick.name)}
                className="h-full w-full object-cover group-hover:scale-105 transition duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 text-white">
                <div className="text-[11px] text-sky-200">
                  {pick(dailyPick.region)}
                </div>
                <div className="font-display text-base font-bold">
                  {pick(dailyPick.name)}
                </div>
              </div>
            </Link>
          </div>

          {/* Reels Mini Preview */}
          <div className="frost-glass rounded-3xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="flex items-center gap-1.5">
                <Film className="h-4 w-4 text-sky-300" />
                {t.nav.reels}
              </span>
              <Link href="/reels" className="text-sky-300 hover:underline">
                {t.home.viewAll}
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
      </div>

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

              {/* Story Header */}
              <div className="absolute top-4 inset-x-4 flex items-center justify-between text-white">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-bold text-slate-950">
                    {activeStory.winterTempC}°C
                  </span>
                  <span className="text-xs font-bold">
                    {pick(activeStory.region)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveStory(null)}
                  className="rounded-full bg-black/50 p-1.5"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Story Bottom */}
              <div className="absolute bottom-5 inset-x-5 text-white space-y-3">
                <h3 className="font-display text-2xl font-extrabold">
                  {pick(activeStory.name)}
                </h3>
                <p className="text-xs opacity-85 line-clamp-3">
                  {pick(activeStory.description)}
                </p>
                <Link
                  href={`/destinations/${activeStory.slug}`}
                  onClick={() => setActiveStory(null)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-amber-400 py-3 text-xs font-bold text-slate-950"
                >
                  {t.home.viewPlace}
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
