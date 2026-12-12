"use client";

import { RestrictedMedia } from "@/components/RestrictedMedia";

import { PostGallery } from "@/components/PostGallery";

import React, { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Bookmark,
  Briefcase,
  Building2,
  Camera,
  CheckCircle2,
  Compass,
  FolderHeart,
  Grid,
  Heart,
  Loader2,
  LogOut,
  MapPin,
  MessageCircle,
  Plus,
  Settings,
  ShieldCheck,
  Trash2,
  User,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";
import { DestinationCard } from "@/components/destinations/DestinationCard";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { uploadMediaToSupabase } from "@/lib/supabase/storage";
import { cn } from "@/lib/utils";

type ProfileTab =
  | "visited"
  | "collections"
  | "posts"
  | "tours"
  | "saved"
  | "settings";

export default function ProfilePage() {
  return <React.Suspense fallback={<progress/>}><ProfileContent/></React.Suspense>;
}

function ProfileContent() {
  const params = useSearchParams();
  const { t, pick } = useLanguage();
  const {
    authLoading,
    role,
    currentUser,
    destinations,
    posts,
    reels,
    tours,
    collections,
    bookedTourIds,
    savedDestinationIds,
    visitedDestinationIds,
    followingUsernames,
    toggleVisitedDestination,
    cancelBooking,
    createCollection,
    deleteCollection,
    toggleDestinationInCollection,
    deleteUserPost,
    deleteUserReel,
    updateAvatar,
    updateProfile,
    logout,
  } = useAppState();

  const isOrganizer = currentUser?.accountType === "organizer";
  const [tab, setTab] = useState<ProfileTab>(params.get("tab") === "posts" ? "posts" : "visited");
  const [newColTitle, setNewColTitle] = useState("");

  if (authLoading) {
    return (
      <div className="mx-auto max-w-md px-4 py-14">
        <div className="hava-card rounded-3xl p-8 text-center space-y-3 animate-pulse">
          <div className="mx-auto h-16 w-16 rounded-full bg-[var(--hava-ice-soft)]" />
          <div className="mx-auto h-4 w-44 rounded-full bg-[var(--hava-border)]" />
          <div className="mx-auto h-3 w-56 rounded-full bg-[var(--hava-border)]/70" />
        </div>
      </div>
    );
  }

  if (role === "guest" || !currentUser) {
    return (
      <div className="mx-auto max-w-md px-4 py-14">
        <div className="hava-card rounded-3xl p-8 text-center space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--hava-ice-soft)] text-[var(--hava-ice)]">
            <User className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-bold">{t.profile.guestTitle}</h1>
          <p className="text-xs sm:text-sm opacity-70">{t.profile.guestDesc}</p>
          <Link
            href="/auth"
            className="inline-flex rounded-full bg-[#0b1622] px-6 py-3 text-sm font-bold text-white shadow-md hover:opacity-90 transition"
          >
            {t.profile.goLogin}
          </Link>
        </div>
      </div>
    );
  }

  const userPosts = posts.filter(
    (p) =>
      p.authorId === currentUser.id ||
      p.authorUsername === currentUser.username
  );
  const userReels = reels.filter(
    (r) =>
      r.authorId === currentUser.id ||
      r.authorUsername === currentUser.username
  );
  const savedDests = destinations.filter((d) =>
    savedDestinationIds.includes(d.id)
  );
  const visitedDests = destinations.filter((d) =>
    visitedDestinationIds.includes(d.id)
  );
  const userTours = tours.filter(
    (tr) =>
      tr.organizerId === currentUser.id ||
      tr.organizerUsername === currentUser.username
  );
  const myBookedTours = tours.filter((tr) => bookedTourIds.includes(tr.id));

  const tabs: { key: ProfileTab; label: string; icon: React.ElementType }[] = [
    ...(isOrganizer
      ? [{ key: "tours" as const, label: "Mening turlarim", icon: Compass }]
      : []),
    { key: "visited", label: t.profile.tabs.visited, icon: MapPin },
    { key: "collections", label: "Rejalarim", icon: FolderHeart },
    { key: "posts", label: t.profile.tabs.posts, icon: Grid },
    { key: "saved", label: t.profile.tabs.saved, icon: Bookmark },
    { key: "settings", label: t.profile.tabs.settings, icon: Settings },
  ];

  return (
    <div className="mx-auto max-w-5xl min-w-0 px-3 py-6 sm:px-6 space-y-6">
      {/* Header Card */}
      <div className="hava-card rounded-3xl p-5 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="rounded-full border-2 border-[var(--hava-ice)] p-0.5 shrink-0">
              <UserAvatar
                avatar={currentUser.avatarUrl}
                name={currentUser.fullName}
                sizeClass="h-16 w-16 sm:h-20 sm:w-20"
                textClass="text-xl sm:text-2xl"
              />
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold">
                  {currentUser.fullName}
                </h1>
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold border",
                    isOrganizer
                      ? "bg-[#1f5c47] text-white border-[#1f5c47]"
                      : "bg-[var(--hava-ice-soft)] text-[var(--hava-ice)] border-[var(--hava-ice)]/30"
                  )}
                >
                  {isOrganizer ? "Biznes • Tourchi" : "Sayohatchi"}
                </span>
                {role === "admin" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#8c6d3b]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#8c6d3b] border border-[#8c6d3b]/35">
                    <ShieldCheck className="h-3 w-3" />
                    Admin
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs opacity-75">
                <span>@{currentUser.username}</span>
                <span>•</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[var(--hava-ice)]">
                  <MapPin className="h-3 w-3" />
                  {currentUser.homeCity}
                </span>
              </div>
              <p className="text-xs opacity-80 max-w-md">
                {pick(currentUser.bio)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {isOrganizer && (
              <>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#1f5c47] px-4 py-2 text-xs font-bold text-white hover:bg-[#2b755b] transition"
                >
                  <Briefcase className="h-3.5 w-3.5" />
                  {t.nav.dashboard}
                </Link>
                <Link
                  href={`/business/${encodeURIComponent(currentUser.username)}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--hava-border)] px-3.5 py-2 text-xs font-semibold hover:bg-[var(--hava-bg)] transition"
                >
                  <Building2 className="h-3.5 w-3.5 text-[var(--hava-ice)]" />
                  Biznes profil
                </Link>
              </>
            )}
            <Link
              href="/create"
              className="inline-flex items-center gap-1 rounded-full bg-[#0b1622] px-4 py-2 text-xs font-bold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              {t.nav.create}
            </Link>
            {role === "admin" && (
              <Link
                href="/admin"
                className="rounded-full border border-[#8c6d3b]/45 bg-[#8c6d3b]/15 px-4 py-2 text-xs font-bold text-[#8c6d3b] inline-flex items-center gap-1"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {t.nav.admin}
              </Link>
            )}
            <button
              type="button"
              onClick={logout}
              className="rounded-full border border-[var(--hava-border)] px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1 hover:bg-rose-500/10"
            >
              <LogOut className="h-3.5 w-3.5" />
              {t.profile.logout}
            </button>
          </div>
        </div>

        {currentUser.travelNote && (
          <div className="rounded-2xl bg-[var(--hava-ice-soft)] text-[var(--hava-text)] border border-[var(--hava-ice)]/20 px-4 py-3 text-xs leading-relaxed">
            {currentUser.travelNote}
          </div>
        )}

        <div className="grid grid-cols-4 gap-2 border-t border-[var(--hava-border)] pt-4 text-center">
          <div>
            <div className="font-num text-lg sm:text-xl font-extrabold text-[var(--hava-ice)]">
              {visitedDests.length}/{destinations.length}
            </div>
            <div className="text-[11px] opacity-65">
              {t.profile.visitedCount}
            </div>
          </div>
          <div>
            <div className="font-num text-lg sm:text-xl font-extrabold">
              {userPosts.length + userReels.length}
            </div>
            <div className="text-[11px] opacity-65">{t.profile.postsCount}</div>
          </div>
          <div>
            <div className="font-num text-lg sm:text-xl font-extrabold">
              {savedDests.length}
            </div>
            <div className="text-[11px] opacity-65">{t.profile.savedCount}</div>
          </div>
          <Link href="/chat" className="hover:opacity-80 transition">
            <div className="font-num text-lg sm:text-xl font-extrabold text-[var(--hava-ice)]">
              {followingUsernames.length}
            </div>
            <div className="text-[11px] opacity-65">Obunalar</div>
          </Link>
        </div>
      </div>

      {/* My Booked Tours Strip (when user has active bookings) */}
      {myBookedTours.length > 0 && (
        <div className="hava-card rounded-3xl p-4 sm:p-5 space-y-3 overflow-hidden">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm sm:text-base font-bold flex items-center gap-2">
              <Compass className="h-4 w-4 text-[var(--hava-ice)]" />
              Band qilgan turlarim ({myBookedTours.length})
            </h2>
            <Link
              href="/tours"
              className="text-xs font-semibold text-[var(--hava-ice)] hover:underline"
            >
              Barcha turlar →
            </Link>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2 min-w-0">
            {myBookedTours.map((tr) => (
              <div
                key={tr.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--hava-border)] bg-[var(--hava-bg)] p-3 min-w-0"
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="text-xs sm:text-sm font-bold truncate">
                    {pick(tr.title)}
                  </div>
                  <div className="text-[11px] opacity-70 truncate">
                    @{tr.organizerUsername} • {tr.departureDate} •{" "}
                    <span className="font-num font-bold text-[var(--hava-ice)]">
                      {tr.priceUzs.toLocaleString("ru-RU")} so‘m
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Link
                    href={`/business/${encodeURIComponent(tr.organizerUsername)}`}
                    className="rounded-full border border-[var(--hava-border)] px-2.5 py-1 text-[10px] font-bold hover:border-[var(--hava-ice)]"
                  >
                    Profil
                  </Link>
                  <button
                    type="button"
                    onClick={() => void cancelBooking(tr.id)}
                    className="rounded-full border border-rose-500/30 px-2.5 py-1 text-[10px] font-bold text-rose-500 hover:bg-rose-500/10"
                  >
                    Bekor qilish
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {tabs.map((item) => {
          const Icon = item.icon;
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition border",
                active
                  ? "bg-[#0b1622] text-white border-[#0b1622]"
                  : "hava-card opacity-75 hover:opacity-100"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* TAB: ORGANIZER TOURS */}
      {tab === "tours" && (
        <div className="hava-card rounded-3xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base sm:text-lg font-bold">
              Tashkilotchi turlari ({userTours.length})
            </h2>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1 rounded-full border border-[var(--hava-border)] px-4 py-2 text-xs font-bold hover:bg-[var(--hava-bg)]"
              >
                <Briefcase className="h-3.5 w-3.5 text-[var(--hava-ice)]" />
                Boshqaruv paneli
              </Link>
              <Link
                href="/tours"
                className="inline-flex items-center gap-1 rounded-full bg-[#0b1622] px-4 py-2 text-xs font-bold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Tur e’loni berish
              </Link>
            </div>
          </div>
          {userTours.length === 0 ? (
            <p className="text-xs opacity-70">
              Hali turlar e’lon qilinmagan. Sayohatlar bo‘limidan yangi tur
              joylang!
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {userTours.map((tr) => (
                <Link
                  key={tr.id}
                  href="/tours"
                  className="flex items-center gap-3 rounded-2xl border border-[var(--hava-border)] bg-[var(--hava-bg)] p-3 hover:border-[var(--hava-ice)]/40 transition"
                >
                  <img
                    src={tr.coverImage}
                    alt={pick(tr.title)}
                    className="h-14 w-14 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="text-xs sm:text-sm font-bold truncate">
                      {pick(tr.title)}
                    </div>
                    <div className="font-num text-[11px] font-semibold text-[var(--hava-ice)]">
                      {tr.priceUzs.toLocaleString("ru-RU")} so‘m • {tr.seatsLeft}{" "}
                      joy
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 1: VISITED */}
      {tab === "visited" && (
        <div className="hava-card rounded-3xl p-4 sm:p-5 space-y-4 overflow-hidden">
          <div className="flex items-center justify-between gap-2 min-w-0">
            <h2 className="text-base sm:text-lg font-bold min-w-0 truncate">
              {t.profile.visitedTitle}
            </h2>
            <span className="font-num shrink-0 rounded-full bg-[var(--hava-ice-soft)] px-3 py-1 text-xs font-bold text-[var(--hava-ice)]">
              {visitedDests.length} / {destinations.length}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 min-w-0">
            {destinations.map((d) => {
              const visited = visitedDestinationIds.includes(d.id);
              return (
                <div
                  key={d.id}
                  className={cn(
                    "flex items-center justify-between gap-2.5 min-w-0 w-full overflow-hidden rounded-2xl p-2.5 sm:p-3 border transition",
                    visited
                      ? "bg-[var(--hava-ice-soft)]/70 border-[var(--hava-ice)]/35"
                      : "bg-[var(--hava-bg)] border-[var(--hava-border)]"
                  )}
                >
                  <Link
                    href={`/destinations/${d.slug}`}
                    className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1"
                  >
                    <img
                      src={d.coverImage}
                      alt=""
                      className="h-11 w-11 sm:h-12 sm:w-12 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs sm:text-sm font-bold truncate">
                        {pick(d.name)}
                      </div>
                      <div className="text-[11px] opacity-65 truncate">
                        {pick(d.region)}
                      </div>
                    </div>
                  </Link>

                  <button
                    type="button"
                    onClick={() => toggleVisitedDestination(d.id)}
                    className={cn(
                      "shrink-0 whitespace-nowrap rounded-full px-2.5 sm:px-3 py-1.5 text-[11px] font-bold transition",
                      visited
                        ? "bg-[#1f5c47] text-white"
                        : "border border-[var(--hava-border)] hover:bg-[var(--hava-surface)]"
                    )}
                  >
                    {visited ? (
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {t.destination.visitedMark}
                      </span>
                    ) : (
                      "+ Mark"
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB: COLLECTIONS (SAYOHAT REJALARIM) */}
      {tab === "collections" && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newColTitle.trim()) return;
              createCollection(newColTitle);
              setNewColTitle("");
            }}
            className="hava-card rounded-3xl p-4 sm:p-5 flex flex-wrap gap-2.5 items-center"
          >
            <input
              type="text"
              value={newColTitle}
              onChange={(e) => setNewColTitle(e.target.value)}
              placeholder="Yangi sayohat rejasi (masalan: Dam olish kunlari)"
              className="flex-1 min-w-[200px] rounded-full border border-[var(--hava-border)] bg-[var(--hava-bg)] px-4 py-2 text-xs sm:text-sm outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1f5c47] px-5 py-2 text-xs font-bold text-white hover:bg-[#2b755b] transition"
            >
              <Plus className="h-3.5 w-3.5" />
              Reja yaratish
            </button>
          </form>

          {collections.length === 0 ? (
            <div className="hava-card rounded-3xl p-8 text-center text-xs opacity-70">
              Hali sayohat rejasi tuzilmagan. Yuqoridan yangi reja yarating yoki manzil sahifasidan qo‘shing.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {collections.map((col) => {
                const colDests = destinations.filter((d) =>
                  col.destinationIds.includes(d.id)
                );
                return (
                  <div
                    key={col.id}
                    className="hava-card rounded-3xl p-5 space-y-3 min-w-0"
                  >
                    <div className="flex items-center justify-between gap-2 min-w-0">
                      <h3 className="text-sm sm:text-base font-bold truncate">
                        {col.title}
                      </h3>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <Link
                          href={`/chat?plan=${encodeURIComponent(col.id)}`}
                          className="inline-flex items-center gap-1 rounded-full bg-[#0b1622] px-3 py-1 text-[11px] font-bold text-white hover:opacity-90"
                        >
                          <MessageCircle className="h-3 w-3 text-[#8ec9b2]" />
                          Ulashish
                        </Link>
                        <button
                          type="button"
                          onClick={() => deleteCollection(col.id)}
                          aria-label="Rejani o‘chirish"
                          className="rounded-full p-1.5 text-rose-500 hover:bg-rose-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {colDests.length === 0 ? (
                      <p className="text-xs opacity-65">
                        Bu rejaga hali manzil qo‘shilmagan.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {colDests.map((d) => (
                          <div
                            key={d.id}
                            className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--hava-border)] bg-[var(--hava-bg)] p-2 min-w-0"
                          >
                            <Link
                              href={`/destinations/${d.slug}`}
                              className="flex items-center gap-2.5 min-w-0 flex-1"
                            >
                              <img
                                src={d.coverImage}
                                alt=""
                                className="h-9 w-9 rounded-lg object-cover shrink-0"
                              />
                              <span className="text-xs font-semibold truncate">
                                {pick(d.name)}
                              </span>
                            </Link>
                            <button
                              type="button"
                              onClick={() =>
                                toggleDestinationInCollection(col.id, d.id)
                              }
                              className="shrink-0 text-[11px] opacity-60 hover:text-rose-500 px-2"
                            >
                              Olib tashlash
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: POSTS */}
      {tab === "posts" && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <RestrictedMedia kind="private"/>
          {userPosts.map((p) => (
            <div key={p.id} className="hava-card overflow-hidden rounded-2xl">
              <div className="relative aspect-square overflow-hidden">
                <PostGallery cover={p.imageUrl} extras={p.galleryUrls} alt={pick(p.caption)} />
                <button
                  type="button"
                  onClick={() => void deleteUserPost(p.id)}
                  title="Postni o‘chirish"
                  className="absolute top-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/65 text-white hover:bg-rose-600 transition"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="p-3 text-xs space-y-1">
                <p className="line-clamp-2 opacity-85">{pick(p.caption)}</p>
                <span className="inline-flex items-center gap-1 text-rose-500 font-num">
                  <Heart className="h-3 w-3 fill-rose-500" />
                  {p.likesCount}
                </span>
              </div>
            </div>
          ))}
          {userReels.map((r) => (
            <div
              key={r.id}
              className="relative aspect-square overflow-hidden rounded-2xl border border-[var(--hava-border)]"
            >
              <Link href={`/reels?start=${r.id}`} className="block h-full w-full">
                <img
                  src={r.thumbnailUrl}
                  alt=""
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071019]/85 to-transparent" />
                <div className="absolute bottom-2.5 inset-x-2.5 text-white text-xs font-bold">
                  {pick(r.destinationName)}
                </div>
              </Link>
              <button
                type="button"
                onClick={() => void deleteUserReel(r.id)}
                title="Videoni o‘chirish"
                className="absolute top-2 right-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-black/65 text-white hover:bg-rose-600 transition"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: SAVED */}
      {tab === "saved" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {savedDests.map((d) => (
            <DestinationCard key={d.id} destination={d} />
          ))}
        </div>
      )}

      {/* TAB 4: SETTINGS */}
      {tab === "settings" && (
        <ProfileSettingsForm
          key={currentUser.id}
          userId={currentUser.id}
          initialAvatar={currentUser.avatarUrl}
          initialName={currentUser.fullName}
          initialBio={pick(currentUser.bio)}
          initialCity={currentUser.homeCity}
          initialNote={currentUser.travelNote}
          initialAccountType={currentUser.accountType ?? "traveler"}
          onAvatarUpload={updateAvatar}
          onSave={updateProfile}
        />
      )}
    </div>
  );
}

function ProfileSettingsForm({
  userId,
  initialAvatar,
  initialName,
  initialBio,
  initialCity,
  initialNote,
  initialAccountType,
  onAvatarUpload,
  onSave,
}: {
  userId: string;
  initialAvatar: string;
  initialName: string;
  initialBio: string;
  initialCity: string;
  initialNote: string;
  initialAccountType: "traveler" | "organizer";
  onAvatarUpload: (avatarUrl: string) => Promise<void>;
  onSave: (
    fullName: string,
    bio: string,
    homeCity: string,
    travelNote: string,
    accountType?: "traveler" | "organizer"
  ) => Promise<void>;
}) {
  const { t } = useLanguage();
  const [avatarPreview, setAvatarPreview] = useState(initialAvatar);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [avatarError, setAvatarError] = useState("");
  const [editName, setEditName] = useState(initialName);
  const [editBio, setEditBio] = useState(initialBio);
  const [editCity, setEditCity] = useState(initialCity);
  const [editNote, setEditNote] = useState(initialNote);
  const [editType, setEditType] = useState<"traveler" | "organizer">(
    initialAccountType
  );
  const [savedMsg, setSavedMsg] = useState(false);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarError("");
    setAvatarUploading(true);
    const { url, error } = await uploadMediaToSupabase(file, userId, "avatars");
    if (error || !url) {
      setAvatarError(error || "Rasmni yuklab bo‘lmadi.");
      setAvatarUploading(false);
      return;
    }
    setAvatarPreview(url);
    await onAvatarUpload(url);
    setAvatarUploading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave(
      editName || initialName,
      editBio,
      editCity,
      editNote,
      editType
    );
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2000);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="hava-card max-w-xl rounded-3xl p-6 space-y-4"
    >
      <h3 className="text-lg font-bold">{t.profile.editProfile}</h3>

      {/* Avatar Upload */}
      <div className="flex items-center gap-4">
        <UserAvatar
          avatar={avatarPreview}
          name={editName || initialName}
          sizeClass="h-14 w-14"
          textClass="text-lg"
        />
        <div className="space-y-1">
          <label className="inline-flex items-center gap-1.5 rounded-full border border-[var(--hava-border)] bg-[var(--hava-bg)] px-4 py-2 text-xs font-bold cursor-pointer hover:border-[var(--hava-ice)] transition">
            {avatarUploading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Yuklanmoqda...
              </>
            ) : (
              <>
                <Camera className="h-3.5 w-3.5 text-[var(--hava-ice)]" />
                Profil rasmini yangilash
              </>
            )}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleAvatarChange}
              className="hidden"
            />
          </label>
          {avatarError && (
            <p className="text-[11px] text-rose-500">{avatarError}</p>
          )}
        </div>
      </div>

      {/* Account Type Selector */}
      <div className="space-y-1.5 text-xs">
        <span className="opacity-70">Profil yo‘nalishi</span>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setEditType("traveler")}
            className={cn(
              "rounded-2xl border px-3.5 py-2.5 font-bold transition text-left",
              editType === "traveler"
                ? "bg-[#0b1622] text-white border-[#0b1622]"
                : "border-[var(--hava-border)] opacity-75 hover:opacity-100"
            )}
          >
            <div>Sayohatchi</div>
            <div className="text-[10px] font-normal opacity-75">
              Manzillar, foto va videolar
            </div>
          </button>
          <button
            type="button"
            onClick={() => setEditType("organizer")}
            className={cn(
              "rounded-2xl border px-3.5 py-2.5 font-bold transition text-left",
              editType === "organizer"
                ? "bg-[#1f5c47] text-white border-[#1f5c47]"
                : "border-[var(--hava-border)] opacity-75 hover:opacity-100"
            )}
          >
            <div>Biznes • Tourchi</div>
            <div className="text-[10px] font-normal opacity-75">
              Turlar, biznes profil va kabinet
            </div>
          </button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1 text-xs">
          <span className="opacity-70">{t.auth.fullName}</span>
          <input
            type="text"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            className="w-full rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3.5 py-2.5 text-sm outline-none"
          />
        </label>
        <label className="block space-y-1 text-xs">
          <span className="opacity-70">{t.profile.homeCityLabel}</span>
          <input
            type="text"
            value={editCity}
            onChange={(e) => setEditCity(e.target.value)}
            className="w-full rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3.5 py-2.5 text-sm outline-none"
          />
        </label>
      </div>

      <label className="block space-y-1 text-xs">
        <span className="opacity-70">Bio</span>
        <textarea
          rows={2}
          value={editBio}
          onChange={(e) => setEditBio(e.target.value)}
          className="w-full rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3.5 py-2.5 text-sm outline-none"
        />
      </label>

      <label className="block space-y-1 text-xs">
        <span className="opacity-70">{t.profile.travelNoteLabel}</span>
        <textarea
          rows={3}
          value={editNote}
          onChange={(e) => setEditNote(e.target.value)}
          placeholder={t.profile.travelNotePlaceholder}
          className="w-full rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3.5 py-2.5 text-sm outline-none"
        />
      </label>

      <button
        type="submit"
        className="rounded-full bg-[#0b1622] px-6 py-2.5 text-xs font-bold text-white hover:opacity-90 transition"
      >
        {savedMsg ? "Saqlandi ✓" : t.profile.saveChanges}
      </button>
    </form>
  );
}
