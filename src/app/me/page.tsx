"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  CheckCircle2,
  Compass,
  Grid,
  Heart,
  LogOut,
  MapPin,
  Plus,
  Settings,
  ShieldCheck,
  User,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";
import { DestinationCard } from "@/components/destinations/DestinationCard";
import { cn } from "@/lib/utils";

type ProfileTab = "visited" | "posts" | "saved" | "settings";

export default function ProfilePage() {
  const { t, pick } = useLanguage();
  const {
    role,
    currentUser,
    destinations,
    posts,
    reels,
    savedDestinationIds,
    visitedDestinationIds,
    toggleVisitedDestination,
    updateProfile,
    logout,
  } = useAppState();

  const [tab, setTab] = useState<ProfileTab>("visited");
  const [editName, setEditName] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editCity, setEditCity] = useState("");
  const [editNote, setEditNote] = useState("");
  const [savedMsg, setSavedMsg] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setEditName(currentUser.fullName);
      setEditBio(pick(currentUser.bio));
      setEditCity(currentUser.homeCity);
      setEditNote(currentUser.travelNote);
    }
  }, [currentUser, pick]);

  if (role === "guest" || !currentUser) {
    return (
      <div className="mx-auto max-w-md px-4 py-14">
        <div className="frost-glass rounded-3xl p-8 text-center space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sky-400/15 text-sky-300">
            <User className="h-8 w-8" />
          </div>
          <h1 className="font-display text-2xl font-extrabold">
            {t.profile.guestTitle}
          </h1>
          <p className="text-xs sm:text-sm opacity-75">{t.profile.guestDesc}</p>
          <Link
            href="/auth"
            className="inline-flex rounded-full bg-amber-400 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg hover:bg-amber-300"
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

  const tabs: { key: ProfileTab; label: string; icon: React.ElementType }[] = [
    { key: "visited", label: t.profile.tabs.visited, icon: Compass },
    { key: "posts", label: t.profile.tabs.posts, icon: Grid },
    { key: "saved", label: t.profile.tabs.saved, icon: Bookmark },
    { key: "settings", label: t.profile.tabs.settings, icon: Settings },
  ];

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(
      editName || currentUser.fullName,
      editBio,
      editCity,
      editNote
    );
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2000);
  };

  return (
    <div className="mx-auto max-w-4xl px-3 py-5 sm:px-6 space-y-6">
      {/* Instagram-style Profile Header */}
      <div className="frost-glass rounded-[2rem] p-5 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="rounded-full bg-gradient-to-tr from-amber-400 via-rose-400 to-sky-300 p-[3px] shrink-0">
              <div className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full border-2 border-slate-950 bg-slate-900 text-xl sm:text-2xl font-extrabold text-white">
                {currentUser.avatarUrl}
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-xl sm:text-2xl font-extrabold">
                  {currentUser.fullName}
                </h1>
                {role === "admin" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[10px] font-bold text-amber-300 border border-amber-400/40">
                    <ShieldCheck className="h-3 w-3" />
                    Admin
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-sky-300">
                <span>@{currentUser.username}</span>
                <span className="opacity-40">•</span>
                <span className="inline-flex items-center gap-1 text-amber-300">
                  <MapPin className="h-3 w-3" />
                  {currentUser.homeCity}
                </span>
              </div>
              <p className="text-xs opacity-85 max-w-md">{pick(currentUser.bio)}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/create"
              className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-3.5 py-2 text-xs font-bold text-slate-950"
            >
              <Plus className="h-3.5 w-3.5" />
              {t.nav.create}
            </Link>
            {role === "admin" && (
              <Link
                href="/admin"
                className="frost-glass inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-xs font-semibold text-amber-300"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {t.nav.admin}
              </Link>
            )}
            <button
              type="button"
              onClick={logout}
              className="frost-glass inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-xs font-semibold opacity-75 hover:opacity-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              {t.profile.logout}
            </button>
          </div>
        </div>

        {/* Travel Note Highlight Box */}
        {currentUser.travelNote && (
          <div className="rounded-2xl border border-sky-300/20 bg-sky-400/10 px-4 py-2.5 text-xs leading-relaxed">
            ✈️ {currentUser.travelNote}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-4 gap-2 border-t border-white/10 pt-4 text-center">
          <div>
            <div className="font-display text-lg sm:text-xl font-extrabold text-emerald-400">
              {visitedDests.length}/{destinations.length}
            </div>
            <div className="text-[11px] opacity-65">
              {t.profile.visitedCount}
            </div>
          </div>
          <div>
            <div className="font-display text-lg sm:text-xl font-extrabold">
              {userPosts.length + userReels.length}
            </div>
            <div className="text-[11px] opacity-65">{t.profile.postsCount}</div>
          </div>
          <div>
            <div className="font-display text-lg sm:text-xl font-extrabold">
              {savedDests.length}
            </div>
            <div className="text-[11px] opacity-65">{t.profile.savedCount}</div>
          </div>
          <div>
            <div className="font-display text-lg sm:text-xl font-extrabold">
              {currentUser.followersCount}
            </div>
            <div className="text-[11px] opacity-65">{t.profile.followers}</div>
          </div>
        </div>
      </div>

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
                "inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition",
                active
                  ? "bg-sky-300 text-slate-950"
                  : "frost-glass opacity-75 hover:opacity-100"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: VISITED PLACES ("Qayerga borgani") */}
      {tab === "visited" && (
        <div className="frost-glass rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base sm:text-lg font-bold">
              {t.profile.visitedTitle}
            </h2>
            <span className="rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-bold text-emerald-300">
              {visitedDests.length} / {destinations.length}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {destinations.map((d) => {
              const visited = visitedDestinationIds.includes(d.id);
              return (
                <div
                  key={d.id}
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-2xl p-3 border transition",
                    visited
                      ? "bg-emerald-400/10 border-emerald-400/35"
                      : "bg-white/5 border-white/10"
                  )}
                >
                  <Link
                    href={`/destinations/${d.slug}`}
                    className="flex items-center gap-3 min-w-0 flex-1"
                  >
                    <img
                      src={d.coverImage}
                      alt=""
                      className="h-12 w-12 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0">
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
                      "shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold transition",
                      visited
                        ? "bg-emerald-400 text-slate-950"
                        : "bg-white/10 hover:bg-white/20"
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

      {/* TAB 2: POSTS & REELS */}
      {tab === "posts" && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {userPosts.map((p) => (
            <div
              key={p.id}
              className="frost-glass overflow-hidden rounded-2xl group"
            >
              <div className="relative aspect-square overflow-hidden">
                <img
                  src={p.imageUrl}
                  alt=""
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-3 text-xs space-y-1">
                <p className="line-clamp-2 opacity-85">{pick(p.caption)}</p>
                <span className="inline-flex items-center gap-1 text-rose-400">
                  <Heart className="h-3 w-3 fill-rose-400" />
                  {p.likesCount}
                </span>
              </div>
            </div>
          ))}
          {userReels.map((r) => (
            <Link
              key={r.id}
              href={`/reels?start=${r.id}`}
              className="relative aspect-square overflow-hidden rounded-2xl border border-sky-300/20"
            >
              <img
                src={r.thumbnailUrl}
                alt=""
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 to-transparent" />
              <div className="absolute bottom-2.5 inset-x-2.5 text-white text-xs font-bold">
                🎬 {pick(r.destinationName)}
              </div>
            </Link>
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

      {/* TAB 4: PROFILE & GENERAL TRAVEL INFO EDITOR */}
      {tab === "settings" && (
        <form
          onSubmit={handleSaveSettings}
          className="frost-glass max-w-xl rounded-3xl p-6 space-y-4"
        >
          <h3 className="font-display text-lg font-bold">
            {t.profile.editProfile}
          </h3>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1 text-xs">
              <span className="opacity-70">{t.auth.fullName}</span>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-slate-950/40 px-3.5 py-2.5 text-sm outline-none"
              />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="opacity-70">{t.profile.homeCityLabel}</span>
              <input
                type="text"
                value={editCity}
                onChange={(e) => setEditCity(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-slate-950/40 px-3.5 py-2.5 text-sm outline-none"
              />
            </label>
          </div>

          <label className="block space-y-1 text-xs">
            <span className="opacity-70">Bio</span>
            <textarea
              rows={2}
              value={editBio}
              onChange={(e) => setEditBio(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-slate-950/40 px-3.5 py-2.5 text-sm outline-none"
            />
          </label>

          <label className="block space-y-1 text-xs">
            <span className="opacity-70">{t.profile.travelNoteLabel}</span>
            <textarea
              rows={3}
              value={editNote}
              onChange={(e) => setEditNote(e.target.value)}
              placeholder={t.profile.travelNotePlaceholder}
              className="w-full rounded-xl border border-white/15 bg-slate-950/40 px-3.5 py-2.5 text-sm outline-none"
            />
          </label>

          <button
            type="submit"
            className="rounded-full bg-amber-400 px-6 py-2.5 text-xs font-bold text-slate-950"
          >
            {savedMsg ? "✓" : t.profile.saveChanges}
          </button>
        </form>
      )}
    </div>
  );
}
